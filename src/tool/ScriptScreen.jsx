import { Fragment, useCallback, useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { compareRevisions, formatEighths, localToday, parseScript, readScriptFile, REVISION_COLORS, SCRIPT_FILE_TYPES, sceneStatusMap } from './script.js';
import { take } from './bus.js';
import { overRtl } from './languages.js';
import { clearPlanning, currentRevision, formatDate, hasPlanning, stripClass, uid, useProduction } from './store.jsx';
import { Icon, Modal, ScreenHead } from './ui.jsx';
import { EN_FONTS, IN_FONTS, KN_FONTS, scriptFonts } from './fonts.js';
import { findHits, followType, insertAfter, lastWrittenLine, LINE_TYPES, PLACEHOLDER, rawFor, removeLines, setTitleField, showFor, sourceText, tidyTitleValue, TITLE_FIELDS, typedLines } from './pageEdit.js';

export function ScriptElement({ el, number, mark, children, extra = '', id, over, onClick, onMouseDown }) {
  if (el.type === 'heading') {
    return (
      <div className={`sp-heading${extra}`} id={id} onClick={onClick} onMouseDown={onMouseDown}>
        <span className="sp-num">{number}</span>
        <span className="sp-slug">{children}</span>
        <span className="sp-num r">{number}{mark ? <i className="sp-star">*</i> : null}</span>
      </div>
    );
  }
  return <div className={`sp-${el.type}${over ? ' sp-over-rtl' : ''}${extra}`} onClick={onClick} onMouseDown={onMouseDown}>{children}</div>;
}

function RevisionDot({ color }) {
  const c = REVISION_COLORS.find((x) => x.id === color) || REVISION_COLORS[0];
  return <i className="rev-dot" style={{ background: c.hex }} title={c.label} />;
}

// How much of the new script's scene headings already exist in the current one (0 to 1).
function headingOverlap(oldText, newText) {
  const key = (s) => `${s.ie}|${s.set}`;
  const old = new Set(parseScript(oldText).scenes.map(key));
  const fresh = parseScript(newText).scenes;
  if (old.size === 0 || fresh.length === 0) return 1;
  return fresh.filter((s) => old.has(key(s))).length / fresh.length;
}

function AddRevision({ onClose, initial }) {
  const { production, update } = useProduction();
  const rev = currentRevision(production);
  const currentIsEmpty = !rev.text.trim();
  const nextColor = REVISION_COLORS[Math.min(production.revisions.length, REVISION_COLORS.length - 1)].id;
  const [name, setName] = useState(initial?.name || '');
  const [color, setColor] = useState(currentIsEmpty ? rev.color : nextColor);
  const [date, setDate] = useState(localToday());
  const [text, setText] = useState(initial?.text ?? rev.text);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [freshChoice, setFreshChoice] = useState(null); // null = decide automatically
  const fileRef = useRef(null);

  const planned = hasPlanning(production) && !currentIsEmpty;
  const slowText = useDeferredValue(text);
  const looksDifferent = useMemo(() => planned && slowText.trim() !== '' && headingOverlap(rev.text, slowText) < 0.3, [planned, rev.text, slowText]);
  const fresh = freshChoice === null ? looksDifferent : freshChoice;

  const onFile = async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    setBusy(true);
    try { setText(await readScriptFile(f)); setError(''); if (!name.trim()) setName(f.name.replace(/\.[^.]+$/, '')); } catch (err) { setError(err.message || 'That file could not be read.'); }
    setBusy(false);
  };
  const save = () => {
    if (!text.trim()) { setError('Type, paste or open some script text first.'); return; }
    update((p) => {
      if (planned && fresh) clearPlanning(p);
      const cur = p.revisions.find((r) => r.id === p.currentRevision);
      if (cur && !cur.text.trim()) {
        // The open draft is empty: fill it instead of leaving an empty revision behind.
        cur.text = text; cur.color = color; cur.date = date;
        if (name.trim()) cur.name = name.trim();
        return;
      }
      const id = uid('rev');
      p.revisions.push({ id, name: name.trim() || `${REVISION_COLORS.find((c) => c.id === color).label} revision`, color, date, text });
      p.currentRevision = id;
    });
    onClose();
  };
  return (
    <Modal title="Add a revision" onClose={onClose} wide>
      <p className="t-hint">Your current text is already below: give the draft a name and a colour, change what you want and save. It becomes a new revision and the earlier ones are kept. You can also paste a different script or open a file: text, Word (.docx, .doc), RTF, OpenDocument, PDF, Final Draft or Fountain.</p>
      <div className="t-form-row">
        <label>Name<input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Director notes" /></label>
        <label>Colour
          <select value={color} onChange={(e) => setColor(e.target.value)}>
            {REVISION_COLORS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </label>
        <label>Date<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
      </div>
      <div className="t-row">
        <button className="t-btn" onClick={() => fileRef.current.click()} disabled={busy}><Icon name="upload" size={16} /> {busy ? 'Reading the file...' : 'Open a script file'}</button>
        <input ref={fileRef} type="file" accept={SCRIPT_FILE_TYPES} hidden onChange={onFile} />
        {!currentIsEmpty && text !== rev.text && <button className="t-btn" onClick={() => setText(rev.text)}>Use the current text again</button>}
        <button className="t-btn" onClick={() => setText('')} disabled={!text}>Clear</button>
      </div>
      <textarea className="t-textarea mono" rows={13} value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste or type your script here" spellCheck={false} />
      {planned && (
        <label className="t-check">
          <input type="checkbox" checked={fresh} onChange={(e) => setFreshChoice(e.target.checked)} />
          <span><b>This is a different script.</b> Clear the tags, schedule, shots and call sheets made for the old one. Leave this off for a new draft of the same script.</span>
        </label>
      )}
      {error && <p className="t-error">{error}</p>}
      <div className="t-row end">
        <button className="t-btn" onClick={onClose}>Cancel</button>
        <button className="t-btn primary" onClick={save}>Save revision</button>
      </div>
    </Modal>
  );
}

// Change a draft's name, colour or date, or delete it. The script text is edited with "Edit text".
function EditRevision({ rev, onClose }) {
  const { production, update } = useProduction();
  const [name, setName] = useState(rev.name);
  const [color, setColor] = useState(rev.color);
  const [date, setDate] = useState(rev.date);
  const [sure, setSure] = useState(false);
  const onlyOne = production.revisions.length < 2;
  const save = () => {
    update((p) => {
      const r = p.revisions.find((x) => x.id === rev.id);
      if (!r) return;
      r.name = name.trim() || r.name;
      r.color = color;
      r.date = date || r.date;
    });
    onClose();
  };
  const remove = () => {
    update((p) => {
      const i = p.revisions.findIndex((x) => x.id === rev.id);
      if (i < 0 || p.revisions.length < 2) return;
      p.revisions.splice(i, 1);
      if (p.currentRevision === rev.id) p.currentRevision = p.revisions[Math.max(0, i - 1)].id;
    });
    onClose();
  };
  return (
    <Modal title="Edit draft" onClose={onClose}>
      <div className="t-form-col">
        <label>Name<input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Director notes" autoFocus /></label>
        <label>Colour
          <select value={color} onChange={(e) => setColor(e.target.value)}>
            {REVISION_COLORS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </label>
        <label>Date<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
      </div>
      <p className="t-hint">This changes the label only. To change the script itself, close this and press Edit text.</p>
      {sure ? (
        <div className="t-check">
          <span><b>Delete "{rev.name}" for good?</b> Its script text is removed. Your other drafts stay.</span>
          <button className="t-btn" onClick={() => setSure(false)}>Keep it</button>
          <button className="t-btn danger" onClick={remove}>Yes, delete</button>
        </div>
      ) : (
        <div className="t-row between">
          <button className="t-btn" onClick={() => setSure(true)} disabled={onlyOne} title={onlyOne ? 'This is your only draft, so it cannot be deleted' : 'Delete this draft'}><Icon name="trash" size={15} /> Delete draft</button>
          <div className="t-row">
            <button className="t-btn" onClick={onClose}>Cancel</button>
            <button className="t-btn primary" onClick={save}>Save</button>
          </div>
        </div>
      )}
    </Modal>
  );
}

function ComparePanel({ production, from, to, setFrom, setTo, onClose }) {
  const revA = production.revisions.find((r) => r.id === from) || production.revisions[0];
  const revB = production.revisions.find((r) => r.id === to) || production.revisions[production.revisions.length - 1];
  const rows = useMemo(() => compareRevisions(revA.text, revB.text), [revA.text, revB.text]);
  const changed = rows.filter((r) => r.status !== 'unchanged');
  const label = { added: 'New', removed: 'Omitted', changed: 'Changed' };
  return (
    <section className="t-card compare">
      <div className="t-row between">
        <h2>What changed, scene by scene</h2>
        <button className="t-btn" onClick={onClose}>Hide changes</button>
      </div>
      <div className="t-form-row">
        <label>From
          <select value={from} onChange={(e) => setFrom(e.target.value)}>
            {production.revisions.map((r) => <option key={r.id} value={r.id}>{r.name} ({r.color}, {r.date})</option>)}
          </select>
        </label>
        <label>To
          <select value={to} onChange={(e) => setTo(e.target.value)}>
            {production.revisions.map((r) => <option key={r.id} value={r.id}>{r.name} ({r.color}, {r.date})</option>)}
          </select>
        </label>
      </div>
      <p className="t-hint">{changed.length === 0 ? 'No differences between these two revisions.' : `${changed.length} of ${rows.length} scenes differ.`}</p>
      {changed.map((r) => (
        <div key={r.number} className={`diff-scene ${r.status}`}>
          <div className="diff-head"><b>Scene {r.number}</b><span>{r.heading}</span><em className={`badge ${r.status}`}>{label[r.status]}</em></div>
          <div className="diff-lines">
            {r.diff.filter((d) => r.status !== 'changed' || d.op !== 'same').map((d, i) => (
              <div key={i} className={`diff-line ${d.op}`}><span>{d.op === 'add' ? '+' : '-'}</span>{d.text}</div>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

// Numbers about the script: length, people, places, how much is talk.
function StatsDialog({ script, onClose }) {
  const mins = Math.max(1, Math.round(script.totalSeconds / 60));
  const sets = new Set(script.scenes.map((s) => s.set).filter(Boolean));
  const count = (fn) => script.scenes.filter(fn).length;
  const talk = script.wordsAction + script.wordsDialogue ? Math.round((script.wordsDialogue / (script.wordsAction + script.wordsDialogue)) * 100) : 0;
  const speakers = script.people.filter((p) => p.words);
  const most = Math.max(1, ...speakers.map((p) => p.words));
  const box = (v, l) => <div className="st-box" key={l}><b>{v}</b><span>{l}</span></div>;
  return (
    <Modal title="Script stats" onClose={onClose} wide>
      <div className="st-grid">
        {box(script.scenes.length, 'Scenes')}
        {box(formatEighths(script.totalEighths), 'Pages')}
        {box(`~${mins} min`, 'Reads in about')}
        {box(script.people.length, 'Characters')}
        {box(speakers.length, 'Speaking')}
        {box(sets.size, 'Sets')}
        {box(`${count((s) => s.ie === 'INT')} / ${count((s) => s.ie !== 'INT')}`, 'INT / EXT')}
        {box(`${count((s) => s.dn !== 'N')} / ${count((s) => s.dn === 'N')}`, 'Day / Night')}
        {box(`${talk}%`, 'Dialogue')}
      </div>
      <h3 className="st-h">Dialogue by character (words)</h3>
      {speakers.length === 0 && <p className="t-hint">No dialogue yet.</p>}
      {speakers.map((p) => (
        <div className="st-bar" key={p.name}><span>{p.name}{p.age ? ` (${p.age})` : ''}</span><i><b style={{ width: `${(p.words / most) * 100}%` }} /></i><em>{p.words}</em></div>
      ))}
      <div className="t-row end"><button className="t-btn primary" onClick={onClose}>Close</button></div>
    </Modal>
  );
}

// ---- the screenplay as separate A4 sheets ----------------------------------
// One A4 sheet at full size: 794 x 1123 px, 96 px top and bottom margins.
const SHEET_BODY = 1123 - 96 - 96 - 10; // room for text on a page (a little spare)

// Decide which blocks go on which page from their measured positions.
// A scene heading is never left alone at the foot of a page, and a name stays with its first line.
function paginate(blocks, tops, bottoms) {
  const pages = [[]];
  let pageTop = tops[0] || 0;
  for (let i = 0; i < blocks.length; i++) {
    let last = i; // the last block that has to stay on the same page as block i
    if (blocks[i].el.type === 'heading' && i + 1 < blocks.length) last = i + 1;
    if (blocks[i].el.type === 'character') {
      while (last + 1 < blocks.length && blocks[last + 1].el.type === 'parenthetical') last++;
      if (last + 1 < blocks.length && blocks[last + 1].el.type === 'dialogue') last++;
    }
    const cur = pages[pages.length - 1];
    if (cur.length > 0 && bottoms[last] - pageTop > SHEET_BODY) { pages.push([]); pageTop = tops[i]; }
    pages[pages.length - 1].push(i);
  }
  return pages;
}

// Pick the fonts for the script: one for English, one for Kannada. Each name is shown in its own font.
// A few lines of the real script for the font preview: the opening, plus the first Kannada lines if there are any.
function previewBlocks(script) {
  const all = script.scenes.flatMap((sc) => sc.elements.map((el, i) => ({ el, number: sc.number, over: overRtl(sc.elements, i) })));
  const isKn = (b) => /[\u0C80-\u0CFF]/.test(b.el.text);
  const isEn = (b) => /[A-Za-z]{3}/.test(b.el.text);
  const firstOf = (test) => { const i = all.findIndex(test); return i < 0 ? [] : all.slice(Math.max(0, i - (i > 0 && all[i - 1].el.type === 'heading' ? 1 : 0)), i + 3); };
  const picked = [...new Set([...all.slice(0, 6), ...firstOf(isKn), ...firstOf((b) => isEn(b) && !isKn(b))])];
  return picked.sort((a, b) => all.indexOf(a) - all.indexOf(b)).slice(0, 9);
}

// Small font chooser: try fonts in the preview, then OK to keep them or Cancel to leave things as they were.
function FontsDialog({ script, onClose }) {
  const { production, update } = useProduction();
  const saved = scriptFonts(production);
  const [pick, setPick] = useState({ en: saved.en.id, kn: saved.kn.id, in: saved.in.id });
  const en = EN_FONTS.find((f) => f.id === pick.en) || EN_FONTS[0];
  const kn = KN_FONTS.find((f) => f.id === pick.kn) || KN_FONTS[0];
  const ind = IN_FONTS.find((f) => f.id === pick.in) || IN_FONTS[0];
  const lines = previewBlocks(script);
  const hasKannada = lines.some((b) => /[\u0C80-\u0CFF]/.test(b.el.text));
  const changed = pick.en !== saved.en.id || pick.kn !== saved.kn.id || pick.in !== saved.in.id;
  const ok = () => { update((p) => { p.fonts = { en: pick.en, kn: pick.kn, in: pick.in }; }); onClose(); };
  const list = (kind, fonts, sample) => (
    <div className="fb-list" role="listbox" aria-label={kind === 'en' ? 'English font' : kind === 'kn' ? 'Kannada font' : 'Font for other Indian languages'}>
      {fonts.map((f) => (
        <button key={f.id} role="option" aria-selected={pick[kind] === f.id} className={pick[kind] === f.id ? 'on' : ''} onClick={() => setPick({ ...pick, [kind]: f.id })} onDoubleClick={ok} title={f.note}>
          <i>{pick[kind] === f.id ? '✓' : ''}</i>
          <span style={{ fontFamily: `${f.family}, monospace` }}>{sample}</span>
          <small>{f.name}</small>
        </button>
      ))}
    </div>
  );
  return (
    <Modal title="Script fonts" onClose={onClose}>
      <div className="fb-preview paper-mini" style={{ fontFamily: `${en.family}, ${kn.family}, ${ind.family}, 'Courier Prime', monospace` }} aria-label="Preview">
        {lines.map((b, i) => <ScriptElement key={i} el={b.el} number={b.number} over={b.over}>{b.el.text}</ScriptElement>)}
        {!hasKannada && <div className="sp-action">ಕನ್ನಡ: ರವಿ ಮೆಲ್ಲಗೆ ನಗುತ್ತಾನೆ.</div>}
        {!lines.some((b) => /[\u0900-\u0BFF\u0C00-\u0C7F\u0D00-\u0D7F]/.test(b.el.text)) && <div className="sp-action">हिन्दी: राहुल धीरे से मुस्कुराता है। · தமிழ்: மீனா சிரிக்கிறாள்.</div>}
      </div>
      <div className="fb-cols">
        <div><h3>English</h3>{list('en', EN_FONTS, 'Scene 12')}</div>
        <div><h3>ಕನ್ನಡ</h3>{list('kn', KN_FONTS, 'ಕನ್ನಡ ಸಿನಿಮಾ')}</div>
        <div><h3>हिन्दी · தமிழ் · తెలుగు · മലയാളം · বাংলা</h3>{list('in', IN_FONTS, 'हिन्दी தமிழ் తెలుగు മലയാളം বাংলা')}</div>
      </div>
      <div className="fb-foot">
        <span>{en.name} + {kn.name} + {ind.name}</span>
        <button className="t-btn" onClick={onClose}>Cancel</button>
        <button className="t-btn primary" onClick={ok}>{changed ? 'OK, use these' : 'OK'}</button>
      </div>
    </Modal>
  );
}

// A text box inside the page that grows with what is typed. It takes the cursor as soon as it appears.
function AutoArea({ value, onChange, onKeyDown, onBlur, placeholder, label }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    const n = el.value.length;
    el.setSelectionRange(n, n);
    const box = el.getBoundingClientRect();
    if (box.top < 70 || box.bottom > window.innerHeight - 110) el.scrollIntoView({ block: 'center' });
  }, []);
  return <textarea ref={ref} rows={1} value={value} placeholder={placeholder} aria-label={label} spellCheck={false} onChange={(e) => onChange(e.target.value)} onKeyDown={onKeyDown} onBlur={onBlur} />;
}

// One line of the page, open for typing. An existing line shows the words as they are written in the script text;
// a new line has a type (scene, action, name, dialogue...) that Tab changes.
function LineEditor({ ed }) {
  const e = ed.edit;
  const keys = (ev) => {
    if (ev.nativeEvent.isComposing) return;
    if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); ed.commit(e, true); }
    else if (ev.key === 'Escape') { ev.preventDefault(); ed.cancel(); }
    else if (ev.key === 'Tab' && e.isNew) {
      ev.preventDefault();
      const k = LINE_TYPES.findIndex((t) => t[0] === e.type);
      ed.setEdit({ ...e, type: LINE_TYPES[(k + (ev.shiftKey ? LINE_TYPES.length - 1 : 1)) % LINE_TYPES.length][0] });
    }
  };
  const keep = (ev) => ev.preventDefault(); // a press on these buttons must not take the cursor out of the line
  return (
    <>
      {(e.carry || []).map((c, k) => <div key={k} className={`sp-${c.type}`}>{c.show}</div>)}
      <div className={`sp-${e.type} sp-edit`}>
        <AutoArea value={e.text} onChange={(text) => ed.setEdit({ ...e, text })} onKeyDown={keys} onBlur={() => ed.commit(e, false)} placeholder={e.isNew ? PLACEHOLDER[e.type] : ''} label={e.isNew ? `New ${e.type} line` : 'Edit this line'} />
      </div>
      <div className="sp-tools no-print" onMouseDown={keep}>
        {e.isNew && LINE_TYPES.map(([id, name]) => <button key={id} className={e.type === id ? 'on' : ''} onClick={() => ed.setEdit({ ...e, type: id })}>{name}</button>)}
        <span className="sp-tools-gap" />
        {!e.isNew && <button onClick={() => ed.remove(e)} title="Take this line out of the script">Delete line</button>}
        <button onClick={ed.cancel}>Cancel</button>
        <button className="on" onClick={() => ed.commit(e, false)}>Done</button>
        <small>Enter: save and start the next line{e.isNew ? ' · Tab: change the kind of line' : ' · Shift+Enter: line break'} · Esc: cancel</small>
      </div>
    </>
  );
}

// One line of the title page, open for typing. Enter or a click elsewhere keeps it; Esc leaves it as it was.
// The contact block takes several lines: there Enter starts a new line and a click elsewhere keeps it.
function TitleInput({ te, label, lines = false }) {
  const ref = useRef(null);
  useEffect(() => { const el = ref.current; if (el) { el.focus({ preventScroll: true }); el.select(); } }, []);
  const keys = (ev) => {
    if (ev.nativeEvent.isComposing) return;
    if (ev.key === 'Enter' && (!lines || ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); te.commit(te.edit); }
    else if (ev.key === 'Escape') { ev.preventDefault(); te.cancel(); }
  };
  const common = { ref, value: te.edit.value, 'aria-label': label, spellCheck: false, onChange: (ev) => te.set({ ...te.edit, value: ev.target.value }), onKeyDown: keys, onBlur: () => te.commit(te.edit) };
  return lines
    ? <textarea {...common} rows={Math.max(3, te.edit.value.split('\n').length)} placeholder={'Name\nEmail\nPhone'} />
    : <input {...common} placeholder={label} />;
}

// The formatted screenplay: a title sheet, then numbered A4 pages.
// `ed` (page mode only) makes every line clickable and holds the line being typed; `find` marks search hits;
// `te` does the same for the title page.
function Paper({ script, title, statusMap, revision, zoom = 100, fontKey = '', ed = null, find = null, te = null }) {
  const blocks = useMemo(() => script.scenes.flatMap((sc) => sc.elements.map((el, i) => ({ el, number: sc.number, over: overRtl(sc.elements, i) }))), [script]);
  const measureRef = useRef(null);
  const [pages, setPages] = useState(null);
  const [fonts, setFonts] = useState(0);

  // Courier loads a moment after the page: measure again once it is in, so the breaks are right.
  useEffect(() => {
    let alive = true;
    const again = () => { if (alive) setFonts((n) => n + 1); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(again);
    if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', again);
    return () => { alive = false; if (document.fonts && document.fonts.removeEventListener) document.fonts.removeEventListener('loadingdone', again); };
  }, []);

  useLayoutEffect(() => {
    const box = measureRef.current;
    if (!box) return;
    const kids = [...box.children];
    if (kids.length !== blocks.length) return;
    const tops = kids.map((k) => k.offsetTop);
    const bottoms = kids.map((k) => k.offsetTop + k.offsetHeight);
    const next = paginate(blocks, tops, bottoms);
    setPages((old) => (old && JSON.stringify(old) === JSON.stringify(next) ? old : next));
  }, [blocks, fonts, fontKey]);

  const sheetStyle = zoom === 100 ? undefined : { zoom: zoom / 100 };
  const editing = ed ? ed.edit : null;
  const sameSrc = (a, b) => !!a && !!b && a[0] === b[0] && a[1] === b[1];
  // a new line sits under the last page line that comes before it in the text (-1 = top of page 1)
  let newAt = -1;
  if (editing && editing.isNew) blocks.forEach((b, i) => { if (b.el.src && b.el.src[1] <= editing.after) newAt = i; });
  // search hits, grouped by the page line they are in
  const hitMap = useMemo(() => {
    const m = new Map();
    if (find && find.len) find.hits.forEach(([i, k], n) => { if (!m.has(i)) m.set(i, []); m.get(i).push([k, n]); });
    return m;
  }, [find && find.hits, find && find.len]);
  const marked = (i, text) => {
    const mine = hitMap.get(i);
    if (!mine) return text;
    const parts = [];
    let pos = 0;
    for (const [k, n] of mine) {
      parts.push(text.slice(pos, k));
      parts.push(<mark key={n} className={`sp-hit${n === find.cur ? ' now' : ''}`}>{text.slice(k, k + find.len)}</mark>);
      pos = k + find.len;
    }
    parts.push(text.slice(pos));
    return parts;
  };
  const openLine = (i) => {
    const src = blocks[i].el.src;
    let a = i;
    let z = i;
    while (a > 0 && sameSrc(blocks[a - 1].el.src, src)) a--;
    while (z + 1 < blocks.length && sameSrc(blocks[z + 1].el.src, src)) z++;
    // one text line that became several page lines (Name: speech) opens as plain text
    ed.start(src, a === z ? blocks[i].el.type : 'action', blocks[z].el.type);
  };
  const block = (i) => {
    const b = blocks[i];
    const st = statusMap[b.number];
    const changed = st && st !== 'unchanged';
    const head = b.el.type === 'heading';
    if (editing && !editing.isNew && b.el.src && b.el.src[0] === editing.start && b.el.src[1] === editing.end) {
      const first = i === 0 || !sameSrc(blocks[i - 1].el.src, b.el.src);
      return first ? <LineEditor key={`edit-${i}`} ed={ed} /> : null;
    }
    const can = ed && b.el.src;
    const node = (
      <ScriptElement key={i} el={b.el} number={b.number} over={b.over} mark={changed && head} extra={`${changed ? ' sp-mark' : ''}${can ? ' sp-can' : ''}`} id={head ? `scene-${b.number}` : undefined}
        onClick={can && !editing ? () => openLine(i) : undefined}
        onMouseDown={can && editing ? (ev) => { ev.preventDefault(); openLine(i); } : undefined}>
        {marked(i, b.el.text)}
      </ScriptElement>
    );
    if (editing && editing.isNew && i === newAt) return <Fragment key={i}>{node}<LineEditor ed={ed} /></Fragment>;
    return node;
  };
  // before the first measurement everything sits on one sheet for an instant
  const shown = pages && pages.flat().length === blocks.length ? pages : [blocks.map((_, i) => i)];

  return (
    <div className="paper-wrap">
      {/* the same text at full A4 size, off screen, only to measure where the pages break */}
      <div className="paper measure" ref={measureRef} aria-hidden="true">
        {blocks.map((b, i) => <ScriptElement key={i} el={b.el} number={b.number} over={b.over}>{b.el.text}</ScriptElement>)}
      </div>
      <div className="sheets">
        <article className="paper sheet title-sheet" aria-label="Title page" style={sheetStyle}>
          <header className="sp-title">
            {(() => {
              const line = ([key, label]) => {
                const value = key === 'title' ? title : script.title[key] || '';
                const Tag = key === 'title' ? 'h2' : 'p';
                const cls = `tp-${key.replace(' ', '-')}`;
                if (te && te.edit && te.edit.key === key) return <Tag key={key} className={`sp-edit ${cls}`}><TitleInput te={te} label={label} lines={key === 'contact'} /></Tag>;
                if (!value) return te ? <p key={key} className={`sp-add no-print ${cls}`}><button onClick={() => te.start(key, '')}>+ {label}</button></p> : null;
                return <Tag key={key} className={`${te ? 'sp-can ' : ''}${cls}`} onClick={te ? () => te.start(key, value) : undefined} title={te ? 'Click to change' : undefined}>{value}</Tag>;
              };
              const at = (place) => TITLE_FIELDS.filter((f) => f[2] === place).map(line);
              return (
                <>
                  {at('center')}
                  <p className="sp-print-only tp-revision">{revision}</p>
                  <div className="sp-title-foot">
                    <div className="tp-left">{at('left')}</div>
                    <div className="tp-right">{at('right')}</div>
                  </div>
                </>
              );
            })()}
          </header>
        </article>
        {shown.map((list, n) => (
          <article key={n} className="paper sheet" aria-label={`Page ${n + 1}`} style={sheetStyle}>
            <span className="pg-no">{n + 1}.</span>
            {n === 0 && editing && editing.isNew && newAt === -1 && <LineEditor ed={ed} />}
            {list.map(block)}
          </article>
        ))}
      </div>
      <p className="sheets-count no-print">{shown.length} {shown.length === 1 ? 'page' : 'pages'} plus the title page · A4</p>
    </div>
  );
}

// The scenes beside the page: shows where you are, and a click goes there.
function SceneNav({ scenes }) {
  const list = useMemo(() => scenes.filter((s) => s.elements.some((el) => el.type === 'heading')), [scenes]);
  const [now, setNow] = useState(list[0]?.number);
  const boxRef = useRef(null);
  const hold = useRef(0); // after a click the choice stays put while the page is still travelling
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      if (Date.now() < hold.current) return;
      let cur = list[0]?.number;
      for (const s of list) {
        const el = document.getElementById(`scene-${s.number}`);
        if (el && el.getBoundingClientRect().top <= 200) cur = s.number;
      }
      setNow(cur);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); };
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => { window.removeEventListener('scroll', on); cancelAnimationFrame(raf); };
  }, [list]);
  useEffect(() => { // keep the current scene in view inside a long list
    const box = boxRef.current;
    const el = box && box.querySelector('.on');
    if (!el) return;
    if (el.offsetTop < box.scrollTop) box.scrollTop = el.offsetTop;
    else if (el.offsetTop + el.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = el.offsetTop + el.offsetHeight - box.clientHeight;
  }, [now]);
  const goTo = (number) => {
    hold.current = Date.now() + 900;
    setNow(number);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(`scene-${number}`)?.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
  };
  return (
    <nav className="sc-nav no-print" aria-label="Scenes" ref={boxRef}>
      {list.map((s, i) => (
        <button key={`${s.number}-${i}`} className={s.number === now ? 'on' : ''} aria-current={s.number === now ? 'true' : undefined} onClick={() => goTo(s.number)} title={s.heading}>
          <i className={`strip-dot ${stripClass(s)}`} /><b>{s.number}</b>
          <span><em>{s.set || s.heading}</em><small>{s.ie} · {s.dn === 'N' ? 'Night' : 'Day'} · {formatEighths(s.eighths)} pp</small></span>
        </button>
      ))}
    </nav>
  );
}

// Pieces the Write toolbar can drop in: [label, text, where the selection starts, how long it is, gap before].
const INSERTS = [
  ['Scene heading', 'INT. LOCATION - DAY\n\n', 5, 8, 'para'],
  ['Action', 'Describe what we see.\n\n', 0, 21, 'para'],
  ['Character', 'NAME\nWhat they say.\n\n', 0, 4, 'para'],
  ['Parenthetical', '(quietly)\n', 1, 7, 'line'],
  ['Transition', '> CUT TO:\n\n', 2, 7, 'para'],
];

const EXAMPLE = `INT. TEA STALL - MORNING

Steam rises from a steel kettle. RAVI counts coins on the counter.

RAVI
Two more cups and I can pay the rent.

ANITA: You said that last month.`;

// The screen opens on the formatted page when there is a script, and on the writing box when there is none.
const startMode = (hasText) => (hasText ? 'page' : 'write');

export default function ScriptScreen() {
  const { production, update } = useProduction();
  const rev = currentRevision(production);
  const [adding, setAdding] = useState(false);
  const [comparing, setComparing] = useState(false);
  const [stats, setStats] = useState(false);
  const [editingRev, setEditingRev] = useState(false);
  const [pickFonts, setPickFonts] = useState(false);
  const [incoming, setIncoming] = useState(null); // a script opened from the File menu, waiting in the Add revision box
  const [zoom, setZoomState] = useState(() => {
    try { const z = Number(localStorage.getItem('prod-desk.scriptZoom')); return z >= 50 && z <= 200 ? z : 100; } catch { return 100; }
  });
  const setZoom = (z) => {
    const next = Math.max(50, Math.min(200, Math.round(z / 10) * 10));
    setZoomState(next);
    try { localStorage.setItem('prod-desk.scriptZoom', String(next)); } catch { /* not saved: fine */ }
  };
  const [mode, setModeState] = useState(() => startMode(!!rev.text.trim()));
  const idx = production.revisions.findIndex((r) => r.id === rev.id);
  const [from, setFrom] = useState(production.revisions[Math.max(0, idx - 1)].id);
  const [to, setTo] = useState(rev.id);

  // ---- writing: the text box is the script; it saves itself a moment after you stop typing ----
  const [draft, setDraft] = useState(rev.text);
  const [saved, setSaved] = useState(true);
  const pending = useRef(null); // { id, text, timer }
  const taRef = useRef(null);

  const flush = useCallback(() => {
    const p = pending.current;
    if (!p) return;
    clearTimeout(p.timer);
    pending.current = null;
    update((prod) => { const r = prod.revisions.find((x) => x.id === p.id); if (r) r.text = p.text; }, undefined, p.merge);
    setSaved(true);
  }, [update]);

  const type = (text) => {
    setDraft(text);
    setSaved(false);
    if (pending.current) clearTimeout(pending.current.timer);
    pending.current = { id: rev.id, text, merge: mode === 'write' ? `script-${rev.id}` : undefined, timer: setTimeout(flush, 350) };
  };

  // Follow the saved text when it changes from outside (another revision, an import, a new production).
  useEffect(() => {
    if (pending.current && pending.current.id === rev.id) return; // still typing in this revision
    flush();
    setDraft(rev.text);
  }, [rev.id, rev.text, flush]);
  useEffect(() => () => flush(), [flush]); // leaving the screen: save what is waiting
  useEffect(() => {
    const onHide = () => flush();
    window.addEventListener('pagehide', onHide);
    window.addEventListener('beforeunload', onHide);
    window.addEventListener('prod-desk:flush', onHide);
    return () => { window.removeEventListener('pagehide', onHide); window.removeEventListener('beforeunload', onHide); window.removeEventListener('prod-desk:flush', onHide); };
  }, [flush]);

  const setMode = (m) => {
    flush();
    setModeState(m);
  };

  const insert = ([, snippet, selFrom, selLen, gap]) => {
    const ta = taRef.current;
    const start = ta ? ta.selectionStart : draft.length;
    const end = ta ? ta.selectionEnd : draft.length;
    const before = draft.slice(0, start);
    const after = draft.slice(end);
    let lead = '';
    if (before !== '') {
      if (gap === 'line') lead = before.endsWith('\n') ? '' : '\n';
      else lead = before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n';
    }
    type(before + lead + snippet + after);
    requestAnimationFrame(() => {
      if (!taRef.current) return;
      const s = before.length + lead.length + selFrom;
      taRef.current.focus();
      taRef.current.setSelectionRange(s, s + selLen);
    });
  };

  const printRef = useRef(null);
  useEffect(() => {
    const check = () => {
      const r = take();
      if (!r) return;
      flush();
      if (r.type === 'add-script') { setIncoming({ text: r.text, name: r.name }); setAdding(true); }
      if (r.type === 'print') setTimeout(() => printRef.current && printRef.current(), 400);
    };
    check();
    window.addEventListener('prod-desk:request', check);
    return () => window.removeEventListener('prod-desk:request', check);
  }, [flush]);

  const liveText = useDeferredValue(draft);
  const script = useMemo(() => parseScript(liveText), [liveText]);

  // ---- typing on the page: click a line to change it, Enter for a new line under it ----
  const editRef = useRef(null);
  const [edit, setEditState] = useState(null);
  const setEdit = (v) => { editRef.current = v; setEditState(v); };
  useEffect(() => { setEdit(null); }, [rev.id, mode]);
  const textLines = () => draft.replace(/\r/g, '').split('\n');
  const newLine = (after, kind) => setEdit({ isNew: true, after, type: kind, text: '', carry: [] });
  // Write the open line into `lines`. Says what moved: lines from `at` on shifted by `delta`; `last` is its last line.
  const applyEdit = (e, lines) => {
    const count = lines.length;
    if (e.isNew) {
      const typed = e.text.trim();
      if (!typed) return { changed: false, at: Infinity, delta: 0, last: e.after, empty: true };
      const raws = [...e.carry.map((c) => c.raw), ...rawFor(e.type, typed).split('\n')];
      const tight = !e.carry.length && (e.type === 'dialogue' || e.type === 'parenthetical') && e.after >= 0 && (lines[e.after] || '').trim() !== '';
      const last = insertAfter(lines, e.after, raws, tight);
      return { changed: true, at: e.after + 1, delta: lines.length - count, last };
    }
    if (sourceText(lines, e.start, e.end) !== e.orig) return null; // the text changed under the box
    const next = typedLines(e.text);
    if (next.length === 0) { removeLines(lines, e.start, e.end); return { changed: true, at: e.end + 1, delta: lines.length - count, last: e.start - 1, empty: true }; }
    if (next.join('\n') === e.orig) return { changed: false, at: Infinity, delta: 0, last: e.end };
    lines.splice(e.start, e.end - e.start + 1, ...next);
    return { changed: true, at: e.end + 1, delta: lines.length - count, last: e.start + next.length - 1 };
  };
  // Open a line of the page. If another line is open, it is saved first and the line numbers are corrected.
  const startEdit = (src, look, lastType) => {
    if (liveText !== draft) return; // the page is still catching up with the text
    const lines = textLines();
    let [a, b] = src;
    const open = editRef.current;
    if (open) {
      const r = applyEdit(open, lines);
      if (r && r.changed) { type(lines.join('\n')); if (a >= r.at) { a += r.delta; b += r.delta; } }
    }
    const text = sourceText(lines, a, b);
    setEdit({ start: a, end: b, text, orig: text, type: look, lastType });
  };
  // `e` is the line as the editor last saw it: a second call for the same line (Enter, then the box closing) does nothing.
  const commitEdit = (e, thenNew) => {
    if (!e || editRef.current !== e) return;
    // a name (and a bracket under it) waits for its speech, so it never sits in the script alone
    if (e.isNew && thenNew && e.text.trim() && (e.type === 'character' || (e.type === 'parenthetical' && e.carry.length))) {
      const typed = e.text.trim();
      setEdit({ ...e, type: 'dialogue', text: '', carry: [...e.carry, { type: e.type, raw: rawFor(e.type, typed), show: showFor(e.type, typed) }] });
      return;
    }
    const lines = textLines();
    const r = applyEdit(e, lines);
    if (!r) { setEdit(null); return; }
    if (r.changed) type(lines.join('\n'));
    if (thenNew && !r.empty) newLine(r.last, followType(e.isNew ? e.type : (e.lastType || e.type), lines, r.last)); else setEdit(null);
  };
  const removeEdit = (e) => {
    if (!e || editRef.current !== e || e.isNew) return;
    const lines = textLines();
    if (sourceText(lines, e.start, e.end) === e.orig) { removeLines(lines, e.start, e.end); type(lines.join('\n')); }
    setEdit(null);
  };
  const ed = mode === 'page' ? { edit, setEdit, start: startEdit, commit: commitEdit, cancel: () => setEdit(null), remove: removeEdit } : null;
  // ---- the title page: click a line on it to change it; it is kept as "Title: ..." lines at the top of the text ----
  const titleRef = useRef(null);
  const [titleEdit, setTitleEditState] = useState(null);
  const setTitleEdit = (v) => { titleRef.current = v; setTitleEditState(v); };
  useEffect(() => { setTitleEdit(null); }, [rev.id, mode]);
  const commitTitle = (t) => {
    if (!t || titleRef.current !== t) return;
    setTitleEdit(null);
    const value = tidyTitleValue(t.key, t.value);
    if (value === t.was || liveText !== draft) return;
    if (t.key === 'title' && !value && !script.title.title) return; // the name shown comes from the production: nothing to take out
    type(setTitleField(draft, t.key, value));
    // a production still called "Untitled production" takes the script's title as its name
    if (t.key === 'title' && value && /^(untitled( production)?)?$/i.test((production.info.title || '').trim())) update((p) => { p.info.title = value; });
  };
  const te = mode === 'page' ? { edit: titleEdit, set: setTitleEdit, start: (key, value) => { if (liveText === draft && !editRef.current) setTitleEdit({ key, value, was: value }); }, commit: commitTitle, cancel: () => setTitleEdit(null) } : null;

  const addAtEnd = () => {
    const lines = textLines();
    const last = lastWrittenLine(lines);
    const all = script.scenes.flatMap((sc) => sc.elements);
    const lastType = all.length ? all[all.length - 1].type : 'transition';
    newLine(last, last < 0 ? 'heading' : followType(lastType, lines, last));
  };

  // ---- find: jump to a word on the page ----
  const [query, setQuery] = useState('');
  const [hitNo, setHitNo] = useState(0);
  const findRef = useRef(null);
  const flatEls = useMemo(() => script.scenes.flatMap((sc) => sc.elements), [script]);
  const hits = useMemo(() => findHits(flatEls, query), [flatEls, query]);
  const cur = hits.length ? Math.min(hitNo, hits.length - 1) : 0;
  const find = useMemo(() => ({ hits, cur, len: query.trim().length }), [hits, cur, query]);
  const step = (d) => { if (hits.length) setHitNo((cur + d + hits.length) % hits.length); };
  useEffect(() => {
    if (!query.trim() || !hits.length) return;
    const el = document.querySelector('.sheets mark.sp-hit.now');
    if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [query, cur, hits.length]);
  useEffect(() => {
    const onKey = (ev) => {
      if ((ev.ctrlKey || ev.metaKey) && !ev.shiftKey && !ev.altKey && ev.key.toLowerCase() === 'f' && findRef.current) {
        ev.preventDefault();
        findRef.current.focus();
        findRef.current.select();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const statusMap = useMemo(() => {
    if (!comparing) return {};
    const a = production.revisions.find((r) => r.id === from) || production.revisions[0];
    const b = production.revisions.find((r) => r.id === to) || production.revisions[production.revisions.length - 1];
    return sceneStatusMap(compareRevisions(a.text, b.text));
  }, [comparing, from, to, production.revisions]);

  const title = script.title.title || production.info.title;
  const empty = script.scenes.length === 0;
  // Save as PDF: the browser's print window does it (pick "Save as PDF"). The page title becomes the file name.
  const savePdf = () => {
    flush();
    const old = document.title;
    const back = () => { document.title = old; window.removeEventListener('afterprint', back); };
    window.addEventListener('afterprint', back);
    document.title = `${title || 'Script'} - Script (${rev.name})`;
    window.print();
    setTimeout(back, 1500);
  };
  printRef.current = savePdf;
  const words = draft.trim() ? draft.trim().split(/\s+/).length : 0;

  return (
    <div className="t-screen">
      <ScreenHead title="Script" sub={`${script.scenes.length} ${script.scenes.length === 1 ? 'scene' : 'scenes'} · ${formatEighths(script.totalEighths)} pages · ${rev.name}`}>
        <button className={`t-btn${mode === 'write' ? ' on' : ''}`} onClick={() => setMode(mode === 'write' ? 'page' : 'write')}>{mode === 'write' ? 'Back to page' : 'Edit text'}</button>
        <button className="t-btn" disabled={empty} onClick={() => { flush(); setStats(true); }}>Stats</button>
        <button className="t-btn" onClick={() => { flush(); setPickFonts(true); }} title="Choose the fonts for English, Kannada and the other Indian languages">Fonts</button>
        <button className="t-btn" disabled={empty} onClick={savePdf} title='Opens the print window: choose "Save as PDF"'><Icon name="print" size={16} /> Save as PDF</button>
        <button className={`t-btn${comparing ? ' on' : ''}`} disabled={production.revisions.length < 2} onClick={() => { flush(); setComparing(!comparing); setTo(rev.id); setFrom(production.revisions[Math.max(0, idx - 1)].id); }} title="Compare two drafts side by side">Compare</button>
        <button className="t-btn primary" onClick={() => { flush(); setAdding(true); }}><Icon name="plus" size={16} /> Add revision</button>
      </ScreenHead>

      <div className={`rev-row${mode === 'page' ? ' stick' : ''}`}>
      <div className="rev-bar" role="tablist" aria-label="Revisions">
        {production.revisions.map((r) => (
          <span key={r.id} className={`rev-item${r.id === rev.id ? ' on' : ''}`}>
            <button role="tab" aria-selected={r.id === rev.id} className={`rev-chip${r.id === rev.id ? ' on' : ''}`} onClick={() => { flush(); update((p) => { p.currentRevision = r.id; }); }}>
              <RevisionDot color={r.color} />
              <span><b>{r.name}</b><small>{r.color} · {formatDate(r.date, { day: 'numeric', month: 'short', year: 'numeric' })}</small></span>
            </button>
            {r.id === rev.id && (
              <button className="rev-edit" onClick={() => { flush(); setEditingRev(true); }} title="Edit this draft's name, colour and date" aria-label="Edit draft"><Icon name="edit" size={15} /></button>
            )}
          </span>
        ))}
      </div>
      {!empty && (
        <div className="find" role="search">
          <Icon name="search" size={15} />
          <input ref={findRef} value={query} onChange={(e) => { setQuery(e.target.value); setHitNo(0); }} placeholder="Find in script" aria-label="Find in script" spellCheck={false}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); step(e.shiftKey ? -1 : 1); } else if (e.key === 'Escape') { setQuery(''); e.target.blur(); } }} />
          {query.trim() !== '' && <span>{hits.length ? `${cur + 1} of ${hits.length}` : 'none'}</span>}
          {query.trim() !== '' && (
            <>
              <button onClick={() => step(-1)} disabled={hits.length < 2} title="Earlier match (Shift+Enter)" aria-label="Earlier match"><Icon name="up" size={14} /></button>
              <button onClick={() => step(1)} disabled={hits.length < 2} title="Next match (Enter)" aria-label="Next match"><Icon name="down" size={14} /></button>
              <button onClick={() => setQuery('')} title="Clear" aria-label="Clear the search"><Icon name="close" size={13} /></button>
            </>
          )}
        </div>
      )}
      {!empty && (
        <div className="zoom" role="group" aria-label="Page zoom">
          <span className="zoom-label">Zoom</span>
          <button onClick={() => setZoom(zoom - 10)} disabled={zoom <= 50} title="Zoom out" aria-label="Zoom out">−</button>
          <button className="zoom-now" onClick={() => setZoom(100)} title="Back to 100%">{zoom}%</button>
          <button onClick={() => setZoom(zoom + 10)} disabled={zoom >= 200} title="Zoom in" aria-label="Zoom in">+</button>
        </div>
      )}
      </div>

      {comparing && <ComparePanel production={production} from={from} to={to} setFrom={setFrom} setTo={setTo} onClose={() => setComparing(false)} />}

      {mode === 'write' ? (
        <div className="sw-layout">
          <section className="t-card sw-editor">
            <div className="sw-bar">
              <div className="sw-inserts" aria-label="Insert">
                {INSERTS.map((ins) => <button key={ins[0]} className="t-btn sm" onMouseDown={(e) => e.preventDefault()} onClick={() => insert(ins)}>{ins[0]}</button>)}
              </div>
              <span className={`sw-status${saved ? '' : ' busy'}`} role="status">{saved ? 'Saved' : 'Saving...'} · {words} words</span>
            </div>
            <textarea ref={taRef} className="t-textarea mono sw-text" value={draft} onChange={(e) => type(e.target.value)} onBlur={flush} placeholder={`Write your script here. For example:\n\n${EXAMPLE}`} spellCheck={false} aria-label="Script text" />
            <p className="t-hint">Start a scene with <b>INT.</b> or <b>EXT.</b> (INT. KITCHEN - NIGHT), or in plain words: <b>Scene 2: bus stand, night</b>. Dialogue can be a NAME in capitals with the line under it, <b>Name: line</b>, <b>Name (softly): line</b>, or prose like <b>Ravi says, "Thanks."</b> Introduce people with an age, <b>RAVI (28)</b>. Everything else is action. It saves as you type.</p>
            <p className="t-hint">ಕನ್ನಡದಲ್ಲೂ ಬರೆಯಬಹುದು: <b>ದೃಶ್ಯ 1: ಬಸ್ ನಿಲ್ದಾಣ, ರಾತ್ರಿ</b> ಅಥವಾ <b>ಒಳಾಂಗಣ. ಮನೆ - ಬೆಳಿಗ್ಗೆ</b> · <b>ಸ್ಥಳ:</b> / <b>ಸಮಯ:</b> · ಸಂಭಾಷಣೆ: <b>ಅನಿತಾ: ಹತ್ತು.</b>, <b>ರವಿ (ಮೆಲ್ಲಗೆ): ...</b> ಅಥವಾ <b>ರವಿ ಹೇಳಿದ, "..."</b> · ಹೊಸ ಪಾತ್ರ: <b>ರವಿ (28)</b></p>
          </section>
          <section className="sw-preview" aria-label="Page preview">
            {empty ? (
              <div className="t-card t-empty-card">
                <h2>Your page appears here</h2>
                <p>Type on the left, or use Add revision to paste a script or open a PDF, Final Draft or Fountain file.</p>
              </div>
            ) : <Paper script={script} title={title} statusMap={statusMap} revision={`${rev.name} · ${rev.color} revision · ${rev.date}`} zoom={zoom} fontKey={JSON.stringify(production.fonts || '')} find={find} />}
          </section>
        </div>
      ) : empty && !(edit && edit.isNew) ? (
        <div className="t-card t-empty-card">
          <h2>No script yet</h2>
          <p>Write straight on the page, type in the text box, or use Add revision to paste a script or open a file.</p>
          <div className="t-row" style={{ justifyContent: 'center' }}>
            <button className="t-btn primary" onClick={() => newLine(-1, 'heading')}>Write on the page</button>
            <button className="t-btn" onClick={() => setMode('write')}>Write in the text box</button>
          </div>
        </div>
      ) : (
        <div className="sc-layout">
          <SceneNav scenes={script.scenes} />
          <div className="sc-page">
          <Paper script={script} title={title} statusMap={statusMap} revision={`${rev.name} · ${rev.color} revision · ${rev.date}`} zoom={zoom} fontKey={JSON.stringify(production.fonts || '')} ed={ed} find={find} te={te} />
          <div className="page-foot no-print">
            <button className="t-btn" onClick={addAtEnd} disabled={!!edit}><Icon name="plus" size={16} /> Add a line at the end</button>
            <p className="t-hint">Click any line on the page, or on the title page, to change it. Enter saves it and starts a new line under it. {saved ? 'Saved.' : 'Saving...'}</p>
          </div>
          </div>
        </div>
      )}

      {adding && <AddRevision onClose={() => { setAdding(false); setIncoming(null); }} initial={incoming} />}
      {editingRev && <EditRevision rev={rev} onClose={() => setEditingRev(false)} />}
      {pickFonts && <FontsDialog script={script} onClose={() => setPickFonts(false)} />}
      {stats && <StatsDialog script={script} onClose={() => setStats(false)} />}
    </div>
  );
}
