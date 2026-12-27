import { Fragment, useMemo, useState } from 'react';
import { clock, letter, suggestShots, wordLists } from './analyze.js';
import { formatDate, stripClass, uid, useProduction, useScript } from './store.jsx';
import { localToday } from './script.js';
import { GrowText, Icon, ListSearch, Modal, ScreenHead } from './ui.jsx';

const COVERAGE = [
  [1, 'Light', 'the fewest shots that still tell the scene'],
  [2, 'Normal', 'a shot for each speaker and each clear action'],
  [3, 'Full', 'everything: inserts, POVs, scenery and sounds'],
];

const SIZES = ['Extreme wide', 'Wide', 'Full', 'Medium wide', 'Medium', 'Medium close-up', 'Close-up', 'Extreme close-up', 'Two-shot', 'Over the shoulder', 'POV', 'Insert'];
const ANGLES = ['Eye level', 'Low', 'High', 'Overhead', 'Ground level', 'Dutch'];
const MOVES = ['Static', 'Pan', 'Tilt', 'Push in', 'Pull out', 'Track', 'Handheld', 'Slider', 'Crane', 'Steadicam', 'Drone', 'Zoom'];
const LENSES = ['14mm', '18mm', '24mm', '28mm', '35mm', '50mm', '85mm', '100mm', '135mm'];

function Options({ list, value, onChange, label }) {
  return (
    <select value={value || ''} onChange={(e) => onChange(e.target.value)} aria-label={label}>
      <option value="" />
      {list.map((o) => <option key={o}>{o}</option>)}
    </select>
  );
}

