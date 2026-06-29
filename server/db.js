import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const dbPath = process.env.DB_PATH || path.join(here, 'data', 'karyakita.db');
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

export const db = new DatabaseSync(dbPath);
db.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;');

export const markets = [
  ['MY', 'Malaysia', '🇲🇾'], ['SG', 'Singapore', '🇸🇬'], ['ID', 'Indonesia', '🇮🇩'],
  ['TH', 'Thailand', '🇹🇭'], ['VN', 'Vietnam', '🇻🇳'], ['PH', 'Philippines', '🇵🇭'],
  ['BN', 'Brunei', '🇧🇳'], ['KH', 'Cambodia', '🇰🇭'], ['LA', 'Laos', '🇱🇦'],
  ['MM', 'Myanmar', '🇲🇲'], ['TL', 'Timor-Leste', '🇹🇱']
].map(([code, name, flag]) => ({ code, name, flag }));

export function migrate() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL, country TEXT NOT NULL, credits INTEGER NOT NULL DEFAULT 60,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, title TEXT NOT NULL,
      market TEXT NOT NULL, business_type TEXT NOT NULL, design_type TEXT NOT NULL,
      channel TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'draft',
      selected_generation_id INTEGER, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id)
    );
    CREATE TABLE IF NOT EXISTS briefs (
      id INTEGER PRIMARY KEY, project_id INTEGER UNIQUE NOT NULL, market TEXT NOT NULL,
      business_type TEXT NOT NULL, design_type TEXT NOT NULL, channel TEXT NOT NULL,
      style TEXT NOT NULL, language TEXT NOT NULL, details TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS generations (
      id INTEGER PRIMARY KEY, project_id INTEGER NOT NULL, direction TEXT NOT NULL,
      headline TEXT NOT NULL, cta TEXT NOT NULL, palette TEXT NOT NULL,
      font_mood TEXT NOT NULL, size_label TEXT NOT NULL, rationale TEXT NOT NULL,
      visual_variant TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS refinements (
      id INTEGER PRIMARY KEY, generation_id INTEGER NOT NULL, instruction TEXT NOT NULL,
      result_note TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(generation_id) REFERENCES generations(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS brand_kits (
      id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, name TEXT NOT NULL,
      initials TEXT NOT NULL, colors TEXT NOT NULL, tone TEXT NOT NULL,
      target_customers TEXT NOT NULL, platforms TEXT NOT NULL, prompt_style TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id)
    );
    CREATE TABLE IF NOT EXISTS templates (
      id INTEGER PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL,
      markets TEXT NOT NULL, channel TEXT NOT NULL, language TEXT NOT NULL,
      accent TEXT NOT NULL, description TEXT NOT NULL, badge TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS usage_logs (
      id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, action TEXT NOT NULL,
      credits INTEGER NOT NULL, note TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id)
    );
  `);
}

const templateRows = [
  ['Hari Raya Open House', 'Festive', 'MY,SG,BN,ID', 'Instagram', 'English / Bahasa', '#2f8f6b', 'Warm festive invitation with offer-first hierarchy.', 'Seasonal'],
  ['Chinese New Year Sale', 'Festive', 'SG,MY,ID,PH,VN', 'Facebook', 'English / 中文', '#e64a3b', 'Prosperity-led sale visual for retail and dining.', 'Seasonal'],
  ['Deepavali Glow Promo', 'Festive', 'MY,SG', 'Printed poster', 'English / Bahasa', '#a95cc7', 'Rich celebratory campaign for beauty and retail.', 'Seasonal'],
  ['11.11 Mega Deal', 'E-commerce', 'SEA-wide', 'Shopee', 'English', '#f16636', 'Fast-scanning product banner for marketplace campaigns.', 'Popular'],
  ['Kopitiam Lunch Set', 'Food & beverage', 'MY,SG', 'WhatsApp', 'English / Bahasa', '#d69b44', 'Friendly daily menu card built for forwarding.', 'Local favourite'],
  ['Tuition Enrolment', 'Education', 'MY,SG,PH', 'Facebook', 'English', '#4277d7', 'Trust-building enrolment poster for parents.', 'Evergreen'],
  ['Clinic Appointment Card', 'Healthcare', 'SEA-wide', 'WhatsApp', 'English', '#3ba7a0', 'Calm appointment reminder with clear contact action.', 'Practical'],
  ['Salon Package Poster', 'Beauty', 'SEA-wide', 'Instagram', 'English', '#db6b8f', 'Polished service bundle with an elegant price focus.', 'Popular'],
  ['Product Launch Banner', 'E-commerce', 'SEA-wide', 'Lazada', 'English', '#6047c8', 'High-energy new arrival banner for product sellers.', 'New'],
  ['Student Startup Landing', 'Startup', 'SG,MY,ID,PH,VN', 'Website landing page', 'English', '#236f70', 'Credible startup hero concept with a clear value story.', 'Founder pick']
];

export function seed() {
  migrate();
  const userCount = db.prepare('SELECT COUNT(*) AS n FROM users').get().n;
  if (!userCount) {
    db.prepare('INSERT INTO users (id,name,email,password,country,credits) VALUES (1,?,?,?,?,?)')
      .run('Aina Rahman', 'demo@karyakita.co', 'demo123', 'Malaysia', 84);
  }
  const templateCount = db.prepare('SELECT COUNT(*) AS n FROM templates').get().n;
  if (!templateCount) {
    const stmt = db.prepare('INSERT INTO templates (name,category,markets,channel,language,accent,description,badge) VALUES (?,?,?,?,?,?,?,?)');
    templateRows.forEach(row => stmt.run(...row));
  }
  const projectCount = db.prepare('SELECT COUNT(*) AS n FROM projects').get().n;
  if (!projectCount) {
    const projects = [
      ['Murni Kopitiam Lunch Promo','Malaysia','Kopitiam / cafe','Social post','WhatsApp','saved'],
      ['BrightSteps June Enrolment','Singapore','Tuition centre','Event poster','Facebook','saved'],
      ['Luma Skincare 11.11','Indonesia','Small e-commerce seller','Product banner','Shopee','draft'],
      ['Islands & Us Tour Landing','Philippines','Travel / tour business','Landing page','Website landing page','saved']
    ];
    const p = db.prepare('INSERT INTO projects (user_id,title,market,business_type,design_type,channel,status,created_at,updated_at) VALUES (1,?,?,?,?,?,?,datetime(\'now\', ?),datetime(\'now\', ?))');
    const b = db.prepare('INSERT INTO briefs (project_id,market,business_type,design_type,channel,style,language,details) VALUES (?,?,?,?,?,?,?,?)');
    const g = db.prepare('INSERT INTO generations (project_id,direction,headline,cta,palette,font_mood,size_label,rationale,visual_variant,revision) VALUES (?,?,?,?,?,?,?,?,?,?)');
    const offsets = ['-1 day','-4 days','-8 days','-13 days'];
    projects.forEach((row, index) => {
      const result = p.run(...row, offsets[index], offsets[index]);
      const id = Number(result.lastInsertRowid);
      b.run(id, row[1], row[2], row[3], row[4], index % 2 ? 'Clean & trustworthy' : 'Warm & welcoming', 'English', `Create a practical ${row[3].toLowerCase()} for ${row[0]}.`);
      const gen = g.run(id, index === 2 ? 'Bold promo' : 'Local warm', ['Lunch made like home.','Small classes. Big confidence.','Glow more, spend less.','Your island story starts here.'][index], ['Order on WhatsApp','Book a trial class','Shop the 11.11 edit','Explore the islands'][index], ['#173F3A','#F4C86A','#FFF8EA'].join(','), 'Friendly sans with expressive display', row[4] === 'WhatsApp' ? '1080 × 1080' : '1200 × 1500', 'Clear hierarchy, familiar local cues, and one decisive action.', ['warm','clean','bold','travel'][index], index === 2 ? 0 : 1);
      if (row[5] === 'saved') db.prepare('UPDATE projects SET selected_generation_id=? WHERE id=?').run(Number(gen.lastInsertRowid), id);
    });
    db.prepare('INSERT INTO refinements (generation_id,instruction,result_note) VALUES (1,?,?)').run('Make it feel warmer and suitable for WhatsApp', 'Warmer palette, larger offer, and shorter mobile-first copy.');
  }
  const kitCount = db.prepare('SELECT COUNT(*) AS n FROM brand_kits').get().n;
  if (!kitCount) {
    db.prepare('INSERT INTO brand_kits (user_id,name,initials,colors,tone,target_customers,platforms,prompt_style) VALUES (1,?,?,?,?,?,?,?)')
      .run('Murni Kopitiam', 'MK', '#173F3A,#F4C86A,#F7E8CE', 'Neighbourly, honest, appetising', 'Office workers and nearby families', 'WhatsApp,Instagram,Printed poster', 'Warm natural light, generous food close-ups, simple bilingual headlines');
  }
  const usageCount = db.prepare('SELECT COUNT(*) AS n FROM usage_logs').get().n;
  if (!usageCount) {
    const u = db.prepare('INSERT INTO usage_logs (user_id,action,credits,note,created_at) VALUES (1,?,?,?,datetime(\'now\', ?))');
    u.run('Generation', -6, '3 directions · Murni Kopitiam', '-1 day');
    u.run('Refinement', -1, 'Made design warmer for WhatsApp', '-1 day');
    u.run('Generation', -6, '3 directions · BrightSteps', '-4 days');
    u.run('Monthly demo refill', 40, 'June demo allowance', '-18 days');
  }
}

seed();

export function rows(statement, ...params) {
  return db.prepare(statement).all(...params);
}

export function row(statement, ...params) {
  return db.prepare(statement).get(...params);
}

