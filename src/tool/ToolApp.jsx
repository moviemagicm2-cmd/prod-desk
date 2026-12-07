import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Logo, useTheme } from '../site/Shell.jsx';
import { makeBlankProduction, makeSampleProduction } from './sample.js';
import { currentRevision, useProduction } from './store.jsx';
import { fontStack, scriptFonts } from './fonts.js';
import * as files from './files.js';
import { download, safeName, scriptToDoc, scriptToDocx, scriptToFountain, scriptToText } from './exporters.js';
import { parseScript, readScriptFile, SCRIPT_FILE_TYPES } from './script.js';
import { ask as askScreen } from './bus.js';
import { ConfirmModal, Icon, Modal } from './ui.jsx';
import ScriptScreen from './ScriptScreen.jsx';
import BreakdownScreen from './BreakdownScreen.jsx';
import ScheduleScreen from './ScheduleScreen.jsx';
import CallSheetScreen from './CallSheetScreen.jsx';
import ShotsScreen from './ShotsScreen.jsx';
import { CastScreen, CrewScreen, GearScreen, LocationsScreen } from './TablesScreens.jsx';

// The screens in the order a film is made: write it, prepare it, schedule it, shoot it.
const PHASES = [
  { id: 'dev', label: 'Development' },
  { id: 'prep', label: 'Pre-production' },
  { id: 'plan', label: 'Scheduling' },
  { id: 'shoot', label: 'Shoot' },
];
const SCREENS = [
  { id: 'script', phase: 'dev', label: 'Script', icon: 'script', view: ScriptScreen },
  { id: 'shots', phase: 'prep', label: 'Shot list', icon: 'shots', view: ShotsScreen },
  { id: 'breakdown', phase: 'prep', label: 'Breakdown', icon: 'breakdown', view: BreakdownScreen },
  { id: 'cast', phase: 'prep', label: 'Casting', icon: 'cast', view: CastScreen },
  { id: 'crew', phase: 'prep', label: 'Crew', icon: 'crew', view: CrewScreen },
  { id: 'locations', phase: 'prep', label: 'Locations', icon: 'locations', view: LocationsScreen },
  { id: 'gear', phase: 'prep', label: 'Gear', icon: 'gear', view: GearScreen },
  { id: 'schedule', phase: 'plan', label: 'Schedule', icon: 'schedule', view: ScheduleScreen },
  { id: 'callsheet', phase: 'shoot', label: 'Call sheet', icon: 'callsheet', view: CallSheetScreen },
];