// The whole film's shot list in one table: a dark row per scene, then its shots.
export default function ShotsScreen() {
  const { production, update } = useProduction();
  const script = useScript();
  const [coverage, setCoverage] = useState(2);
  const [ask, setAsk] = useState(null); // the scene number waiting for "replace or add?"
  const [query, setQueryState] = useState('');
  const [active, setActive] = useState(null); // the shot being edited stays in view, even when it stops matching
  const setQuery = (v) => { setQueryState(v); setActive(null); };
  const lists = useMemo(() => wordLists(production), [production.wordLists]);
  const names = useMemo(() => script.people.map((p) => p.name), [script.people]);

  if (script.scenes.length === 0) {
    return (
      <div className="t-screen">
        <ScreenHead title="Shot list" />
        <div className="t-card t-empty-card"><h2>No scenes yet</h2><p>Add a script first, then plan shots scene by scene.</p></div>
      </div>
    );
  }

  const shotsOf = (number) => production.shots[number] || [];
  const change = (number, fn, undoLabel) => update((p) => { if (!p.shots[number]) p.shots[number] = []; fn(p.shots[number]); }, undoLabel);
  const setShot = (number, i, k, v) => change(number, (l) => { l[i][k] = v; });
  const relabel = (number, l) => { l.forEach((s, i) => { s.no = `${number}${letter(i)}`; }); };
  // a new shot goes after row `at` (or at the end) and starts as a copy of the framing above it
  const addShot = (number, at) => { setQuery(''); change(number, (l) => {
    const from = l[at ?? l.length - 1];
    const fresh = { id: uid('h'), no: '', size: from?.size || '', angle: from?.angle || 'Eye level', lens: from?.lens || '', move: 'Static', frame: from?.frame || '', desc: '', secs: 3, done: false };
    l.splice(at === undefined ? l.length : at + 1, 0, fresh);
    relabel(number, l);
  }); };
  const remove = (number, i) => change(number, (l) => { l.splice(i, 1); relabel(number, l); }, 'Shot deleted');
  const move = (number, i, d) => change(number, (l) => { const j = i + d; if (j >= 0 && j < l.length) { [l[i], l[j]] = [l[j], l[i]]; relabel(number, l); } });

  // Shots worked out from the scene text. A scene that already has shots is never touched without asking.
  const suggestFor = (s) => {
    const earlier = script.scenes.slice(0, script.scenes.indexOf(s));
    const firstTimeHere = !earlier.some((x) => x.set === s.set);
    const met = [...new Set(earlier.flatMap((x) => x.characters))]; // people the film has already shown
    return suggestShots(s, { lists, people: names, coverage, firstTimeHere, met });
  };
  const fill = (number, mode) => {
    const made = suggestFor(script.scenes.find((s) => s.number === number));
    update((p) => {
      const old = mode === 'add' ? (p.shots[number] || []) : [];
      p.shots[number] = [...old, ...made];
      relabel(number, p.shots[number]);
    });
    setAsk(null);
    setQuery('');
  };
  const suggest = (number) => { if (shotsOf(number).length) setAsk(number); else fill(number, 'replace'); };
  const emptyScenes = script.scenes.filter((s) => !shotsOf(s.number).length);
  const fillEmpty = () => update((p) => { for (const s of emptyScenes) p.shots[s.number] = suggestFor(s); });

  const secsOf = (l) => l.reduce((n, s) => n + (Number(s.secs) || 0), 0);
  // Save as PDF: the browser's print window does it (pick "Save as PDF"). The page title becomes the file name.
  const savePdf = () => {
    const old = document.title;
    const back = () => { document.title = old; window.removeEventListener('afterprint', back); };
    window.addEventListener('afterprint', back);
    document.title = `${production.info.title || 'Production'} - Shot list`;
    window.print();
    setTimeout(back, 1500);
  };
  const live = script.scenes.map((s) => shotsOf(s.number));
  const totalShots = live.reduce((n, l) => n + l.length, 0);
  const totalDone = live.reduce((n, l) => n + l.filter((s) => s.done).length, 0);
  const allSecs = live.reduce((n, l) => n + secsOf(l), 0);

  // search: a scene that matches shows all its shots; otherwise only the shots that match
  const q = query.trim().toLowerCase();
  const has = (...words) => words.some((w) => String(w || '').toLowerCase().includes(q));
  const shown = script.scenes.map((sc) => {
    const all = shotsOf(sc.number).map((s, i) => ({ s, i }));
    if (!q || has(`${sc.number} · ${sc.heading}`)) return { sc, rows: all, part: false };
    const hit = all.filter(({ s }) => s.id === active || has(s.no, s.size, s.angle, s.lens, s.move, s.frame, s.desc));
    return { sc, rows: hit, part: true };
  }).filter((x) => !x.part || x.rows.length);
  const shownShots = shown.reduce((n, x) => n + x.rows.length, 0);

  return (
    <div className="t-screen">
      <ScreenHead title="Shot list" sub={`${totalShots} shots · ${totalDone} done · ${allSecs ? `runs ${clock(allSecs)}` : 'no times yet'} · the script reads about ${clock(script.totalSeconds)}`}>
        <label className="sl-cover" title={COVERAGE.find((c) => c[0] === coverage)[2]}>Coverage
          <select className="t-select" value={coverage} onChange={(e) => setCoverage(Number(e.target.value))} aria-label="Coverage">
            {COVERAGE.map(([v, name]) => <option key={v} value={v}>{name}</option>)}
          </select>
        </label>
        <button className="t-btn" onClick={savePdf} disabled={totalShots === 0} title='Opens the print window: choose "Save as PDF"'><Icon name="print" size={16} /> Save as PDF</button>
        {emptyScenes.length > 0 && <button className="t-btn primary" onClick={fillEmpty}>Suggest shots for {emptyScenes.length} empty {emptyScenes.length === 1 ? 'scene' : 'scenes'}</button>}
      </ScreenHead>
      {ask !== null && (
        <Modal title={`Scene ${ask} already has ${shotsOf(ask).length} ${shotsOf(ask).length === 1 ? 'shot' : 'shots'}`} onClose={() => setAsk(null)}>
          <p className="t-hint">Replace them with the suggested shots, or keep them and add the suggestions after?</p>
          <div className="t-row end">
            <button className="t-btn" onClick={() => setAsk(null)}>Cancel</button>
            <button className="t-btn" onClick={() => fill(ask, 'add')}>Add after</button>
            <button className="t-btn primary" onClick={() => fill(ask, 'replace')}>Replace</button>
          </div>
        </Modal>
      )}

      <ListSearch value={query} onChange={setQuery} label="Search shots and scenes" count={`${shownShots} of ${totalShots}`} />

      <div className="sl-wrap">
        <table className="sl">
          <thead>
            <tr><th className="c-done" title="Done" /><th>Shot</th><th>Size</th><th>Angle</th><th>Lens</th><th>Move</th><th>Secs</th><th>In frame</th><th>Description</th><th className="c-acts" /></tr>
          </thead>
          <tbody>
            {shown.length === 0 && <tr className="sl-none"><td colSpan={10} className="t-empty">Nothing matches “{query.trim()}”.</td></tr>}
            {shown.map(({ sc, rows, part }) => {
              const shots = shotsOf(sc.number);
              return (
                <Fragment key={sc.number}>
                  <tr className="sl-scene">
                    <td colSpan={10}>
                      <div>
                        <i className={`strip-dot ${stripClass(sc)}`} />
                        <b>{sc.number} · {sc.heading}</b>
                        <span>{shots.length ? `${shots.length} ${shots.length === 1 ? 'shot' : 'shots'} · ${secsOf(shots) ? clock(secsOf(shots)) : 'no times yet'}` : 'no shots yet'} · reads {clock(sc.seconds)}</span>
                        <button onClick={() => suggest(sc.number)} title={`Work out shots from the scene text (${COVERAGE.find((c) => c[0] === coverage)[1].toLowerCase()} coverage)`}>Suggest</button>
                        <button onClick={() => addShot(sc.number)} title="Add an empty shot at the end of this scene">Add shot</button>
                      </div>
                    </td>
                  </tr>
                  {rows.map(({ s, i }) => (
                    <tr key={s.id} className={s.done ? 'done' : ''} onFocus={() => setActive(s.id)}>
                      <td className="c-done"><label><input type="checkbox" checked={!!s.done} onChange={(e) => setShot(sc.number, i, 'done', e.target.checked)} aria-label={`Shot ${s.no} done`} title="Done" /></label></td>
                      <td className="c-no"><input value={s.no} onChange={(e) => setShot(sc.number, i, 'no', e.target.value)} aria-label="Shot" /></td>
                      <td className="c-size" data-label="Size"><Options list={SIZES} value={s.size} onChange={(v) => setShot(sc.number, i, 'size', v)} label="Size" /></td>
                      <td className="c-angle" data-label="Angle"><Options list={ANGLES} value={s.angle} onChange={(v) => setShot(sc.number, i, 'angle', v)} label="Angle" /></td>
                      <td className="c-lens" data-label="Lens"><input list="lenses" value={s.lens} onChange={(e) => setShot(sc.number, i, 'lens', e.target.value)} aria-label="Lens" /></td>
                      <td className="c-move" data-label="Move"><Options list={MOVES} value={s.move} onChange={(v) => setShot(sc.number, i, 'move', v)} label="Move" /></td>
                      <td className="c-secs" data-label="Secs"><input type="number" min="1" max="600" value={s.secs ?? ''} onChange={(e) => setShot(sc.number, i, 'secs', e.target.value === '' ? '' : Number(e.target.value))} aria-label="Seconds" /></td>
                      <td className="c-frame" data-label="In frame"><GrowText value={s.frame || ''} onChange={(v) => setShot(sc.number, i, 'frame', v)} label="In frame" /></td>
                      <td className="c-desc" data-label="Description"><GrowText value={s.desc || ''} onChange={(v) => setShot(sc.number, i, 'desc', v)} label="Description" /></td>
                      <td className="c-acts">
                        <button onClick={() => move(sc.number, i, -1)} disabled={part || i === 0} title={part ? 'Clear the search to move shots' : 'Move up'} aria-label="Move up"><Icon name="up" size={15} /></button>
                        <button onClick={() => move(sc.number, i, 1)} disabled={part || i === shots.length - 1} title={part ? 'Clear the search to move shots' : 'Move down'} aria-label="Move down"><Icon name="down" size={15} /></button>
                        <button onClick={() => addShot(sc.number, i)} title="Add a shot after this" aria-label="Add a shot after this"><Icon name="plus" size={15} /></button>
                        <button onClick={() => remove(sc.number, i)} title="Delete" aria-label="Delete shot"><Icon name="trash" size={15} /></button>
                      </td>
                    </tr>
                  ))}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      <datalist id="lenses">{LENSES.map((l) => <option key={l} value={l} />)}</datalist>

      {/* What goes on paper / into the PDF: plain text, no boxes or buttons. Hidden on screen. */}
      <div className="sl-print">
        <header>
          <div>
            <h1>{production.info.title || 'Untitled production'}</h1>
            <p>{[production.info.company, production.info.director ? `Director: ${production.info.director}` : ''].filter(Boolean).join(' · ')}</p>
          </div>
          <div className="r">
            <strong>SHOT LIST</strong>
            <span>{totalShots} shots · runs {clock(allSecs)}</span>
            <span>{formatDate(localToday(), { day: 'numeric', month: 'long', year: 'numeric' })}</span>
          </div>
        </header>
        <table>
          <thead>
            <tr><th className="p-done">Done</th><th className="p-no">Shot</th><th>Size</th><th>Angle</th><th>Lens</th><th>Move</th><th className="p-secs">Secs</th><th>In frame</th><th className="p-desc">Description</th></tr>
          </thead>
          <tbody>
            {script.scenes.map((sc) => {
              const shots = shotsOf(sc.number);
              if (!shots.length) return null;
              return (
                <Fragment key={sc.number}>
                  <tr className="p-scene"><td colSpan={9}>SCENE {sc.number} · {sc.heading}<span>{shots.length} {shots.length === 1 ? 'shot' : 'shots'} · {clock(secsOf(shots))}</span></td></tr>
                  {shots.map((s) => (
                    <tr key={s.id}>
                      <td className="p-done"><i>{s.done ? '✓' : ''}</i></td>
                      <td className="p-no">{s.no}</td><td>{s.size}</td><td>{s.angle}</td><td>{s.lens}</td><td>{s.move}</td>
                      <td className="p-secs">{s.secs}</td><td>{s.frame}</td><td className="p-desc">{s.desc}</td>
                    </tr>
                  ))}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="t-hint no-print"><Icon name="check" size={14} /> Click any cell to change it. Shot numbers follow the order (2A, 2B, ...) when you move, add or delete a shot.</p>
    </div>
  );
}
