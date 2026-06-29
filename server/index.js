import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { db, markets, row, rows } from './db.js';

const app = express();
const here = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 8787);

app.use(cors());
app.use(express.json({ limit: '1mb' }));

const tokenFor = id => Buffer.from(`karyakita:${id}`).toString('base64url');
const publicUser = user => user && ({ id: user.id, name: user.name, email: user.email, country: user.country, credits: user.credits });

function auth(req, res, next) {
  try {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    const [, id] = Buffer.from(token, 'base64url').toString().split(':');
    const user = row('SELECT * FROM users WHERE id=?', Number(id));
    if (!user) throw new Error('No user');
    req.user = user;
    next();
  } catch {
    res.status(401).json({ error: 'Please sign in to continue.' });
  }
}

function parseGeneration(gen) {
  return gen && { ...gen, palette: gen.palette.split(',') };
}

function getProject(projectId, userId) {
  const project = row(`SELECT p.*, b.style, b.language, b.details
    FROM projects p LEFT JOIN briefs b ON b.project_id=p.id
    WHERE p.id=? AND p.user_id=?`, projectId, userId);
  if (!project) return null;
  project.generations = rows('SELECT * FROM generations WHERE project_id=? ORDER BY id', projectId).map(parseGeneration);
  project.generations.forEach(g => {
    g.refinements = rows('SELECT * FROM refinements WHERE generation_id=? ORDER BY id DESC', g.id);
  });
  return project;
}

function charge(userId, amount, action, note) {
  const user = row('SELECT credits FROM users WHERE id=?', userId);
  if (!user || user.credits < amount) return false;
  db.prepare('UPDATE users SET credits=credits-? WHERE id=?').run(amount, userId);
  db.prepare('INSERT INTO usage_logs (user_id,action,credits,note) VALUES (?,?,?,?)').run(userId, action, -amount, note);
  return true;
}

const sizeFor = channel => ({
  Instagram: '1080 × 1080', TikTok: '1080 × 1920', Facebook: '1200 × 1500',
  WhatsApp: '1080 × 1080', Shopee: '1200 × 1200', Lazada: '1200 × 1200',
  'Website landing page': '1440 × 1024', 'Printed poster': 'A4 portrait',
  'Business card': '90 × 54 mm', 'Menu board': '1920 × 1080'
}[channel] || '1080 × 1080');

function copyFor(brief, direction) {
  const business = brief.business_type.toLowerCase();
  const local = direction === 'Local warm';
  const bold = direction === 'Bold promo';
  let subject = brief.business_type.split(' / ')[0];
  let headlines;
  if (business.includes('cafe') || business.includes('nasi') || business.includes('restaurant'))
    headlines = ['Good food, made with heart.', 'YOUR NEW LUNCH FAVOURITE', 'Come makan — you’re always welcome.'];
  else if (business.includes('tuition'))
    headlines = ['Confidence starts with one good lesson.', 'ENROL NOW. GO FURTHER.', 'Belajar together, grow together.'];
  else if (business.includes('beauty'))
    headlines = ['A little glow goes a long way.', 'YOUR GLOW-UP STARTS NOW', 'Feel good, look wonderful.'];
  else if (business.includes('clinic') || business.includes('dental'))
    headlines = ['Care that puts you at ease.', 'A BRIGHTER SMILE STARTS HERE', 'Neighbourhood care, closer to you.'];
  else if (business.includes('e-commerce'))
    headlines = ['Everyday finds, thoughtfully chosen.', 'BIG DEAL. SMALL PRICE.', 'Made for your everyday moments.'];
  else if (business.includes('travel'))
    headlines = ['Go somewhere worth remembering.', 'YOUR NEXT ESCAPE STARTS HERE', 'See more, together.'];
  else if (business.includes('startup'))
    headlines = ['A simpler way to move your idea forward.', 'BUILD WHAT’S NEXT', 'Built here, ready for everywhere.'];
  else headlines = [`A fresh look for ${subject}.`, `MAKE ${subject.toUpperCase()} STAND OUT`, `Made local, made with care.`];

  const language = brief.language;
  let headline = direction === 'Clean & premium' ? headlines[0] : bold ? headlines[1] : headlines[2];
  if (language === 'Bahasa Malaysia' && local) headline = 'Pilihan lokal, dibuat dengan ikhlas.';
  if (language === 'Bahasa Indonesia' && local) headline = 'Pilihan lokal, dibuat sepenuh hati.';
  if (language === '中文' && local) headline = '用心做好每一份选择。';
  const ctas = brief.channel === 'WhatsApp' ? ['Chat with us', 'WhatsApp now', 'Jom WhatsApp'] :
    brief.channel.includes('Website') ? ['Discover more', 'Get started', 'Let’s begin'] : ['Learn more', 'Claim the offer', local ? 'Jom singgah' : 'See details'];
  const idx = direction === 'Clean & premium' ? 0 : bold ? 1 : 2;
  return { headline, cta: ctas[idx] };
}