function useHashScreen() {
  const read = () => (SCREENS.find((s) => s.id === window.location.hash.slice(1)) || SCREENS[0]).id;
  const [id, setId] = useState(read);
  useEffect(() => {
    const on = () => setId(read());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return [id, (next) => { window.location.hash = next; window.scrollTo(0, 0); }];
}

function ProductionDialog({ onClose }) {
  const { production, update } = useProduction();
  const field = (key, label) => (
    <label key={key}>{label}
      <input value={production.info[key] || ''} onChange={(e) => update((p) => { p.info[key] = e.target.value; })} />
    </label>
  );
  return (
    <Modal title="Production details" onClose={onClose}>
      <p className="t-hint">These appear on call sheets and printed breakdown sheets.</p>
      <div className="t-form-col">
        {field('title', 'Title')}
        {field('company', 'Production company')}
        {field('director', 'Director')}
        {field('producer', 'Producer')}
        {field('email', 'Office email')}
      </div>
      <div className="t-row end"><button className="t-btn primary" onClick={onClose}>Done</button></div>
    </Modal>
  );
}

export default function ToolApp() {
  const { production, replace } = useProduction();
  const [screenId, go] = useHashScreen();
  const [editInfo, setEditInfo] = useState(false);
  const [menu, setMenu] = useState(false);
  const [note, setNote] = useState('');
  const [ask, setAsk] = useState(null);
  const [gen, setGen] = useState(0); // goes up each time the whole production is swapped
  const [theme, toggleTheme] = useTheme();
  const fileRef = useRef(null);
  const scriptRef = useRef(null);
  const screen = SCREENS.find((s) => s.id === screenId);
  const View = screen.view;
  const stepNo = SCREENS.indexOf(screen) + 1;
  const prevScreen = SCREENS[stepNo - 2];
  const nextScreen = SCREENS[stepNo];

  useEffect(() => { document.title = `${production.info.title} · Prod Desk`; }, [production.info.title]);
  useEffect(() => { if (note) { const t = setTimeout(() => setNote(''), 4000); return () => clearTimeout(t); } return undefined; }, [note]);

  // ---- the file on disk this production is saved in ----
  const [file, setFile] = useState({ handle: null, name: '' });
  const [savedJson, setSavedJson] = useState(null); // what the file held after the last Save or Open
  const json = useMemo(() => JSON.stringify(production), [production]);
  const unsaved = savedJson !== json;
  useEffect(() => { files.recallHandle().then((h) => { if (h) setFile({ handle: h, name: h.name }); }); }, []);

  const afterSave = (r, how) => {
    if (!r) return;
    setFile({ handle: r.handle, name: r.name });
    setSavedJson(json);
    setNote(r.downloaded ? `Saved to your Downloads folder as "${r.name}".` : `${how} "${r.name}".`);
  };
  const fail = (err) => setNote(err && err.message ? err.message : 'That did not work.');
  const doSave = () => files.save(production, file.handle).then((r) => afterSave(r, 'Saved')).catch(fail);
  const doSaveAs = () => files.saveAs(production).then((r) => afterSave(r, 'Saved as')).catch(fail);
  const load = (data, name, handle) => {
    replace(data);
    setGen((g) => g + 1);
    setFile({ handle: handle || null, name });
    setSavedJson(null);
    setTimeout(() => setSavedJson('__opened__'), 0);
    setNote(`Opened "${name}".`);
  };
  const doOpen = () => files.open(fileRef.current).then((r) => { if (r) load(r.data, r.name, r.handle); }).catch(fail);
  // a production that was just opened counts as saved until it is changed
  useEffect(() => { if (savedJson === '__opened__') setSavedJson(json); }, [savedJson, json]);

  const onImport = async (e) => { // Open, in browsers without file windows
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    try { load(JSON.parse(await f.text()), f.name, null); } catch (err) { fail(new Error('That file is not a Prod Desk production.')); }
  };

  // ---- the script, in and out ----
  const onScriptFile = async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    try {
      const text = await readScriptFile(f);
      go('script');
      askScreen({ type: 'add-script', text, name: f.name.replace(/\.[^.]+$/, '') });
    } catch (err) { fail(err); }
  };
  const exportScript = (kind) => {
    const rev = currentRevision(production);
    const script = parseScript(rev.text);
    if (script.scenes.length === 0) { setNote('There is no script to export yet.'); return; }
    const title = script.title.title || production.info.title;
    const base = safeName(`${title} - ${rev.name}`);
    const f = scriptFonts(production);
    const fonts = { en: f.en.name, kn: f.kn.name };
    if (kind === 'txt') download(scriptToText(script, title), `${base}.txt`);
    if (kind === 'fountain') download(scriptToFountain(script, title), `${base}.fountain`);
    if (kind === 'docx') download(scriptToDocx(script, title, fonts), `${base}.docx`);
    if (kind === 'doc') download(scriptToDoc(script, title, fonts), `${base}.doc`);
    if (kind === 'pdf') { go('script'); askScreen({ type: 'print' }); return; }
    setNote(`Exported "${base}.${kind}" to your Downloads folder.`);
  };

  const confirmThen = (title, yes, run) => {
    if (!unsaved && file.name) { run(); return; }
    setAsk({ title, message: unsaved ? 'The production open now has changes that are not saved to a file. They are replaced.' : 'The production open now is replaced.', yes, run });
  };
  const fileItems = [
    ['New', '', () => confirmThen('Start an empty production?', 'Start empty', () => { replace(makeBlankProduction()); setGen((g) => g + 1); setFile({ handle: null, name: '' }); files.rememberHandle(null); setSavedJson(null); go('script'); setNote('Started an empty production. Write or import your script.'); })],
    ['Open…', 'Ctrl+O', () => confirmThen('Open another production?', 'Open', doOpen)],
    ['Save', 'Ctrl+S', doSave],
    ['Save as…', 'Ctrl+Shift+S', doSaveAs],
    null,
    ['Import a script…', '', () => scriptRef.current.click()],
    ['Export script as text (.txt)', '', () => exportScript('txt')],
    ['Export script as Word (.docx)', '', () => exportScript('docx')],
    ['Export script as old Word (.doc)', '', () => exportScript('doc')],
    ['Export script as PDF', '', () => exportScript('pdf')],
    ['Export script as Fountain', '', () => exportScript('fountain')],
    null,
    ['Load the sample film', '', () => confirmThen('Load the sample production?', 'Load sample', () => { replace(makeSampleProduction()); setGen((g) => g + 1); setFile({ handle: null, name: '' }); files.rememberHandle(null); setSavedJson(null); setNote('Sample production loaded.'); })],
  ];

  // Ctrl+S, Ctrl+Shift+S, Ctrl+O
  const keys = useRef({});
  keys.current = { doSave, doSaveAs, open: fileItems[1][2] };
  useEffect(() => {
    const on = (e) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === 's') { e.preventDefault(); (e.shiftKey ? keys.current.doSaveAs : keys.current.doSave)(); }
      if (k === 'o') { e.preventDefault(); keys.current.open(); }
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, []);
  useEffect(() => {
    if (!menu) return undefined;
    const close = (e) => { if (!e.target.closest('.t-file')) setMenu(false); };
    window.addEventListener('mousedown', close);
    return () => window.removeEventListener('mousedown', close);
  }, [menu]);

  return (
    <div className="tool" style={{ '--font-script': fontStack(production) }}>
      <div className="t-body">
        <header className="t-topbar">
          <Logo />
          <button className="t-prod" onClick={() => setEditInfo(true)} title="Edit production details"><b>{production.info.title}</b></button>
          <span className={`t-saved${unsaved ? ' no' : ''}`} title={file.name ? `File: ${file.name}` : 'Not saved to a file yet. It is still kept in this browser.'}>
            {file.name ? (unsaved ? `${file.name} · not saved` : `${file.name} · saved`) : 'Not saved to a file'}
          </span>
          <button className={`t-btn sm${unsaved || !file.name ? ' needs' : ''}`} onClick={doSave} title={unsaved || !file.name ? 'Not saved to a file yet. Save (Ctrl+S)' : 'Saved. Save again (Ctrl+S)'}><Icon name="download" size={15} /> Save</button>
          <div className="t-file">
            <button className={`t-btn sm${menu ? ' on' : ''}`} onClick={() => setMenu(!menu)} aria-haspopup="menu" aria-expanded={menu}>File ▾</button>
            {menu && (
              <div className="t-menu" role="menu">
                {fileItems.map((it, n) => (it ? (
                  <button key={it[0]} role="menuitem" className="t-menu-item" onClick={() => { setMenu(false); it[2](); }}><span>{it[0]}</span><kbd>{it[1]}</kbd></button>
                ) : <hr key={n} />))}
                <hr />
                <Link to="/" className="t-menu-item">Home</Link>
              </div>
            )}
          </div>
          <button className="t-icon-btn" onClick={toggleTheme} title={theme === 'dark' ? 'Lights up' : 'Lights down'} aria-label="Light or dark"><Icon name="sun" /></button>
        </header>
        <main className="t-main">
          {/* A new or imported production remounts the screen so nothing from the old one lingers. */}
          <View key={gen} />
        </main>
        <div className="t-steps">
          {prevScreen ? <button className="t-btn" onClick={() => go(prevScreen.id)}>← {stepNo - 1}. {prevScreen.label}</button> : <span />}
          <span className="t-steps-now">Step {stepNo} of {SCREENS.length} · {PHASES.find((ph) => ph.id === screen.phase).label}</span>
          {nextScreen ? <button className="t-btn primary" onClick={() => go(nextScreen.id)}>Next: {stepNo + 1}. {nextScreen.label} →</button> : <span />}
        </div>
        <footer className="t-foot">Kept in this browser as you work. Use Save to keep it as a file on this computer. Nothing is sent anywhere.</footer>
        <nav className="t-tabbar" aria-label="Screens">
          {SCREENS.map((s, n) => (
            <button key={s.id} className={`${s.id === screenId ? 'on' : ''}${n > 0 && SCREENS[n - 1].phase !== s.phase ? ' new-phase' : ''}`} onClick={() => go(s.id)}
              aria-current={s.id === screenId ? 'page' : undefined} title={`${PHASES.find((ph) => ph.id === s.phase).label}: ${s.label}`}>
              <Icon name={s.icon} size={20} /> <span>{s.label}</span>
            </button>
          ))}
        </nav>
      </div>
      <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={onImport} />
      <input ref={scriptRef} type="file" accept={SCRIPT_FILE_TYPES} hidden onChange={onScriptFile} />
      {note && <div className="t-toast" role="status">{note}</div>}
      {editInfo && <ProductionDialog onClose={() => setEditInfo(false)} />}
      {ask && <ConfirmModal title={ask.title} message={ask.message} yes={ask.yes} onYes={ask.run} onClose={() => setAsk(null)} />}
    </div>
  );
}
