'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Activity, AlertTriangle, ArrowUpRight, Bell, BriefcaseBusiness, CheckCircle2,
  ChevronRight, CircleHelp, Command, FileCheck2, FolderOpen, LayoutDashboard,
  LockKeyhole, Menu, Search, Send, Settings, ShieldCheck, Sparkles, Workflow, X,
  Building2, Wallet, Globe2, BookOpen, Plus, Trash2
} from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';



const PIN_STORAGE_KEY = 'jarvis-device-pin-v1';
async function derivePinHash(pin: string, saltHex?: string) {
  const salt = saltHex ? Uint8Array.from(saltHex.match(/.{2}/g)!.map(byte => parseInt(byte, 16))) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 150000, hash: 'SHA-256' }, key, 256);
  const hash = Array.from(new Uint8Array(bits), byte => byte.toString(16).padStart(2, '0')).join('');
  return { salt: Array.from(salt, byte => byte.toString(16).padStart(2, '0')).join(''), hash };
}

type ModuleKey = 'Business HQ' | 'Financial Command' | 'Website Command' | 'Company Knowledge' | 'Approval Center';
type RecordItem = { id: string; module: ModuleKey; title: string; detail: string; status: string; createdAt: string };
const nav = [
  { label: 'Command Dashboard', icon: LayoutDashboard },
  { label: 'Business HQ', icon: Building2 },
  { label: 'Financial Command', icon: Wallet },
  { label: 'Website Command', icon: Globe2 },
  { label: 'Company Knowledge', icon: BookOpen },
  { label: 'Approval Center', icon: FileCheck2 }
] as const;
const modules: {key: ModuleKey; description: string; code: string; icon: typeof Building2; fields: string; placeholder: string}[] = [
  {key:'Business HQ',description:'Divisions, projects, priorities, and operating tasks',code:'HQ',icon:Building2,fields:'Company, division, project, task, or priority',placeholder:'Describe the project, task, owner, or next step…'},
  {key:'Financial Command',description:'Revenue, expenses, budgets, and targets',code:'$',icon:Wallet,fields:'Financial item or transaction note',placeholder:'Example: $250 software expense — planned, not paid'},
  {key:'Website Command',description:'Digital properties, domains, ownership, and site checks',code:'WEB',icon:Globe2,fields:'Website or digital property',placeholder:'Add site, domain, platform, registrar, or issue…'},
  {key:'Company Knowledge',description:'Approved operating notes and company reference material',code:'KB',icon:BookOpen,fields:'Knowledge title',placeholder:'Add company policy, process, or reference note…'},
  {key:'Approval Center',description:'Owner decisions and sensitive-action requests',code:'OK',icon:ShieldCheck,fields:'Action requiring your decision',placeholder:'Describe the exact action, scope, cost, and destination…'}
];

