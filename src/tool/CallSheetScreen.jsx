import { useMemo, useState } from 'react';
import { formatEighths } from './script.js';
import { formatDate, groupDays, sceneCastIds, sceneSynopsis, useProduction, useScript } from './store.jsx';
import { ConfirmModal, GrowText, Icon, PdfButton, ScreenHead } from './ui.jsx';

function locationsFor(production, scenes) {
  const found = [];
  for (const s of scenes) {
    const set = (s.set || '').toLowerCase();
    for (const loc of production.locations) {
      const sets = (loc.sets || '').split(/[,;\n]/).map((x) => x.trim().toLowerCase()).filter(Boolean);
      if ((sets.some((x) => set === x || set.includes(x) || x.includes(set)) && set) && !found.includes(loc)) found.push(loc);
    }
  }
  return found;
}

function generateSheet(production, day, scenes) {
  const generalCall = '07:00';
  const locs = locationsFor(production, day.scenes);
  const ids = [];
  for (const s of day.scenes) for (const id of sceneCastIds(production, s)) if (!ids.includes(id)) ids.push(id);
  return {
    generalCall,
    sunrise: '', sunset: '', weather: '',
    location: locs.map((l) => l.name).join(' / '),
    address: locs.map((l) => l.address).filter(Boolean).join(' / '),
    parking: locs.map((l) => l.notes).filter(Boolean).join(' '),
    hospital: '',
    notes: day.strip.note || '',
    scenes: day.scenes.map((s) => ({ scene: s.number, ie: `${s.ie} ${s.dn === 'N' ? 'N' : 'D'}`, set: s.set || s.heading, synopsis: sceneSynopsis(production, s), pages: formatEighths(s.eighths), cast: sceneCastIds(production, s).join(', ') })),
    cast: ids.map((id) => {
      const c = production.cast.find((x) => x.id === id);
      return { id, name: c ? c.actor : '', character: c ? c.character : id, call: generalCall, makeup: '', onSet: '' };
    }),
    crew: production.crew.map((c) => ({ dept: c.dept, role: c.role, name: c.name, phone: c.phone, call: c.call || generalCall })),
  };
}

function Cell({ value, onChange, label, type = 'text', className = '' }) {
  return <input className={`cs-in ${className}`} type={type} value={value || ''} onChange={(e) => onChange(e.target.value)} aria-label={label} />;
}

