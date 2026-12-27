import { useMemo, useState } from 'react';
import { formatEighths, localToday } from './script.js';
import { groupDays, sceneCastIds, sceneSynopsis, stripClass, uid, useProduction, useScript, formatDate } from './store.jsx';
import { Icon, PdfButton, PrintSheet, ScreenHead } from './ui.jsx';

function addDays(iso, n) {
  const d = new Date(`${iso || localToday()}T12:00:00`);
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function ScheduleScreen() {
  const { production, update } = useProduction();
  const script = useScript();
  const [drag, setDrag] = useState(null);
  const [overId, setOverId] = useState(null);
  const [filter, setFilter] = useState({ q: '', ie: '', dn: '', cast: '' });

  const byNumber = useMemo(() => new Map(script.scenes.map((s) => [s.number, s])), [script.scenes]);
  const days = useMemo(() => groupDays(production, script.scenes), [production, script.scenes]);
  const dayOf = useMemo(() => {
    const m = new Map();
    for (const d of days) m.set(d.strip.id, d);
    return m;
  }, [days]);
  const placed = new Set(production.strips.filter((s) => s.type === 'scene').map((s) => s.scene));
  const unplaced = script.scenes.filter((s) => !placed.has(s.number));
  const castNames = (ids) => ids.map((id) => production.cast.find((c) => c.id === id)?.character || id).join(', ');
  const castOptions = production.cast.map((c) => ({ id: c.id, label: `${c.id} ${c.character}` }));

  const visibleUnplaced = unplaced.filter((s) => {
    if (filter.ie && s.ie !== filter.ie) return false;
    if (filter.dn && s.dn !== filter.dn) return false;
    if (filter.cast && !sceneCastIds(production, s).includes(filter.cast)) return false;
    if (filter.q && !`${s.number} ${s.heading} ${s.synopsis}`.toLowerCase().includes(filter.q.toLowerCase())) return false;
    return true;
  });

  const placeScenes = (numbers, beforeIndex) => update((p) => {
    const add = numbers.filter((n) => !p.strips.some((s) => s.type === 'scene' && s.scene === n)).map((n) => ({ id: uid('s'), type: 'scene', scene: n }));
    if (add.length === 0) return;
    let at = beforeIndex === undefined ? p.strips.length : beforeIndex;
    if (!p.strips.some((s) => s.type === 'day')) {
      p.strips.unshift({ id: uid('s'), type: 'day', date: localToday(), note: '' });
      at += 1;
    }
    p.strips.splice(at, 0, ...add);
  });

  const moveStrip = (id, beforeIndex) => update((p) => {
    const from = p.strips.findIndex((s) => s.id === id);
    if (from === -1) return;
    const [item] = p.strips.splice(from, 1);
    let at = beforeIndex === undefined ? p.strips.length : beforeIndex;
    if (beforeIndex !== undefined && from < beforeIndex) at -= 1;
    p.strips.splice(at, 0, item);
  });

  const shift = (i, delta) => update((p) => {
    const j = i + delta;
    if (j < 0 || j >= p.strips.length) return;
    [p.strips[i], p.strips[j]] = [p.strips[j], p.strips[i]];
  });

  const patch = (id, fields) => update((p) => { Object.assign(p.strips.find((s) => s.id === id), fields); });
  const remove = (id) => update((p) => { p.strips = p.strips.filter((s) => s.id !== id); }, 'Taken off the board');

  const addDay = () => update((p) => {
    const lastDay = [...p.strips].reverse().find((s) => s.type === 'day');
    p.strips.push({ id: uid('s'), type: 'day', date: lastDay ? addDays(lastDay.date, 1) : localToday(), note: '' });
  });
  const addBanner = () => update((p) => { p.strips.push({ id: uid('s'), type: 'banner', text: 'Company move' }); });

  const drop = (e, index) => {
    e.preventDefault();
    e.stopPropagation();
    if (drag?.kind === 'strip') moveStrip(drag.id, index);
    if (drag?.kind === 'scene') placeScenes([drag.number], index);
    setDrag(null);
    setOverId(null);
  };
  const dragProps = (strip, index) => ({
    draggable: true,
    onDragStart: (e) => { setDrag({ kind: 'strip', id: strip.id }); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', strip.id); },
    onDragEnd: () => { setDrag(null); setOverId(null); },
    onDragOver: (e) => { if (drag) { e.preventDefault(); setOverId(strip.id); } },
    onDrop: (e) => drop(e, index),
  });

  const totalPlaced = days.reduce((n, d) => n + d.eighths, 0);
  // Strips left over from scenes that are no longer in the script.
  const missingCount = production.strips.filter((s) => s.type === 'scene' && !byNumber.has(s.scene)).length;
  const removeMissing = () => update((p) => { p.strips = p.strips.filter((s) => s.type !== 'scene' || byNumber.has(s.scene)); });

  const printScene = (s, key) => (
    <tr key={key}>
      <td className="pr-no"><i className={stripClass(s)} />{s.number}</td><td>{s.ie}</td><td>{s.dn === 'N' ? 'Night' : 'Day'}</td>
      <td className="pr-set">{s.set || s.heading}</td><td className="pr-syn">{sceneSynopsis(production, s)}</td>
      <td>{formatEighths(s.eighths)}</td><td>{castNames(sceneCastIds(production, s))}</td>
    </tr>
  );

  return (
    <div className="t-screen">
      <ScreenHead title="Schedule" sub={`${days.length} shooting days · ${formatEighths(totalPlaced)} of ${formatEighths(script.totalEighths)} pages scheduled`}>
        {missingCount > 0 && <button className="t-btn" onClick={removeMissing}>Remove {missingCount} missing {missingCount === 1 ? 'scene' : 'scenes'}</button>}
        <PdfButton name="Schedule" disabled={production.strips.length === 0} />
        <button className="t-btn" onClick={addBanner}>Add banner</button>
        <button className="t-btn primary" onClick={addDay}><Icon name="plus" size={16} /> Day break</button>
      </ScreenHead>

      <div className="sb-layout">
        <section className="sb-board" aria-label="Stripboard">
          <ul className="sb-legend">
            <li><i className="int-d" />INT day</li><li><i className="ext-d" />EXT day</li><li><i className="int-n" />INT night</li><li><i className="ext-n" />EXT night</li>
          </ul>
          {production.strips.length === 0 && <div className="t-card t-empty-card"><p>The board is empty. Add a day break, then place scenes from the table.</p></div>}
          {production.strips.some((s) => s.type === 'scene') && (
            <div className="sb-cols" aria-hidden="true"><span /><span>Scene</span><span>I/E</span><span>D/N</span><span>Set</span><span>What happens</span><span>Pages</span><span>Cast</span><span className="sb-cols-end" /></div>
          )}
          {production.strips.map((strip, i) => {
            const over = overId === strip.id ? ' over' : '';
            const controls = (
              <span className="sb-controls">
                <button onClick={() => shift(i, -1)} aria-label="Move up" disabled={i === 0}><Icon name="up" size={14} /></button>
                <button onClick={() => shift(i, 1)} aria-label="Move down" disabled={i === production.strips.length - 1}><Icon name="down" size={14} /></button>
                <button onClick={() => remove(strip.id)} aria-label={strip.type === 'scene' ? 'Take off the board' : 'Delete'}><Icon name="close" size={14} /></button>
              </span>
            );
            if (strip.type === 'day') {
              const d = dayOf.get(strip.id);
              return (
                <div key={strip.id} className={`sb-day${over}`} {...dragProps(strip, i)}>
                  <span className="sb-grip"><Icon name="drag" size={16} /></span>
                  <b>Day {d.number}</b>
                  <input type="date" value={strip.date} onChange={(e) => patch(strip.id, { date: e.target.value })} aria-label="Shooting date" />
                  <span className="sb-dayname">{formatDate(strip.date, { weekday: 'long' })}</span>
                  <input className="sb-note" placeholder="Day note" value={strip.note || ''} onChange={(e) => patch(strip.id, { note: e.target.value })} aria-label="Day note" />
                  <strong>{d.scenes.length} scenes · {formatEighths(d.eighths)} pages</strong>
                  {controls}
                </div>
              );
            }
            if (strip.type === 'banner') {
              return (
                <div key={strip.id} className={`sb-banner${over}`} {...dragProps(strip, i)}>
                  <span className="sb-grip"><Icon name="drag" size={16} /></span>
                  <input value={strip.text} onChange={(e) => patch(strip.id, { text: e.target.value })} aria-label="Banner text" />
                  {controls}
                </div>
              );
            }
            const s = byNumber.get(strip.scene);
            if (!s) {
              return <div key={strip.id} className={`sb-strip missing${over}`} {...dragProps(strip, i)}><span className="sb-grip"><Icon name="drag" size={16} /></span><span className="sb-text">Scene {strip.scene} is not in the current script</span>{controls}</div>;
            }
            return (
              <div key={strip.id} className={`sb-strip ${stripClass(s)}${over}`} {...dragProps(strip, i)}>
                <span className="sb-grip"><Icon name="drag" size={16} /></span>
                <b className="sb-no">{s.number}</b>
                <span className="sb-ie">{s.ie}</span>
                <span className="sb-dn">{s.dn === 'N' ? 'N' : 'D'}</span>
                <span className="sb-set">{s.set || s.heading}</span>
                <span className="sb-syn">{sceneSynopsis(production, s)}</span>
                <span className="sb-pg">{formatEighths(s.eighths)}</span>
                <span className="sb-cast" title={castNames(sceneCastIds(production, s))}>{sceneCastIds(production, s).join(', ')}</span>
                {controls}
              </div>
            );
          })}
          <div className={`sb-drop${drag ? ' active' : ''}`} onDragOver={(e) => drag && e.preventDefault()} onDrop={(e) => drop(e, undefined)}>
            Drop here to place at the end
          </div>
        </section>

        <aside className="sb-side t-card" aria-label="Scenes not placed yet">
          <h2>Not placed yet <span className="t-count">{unplaced.length}</span></h2>
          <div className="sb-filters">
            <input placeholder="Search scenes" value={filter.q} onChange={(e) => setFilter({ ...filter, q: e.target.value })} aria-label="Search scenes" />
            <select value={filter.ie} onChange={(e) => setFilter({ ...filter, ie: e.target.value })} aria-label="INT or EXT">
              <option value="">INT + EXT</option><option>INT</option><option>EXT</option><option>INT/EXT</option>
            </select>
            <select value={filter.dn} onChange={(e) => setFilter({ ...filter, dn: e.target.value })} aria-label="Day or night">
              <option value="">Day + night</option><option value="D">Day</option><option value="N">Night</option>
            </select>
            <select value={filter.cast} onChange={(e) => setFilter({ ...filter, cast: e.target.value })} aria-label="Cast member">
              <option value="">Any cast</option>
              {castOptions.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </div>
          <div className="sb-unplaced">
            {visibleUnplaced.length === 0 && <p className="t-dim">{unplaced.length === 0 ? 'Every scene is on the board.' : 'No scenes match these filters.'}</p>}
            {visibleUnplaced.map((s) => (
              <div key={s.number} className={`sb-mini ${stripClass(s)}`} draggable
                onDragStart={(e) => { setDrag({ kind: 'scene', number: s.number }); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', s.number); }}
                onDragEnd={() => { setDrag(null); setOverId(null); }}>
                <b>{s.number}</b>
                <span><em>{s.ie} {s.set || s.heading}</em><small>{s.dn === 'N' ? 'Night' : 'Day'} · {formatEighths(s.eighths)} pp · {sceneCastIds(production, s).join(', ')}</small></span>
                <button onClick={() => placeScenes([s.number])} aria-label={`Place scene ${s.number} at the end of the board`}>Place</button>
              </div>
            ))}
          </div>
          {visibleUnplaced.length > 1 && <button className="t-btn" onClick={() => placeScenes(visibleUnplaced.map((s) => s.number))}>Place all shown</button>}
        </aside>
      </div>

      <PrintSheet title="SCHEDULE" facts={`${days.length} shooting ${days.length === 1 ? 'day' : 'days'} · ${formatEighths(totalPlaced)} of ${formatEighths(script.totalEighths)} pages`}>
        <table>
          <thead><tr><th>Scene</th><th>I/E</th><th>D/N</th><th>Set</th><th>What happens</th><th>Pages</th><th>Cast</th></tr></thead>
          <tbody>
            {production.strips.map((strip) => {
              if (strip.type === 'day') {
                const d = dayOf.get(strip.id);
                return (
                  <tr key={strip.id} className="pr-day"><td colSpan={7}>
                    <b>Day {d.number}</b> {formatDate(strip.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                    <span>{d.scenes.length} {d.scenes.length === 1 ? 'scene' : 'scenes'} · {formatEighths(d.eighths)} pages</span>
                    {strip.note && <p>{strip.note}</p>}
                  </td></tr>
                );
              }
              if (strip.type === 'banner') return <tr key={strip.id} className="pr-banner"><td colSpan={7}>{strip.text}</td></tr>;
              const s = byNumber.get(strip.scene);
              return s ? printScene(s, strip.id) : <tr key={strip.id}><td colSpan={7}>Scene {strip.scene} is not in the current script</td></tr>;
            })}
            {unplaced.length > 0 && <tr className="pr-day"><td colSpan={7}><b>Not placed yet</b><span>{unplaced.length} {unplaced.length === 1 ? 'scene' : 'scenes'}</span></td></tr>}
            {unplaced.map((s) => printScene(s, `u${s.number}`))}
          </tbody>
        </table>
      </PrintSheet>
    </div>
  );
}
