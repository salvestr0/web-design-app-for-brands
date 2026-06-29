import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, BadgeCheck, BarChart3, BookOpen, BriefcaseBusiness, Check, ChevronDown,
  Coins, Copy, Download, Facebook, FileImage, FolderKanban, Grid2X2, Heart, Instagram, Languages,
  LayoutDashboard, LayoutTemplate, Lightbulb, LogOut, Menu, MessageCircle, MoreHorizontal, Palette,
  PenLine, Plus, RefreshCw, Save, Search, Send, Settings2, ShieldCheck, Sparkles, Store, Target,
  WandSparkles, X, Zap
} from 'lucide-react';
import { api, formatDate } from './api.js';

const AuthContext = createContext(null);
const ToastContext = createContext(() => {});

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('karyakita_token')));
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!localStorage.getItem('karyakita_token')) return;
    api('/me').then(setUser).catch(() => localStorage.removeItem('karyakita_token')).finally(() => setLoading(false));
  }, []);

  const notify = (message, type = 'success') => {
    setToast({ message, type });
    window.clearTimeout(notify.timer);
    notify.timer = window.setTimeout(() => setToast(null), 3200);
  };
  const auth = useMemo(() => ({ user, setUser, loading, logout: () => { localStorage.removeItem('karyakita_token'); setUser(null); } }), [user, loading]);

  return (
    <AuthContext.Provider value={auth}>
      <ToastContext.Provider value={notify}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/*" element={<Protected><Workspace /></Protected>} />
        </Routes>
        {toast && <div className={`toast ${toast.type}`}><Check size={17} />{toast.message}</div>}
      </ToastContext.Provider>
    </AuthContext.Provider>
  );
}

const useAuth = () => useContext(AuthContext);
const useToast = () => useContext(ToastContext);

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen label="Opening your workspace…" />;
  return user ? children : <Navigate to="/login" replace />;
}

function Brand({ light = false }) {
  return <Link to={light ? '/' : '/dashboard'} className={`brand ${light ? 'brand-light' : ''}`}><span className="brand-mark"><span />K</span><span>Karya<b>Kita</b></span></Link>;
}

function Landing() {
  const { user } = useAuth();
  const examples = [
    { variant: 'warm', headline: 'Come makan — lunch is ready.', cta: 'Order on WhatsApp', business: 'Murni Kopitiam', channel: 'WhatsApp', palette: ['#7D3F2B','#F3C777','#FFF4DC'] },
    { variant: 'bold', headline: '11.11 BIG DEAL ENERGY', cta: 'Shop the drop', business: 'Luma Goods', channel: 'Shopee', palette: ['#F05237','#FFD45A','#182F36'] },
    { variant: 'clean', headline: 'Confidence starts with one good lesson.', cta: 'Book a trial', business: 'BrightSteps', channel: 'Facebook', palette: ['#153F3B','#F7F2E8','#D9A85D'] }
  ];
  return <div className="landing">
    <header className="landing-nav"><Brand light /><nav><a href="#how">How it works</a><a href="#made-for">Made for SEA</a><Link to={user ? '/dashboard' : '/login'} className="button button-light">{user ? 'Open workspace' : 'Try the demo'} <ArrowRight size={16}/></Link></nav></header>
    <main>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow light"><span className="pulse"/> AI design help, built for Southeast Asia</div>
          <h1>From local business idea to <em>ready-to-share</em> design.</h1>
          <p>Tell us your market, business, and channel. KaryaKita turns a simple guided brief into polished design directions—without the blank-canvas panic.</p>
          <div className="hero-actions"><Link to={user ? '/create' : '/login'} className="button button-coral button-lg">Start a design brief <Sparkles size={18}/></Link><Link to={user ? '/dashboard' : '/login'} className="text-link">Open demo workspace <ArrowRight size={16}/></Link></div>
          <div className="trust-row"><span><Check/> No design jargon</span><span><Check/> 11 SEA markets</span><span><Check/> Demo credits included</span></div>
        </div>
        <div className="hero-stage" aria-label="KaryaKita workspace preview">
          <div className="stage-glow"/><div className="mini-brief-card"><span className="mini-label">Your design brief</span><b>Murni Kopitiam lunch promo</b><div><span>🇲🇾 Malaysia</span><span>WhatsApp</span></div></div>
          <div className="hero-design"><DesignPreview data={examples[0]} /></div>
          <div className="direction-pill"><span className="swatches"><i/><i/><i/></span><div><small>3 directions ready</small><b>Local warm selected</b></div><Check/></div>
        </div>
      </section>

      <section className="market-strip"><span>Made for how business happens here</span><div>🇲🇾 Malaysia</div><div>🇸🇬 Singapore</div><div>🇮🇩 Indonesia</div><div>🇹🇭 Thailand</div><div>🇻🇳 Vietnam</div><div>🇵🇭 Philippines</div><b>+5 more</b></section>

      <section id="how" className="section how-section">
        <div className="section-heading"><div className="eyebrow">A gentler starting point</div><h2>You know your business.<br/>We’ll help shape the brief.</h2><p>Choose familiar answers, add the details that matter, then compare three useful creative directions.</p></div>
        <div className="steps-grid">
          <article><span>01</span><div className="step-icon mint"><Store/></div><h3>Tell us the basics</h3><p>Pick your market, business type, design goal, and language—no creative vocabulary required.</p></article>
          <article><span>02</span><div className="step-icon yellow"><WandSparkles/></div><h3>See three directions</h3><p>Compare clean, bold, and locally warm concepts with headlines, palettes, and rationale.</p></article>
          <article><span>03</span><div className="step-icon coral"><MessageCircle/></div><h3>Refine in plain words</h3><p>Ask for “more premium”, “less crowded”, or “better for WhatsApp” and keep the history.</p></article>
        </div>
      </section>

      <section id="made-for" className="section showcase-section">
        <div className="showcase-copy"><div className="eyebrow light">Practical by design</div><h2>One business. Every channel it needs.</h2><p>Start with the place your customers actually are—from a WhatsApp share card to a Shopee banner or a proper landing page.</p><div className="channel-cloud"><span><MessageCircle/> WhatsApp</span><span><Instagram/> Instagram</span><span><Store/> Shopee</span><span><Facebook/> Facebook</span><span><LayoutTemplate/> Website</span><span><FileImage/> Print</span></div></div>
        <div className="showcase-grid">{examples.map((x,i)=><div className={`showcase-item item-${i}`} key={x.business}><DesignPreview data={x}/></div>)}</div>
      </section>

      <section className="section audience-section"><div><div className="eyebrow">For people doing a lot with a little</div><h2>Small teams deserve a good creative partner.</h2></div><div className="audience-list"><span>☕ Cafes & local food</span><span>🛍️ Social sellers</span><span>🎓 Student founders</span><span>💇 Beauty & wellness</span><span>🦷 Neighbourhood clinics</span><span>🧳 Tours & events</span></div></section>
      <section className="cta-section"><div className="cta-spark">✦</div><div><span className="eyebrow light">Your next post can start here</span><h2>Bring the business idea.<br/>Leave with a direction.</h2></div><Link to={user ? '/create' : '/login'} className="button button-coral button-lg">Create with 6 demo credits <ArrowRight size={18}/></Link></section>
    </main>
    <footer><Brand light/><p>Guided AI design for Southeast Asian businesses.</p><span>Original MVP · Simulated design generation</span></footer>
  </div>;
}

function Login() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const notify = useToast();
  const [form, setForm] = useState({ email: 'demo@karyakita.co', password: 'demo123' });
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/dashboard" replace />;
  const submit = async e => {
    e.preventDefault(); setBusy(true);
    try { const data = await api('/auth/login', { method:'POST', body: JSON.stringify(form) }); localStorage.setItem('karyakita_token', data.token); setUser(data.user); notify('Welcome back, Aina!'); navigate('/dashboard'); }
    catch (err) { notify(err.message, 'error'); } finally { setBusy(false); }
  };
  return <div className="auth-page">
    <div className="auth-visual"><Link to="/" className="back-home"><ArrowLeft size={16}/> Back to home</Link><div className="auth-visual-copy"><Brand light/><div className="quote-mark">“</div><h2>Good design should feel like help, not homework.</h2><p>KaryaKita guides local business owners from idea to visual direction—one familiar choice at a time.</p><div className="quote-person"><span>AR</span><div><b>Aina’s demo workspace</b><small>Malaysia · 4 active projects</small></div></div></div><div className="auth-orbit orbit-one"/><div className="auth-orbit orbit-two"/></div>
    <div className="auth-form-wrap"><div className="auth-mobile-brand"><Brand/></div><form className="auth-card" onSubmit={submit}><div className="eyebrow">Demo workspace</div><h1>Welcome to KaryaKita</h1><p>Sign in to explore the complete guided design flow.</p><div className="demo-box"><Sparkles/><div><b>Demo account is ready</b><span>demo@karyakita.co · demo123</span></div><button type="button" onClick={()=>setForm({email:'demo@karyakita.co',password:'demo123'})}>Use</button></div><label>Email address<input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required/></label><label>Password<input type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required/></label><button className="button button-dark button-wide button-lg" disabled={busy}>{busy ? <><RefreshCw className="spin"/> Signing in…</> : <>Open demo workspace <ArrowRight/></>}</button><small className="auth-note"><ShieldCheck/> This is a local demo. No real payment or AI generation is connected.</small></form></div>
  </div>;
}

const navItems = [
  ['/dashboard', LayoutDashboard, 'Home'], ['/create', WandSparkles, 'Create'], ['/projects', FolderKanban, 'Projects'],
  ['/templates', LayoutTemplate, 'Templates'], ['/brand-kits', Palette, 'Brand kits'], ['/credits', Coins, 'Credits']
];

function Workspace() {
  const [sidebar, setSidebar] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return <div className="workspace-shell">
    <aside className={`sidebar ${sidebar?'open':''}`}><div className="sidebar-top"><Brand/><button className="icon-button sidebar-close" onClick={()=>setSidebar(false)}><X/></button></div><Link to="/create" className="button button-dark button-wide new-design" onClick={()=>setSidebar(false)}><Plus/> New design</Link><nav>{navItems.map(([to,Icon,label])=><NavLink key={to} to={to} onClick={()=>setSidebar(false)} className={({isActive})=>isActive?'active':''}><Icon/>{label}{label==='Create'&&<span className="nav-new">AI</span>}</NavLink>)}</nav><div className="sidebar-tip"><Lightbulb/><div><b>Brief tip</b><p>Include your offer, audience, and deadline for stronger directions.</p></div></div><div className="sidebar-user"><div className="avatar">AR</div><div><b>{user.name}</b><span>{user.country}</span></div><button className="icon-button" title="Sign out" onClick={()=>{logout();navigate('/')}}><LogOut/></button></div></aside>
    {sidebar&&<div className="sidebar-backdrop" onClick={()=>setSidebar(false)}/>}<div className="workspace-main"><header className="topbar"><button className="icon-button menu-button" onClick={()=>setSidebar(true)}><Menu/></button><div className="topbar-message">Your SEA design workspace</div><div className="topbar-actions"><Link to="/credits" className="credit-chip"><Coins/>{user.credits} <span>credits</span></Link><button className="avatar mini">AR</button></div></header><Routes><Route path="dashboard" element={<Dashboard/>}/><Route path="create" element={<Wizard/>}/><Route path="projects" element={<Projects/>}/><Route path="projects/:id" element={<Generator/>}/><Route path="templates" element={<Templates/>}/><Route path="brand-kits" element={<BrandKits/>}/><Route path="credits" element={<Credits/>}/><Route path="*" element={<Navigate to="/dashboard" replace/>}/></Routes></div>
    <nav className="mobile-nav">{navItems.slice(0,5).map(([to,Icon,label])=><NavLink key={to} to={to}><Icon/><span>{label}</span></NavLink>)}</nav>
  </div>;
}

function PageHeader({ eyebrow, title, subtitle, action }) {
  return <div className="page-header"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{subtitle&&<p>{subtitle}</p>}</div>{action}</div>;
}

function Dashboard() {
  const { user, setUser } = useAuth();
  const [data, setData] = useState(null);
  useEffect(()=>{ api('/dashboard').then(d=>{setData(d);setUser(d.user);}); },[]);
  if (!data) return <LoadingScreen label="Gathering your projects…"/>;
  const quick = [
    ['Poster','Event poster','Printed poster',FileImage,'coral'],['Landing page','Landing page','Website landing page',LayoutTemplate,'mint'],['Social post','Social post','Instagram',Instagram,'purple'],['Brand kit',null,null,Palette,'yellow']
  ];
  return <main className="page dashboard-page"><section className="welcome-panel"><div><div className="eyebrow light">Sunday, 29 June</div><h1>Selamat datang, {user.name.split(' ')[0]}.</h1><p>What are we helping your business share today?</p><div className="welcome-actions"><Link to="/create" className="button button-coral button-lg">Create a new design <Sparkles/></Link><Link to="/templates" className="button button-ghost-light">Browse local templates</Link></div></div><div className="welcome-art"><span className="sun"/><div className="leaf leaf-a"/><div className="leaf leaf-b"/><div className="art-card"><span>Today’s idea</span><b>Turn your weekend offer into a WhatsApp card.</b><ArrowRight/></div></div></section>
    <section className="quick-section"><div className="section-title-row"><div><h2>Start with a goal</h2><p>No blank prompt required.</p></div><Link to="/create" className="text-link">Full design brief <ArrowRight/></Link></div><div className="quick-grid">{quick.map(([label,type,channel,Icon,color])=><Link key={label} to={label==='Brand kit'?'/brand-kits':`/create?type=${encodeURIComponent(type)}&channel=${encodeURIComponent(channel)}`} className="quick-card"><span className={`quick-icon ${color}`}><Icon/></span><div><b>Create a {label.toLowerCase()}</b><small>{label==='Brand kit'?'Save your visual foundation':`Guided ${channel} brief`}</small></div><ArrowRight/></Link>)}</div></section>
    <section><div className="section-title-row"><div><h2>Recent projects</h2><p>Pick up where you left off.</p></div><Link to="/projects" className="text-link">View all <ArrowRight/></Link></div><div className="project-grid">{data.projects.map(p=><ProjectCard project={p} key={p.id}/>)}</div></section>
    <section className="dashboard-lower"><div><div className="section-title-row"><div><h2>Recommended near you</h2><p>Useful starting points for {user.country}.</p></div><Link to="/templates" className="text-link">All templates <ArrowRight/></Link></div><div className="mini-template-list">{data.templates.slice(0,3).map(t=><TemplateMini key={t.id} template={t}/>)}</div></div><aside className="usage-card"><div className="usage-top"><span><Zap/></span><div><small>Demo balance</small><b>{user.credits} credits</b></div></div><div className="credit-bar"><i style={{width:`${Math.min(user.credits,100)}%`}}/></div><p>Enough for <b>{Math.floor(user.credits/6)} full generations</b> or {user.credits} refinements.</p><Link to="/credits" className="button button-soft button-wide">View usage <ArrowRight/></Link><div className="usage-note">Generation = 6 credits · refinement = 1</div></aside></section>
  </main>;
}

function ProjectCard({ project }) {
  const preview = { variant: project.visual_variant || 'clean', headline: project.headline || project.title, cta: 'View direction', business: project.title, channel: project.channel, palette: project.palette?.length ? project.palette : ['#153F3B','#F7F2E8','#D9A85D'] };
  return <Link to={`/projects/${project.id}`} className="project-card"><div className="project-preview"><DesignPreview data={preview} compact/><span className={`status ${project.status}`}>{project.status}</span></div><div className="project-info"><div><h3>{project.title}</h3><p>{project.market} · {project.channel}</p></div><MoreHorizontal/></div><div className="project-meta"><span>{project.direction || 'Brief ready'}</span><span>{formatDate(project.updated_at)}</span></div></Link>;
}

function TemplateMini({ template }) { return <Link to={`/create?template=${template.id}`} className="template-mini"><div className="template-mini-art" style={{'--accent':template.accent}}><span>{template.badge}</span><b>{template.name.split(' ').slice(0,2).join(' ')}</b></div><div><b>{template.name}</b><span>{template.channel} · {template.markets}</span></div><ArrowRight/></Link>; }

const wizardSteps = [
  { key:'market', title:'Where are your customers?', hint:'We’ll tune examples, language cues, and channel advice for your market.' },
  { key:'businessType', title:'What kind of business is this for?', hint:'Choose the closest match. You can add the specifics later.' },
  { key:'designType', title:'What do you want to make?', hint:'Think about the job the design needs to do.' },
  { key:'channel', title:'Where will people see it?', hint:'We’ll use the right format and message hierarchy for that channel.' },
  { key:'style', title:'How should it feel?', hint:'No design terms—just choose the impression you want to leave.' },
  { key:'details', title:'Add the details that matter', hint:'A little context goes a long way. We’ll handle the structure.' }
];
const markets = ['🇲🇾 Malaysia','🇸🇬 Singapore','🇮🇩 Indonesia','🇹🇭 Thailand','🇻🇳 Vietnam','🇵🇭 Philippines','🇧🇳 Brunei','🇰🇭 Cambodia','🇱🇦 Laos','🇲🇲 Myanmar','🇹🇱 Timor-Leste'];
const businesses = ['Kopitiam / cafe','Nasi lemak shop','Dental clinic','Tuition centre','Beauty salon','Phone repair shop','Gym','Small e-commerce seller','Student startup','Event organizer','Travel / tour business','Other local business'];
const designTypes = [['Social post','Catch attention in the feed',Instagram],['Event poster','Make details easy to scan',FileImage],['Product banner','Show the offer fast',Store],['Landing page','Explain and convert',LayoutTemplate],['Brand kit','Build a consistent look',Palette],['Promo card','Easy to share directly',MessageCircle],['App / web mockup','Explore a product idea',Grid2X2],['Menu board','Help customers choose',BookOpen]];
const channels = ['WhatsApp','Instagram','TikTok','Facebook','Shopee','Lazada','Website landing page','Printed poster','Business card','Menu board'];
const styles = [['Clean & trustworthy','Calm, clear, credible','#d5eee7'],['Bold & energetic','High contrast, offer first','#ffd5c8'],['Warm & welcoming','Friendly, familiar, human','#f7deb0'],['Premium & refined','Quiet confidence, polished','#ded7ed'],['Playful & youthful','Bright, expressive, social','#dff4a8'],['Festive & joyful','Celebratory, rich, lively','#f4c6d3']];
const languages = ['English','Bahasa Malaysia','Bahasa Indonesia','中文','Thai','Vietnamese','Filipino'];

function Wizard() {
  const [search] = useSearchParams();
  const navigate = useNavigate(); const notify = useToast();
  const [step, setStep] = useState(0); const [busy,setBusy]=useState(false);
  const [form,setForm]=useState({ market:'',businessType:'',designType:search.get('type')||'',channel:search.get('channel')||'',style:'',language:'English',details:'',projectName:'' });
  const key=wizardSteps[step].key;
  const selected = key==='details' ? Boolean(form.details.trim()) : Boolean(form[key]);
  const choose = value => setForm({...form,[key]:key==='market' ? value.replace(/^\S+\s/,'') : value});
  const next = async () => { if (!selected) return; if(step<wizardSteps.length-1) return setStep(step+1); setBusy(true); try { const p=await api('/briefs',{method:'POST',body:JSON.stringify(form)}); navigate(`/projects/${p.id}?generate=1`); } catch(err){notify(err.message,'error');} finally{setBusy(false);} };
  return <main className="wizard-page"><div className="wizard-top"><Link to="/dashboard" className="icon-button"><X/></Link><div className="wizard-progress"><div className="wizard-progress-label"><span>Design brief</span><b>{step+1} of {wizardSteps.length}</b></div><div className="progress-track"><i style={{width:`${((step+1)/wizardSteps.length)*100}%`}}/></div></div><div className="cost-note"><Coins/> 6 credits to generate</div></div><div className="wizard-body"><aside className="wizard-summary"><div><span className="eyebrow">Your brief so far</span><h3>{form.projectName||form.businessType||'Untitled design'}</h3></div><div className="summary-list"><Summary icon="🌏" label="Market" value={form.market}/><Summary icon="🏪" label="Business" value={form.businessType}/><Summary icon="✦" label="Goal" value={form.designType}/><Summary icon="◫" label="Channel" value={form.channel}/><Summary icon="☺" label="Feeling" value={form.style}/></div><div className="summary-help"><Lightbulb/><p>You can change any answer before generation by stepping back.</p></div></aside><section className="wizard-content"><button className="wizard-back" onClick={()=>step?setStep(step-1):navigate('/dashboard')}><ArrowLeft/> {step?'Back':'Dashboard'}</button><div className="wizard-title"><span className="step-number">0{step+1}</span><h1>{wizardSteps[step].title}</h1><p>{wizardSteps[step].hint}</p></div><div className={`option-area options-${key}`}>
    {key==='market'&&<div className="market-options">{markets.map(x=><button className={form.market===x.replace(/^\S+\s/,'')?'selected':''} onClick={()=>choose(x)} key={x}><span>{x.split(' ')[0]}</span>{x.replace(/^\S+\s/,'')}{form.market===x.replace(/^\S+\s/,'')&&<Check/>}</button>)}</div>}
    {key==='businessType'&&<div className="business-options">{businesses.map((x,i)=><button className={form.businessType===x?'selected':''} onClick={()=>choose(x)} key={x}><span>{['☕','🍚','🦷','📚','✨','📱','🏋️','📦','🚀','🎟️','🌴','🏪'][i]}</span>{x}<Check/></button>)}</div>}
    {key==='designType'&&<div className="goal-options">{designTypes.map(([x,h,Icon])=><button className={form.designType===x?'selected':''} onClick={()=>choose(x)} key={x}><span><Icon/></span><div><b>{x}</b><small>{h}</small></div><Check/></button>)}</div>}
    {key==='channel'&&<div className="channel-options">{channels.map(x=><button className={form.channel===x?'selected':''} onClick={()=>choose(x)} key={x}><ChannelIcon name={x}/><span>{x}</span><Check/></button>)}</div>}
    {key==='style'&&<div className="style-options">{styles.map(([x,h,c])=><button className={form.style===x?'selected':''} style={{'--style':c}} onClick={()=>choose(x)} key={x}><span className="style-swatch"><i/><i/><i/></span><div><b>{x}</b><small>{h}</small></div><Check/></button>)}</div>}
    {key==='details'&&<div className="details-form"><label>Project name <span>Optional</span><input placeholder="e.g. Murni Kopitiam lunch promo" value={form.projectName} onChange={e=>setForm({...form,projectName:e.target.value})}/></label><label>Language for the design<select value={form.language} onChange={e=>setForm({...form,language:e.target.value})}>{languages.map(x=><option key={x}>{x}</option>)}</select></label><label className="details-wide">What should people know? <span>Offer, audience, date, product, or must-have wording</span><textarea rows="5" placeholder="e.g. Promote our weekday nasi lemak breakfast set for RM8.90. Available 7–11am, aimed at nearby office workers. Include our WhatsApp number and make the price easy to see." value={form.details} onChange={e=>setForm({...form,details:e.target.value})}/><small>{form.details.length}/500 · Plain language is perfect.</small></label><div className="prompt-help"><Sparkles/><div><b>A strong brief usually includes</b><span>What you offer · Who it’s for · What action they should take</span></div></div></div>}
  </div><div className="wizard-footer"><span>{key==='details'?'Your answers stay editable until generation.':'Choose one answer to continue.'}</span><button className="button button-dark button-lg" disabled={!selected||busy} onClick={next}>{step===wizardSteps.length-1?(busy?<><RefreshCw className="spin"/> Preparing…</>:<>Generate 3 directions <Sparkles/></>):<>Continue <ArrowRight/></>}</button></div></section></div></main>;
}

function Summary({icon,label,value}) { return <div className={value?'filled':''}><span>{icon}</span><div><small>{label}</small><b>{value||'Not chosen yet'}</b></div>{value&&<Check/>}</div>; }
function ChannelIcon({name}) { const I=name==='WhatsApp'?MessageCircle:name==='Instagram'?Instagram:name==='Facebook'?Facebook:name.includes('Website')?LayoutTemplate:name==='Printed poster'?FileImage:name==='Shopee'||name==='Lazada'?Store:Grid2X2; return <I/>; }

function Generator() {
  const { id }=useParams(); const [search]=useSearchParams(); const {setUser}=useAuth(); const notify=useToast(); const navigate=useNavigate();
  const [project,setProject]=useState(null); const [selected,setSelected]=useState(null); const [busy,setBusy]=useState(false); const [prompt,setPrompt]=useState('');
  const load=()=>api(`/projects/${id}`).then(p=>{setProject(p);setSelected(s=>s||p.generations.find(g=>g.id===p.selected_generation_id)||p.generations[0]||null);});
  useEffect(()=>{ (async()=>{ try { const p=await api(`/projects/${id}`); if(search.get('generate')==='1'&&!p.generations.length){setBusy(true);const d=await api(`/projects/${id}/generate`,{method:'POST'});setUser(d.user);setProject(d.project);setSelected(d.project.generations[0]);notify('Three design directions are ready.');}else{setProject(p);setSelected(p.generations.find(g=>g.id===p.selected_generation_id)||p.generations[0]||null);} } catch(e){notify(e.message,'error');} finally{setBusy(false);} })(); },[id]);
  const refine=async instruction=>{const text=(instruction||prompt).trim();if(!text||!selected)return;setBusy(true);try{const d=await api(`/generations/${selected.id}/refine`,{method:'POST',body:JSON.stringify({instruction:text})});setUser(d.user);setSelected({...d.generation,refinements:[d.refinement,...(selected.refinements||[])]});setProject(p=>({...p,generations:p.generations.map(g=>g.id===selected.id?{...d.generation,refinements:[d.refinement,...(g.refinements||[])]}:g)}));setPrompt('');notify('Direction refined — 1 credit used.');}catch(e){notify(e.message,'error');}finally{setBusy(false);}};
  const save=async()=>{try{await api(`/generations/${selected.id}/save`,{method:'POST'});setProject({...project,status:'saved',selected_generation_id:selected.id});notify('Design saved to your project library.');}catch(e){notify(e.message,'error');}};
  const duplicate=async()=>{try{const d=await api(`/projects/${id}/duplicate`,{method:'POST'});notify('Project duplicated.');navigate(`/projects/${d.id}`);}catch(e){notify(e.message,'error');}};
  const exportMock=()=>{const spec=`KaryaKita MVP design spec\n\nProject: ${project.title}\nDirection: ${selected.direction}\nHeadline: ${selected.headline}\nCTA: ${selected.cta}\nPalette: ${selected.palette.join(', ')}\nFont mood: ${selected.font_mood}\nSize: ${selected.size_label}\n\nNote: This is a structured mock export, not a production-ready image.`;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([spec],{type:'text/plain'}));a.download=`${project.title.replace(/[^a-z0-9]+/gi,'-').toLowerCase()}-mock-spec.txt`;a.click();URL.revokeObjectURL(a.href);notify('Mock design spec exported.');};
  if(!project||busy&&!project)return <LoadingScreen label="Creating three directions…" sub="Applying your market, channel, and business context."/>;
  if(!selected)return <main className="page empty-state"><Sparkles/><h1>Your brief is ready</h1><p>Generate three visual directions for 6 demo credits.</p><button className="button button-dark" onClick={async()=>{setBusy(true);const d=await api(`/projects/${id}/generate`,{method:'POST'});setProject(d.project);setSelected(d.project.generations[0]);setUser(d.user);setBusy(false);}}>Generate directions</button></main>;
  const suggestions=['Make it more premium','Make it more local','Better for WhatsApp','Bahasa Malaysia tone','More Gen Z','Less crowded'];
  return <main className="generator-page"><header className="generator-header"><div><Link to="/projects"><ArrowLeft/></Link><div><span>{project.market} · {project.channel}</span><h1>{project.title}</h1></div></div><div className="generator-actions"><button className="button button-soft" onClick={duplicate}><Copy/> Duplicate</button><button className="button button-soft" onClick={exportMock}><Download/> Export mock</button><button className="button button-dark" onClick={save}><Save/> {project.selected_generation_id===selected.id?'Saved':'Save design'}</button></div></header><div className="generator-layout"><aside className="directions-panel"><div><span className="eyebrow">3 directions</span><p>Choose a starting point. You can refine any direction.</p></div>{project.generations.map((g,i)=><button className={`direction-row ${selected.id===g.id?'selected':''}`} onClick={()=>setSelected(g)} key={g.id}><div className="direction-thumb"><DesignPreview data={{...g,business:project.title,channel:project.channel}} compact/></div><div><small>Direction {i+1}</small><b>{g.direction}</b><span>{g.revision?`${g.revision} refinement${g.revision>1?'s':''}`:'Original'}</span></div>{selected.id===g.id&&<BadgeCheck/>}</button>)}<div className="mvp-callout"><Sparkles/><div><b>Simulated generation</b><p>This MVP builds structured HTML/CSS concepts. A production version would connect an image or design model.</p></div></div></aside><section className="design-stage"><div className="stage-toolbar"><div><span className="live-dot"/> Live mock preview</div><span>{selected.size_label}</span><button className="icon-button"><MoreHorizontal/></button></div><div className={`large-preview preview-${project.design_type.toLowerCase().replace(/\s+/g,'-')}`}><DesignPreview data={{...selected,business:project.title,channel:project.channel,details:project.details}}/></div><div className="preview-caption"><span>Concept preview · text and layout are editable through refinements</span><span>Revision {selected.revision}</span></div></section><aside className="refine-panel"><div className="refine-heading"><div className="step-icon mint"><WandSparkles/></div><div><h2>Refine this direction</h2><p>Ask in everyday language.</p></div></div><div className="suggestion-chips">{suggestions.map(x=><button key={x} disabled={busy} onClick={()=>refine(x)}>{x}<Plus/></button>)}</div><div className="refine-input"><textarea value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="e.g. Make the headline shorter and the offer feel more festive" rows="4"/><div><span><Coins/> 1 credit</span><button className="button button-dark" disabled={!prompt.trim()||busy} onClick={()=>refine()}>{busy?<RefreshCw className="spin"/>:<Send/>} Refine</button></div></div><div className="design-notes"><h3>Why this works</h3><p>{selected.rationale}</p><dl><div><dt>Headline</dt><dd>{selected.headline}</dd></div><div><dt>Call to action</dt><dd>{selected.cta}</dd></div><div><dt>Font mood</dt><dd>{selected.font_mood}</dd></div><div><dt>Palette</dt><dd className="palette-row">{selected.palette.map(c=><i key={c} style={{background:c}} title={c}/>)}</dd></div></dl></div>{selected.refinements?.length>0&&<div className="history"><h3>Refinement history</h3>{selected.refinements.map(r=><div key={r.id}><RefreshCw/><p><b>{r.instruction}</b><span>{r.result_note}</span></p></div>)}</div>}</aside></div></main>;
}

function DesignPreview({data,compact=false}) {
  const palette=data.palette?.length?data.palette:['#153F3B','#F7F2E8','#D9A85D']; const variant=data.variant||data.visual_variant||'clean';
  return <div className={`design-preview ${variant} ${compact?'compact':''}`} style={{'--p1':palette[0],'--p2':palette[1],'--p3':palette[2]}}><div className="preview-noise"/><div className="preview-brand"><span className="preview-logo">{(data.business||'KK').split(/\s+/).map(x=>x[0]).join('').slice(0,2)}</span><b>{data.business||'Your business'}</b></div><div className="preview-shape shape-one"/><div className="preview-shape shape-two"/><div className="preview-photo"><span>{variant==='warm'?'☕':variant==='bold'?'✦':'✺'}</span></div><div className="preview-copy"><small>{data.channel||'Your channel'} · made for here</small><h3>{data.headline||'Your idea, ready to share.'}</h3>{!compact&&<p>{data.details?.slice(0,80)||'A practical design direction with a clear message and one easy next step.'}</p>}<span className="fake-cta">{data.cta||'Learn more'} <ArrowRight/></span></div><div className="preview-local">SEA / 2026</div></div>;
}

function Projects() {
  const [projects,setProjects]=useState(null); const [filters,setFilters]=useState({market:'All',channel:'All',designType:'All',status:'All'}); const [search,setSearch]=useState('');
  useEffect(()=>{const q=new URLSearchParams(filters).toString();api(`/projects?${q}`).then(setProjects);},[filters]);
  const visible=(projects||[]).filter(p=>p.title.toLowerCase().includes(search.toLowerCase()));
  return <main className="page"><PageHeader eyebrow="Project library" title="Everything you’ve made" subtitle="Saved directions, working drafts, and previous generations in one place." action={<Link to="/create" className="button button-dark"><Plus/> New design</Link>}/><div className="library-toolbar"><div className="search-field"><Search/><input placeholder="Search projects" value={search} onChange={e=>setSearch(e.target.value)}/></div><div className="filter-row"><Filter label="Market" value={filters.market} values={['All','Malaysia','Singapore','Indonesia','Philippines']} change={v=>setFilters({...filters,market:v})}/><Filter label="Channel" value={filters.channel} values={['All','WhatsApp','Instagram','Facebook','Shopee','Website landing page']} change={v=>setFilters({...filters,channel:v})}/><Filter label="Status" value={filters.status} values={['All','saved','generated','draft']} change={v=>setFilters({...filters,status:v})}/></div></div>{!projects?<LoadingScreen label="Loading your library…"/>:visible.length?<div className="project-grid library-grid">{visible.map(p=><ProjectCard project={p} key={p.id}/>)}</div>:<div className="empty-state"><FolderKanban/><h2>No projects match those filters</h2><p>Try a different filter or start a fresh brief.</p><Link to="/create" className="button button-dark">Create a design</Link></div>}</main>;
}
function Filter({label,value,values,change}) { return <label className="select-filter"><span>{label}</span><select value={value} onChange={e=>change(e.target.value)}>{values.map(x=><option key={x}>{x}</option>)}</select><ChevronDown/></label>; }

function Templates() {
  const [templates,setTemplates]=useState(null); const [category,setCategory]=useState('All'); const cats=['All','Festive','E-commerce','Food & beverage','Education','Healthcare','Beauty','Startup'];
  useEffect(()=>{api(`/templates?category=${encodeURIComponent(category)}`).then(setTemplates);},[category]);
  return <main className="page templates-page"><PageHeader eyebrow="Template library" title="Local moments, ready to shape" subtitle="SEA-aware starting points for everyday campaigns and the big dates on your calendar." action={<Link to="/create" className="button button-dark"><Sparkles/> Start from scratch</Link>}/><div className="category-tabs">{cats.map(x=><button className={x===category?'active':''} onClick={()=>setCategory(x)} key={x}>{x}</button>)}</div>{!templates?<LoadingScreen label="Curating local templates…"/>:<div className="template-grid">{templates.map(t=><article className="template-card" key={t.id}><div className="template-art" style={{'--accent':t.accent}}><span className="template-badge">{t.badge}</span><div className="template-art-shape"/><small>{t.channel}</small><h3>{t.name}</h3><span className="fake-cta">Use this idea <ArrowRight/></span></div><div className="template-info"><div><span>{t.category}</span><h3>{t.name}</h3><p>{t.description}</p></div><div className="template-tags"><span>{t.markets}</span><span>{t.language}</span></div><Link to={`/create?template=${t.id}&channel=${encodeURIComponent(t.channel)}`} className="button button-soft button-wide">Use template <ArrowRight/></Link></div></article>)}</div>}</main>;
}

function BrandKits() {
  const [kits,setKits]=useState(null); const [show,setShow]=useState(false); const notify=useToast();
  const [form,setForm]=useState({name:'',initials:'',colors:['#173F3A','#F4C86A','#FFF8EA'],tone:'Warm, clear, trustworthy',targetCustomers:'',platforms:['WhatsApp','Instagram'],promptStyle:''});
  useEffect(()=>{api('/brand-kits').then(setKits);},[]);
  const submit=async e=>{e.preventDefault();try{const kit=await api('/brand-kits',{method:'POST',body:JSON.stringify(form)});setKits([kit,...kits]);setShow(false);notify('Brand kit saved.');}catch(err){notify(err.message,'error');}};
  return <main className="page brand-page"><PageHeader eyebrow="Brand kits" title="Keep every design feeling like you" subtitle="Save the simple ingredients KaryaKita should reuse across your projects." action={<button className="button button-dark" onClick={()=>setShow(true)}><Plus/> New brand kit</button>}/><div className="brand-intro"><div className="brand-intro-icon"><Palette/></div><div><h2>A small kit makes a big difference.</h2><p>Add your colours, audience, tone, and preferred channels once. Future briefs can start closer to your brand.</p></div><span>Coming next: apply a kit directly during generation</span></div>{!kits?<LoadingScreen label="Loading your brand kits…"/>:<div className="brand-kit-grid">{kits.map(k=><article className="brand-kit-card" key={k.id}><div className="kit-visual" style={{background:`linear-gradient(135deg,${k.colors[0]},${k.colors[1]})`}}><span style={{background:k.colors[2]||'#fff',color:k.colors[0]}}>{k.initials}</span><div>{k.colors.map(c=><i key={c} style={{background:c}}/>)}</div></div><div className="kit-content"><span className="eyebrow">Brand foundation</span><h2>{k.name}</h2><p>{k.tone}</p><dl><div><dt>For</dt><dd>{k.target_customers||'Everyday local customers'}</dd></div><div><dt>Channels</dt><dd>{Array.isArray(k.platforms)?k.platforms.join(' · '):k.platforms}</dd></div><div><dt>Saved style</dt><dd>{k.prompt_style||'No saved prompt style yet'}</dd></div></dl><button className="button button-soft button-wide" onClick={()=>notify('Brand kit is ready for your next design brief.')}>Use in a new design <ArrowRight/></button></div></article>)}</div>}{show&&<div className="modal-backdrop"><form className="modal brand-modal" onSubmit={submit}><div className="modal-head"><div><span className="eyebrow">New foundation</span><h2>Create a brand kit</h2></div><button type="button" className="icon-button" onClick={()=>setShow(false)}><X/></button></div><div className="modal-grid"><label>Business name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="e.g. Murni Kopitiam"/></label><label>Logo initials<input maxLength="3" value={form.initials} onChange={e=>setForm({...form,initials:e.target.value.toUpperCase()})} placeholder="MK"/></label><label className="modal-wide">Brand colours<div className="color-inputs">{form.colors.map((c,i)=><input type="color" value={c} key={i} onChange={e=>{const colors=[...form.colors];colors[i]=e.target.value;setForm({...form,colors});}}/>)}</div></label><label className="modal-wide">Tone of voice<input required value={form.tone} onChange={e=>setForm({...form,tone:e.target.value})}/></label><label className="modal-wide">Target customers<input value={form.targetCustomers} onChange={e=>setForm({...form,targetCustomers:e.target.value})} placeholder="e.g. Nearby office workers and young families"/></label><label className="modal-wide">Preferred design style<textarea value={form.promptStyle} onChange={e=>setForm({...form,promptStyle:e.target.value})} placeholder="e.g. Warm natural light, simple bilingual headlines, generous food close-ups"/></label></div><button className="button button-dark button-wide button-lg">Save brand kit <ArrowRight/></button></form></div>}</main>;
}

function Credits() {
  const {setUser}=useAuth(); const [data,setData]=useState(null); useEffect(()=>{api('/usage').then(d=>{setData(d);setUser(d.user);});},[]);
  if(!data)return <LoadingScreen label="Checking your usage…"/>;
  return <main className="page credits-page"><PageHeader eyebrow="Credits & usage" title="Simple, visible, predictable" subtitle="This demo uses credits to model generation costs. There is no real billing."/><section className="credit-hero"><div><span className="eyebrow light">Current demo balance</span><strong>{data.user.credits}</strong><b>credits available</b><p>Enough for {Math.floor(data.user.credits/6)} complete three-direction generations.</p></div><div className="credit-rings"><span>{data.user.credits}</span></div><aside><div><WandSparkles/><span><b>6 credits</b>Generate 3 directions</span></div><div><RefreshCw/><span><b>1 credit</b>Refine a direction</span></div><small>Credits are local demo data and have no monetary value.</small></aside></section><div className="stat-grid"><div><span><Zap/></span><div><b>{data.summary.spent}</b><small>Credits used</small></div></div><div><span><Grid2X2/></span><div><b>{data.summary.generations}</b><small>Generation sessions</small></div></div><div><span><RefreshCw/></span><div><b>{data.summary.refinements}</b><small>Refinements</small></div></div></div><section className="usage-history"><div className="section-title-row"><div><h2>Usage history</h2><p>Every credit change, in plain language.</p></div></div><div className="usage-table"><div className="usage-table-head"><span>Activity</span><span>Note</span><span>Date</span><span>Credits</span></div>{data.logs.map(log=><div className="usage-table-row" key={log.id}><span className={`log-icon ${log.credits>0?'positive':''}`}>{log.credits>0?<Plus/>:log.action==='Refinement'?<RefreshCw/>:<Sparkles/>}<b>{log.action}</b></span><span>{log.note}</span><span>{formatDate(log.created_at)}</span><strong className={log.credits>0?'positive':''}>{log.credits>0?'+':''}{log.credits}</strong></div>)}</div></section></main>;
}

function LoadingScreen({label,sub}) { return <div className="loading-screen"><div className="loading-mark"><span/><span/><span/></div><b>{label}</b>{sub&&<p>{sub}</p>}</div>; }

export default App;