export default function Dashboard({ authConfigured = false, signedInEmail = '' }: { authConfigured?: boolean; signedInEmail?: string }) {
  const [active, setActive] = useState<string>('Command Dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandText, setCommandText] = useState('');
  const [query, setQuery] = useState('');
  const [records, setRecords] = useState<RecordItem[]>([]);
  const [title, setTitle] = useState('');
  const [detail, setDetail] = useState('');
  const [status, setStatus] = useState('Planned');
  const [pinMode, setPinMode] = useState<'loading' | 'setup' | 'unlock' | 'open'>('loading');
  const [pinInput, setPinInput] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [pinMessage, setPinMessage] = useState('Preparing your device lock…');
  const [notice, setNotice] = useState(authConfigured ? 'Signed-in workspace. Loading your owner-only cloud records.' : 'Supabase is not configured yet. This preview is open in local-only mode; add the project environment variables to enable owner sign-in.');
  const activeModule = modules.find(m => m.key === active);
  const filteredModules = useMemo(() => modules.filter(m => (m.key+' '+m.description).toLowerCase().includes(query.toLowerCase())), [query]);
  const moduleRecords = records.filter(r => r.module === active);
  useEffect(() => {
    if (!authConfigured) { setPinMode('open'); return; }
    try { setPinMode(window.localStorage.getItem(PIN_STORAGE_KEY) ? 'unlock' : 'setup'); }
    catch { setPinMessage('This browser could not access secure local storage. Please enable site storage and reload.'); setPinMode('setup'); }
  }, [authConfigured]);
  const submitPin = async () => {
    if (!/^\d{4}$/.test(pinInput)) { setPinMessage('Enter a four-digit PIN.'); return; }
    try {
      if (pinMode === 'setup') {
        if (pinInput !== pinConfirm) { setPinMessage('Those PINs do not match. Please enter them again.'); return; }
        const derived = await derivePinHash(pinInput);
        window.localStorage.setItem(PIN_STORAGE_KEY, JSON.stringify(derived));
        setPinInput(''); setPinConfirm(''); setPinMessage(''); setPinMode('open');
      } else if (pinMode === 'unlock') {
        const saved = JSON.parse(window.localStorage.getItem(PIN_STORAGE_KEY) || 'null') as { salt: string; hash: string } | null;
        if (!saved) { setPinMode('setup'); setPinMessage('Create a new device PIN to continue.'); return; }
        const derived = await derivePinHash(pinInput, saved.salt);
        if (derived.hash !== saved.hash) { setPinInput(''); setPinMessage('That PIN did not match. Try again.'); return; }
        setPinInput(''); setPinMessage(''); setPinMode('open');
      }
    } catch { setPinMessage('The device PIN could not be saved or checked. Please reload and try again.'); }
  };
  useEffect(() => {
    if (!authConfigured) {
      try { const saved = window.localStorage.getItem('jarvis-workspace-records-v1'); if (saved) setRecords(JSON.parse(saved) as RecordItem[]); } catch { setNotice('Local preview data could not be loaded.'); }
      return;
    }
    let cancelled = false;
    const loadCloudRecords = async () => {
      try {
        const supabase = createSupabaseBrowserClient();
        const { data, error } = await supabase.from('workspace_records')
          .select('id,module,title,detail,status,created_at')
          .order('created_at', { ascending: false });
        if (error) throw error;
        if (!cancelled) setRecords((data ?? []).map(row => ({
          id: row.id, module: row.module as ModuleKey, title: row.title, detail: row.detail,
          status: row.status, createdAt: row.created_at
        })));
      } catch {
        if (!cancelled) setNotice('Cloud records could not be loaded. Your saved records have not been changed.');
      }
    };
    void loadCloudRecords();
    return () => { cancelled = true; };
  }, [authConfigured]);
  useEffect(() => {
    if (!authConfigured) {
      try { window.localStorage.setItem('jarvis-workspace-records-v1', JSON.stringify(records)); } catch { /* Browser storage may be unavailable. */ }
    }
  }, [records, authConfigured]);
  const addRecord = async () => {
    if (!activeModule || !title.trim()) return;
    const cleanTitle = title.trim();
    const cleanDetail = detail.trim();
    if (authConfigured) {
      try {
        const supabase = createSupabaseBrowserClient();
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError || !user) throw new Error('Your JARVIS session could not be verified.');
        const { data, error } = await supabase.from('workspace_records')
          .insert({ owner_id: user.id, module: activeModule.key, title: cleanTitle, detail: cleanDetail, status })
          .select('id,module,title,detail,status,created_at').single();
        if (error) throw error;
        const item: RecordItem = { id: data.id, module: data.module as ModuleKey, title: data.title, detail: data.detail, status: data.status, createdAt: data.created_at };
        setRecords(prev => [item, ...prev]); setTitle(''); setDetail(''); setNotice('Saved securely to your JARVIS cloud workspace.');
      } catch {
        setNotice('Could not save this record to the cloud. Please try again; your existing records are unchanged.');
      }
      return;
    }
    const item: RecordItem = {id: crypto.randomUUID(),module:activeModule.key,title:cleanTitle,detail:cleanDetail,status,createdAt:new Date().toISOString()};
    setRecords(prev => [item,...prev]); setTitle(''); setDetail(''); setNotice('Saved in this browser preview only.');
  };
  const deleteRecord = async (id:string) => {
    if (authConfigured) {
      try {
        const supabase = createSupabaseBrowserClient();
        const { data, error } = await supabase.from('workspace_records').delete().eq('id', id).select('id');
        if (error || !data?.length) throw error ?? new Error('Record was not found.');
        setRecords(prev => prev.filter(r => r.id !== id)); setNotice('Cloud record deleted.');
      } catch {
        setNotice('Could not delete this cloud record. Please try again.');
      }
      return;
    }
    setRecords(prev => prev.filter(r => r.id !== id));
  };
  const submitCommand = () => {
    if (!commandText.trim()) return;
    setNotice('Command captured as a note. AI command execution and external integrations are not connected yet.');
    setCommandText('');
  };
  const choose = (label:string) => { setActive(label); setMobileOpen(false); };
  const count = (key:ModuleKey) => records.filter(r=>r.module===key).length;

  if (authConfigured && pinMode !== 'open') return <main className="auth-shell"><section className="auth-card"><div className="auth-mark"><LockKeyhole size={25}/></div><div className="auth-eyebrow">JARVIS · DEVICE QUICK UNLOCK</div><h1>{pinMode === 'setup' ? 'CREATE YOUR PIN' : pinMode === 'unlock' ? 'WELCOME BACK' : 'SECURING SESSION'}</h1><p className="auth-subtitle">Command Center</p><p className="auth-copy">{pinMode === 'setup' ? 'Create a four-digit PIN for quick access on this device. Your email verification remains your account sign-in.' : pinMode === 'unlock' ? 'Enter your four-digit device PIN to unlock your JARVIS workspace.' : 'Please wait while JARVIS prepares your device lock.'}</p>{pinMode !== 'loading' && <form className="auth-form" onSubmit={event => { event.preventDefault(); void submitPin(); }}><label htmlFor="jarvis-pin">{pinMode === 'setup' ? 'Choose a four-digit PIN' : 'Four-digit PIN'}</label><input id="jarvis-pin" type="password" inputMode="numeric" autoComplete="off" pattern="[0-9]*" maxLength={4} value={pinInput} onChange={event => setPinInput(event.target.value.replace(/\D/g, '').slice(0,4))} placeholder="••••" required/>{pinMode === 'setup' && <><label htmlFor="jarvis-pin-confirm">Confirm your PIN</label><input id="jarvis-pin-confirm" type="password" inputMode="numeric" autoComplete="off" pattern="[0-9]*" maxLength={4} value={pinConfirm} onChange={event => setPinConfirm(event.target.value.replace(/\\D/g, '').slice(0,4))} placeholder="••••" required/></>}<button type="submit" disabled={pinInput.length !== 4 || (pinMode === 'setup' && pinConfirm.length !== 4)}>{pinMode === 'setup' ? 'Save my PIN' : 'Unlock JARVIS'}</button></form>}<p className="auth-message" role="status">{pinMessage}</p><p className="auth-back">This PIN is a convenience lock for this browser, not a replacement for email account verification. Use a PIN you do not use elsewhere.</p></section></main>;

  return <main className="shell">
    <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
      <div className="brand"><div className="brand-mark"><Command size={21}/></div><div><strong>JARVIS</strong><span>COMMAND CENTER</span></div><button className="mobile-close icon-button" onClick={()=>setMobileOpen(false)} aria-label="Close menu"><X/></button></div>
      <div className="workspace-label">OPERATING SYSTEM</div>
      <nav>{nav.map(item=>{const Icon=item.icon;return <button key={item.label} className={`nav-item ${active===item.label?'selected':''}`} onClick={()=>choose(item.label)}><Icon size={18}/><span>{item.label}</span>{active===item.label&&<span className="nav-dot"/>}</button>;})}</nav>
      <div className="sidebar-bottom"><div className="secure-card"><LockKeyhole size={17}/><div><b>Owner-controlled workspace</b><span>{authConfigured ? 'Cloud storage connected' : 'Email sign-in pending'}</span></div></div><button className="nav-item" onClick={()=>setNotice('Security setup is pending Supabase project configuration and authentication testing.')}><Settings size={18}/>Settings & Security</button><div className="profile"><div className="avatar">A</div><div><b>{signedInEmail || 'Workspace owner'}</b><span>{authConfigured ? 'Authenticated · cloud records' : 'Development preview'}</span></div>{authConfigured ? <form action="/auth/signout" method="post"><button className="signout-button" type="submit">Sign out</button></form> : <ChevronRight size={16}/>}</div></div>
    </aside>
    {mobileOpen&&<button className="scrim" onClick={()=>setMobileOpen(false)} aria-label="Close navigation"/>}
    <section className="main-area">
      <header className="topbar"><button className="icon-button mobile-menu" onClick={()=>setMobileOpen(true)} aria-label="Open menu"><Menu/></button><div className="breadcrumb">JARVIS <ChevronRight size={14}/><b>{active}</b></div><div className="top-actions"><span className="system-status"><i/> DEVELOPMENT BUILD</span><button className="icon-button" aria-label="Help" onClick={()=>setNotice('JARVIS is being built in stages. Browser-saved records are local to this device.') }><CircleHelp size={18}/></button><button className="icon-button" aria-label="Notifications" onClick={()=>choose('Approval Center')}><Bell size={18}/></button></div></header>
      <div className="content">
        <div className="welcome-row"><div><div className="eyebrow"><Sparkles size={14}/> PERSONAL COMMAND ENVIRONMENT</div><h1>{active==='Command Dashboard'?'Good evening.':active}</h1><p className="muted">{active==='Command Dashboard'?'Your business command overview.':activeModule?.description}</p></div><div className="date-chip"><Activity size={16}/> Phase 1 · Core systems</div></div>
        <div className="notice"><AlertTriangle size={17}/><span>{notice}</span></div>
        {active==='Command Dashboard' ? <>
          <section className="assistant-panel"><div className="assistant-orb"><Command size={25}/></div><div className="assistant-copy"><div className="assistant-title">JARVIS <span>DEVELOPMENT BUILD</span></div><h2>What would you like to work on?</h2><p>Capture a command or open one of your five operating systems.</p></div><div className="command-box"><input value={commandText} onChange={e=>setCommandText(e.target.value)} onKeyDown={e=>e.key==='Enter'&&submitCommand()} placeholder="Type a command or note…" aria-label="Command input"/><button className="send-button" onClick={submitCommand} aria-label="Save command"><Send size={17}/></button></div></section>
          <div className="section-heading"><div><h2>Operating overview</h2><p className="muted">Records saved to your JARVIS workspace</p></div><span className="subtle-tag">{authConfigured ? 'CLOUD WORKSPACE' : 'LOCAL PREVIEW'}</span></div>
          <div className="stats-grid">{modules.slice(0,4).map(m=><button key={m.key} className="stat-card stat-click" onClick={()=>choose(m.key)}><div className="stat-icon blue"><m.icon/></div><span>{m.key}</span><strong>{count(m.key)}</strong><small>Saved records · Open module</small></button>)}</div>
          <section className="goal-panel">
            <div><div className="eyebrow">OWNER-DEFINED BUSINESS GOAL</div><h2>$400,000 annual revenue target</h2><p>Planning target only — not recorded revenue, profit, or cash.</p></div>
            <div className="goal-metrics"><div><strong>$33,333</strong><span>Monthly average target</span></div><div><strong>$7,692</strong><span>Weekly average target</span></div></div>
          </section>
          <div className="two-column"><section className="panel"><div className="panel-heading"><div><h2>Business divisions</h2><p className="muted">Planned company structure</p></div><button className="text-button" onClick={()=>choose('Business HQ')}>Open HQ <ArrowUpRight size={15}/></button></div>{['Starlight Dust Studios','West Valley Mobile Phlebotomy','Retail & E-Commerce','Starlight Learning','JARVIS Command Center'].map((d,i)=><div className="opportunity" key={d}><div className="opportunity-symbol">{['✦','◈','◇','✧','⌘'][i]}</div><div className="opportunity-main"><b>{d}</b><span>{i===0?'Creative services and Data & Analytics':i===1?'Subject to applicable licensing and compliance':i===2?'Online retail and store operations':i===3?'Educational content and learning resources':'Internal operating platform'}</span></div><small>Planned</small></div>)}<div className="panel-foot">Crowned by Grace Photography remains separate and excluded.</div></section>
          <section className="panel approval-panel"><div className="panel-heading"><div><h2>Approval Center</h2><p className="muted">You retain final authority</p></div><div className="approval-icon"><LockKeyhole size={18}/></div></div><div className="approval-empty"><div className="empty-check"><CheckCircle2 size={25}/></div><b>{count('Approval Center')} saved requests</b><p>Approval records entered in this development build are notes only. No external action can be executed from them.</p></div><button className="outline-button" onClick={()=>choose('Approval Center')}>Open approval center <ChevronRight size={15}/></button></section></div>
          <section className="modules-section"><div className="section-heading"><div><h2>Your five core systems</h2><p className="muted">Open a module to add and manage its working records</p></div><label className="module-search"><Search size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find a system…"/></label></div><div className="modules-grid">{filteredModules.map(m=><button className="module-card" key={m.key} onClick={()=>choose(m.key)}><span className="module-code">{m.code}</span><span className="module-text"><b>{m.key}</b><small>{m.description}</small></span><ArrowUpRight size={16}/></button>)}</div></section>
        </> : activeModule ? <>
          <section className="panel module-workspace"><div className="panel-heading"><div><div className="eyebrow">CORE OPERATING SYSTEM</div><h2>{activeModule.key}</h2><p className="muted">{activeModule.description}</p></div><div className="approval-icon"><activeModule.icon size={19}/></div></div>
            <div className="record-form"><label>{activeModule.fields}<input value={title} onChange={e=>setTitle(e.target.value)} placeholder={activeModule.fields}/></label><label>Details<textarea value={detail} onChange={e=>setDetail(e.target.value)} placeholder={activeModule.placeholder}/></label><div className="form-bottom"><label>Status<select value={status} onChange={e=>setStatus(e.target.value)}>{['Idea','Planned','In progress','Pending approval','Active / verified','Paused','Completed'].map(s=><option key={s}>{s}</option>)}</select></label><button className="primary-action" onClick={addRecord} disabled={!title.trim()}><Plus size={16}/> Add record</button></div></div>
          </section>
          <div className="section-heading records-heading"><div><h2>Saved records</h2><p className="muted">{moduleRecords.length} record{moduleRecords.length===1?'':'s'} · Stored in your JARVIS workspace</p></div><span className="subtle-tag">{authConfigured ? 'CLOUD SYNC' : 'LOCAL ONLY'}</span></div>
          <section className="panel records-list">{moduleRecords.length===0?<div className="approval-empty"><div className="empty-check"><FolderOpen size={22}/></div><b>No records yet</b><p>Add your first item above. It will be saved to your owner-only JARVIS cloud workspace when connected.</p></div>:moduleRecords.map(r=><article className="saved-record" key={r.id}><div className="record-copy"><b>{r.title}</b><p>{r.detail||'No additional details.'}</p><div className="record-meta"><span>{r.status}</span><span>{new Date(r.createdAt).toLocaleString()}</span></div></div><button className="delete-record" onClick={()=>deleteRecord(r.id)} aria-label={`Delete ${r.title}`}><Trash2 size={16}/></button></article>)}</section>
        </> : <section className="panel"><h2>Choose a system</h2><p className="muted">Select one of the core systems from the navigation.</p></section>}
        <footer><span>JARVIS COMMAND CENTER · DEVELOPMENT BUILD</span><span><LockKeyhole size={12}/> {authConfigured ? 'Signed in · Owner-only cloud records · No external actions enabled' : 'Local preview · No external actions enabled'}</span></footer>
      </div>
    </section>
  </main>;
}