const concepts = [
  { direction: 'Clean & premium', palette: '#153F3B,#F7F2E8,#D9A85D', font: 'Refined serif + calm humanist sans', variant: 'clean', rationale: 'Builds trust with generous spacing, restrained colour, and one clear action.' },
  { direction: 'Bold promo', palette: '#F05237,#FFD45A,#182F36', font: 'Heavy display + punchy geometric sans', variant: 'bold', rationale: 'Makes the offer easy to spot in a fast social or marketplace scroll.' },
  { direction: 'Local warm', palette: '#7D3F2B,#F3C777,#FFF4DC', font: 'Friendly rounded sans + crafted accent', variant: 'warm', rationale: 'Feels approachable and familiar while keeping the message practical and modern.' }
];

app.get('/api/health', (_req, res) => res.json({ ok: true, product: 'KaryaKita' }));

app.post('/api/auth/login', (req, res) => {
  const user = row('SELECT * FROM users WHERE email=? AND password=?', req.body.email, req.body.password);
  if (!user) return res.status(401).json({ error: 'That email or password does not match the demo account.' });
  res.json({ token: tokenFor(user.id), user: publicUser(user) });
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, password, country = 'Singapore' } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'Name, email, and password are required.' });
  try {
    const result = db.prepare('INSERT INTO users (name,email,password,country,credits) VALUES (?,?,?,?,60)').run(name, email, password, country);
    const user = row('SELECT * FROM users WHERE id=?', Number(result.lastInsertRowid));
    res.status(201).json({ token: tokenFor(user.id), user: publicUser(user) });
  } catch { res.status(409).json({ error: 'An account with this email already exists.' }); }
});

app.get('/api/me', auth, (req, res) => res.json(publicUser(row('SELECT * FROM users WHERE id=?', req.user.id))));
app.get('/api/markets', (_req, res) => res.json(markets));

app.get('/api/dashboard', auth, (req, res) => {
  const projects = rows(`SELECT p.*, g.direction, g.headline, g.palette, g.visual_variant
    FROM projects p LEFT JOIN generations g ON g.id=COALESCE(p.selected_generation_id,
      (SELECT MAX(id) FROM generations WHERE project_id=p.id))
    WHERE p.user_id=? ORDER BY p.updated_at DESC LIMIT 4`, req.user.id).map(p => ({ ...p, palette: p.palette?.split(',') || [] }));
  const kits = rows('SELECT * FROM brand_kits WHERE user_id=? ORDER BY id DESC LIMIT 3', req.user.id).map(k => ({ ...k, colors: k.colors.split(',') }));
  const templates = rows('SELECT * FROM templates WHERE markets LIKE ? OR markets=? LIMIT 4', `%${req.user.country.slice(0,2).toUpperCase()}%`, 'SEA-wide');
  res.json({ user: publicUser(row('SELECT * FROM users WHERE id=?', req.user.id)), projects, kits, templates, stats: {
    projects: row('SELECT COUNT(*) AS n FROM projects WHERE user_id=?', req.user.id).n,
    saved: row("SELECT COUNT(*) AS n FROM projects WHERE user_id=? AND status='saved'", req.user.id).n,
    generations: row('SELECT COUNT(*) AS n FROM generations g JOIN projects p ON p.id=g.project_id WHERE p.user_id=?', req.user.id).n
  }});
});

app.post('/api/briefs', auth, (req, res) => {
  const b = req.body;
  for (const field of ['market','businessType','designType','channel','style','language','details']) {
    if (!b[field]) return res.status(400).json({ error: `Please complete ${field.replace(/([A-Z])/g, ' $1').toLowerCase()}.` });
  }
  const title = b.projectName || `${b.businessType} · ${b.designType}`;
  const result = db.prepare('INSERT INTO projects (user_id,title,market,business_type,design_type,channel,status) VALUES (?,?,?,?,?,?,?)')
    .run(req.user.id, title, b.market, b.businessType, b.designType, b.channel, 'draft');
  const id = Number(result.lastInsertRowid);
  db.prepare('INSERT INTO briefs (project_id,market,business_type,design_type,channel,style,language,details) VALUES (?,?,?,?,?,?,?,?)')
    .run(id, b.market, b.businessType, b.designType, b.channel, b.style, b.language, b.details);
  res.status(201).json(getProject(id, req.user.id));
});