export default function CallSheetScreen() {
  const { production, update } = useProduction();
  const script = useScript();
  const days = useMemo(() => groupDays(production, script.scenes), [production, script.scenes]);
  const [dayId, setDayId] = useState(days[0]?.strip.id || '');
  const [askRegen, setAskRegen] = useState(false);
  const day = days.find((d) => d.strip.id === dayId) || days[0];

  const generated = useMemo(() => (day ? generateSheet(production, day, script.scenes) : null), [production, day, script.scenes]);

  if (!day) {
    return (
      <div className="t-screen">
        <ScreenHead title="Call sheet" />
        <div className="t-card t-empty-card"><h2>No shooting days yet</h2><p>Open the Schedule screen, add a day break and place some scenes. A call sheet is made for each day.</p></div>
      </div>
    );
  }

  const saved = production.callsheets[day.strip.id];
  const sheet = saved || generated;
  const edit = (fn, undoLabel) => update((p) => {
    const cur = p.callsheets[day.strip.id] || structuredClone(generated);
    fn(cur);
    p.callsheets[day.strip.id] = cur;
  }, undoLabel);
  const set = (field) => (v) => edit((s) => { s[field] = v; });
  const setRow = (list, i, field, v) => edit((s) => { s[list][i][field] = v; });
  const addRow = (list, row) => edit((s) => { s[list].push(row); });
  const delRow = (list, i) => edit((s) => { s[list].splice(i, 1); }, 'Row deleted');

  const depts = [...new Set(sheet.crew.map((c) => c.dept || 'Other'))];

  return (
    <div className="t-screen cs-screen">
      <ScreenHead title="Call sheet" sub={saved ? 'Edited by hand. Regenerate to refill it from the schedule.' : 'Filled in from the schedule. Click any field to edit it.'}>
        <select className="t-select" value={day.strip.id} onChange={(e) => setDayId(e.target.value)} aria-label="Shooting day">
          {days.map((d) => <option key={d.strip.id} value={d.strip.id}>Day {d.number} · {formatDate(d.strip.date, { weekday: 'short', day: 'numeric', month: 'short' })}</option>)}
        </select>
        {saved && <button className="t-btn" onClick={() => setAskRegen(true)}>Regenerate</button>}
        {askRegen && <ConfirmModal title="Regenerate this call sheet?" message="Your hand edits on this day's call sheet are replaced with a fresh one built from the schedule." yes="Regenerate" onYes={() => update((p) => { delete p.callsheets[day.strip.id]; })} onClose={() => setAskRegen(false)} />}
        <PdfButton name={`Call sheet day ${day.number}`} primary />
      </ScreenHead>

      <div className="cs-wrap">
        <article className="cs-paper" aria-label="Call sheet">
          <header className="cs-top">
            <div>
              <h2>{production.info.title}</h2>
              <p>{production.info.company}</p>
            </div>
            <div className="cs-day">
              <strong>CALL SHEET</strong>
              <span>Day {day.number} of {days.length}</span>
              <span>{formatDate(day.strip.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
            </div>
          </header>

          <div className="cs-grid">
            <label>General call<Cell value={sheet.generalCall} onChange={set('generalCall')} label="General call" type="time" className="big" /></label>
            <label>Sunrise<Cell value={sheet.sunrise} onChange={set('sunrise')} label="Sunrise" type="time" /></label>
            <label>Sunset<Cell value={sheet.sunset} onChange={set('sunset')} label="Sunset" type="time" /></label>
            <label>Weather<Cell value={sheet.weather} onChange={set('weather')} label="Weather" /></label>
            <label>Director<span className="cs-static">{production.info.director}</span></label>
            <label>Producer<span className="cs-static">{production.info.producer}</span></label>
          </div>

          <div className="cs-grid two">
            <label>Location<Cell value={sheet.location} onChange={set('location')} label="Location" /></label>
            <label>Address<Cell value={sheet.address} onChange={set('address')} label="Address" /></label>
            <label>Parking and access<Cell value={sheet.parking} onChange={set('parking')} label="Parking and access" /></label>
            <label>Nearest hospital<Cell value={sheet.hospital} onChange={set('hospital')} label="Nearest hospital" /></label>
          </div>

          <h3 className="cs-h">Scenes</h3>
          <div className="cs-scroll"><table className="cs-table cs-scenes">
            <thead><tr><th>Sc</th><th>I/E D/N</th><th>Set</th><th>Description</th><th>Pages</th><th>Cast</th><th className="no-print" /></tr></thead>
            <tbody>
              {sheet.scenes.map((r, i) => (
                <tr key={i}>
                  <td data-label="Sc"><Cell value={r.scene} onChange={(v) => setRow('scenes', i, 'scene', v)} label="Scene" className="w-sm" /></td>
                  <td data-label="I/E D/N"><Cell value={r.ie} onChange={(v) => setRow('scenes', i, 'ie', v)} label="INT/EXT, day/night" className="w-md" /></td>
                  <td data-label="Set"><GrowText className="cs-in" value={r.set || ''} onChange={(v) => setRow('scenes', i, 'set', v)} label="Set" /></td>
                  <td data-label="Description"><GrowText className="cs-in" value={r.synopsis || ''} onChange={(v) => setRow('scenes', i, 'synopsis', v)} label="Description" /></td>
                  <td data-label="Pages"><Cell value={r.pages} onChange={(v) => setRow('scenes', i, 'pages', v)} label="Pages" className="w-md" /></td>
                  <td data-label="Cast"><Cell value={r.cast} onChange={(v) => setRow('scenes', i, 'cast', v)} label="Cast" className="w-md" /></td>
                  <td className="no-print"><button className="t-icon-btn" onClick={() => delRow('scenes', i)} aria-label="Remove row"><Icon name="trash" size={14} /></button></td>
                </tr>
              ))}
              <tr className="cs-total"><td colSpan={4}>Total pages</td><td colSpan={3}>{formatEighths(day.eighths)}</td></tr>
            </tbody>
          </table></div>
          <button className="t-btn no-print" onClick={() => addRow('scenes', { scene: '', ie: '', set: '', synopsis: '', pages: '', cast: '' })}><Icon name="plus" size={14} /> Add scene row</button>

          <h3 className="cs-h">Cast</h3>
          <div className="cs-scroll"><table className="cs-table">
            <thead><tr><th>ID</th><th>Cast</th><th>Character</th><th>Make-up / wardrobe</th><th>Call</th><th>On set</th><th className="no-print" /></tr></thead>
            <tbody>
              {sheet.cast.map((r, i) => (
                <tr key={i}>
                  <td data-label="ID"><Cell value={r.id} onChange={(v) => setRow('cast', i, 'id', v)} label="Cast ID" className="w-sm" /></td>
                  <td data-label="Cast"><Cell value={r.name} onChange={(v) => setRow('cast', i, 'name', v)} label="Cast name" /></td>
                  <td data-label="Character"><Cell value={r.character} onChange={(v) => setRow('cast', i, 'character', v)} label="Character" /></td>
                  <td data-label="Make-up"><Cell value={r.makeup} onChange={(v) => setRow('cast', i, 'makeup', v)} label="Make-up and wardrobe call" type="time" className="w-md" /></td>
                  <td data-label="Call"><Cell value={r.call} onChange={(v) => setRow('cast', i, 'call', v)} label="Call time" type="time" className="w-md" /></td>
                  <td data-label="On set"><Cell value={r.onSet} onChange={(v) => setRow('cast', i, 'onSet', v)} label="On set" type="time" className="w-md" /></td>
                  <td className="no-print"><button className="t-icon-btn" onClick={() => delRow('cast', i)} aria-label="Remove row"><Icon name="trash" size={14} /></button></td>
                </tr>
              ))}
              {sheet.cast.length === 0 && <tr><td colSpan={7} className="t-empty">No cast in this day's scenes.</td></tr>}
            </tbody>
          </table></div>
          <button className="t-btn no-print" onClick={() => addRow('cast', { id: '', name: '', character: '', call: sheet.generalCall, makeup: '', onSet: '' })}><Icon name="plus" size={14} /> Add cast row</button>

          <h3 className="cs-h">Crew</h3>
          {depts.map((dept) => (
            <div key={dept} className="cs-dept">
              <h4>{dept}</h4>
              <div className="cs-scroll"><table className="cs-table">
                <tbody>
                  {sheet.crew.map((r, i) => (r.dept || 'Other') === dept && (
                    <tr key={i}>
                      <td data-label="Role"><Cell value={r.role} onChange={(v) => setRow('crew', i, 'role', v)} label="Role" /></td>
                      <td data-label="Name"><Cell value={r.name} onChange={(v) => setRow('crew', i, 'name', v)} label="Name" /></td>
                      <td data-label="Phone"><Cell value={r.phone} onChange={(v) => setRow('crew', i, 'phone', v)} label="Phone" /></td>
                      <td data-label="Call"><Cell value={r.call} onChange={(v) => setRow('crew', i, 'call', v)} label="Call time" type="time" className="w-md" /></td>
                      <td className="no-print"><button className="t-icon-btn" onClick={() => delRow('crew', i)} aria-label="Remove row"><Icon name="trash" size={14} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table></div>
            </div>
          ))}
          <button className="t-btn no-print" onClick={() => addRow('crew', { dept: depts[0] || 'Production', role: '', name: '', phone: '', call: sheet.generalCall })}><Icon name="plus" size={14} /> Add crew row</button>

          <h3 className="cs-h">Notes</h3>
          <textarea className="cs-notes" rows={4} value={sheet.notes} onChange={(e) => set('notes')(e.target.value)} placeholder="Notes for the whole unit" aria-label="Notes" />
          <footer className="cs-foot">Prepared with Prod Desk</footer>
        </article>
      </div>
    </div>
  );
}
