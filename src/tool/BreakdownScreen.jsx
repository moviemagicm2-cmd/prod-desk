import { useEffect, useMemo, useRef, useState } from 'react';
import { autoItems, hiddenKey, wordLists } from './analyze.js';
import { CATEGORIES, CATEGORY_BY_ID } from './categories.js';
import { LIST_CATS, WORD_LISTS } from './dictionaries.js';
import { overRtl } from './languages.js';
import { formatEighths } from './script.js';
import { sceneSynopsis, stripClass, uid, useProduction, useScript } from './store.jsx';
import { ScriptElement } from './ScriptScreen.jsx';
import { Icon, Modal, PdfButton, ScreenHead } from './ui.jsx';

// Everything the script itself tells us about one scene: the people in it and what the word lists find.
// Items taken off by hand (hiddenAuto) are left out.
export function sceneAuto(production, scene, lists, names) {
  const hidden = production.hiddenAuto || [];
  const all = [
    ...scene.characters.map((c) => ({ cat: 'cast', text: c })),
    ...autoItems(scene, lists, names),
  ];
  const shown = all.filter((it) => !hidden.includes(hiddenKey(scene.number, it.cat, it.text)));
  return { shown, hiddenCount: all.length - shown.length };
}

const isLetter = (ch) => !!ch && /\p{L}/u.test(ch);

// Split a line into plain and tagged pieces (longest tags first, no overlaps).
function highlight(text, tags) {
  const lower = text.toLowerCase();
  const ranges = [];
  const sorted = [...tags].sort((a, b) => b.text.length - a.text.length);
  for (const t of sorted) {
    const phrase = t.text.toLowerCase();
    if (!phrase) continue;
    let from = 0;
    while (true) {
      const i = lower.indexOf(phrase, from);
      if (i === -1) break;
      let end = i + phrase.length;
      from = end;
      // whole words only (a short word is not found inside a longer one); a plural ending is taken along
      if (isLetter(lower[i - 1])) continue;
      if (lower.startsWith('es', end) && !isLetter(lower[end + 2])) end += 2;
      else if (lower[end] === 's' && !isLetter(lower[end + 1])) end += 1;
      if (isLetter(lower[end]) && /[a-z]/.test(phrase)) continue;
      if (!ranges.some((r) => i < r.end && end > r.start)) ranges.push({ start: i, end, cat: t.cat });
    }
  }
  ranges.sort((a, b) => a.start - b.start);
  const out = [];
  let pos = 0;
  for (const r of ranges) {
    if (r.start > pos) out.push(text.slice(pos, r.start));
    out.push(<mark key={r.start} className="tagged" title={CATEGORY_BY_ID[r.cat].label} style={{ background: CATEGORY_BY_ID[r.cat].color }}>{text.slice(r.start, r.end)}</mark>);
    pos = r.end;
  }
  if (pos < text.length) out.push(text.slice(pos));
  return out;
}

function BreakdownText({ scene, tags, containerRef }) {
  return (
    <div className="bd-text paper-mini" ref={containerRef}>
      {scene.elements.map((el, i) => (
        <ScriptElement key={i} el={el} number={scene.number} over={overRtl(scene.elements, i)}>
          {el.type === 'character'
            ? <mark className="tagged" title="Cast" style={{ background: CATEGORY_BY_ID.cast.color }}>{el.text}</mark>
            : highlight(el.text, tags)}
        </ScriptElement>
      ))}
    </div>
  );
}

function CategoryBox({ cat, items, onRemove, onHide }) {
  return (
    <div className="bd-cat" style={{ '--cat': cat.color }}>
      <h3><i style={{ background: cat.color }} />{cat.label}<span>{items.length || ''}</span></h3>
      <div className="bd-chips">
        {items.length === 0 && <small className="t-dim">None</small>}
        {items.map((it) => (
          <span key={it.id} className="bd-chip" style={{ background: cat.color }}>
            {it.text}
            {it.auto ? <small>auto</small> : null}
            {onRemove && <button onClick={() => (it.auto ? onHide(cat.id, it.text) : onRemove(it.id))} aria-label={`Remove ${it.text}`}>×</button>}
          </span>
        ))}
      </div>
    </div>
  );
}