app.post('/api/projects/:id/generate', auth, (req, res) => {
  const project = getProject(Number(req.params.id), req.user.id);
  if (!project) return res.status(404).json({ error: 'Project not found.' });
  if (project.generations.length) return res.json(project);
  if (!charge(req.user.id, 6, 'Generation', `3 directions · ${project.title}`)) return res.status(402).json({ error: 'You need 6 credits to generate three directions.' });
  const insert = db.prepare('INSERT INTO generations (project_id,direction,headline,cta,palette,font_mood,size_label,rationale,visual_variant) VALUES (?,?,?,?,?,?,?,?,?)');
  concepts.forEach(concept => {
    const copy = copyFor({ business_type: project.business_type, channel: project.channel, language: project.language }, concept.direction);
    insert.run(project.id, concept.direction, copy.headline, copy.cta, concept.palette, concept.font, sizeFor(project.channel), concept.rationale, concept.variant);
  });
  db.prepare("UPDATE projects SET status='generated',updated_at=CURRENT_TIMESTAMP WHERE id=?").run(project.id);
  res.status(201).json({ project: getProject(project.id, req.user.id), user: publicUser(row('SELECT * FROM users WHERE id=?', req.user.id)) });
});

app.get('/api/projects', auth, (req, res) => {
  const filters = ['p.user_id=?'];
  const params = [req.user.id];
  for (const [key, column] of [['market','p.market'],['channel','p.channel'],['designType','p.design_type'],['status','p.status']]) {
    if (req.query[key] && req.query[key] !== 'All') { filters.push(`${column}=?`); params.push(req.query[key]); }
  }
  const data = rows(`SELECT p.*, g.direction,g.headline,g.palette,g.visual_variant
    FROM projects p LEFT JOIN generations g ON g.id=COALESCE(p.selected_generation_id,(SELECT MAX(id) FROM generations WHERE project_id=p.id))
    WHERE ${filters.join(' AND ')} ORDER BY p.updated_at DESC`, ...params)
    .map(p => ({ ...p, palette: p.palette?.split(',') || [] }));
  res.json(data);
});

app.get('/api/projects/:id', auth, (req, res) => {
  const project = getProject(Number(req.params.id), req.user.id);
  if (!project) return res.status(404).json({ error: 'Project not found.' });
  res.json(project);
});

app.post('/api/generations/:id/refine', auth, (req, res) => {
  const generation = row(`SELECT g.*,p.user_id,p.title,p.channel FROM generations g JOIN projects p ON p.id=g.project_id WHERE g.id=?`, Number(req.params.id));
  if (!generation || generation.user_id !== req.user.id) return res.status(404).json({ error: 'Design direction not found.' });
  const instruction = String(req.body.instruction || '').trim();
  if (!instruction) return res.status(400).json({ error: 'Add a short refinement instruction.' });
  if (!charge(req.user.id, 1, 'Refinement', `${instruction} · ${generation.title}`)) return res.status(402).json({ error: 'You need 1 credit for a refinement.' });

  const lower = instruction.toLowerCase();
  let palette = generation.palette, headline = generation.headline, cta = generation.cta;
  let note = 'The layout rhythm, copy emphasis, and supporting details were tuned to your instruction.';
  if (lower.includes('premium')) { palette = '#132F35,#E9DDC8,#B88A44'; note = 'Muted luxury palette, quieter spacing, and a more editorial type mood.'; }
  if (lower.includes('local')) { palette = '#7D3F2B,#F3C777,#FFF4DC'; note = 'Warmer local colour cues and more conversational message hierarchy.'; }
  if (lower.includes('gen z')) { palette = '#6C45FF,#B7FF5D,#17142A'; headline = 'Okay, this is your sign 👀'; note = 'Higher contrast, playful copy, and a punchier social-first composition.'; }
  if (lower.includes('professional')) { palette = '#1B4650,#D6E5E2,#F8FAF7'; note = 'More restrained colour, structured alignment, and confidence-led wording.'; }
  if (lower.includes('festive')) { palette = '#B83A32,#F1C34F,#FFF2D8'; headline = `Celebrate more — ${generation.headline}`; note = 'Celebratory framing, richer colour, and a stronger seasonal focal point.'; }
  if (lower.includes('less crowded')) note = 'Reduced secondary elements, increased whitespace, and kept one dominant call to action.';
  if (lower.includes('whatsapp')) { cta = 'Chat with us on WhatsApp'; note = 'Shorter mobile copy, larger CTA, and square-card spacing designed for forwarding.'; }
  if (lower.includes('bahasa malaysia')) { headline = 'Pilihan hebat, dibuat khas untuk anda.'; cta = 'WhatsApp kami'; note = 'Tone adapted to friendly, natural Bahasa Malaysia for a local audience.'; }

  db.prepare('UPDATE generations SET palette=?,headline=?,cta=?,revision=revision+1 WHERE id=?').run(palette, headline, cta, generation.id);
  db.prepare('INSERT INTO refinements (generation_id,instruction,result_note) VALUES (?,?,?)').run(generation.id, instruction, note);
  db.prepare('UPDATE projects SET updated_at=CURRENT_TIMESTAMP WHERE id=?').run(generation.project_id);
  res.json({ generation: parseGeneration(row('SELECT * FROM generations WHERE id=?', generation.id)), refinement: row('SELECT * FROM refinements WHERE id=last_insert_rowid()'), user: publicUser(row('SELECT * FROM users WHERE id=?', req.user.id)) });
});