function Sheet({ scene, production, update, interactive, lists, names }) {
  const containerRef = useRef(null);
  const [phrase, setPhrase] = useState('');
  const tags = production.tags.filter((t) => t.scene === scene.number);
  const auto = useMemo(() => sceneAuto(production, scene, lists, names), [production, scene, lists, names]);

  useEffect(() => {
    if (!interactive) return undefined;
    const on = () => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || !containerRef.current) return;
      if (!containerRef.current.contains(sel.anchorNode)) return;
      const first = sel.toString().split('\n').map((s) => s.replace(/\s+/g, ' ').trim()).find(Boolean);
      if (first) setPhrase(first.slice(0, 80));
    };
    document.addEventListener('selectionchange', on);
    return () => document.removeEventListener('selectionchange', on);
  }, [interactive]);

  const phraseRef = useRef(null);
  const addTag = (cat) => {
    const text = phrase.trim();
    if (!text) { phraseRef.current?.focus(); return; } // no words yet: show where they go
    update((p) => {
      if (!p.tags.some((t) => t.scene === scene.number && t.cat === cat && t.text.toLowerCase() === text.toLowerCase())) {
        p.tags.push({ id: uid('t'), scene: scene.number, cat, text });
      }
    });
    setPhrase('');
    window.getSelection()?.removeAllRanges();
  };
  const removeTag = (id) => update((p) => { p.tags = p.tags.filter((t) => t.id !== id); });
  // an automatic find that is wrong for this scene: take it off (it can be brought back)
  const hideAuto = (cat, text) => update((p) => { p.hiddenAuto = [...(p.hiddenAuto || []), hiddenKey(scene.number, cat, text)]; });
  const showHidden = () => update((p) => { p.hiddenAuto = (p.hiddenAuto || []).filter((k) => !k.startsWith(`${scene.number}|`)); });

  const boxes = CATEGORIES.map((cat) => {
    const manual = tags.filter((t) => t.cat === cat.id);
    const typed = new Set(manual.map((t) => t.text.toLowerCase()));
    const found = auto.shown.filter((it) => it.cat === cat.id && !typed.has(it.text.toLowerCase())).map((it) => ({ id: `auto-${cat.id}-${it.text}`, text: it.text, auto: true }));
    return { cat, items: [...found, ...manual] };
  });
  // on screen only the categories with something in them get a box; the printed sheet shows every one
  const filled = interactive ? boxes.filter((b) => b.items.length) : boxes;
  const bare = interactive ? boxes.filter((b) => !b.items.length) : [];
  const marks = [...tags, ...auto.shown.filter((it) => it.cat !== 'cast')];

  return (
    <section className="bd-sheet t-card">
      <div className="bd-head">
        <div className="bd-num">{scene.number}</div>
        <div className="bd-meta">
          <h2>{scene.heading}</h2>
          <div className="bd-facts">
            <span><small>INT/EXT</small>{scene.ie}</span>
            <span><small>Day/Night</small>{scene.dn === 'N' ? 'Night' : 'Day'}{scene.tod && !['DAY', 'NIGHT'].includes(scene.tod) ? ` (${scene.tod.toLowerCase()})` : ''}</span>
            <span><small>Set</small>{scene.set || '-'}</span>
            <span><small>Pages</small>{formatEighths(scene.eighths)}</span>
            <span><small>Speaking</small>{(scene.speaking || scene.characters).length}</span>
          </div>
        </div>
      </div>
      <label className="bd-syn">Synopsis
        <textarea rows={2} value={sceneSynopsis(production, scene)} disabled={!interactive}
          onChange={(e) => update((p) => { p.sceneNotes[scene.number] = { ...(p.sceneNotes[scene.number] || {}), synopsis: e.target.value }; })} />
      </label>

      {interactive && (
        <div className="bd-tagbar">
          <div className="bd-tagbar-in">
            <input ref={phraseRef} value={phrase} onChange={(e) => setPhrase(e.target.value)} placeholder="Words from the scene" aria-label="Words to add" />
          </div>
          <p className="bd-how" role="status">{phrase.trim() ? <>Now pick where <b>{phrase.trim()}</b> belongs:</> : 'Select words in the scene below, or type them above. Then pick where they belong:'}</p>
          <div className="bd-cat-buttons">
            {CATEGORIES.map((c) => (
              <button key={c.id} className={phrase.trim() ? 'ready' : ''} onMouseDown={(e) => e.preventDefault()} onClick={() => addTag(c.id)}>
                <i style={{ background: c.color }} />{c.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="bd-body">
        <BreakdownText scene={scene} tags={marks} containerRef={containerRef} />
        <div className="bd-cats">
          {filled.map(({ cat, items }) => <CategoryBox key={cat.id} cat={cat} items={items} onRemove={interactive ? removeTag : null} onHide={hideAuto} />)}
          {bare.length > 0 && <p className="bd-bare">{filled.length ? 'Nothing yet for' : 'Nothing tagged yet:'} {bare.map(({ cat }) => cat.label).join(', ')}.</p>}
          {interactive && auto.hiddenCount > 0 && (
            <button className="bd-restore" onClick={showHidden}>{auto.hiddenCount} automatic {auto.hiddenCount === 1 ? 'find' : 'finds'} removed here. Bring back</button>
          )}
        </div>
      </div>
    </section>
  );
}

// The lists that drive the automatic breakdown, one word or phrase per line.
function WordListsDialog({ onClose }) {
  const { production, update } = useProduction();
  const [draft, setDraft] = useState(() => {
    const cur = wordLists(production);
    return Object.fromEntries(LIST_CATS.map((c) => [c, cur[c].join('\n')]));
  });
  const save = () => {
    update((p) => {
      const out = {};
      for (const c of LIST_CATS) {
        const words = draft[c].split('\n').map((x) => x.trim().toLowerCase()).filter(Boolean);
        if (words.join('|') !== WORD_LISTS[c].join('|')) out[c] = [...new Set(words)];
      }
      p.wordLists = Object.keys(out).length ? out : null;
    });
    onClose();
  };
  return (
    <Modal title="Word lists" onClose={onClose} wide>
      <p className="t-hint">These lists decide what the breakdown finds on its own. One word or phrase per line; words in Kannada, Hindi, Tamil or any Indian language work too. They are saved with this production.</p>
      <div className="wl-grid">
        {LIST_CATS.map((c) => (
          <label key={c}><span><i style={{ background: CATEGORY_BY_ID[c].color }} />{CATEGORY_BY_ID[c].label}</span>
            <textarea className="t-textarea" rows={7} value={draft[c]} onChange={(e) => setDraft({ ...draft, [c]: e.target.value })} spellCheck={false} />
          </label>
        ))}
      </div>
      <div className="t-row end">
        <button className="t-btn" onClick={() => setDraft(Object.fromEntries(LIST_CATS.map((c) => [c, WORD_LISTS[c].join('\n')])))}>Back to the built-in lists</button>
        <button className="t-btn" onClick={onClose}>Cancel</button>
        <button className="t-btn primary" onClick={save}>Save lists</button>
      </div>
    </Modal>
  );
}

export default function BreakdownScreen() {
  const { production, update } = useProduction();
  const script = useScript();
  const [sel, setSel] = useState(script.scenes[0]?.number || '');
  const [all, setAll] = useState(false);
  const [editLists, setEditLists] = useState(false);
  const scene = script.scenes.find((s) => s.number === sel) || script.scenes[0];
  const idx = scene ? script.scenes.indexOf(scene) : -1;
  const lists = useMemo(() => wordLists(production), [production.wordLists]);
  const names = useMemo(() => script.people.map((p) => p.name), [script.people]);
  const counts = useMemo(() => {
    const m = {};
    for (const t of production.tags) m[t.scene] = (m[t.scene] || 0) + 1;
    for (const s of script.scenes) {
      const typed = new Set(production.tags.filter((t) => t.scene === s.number).map((t) => `${t.cat}|${t.text.toLowerCase()}`));
      m[s.number] = (m[s.number] || 0) + sceneAuto(production, s, lists, names).shown.filter((it) => !typed.has(`${it.cat}|${it.text.toLowerCase()}`)).length;
    }
    return m;
  }, [production, script.scenes, lists, names]);

  if (!scene) {
    return (
      <div className="t-screen">
        <ScreenHead title="Breakdown" />
        <div className="t-card t-empty-card"><h2>No scenes yet</h2><p>Add a script first. Scenes are found from the sluglines (INT. or EXT.).</p></div>
      </div>
    );
  }

  if (all) {
    return (
      <div className="t-screen">
        <ScreenHead title="All breakdown sheets" sub="One sheet per scene, one per printed page.">
          <button className="t-btn" onClick={() => setAll(false)}>Back</button>
          <PdfButton name="Breakdown" primary />
        </ScreenHead>
        <div className="bd-all">
          {script.scenes.map((s) => <Sheet key={s.number} scene={s} production={production} update={update} interactive={false} lists={lists} names={names} />)}
        </div>
      </div>
    );
  }

  return (
    <div className="t-screen">
      <ScreenHead title="Breakdown" sub={`${script.scenes.length} scenes · ${formatEighths(script.totalEighths)} pages · filled in from the script, correct anything by hand`}>
        <button className="t-btn" onClick={() => setEditLists(true)}>Word lists</button>
        <button className="t-btn" onClick={() => setAll(true)}><Icon name="print" size={16} /> All sheets / PDF</button>
      </ScreenHead>
      {editLists && <WordListsDialog onClose={() => setEditLists(false)} />}
      <div className="bd-layout">
        <aside className="bd-list" aria-label="Scenes">
          {script.scenes.map((s) => (
            <button key={s.number} className={`bd-item${s.number === scene.number ? ' on' : ''}`} onClick={() => setSel(s.number)} aria-current={s.number === scene.number ? 'true' : undefined}>
              <i className={`strip-dot ${stripClass(s)}`} />
              <b>{s.number}</b>
              <span><em>{s.ie} {s.set || s.heading}</em><small>{s.dn === 'N' ? 'Night' : 'Day'} · {formatEighths(s.eighths)} pp{counts[s.number] ? ` · ${counts[s.number]} items` : ''}</small></span>
            </button>
          ))}
        </aside>
        <div className="bd-main">
          <div className="bd-picker">
            <button className="t-btn" disabled={idx <= 0} onClick={() => setSel(script.scenes[idx - 1].number)} aria-label="Previous scene"><Icon name="up" size={16} /></button>
            <select value={scene.number} onChange={(e) => setSel(e.target.value)} aria-label="Scene">
              {script.scenes.map((s) => <option key={s.number} value={s.number}>{s.number}. {s.ie} {s.set || s.heading}</option>)}
            </select>
            <button className="t-btn" disabled={idx >= script.scenes.length - 1} onClick={() => setSel(script.scenes[idx + 1].number)} aria-label="Next scene"><Icon name="down" size={16} /></button>
          </div>
          <Sheet key={scene.number} scene={scene} production={production} update={update} interactive lists={lists} names={names} />
        </div>
      </div>
    </div>
  );
}