app.post('/api/generations/:id/save', auth, (req, res) => {
  const gen = row('SELECT g.*,p.user_id FROM generations g JOIN projects p ON p.id=g.project_id WHERE g.id=?', Number(req.params.id));
  if (!gen || gen.user_id !== req.user.id) return res.status(404).json({ error: 'Design direction not found.' });
  db.prepare("UPDATE projects SET selected_generation_id=?,status='saved',updated_at=CURRENT_TIMESTAMP WHERE id=?").run(gen.id, gen.project_id);
  res.json({ saved: true, projectId: gen.project_id });
});

app.post('/api/projects/:id/duplicate', auth, (req, res) => {
  const source = getProject(Number(req.params.id), req.user.id);
  if (!source) return res.status(404).json({ error: 'Project not found.' });
  const result = db.prepare('INSERT INTO projects (user_id,title,market,business_type,design_type,channel,status) VALUES (?,?,?,?,?,?,?)')
    .run(req.user.id, `${source.title} (copy)`, source.market, source.business_type, source.design_type, source.channel, 'draft');
  const id = Number(result.lastInsertRowid);
  db.prepare('INSERT INTO briefs (project_id,market,business_type,design_type,channel,style,language,details) VALUES (?,?,?,?,?,?,?,?)')
    .run(id, source.market, source.business_type, source.design_type, source.channel, source.style, source.language, source.details);
  source.generations.forEach(g => db.prepare('INSERT INTO generations (project_id,direction,headline,cta,palette,font_mood,size_label,rationale,visual_variant,revision) VALUES (?,?,?,?,?,?,?,?,?,?)')
    .run(id, g.direction, g.headline, g.cta, g.palette.join(','), g.font_mood, g.size_label, g.rationale, g.visual_variant, g.revision));
  res.status(201).json({ id });
});

app.get('/api/brand-kits', auth, (req, res) => {
  res.json(rows('SELECT * FROM brand_kits WHERE user_id=? ORDER BY id DESC', req.user.id).map(k => ({ ...k, colors: k.colors.split(','), platforms: k.platforms.split(',') })));
});

app.post('/api/brand-kits', auth, (req, res) => {
  const k = req.body;
  if (!k.name || !k.colors?.length || !k.tone) return res.status(400).json({ error: 'Business name, colours, and tone are required.' });
  const result = db.prepare('INSERT INTO brand_kits (user_id,name,initials,colors,tone,target_customers,platforms,prompt_style) VALUES (?,?,?,?,?,?,?,?)')
    .run(req.user.id, k.name, k.initials || k.name.split(/\s+/).map(x => x[0]).join('').slice(0,2).toUpperCase(), k.colors.join(','), k.tone, k.targetCustomers || '', (k.platforms || []).join(','), k.promptStyle || '');
  const kit = row('SELECT * FROM brand_kits WHERE id=?', Number(result.lastInsertRowid));
  res.status(201).json({ ...kit, colors: kit.colors.split(','), platforms: kit.platforms.split(',') });
});

app.get('/api/templates', auth, (req, res) => {
  const data = req.query.category && req.query.category !== 'All'
    ? rows('SELECT * FROM templates WHERE category=? ORDER BY id', req.query.category)
    : rows('SELECT * FROM templates ORDER BY id');
  res.json(data);
});

app.get('/api/usage', auth, (req, res) => res.json({
  user: publicUser(row('SELECT * FROM users WHERE id=?', req.user.id)),
  logs: rows('SELECT * FROM usage_logs WHERE user_id=? ORDER BY created_at DESC,id DESC', req.user.id),
  summary: {
    spent: Math.abs(row('SELECT COALESCE(SUM(credits),0) AS n FROM usage_logs WHERE user_id=? AND credits<0', req.user.id).n),
    generations: row("SELECT COUNT(*) AS n FROM usage_logs WHERE user_id=? AND action='Generation'", req.user.id).n,
    refinements: row("SELECT COUNT(*) AS n FROM usage_logs WHERE user_id=? AND action='Refinement'", req.user.id).n
  }
}));

const dist = path.join(here, '..', 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/.*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  app.listen(PORT, () => console.log(`KaryaKita API running at http://localhost:${PORT}`));
}

export default app;
