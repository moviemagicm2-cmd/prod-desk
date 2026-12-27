import { useMemo, useState } from 'react';
import { formatDate, groupDays, sceneCastIds, useProduction, useScript } from './store.jsx';
import { EditableTable, PdfButton, PrintSheet, PrintTable, ScreenHead } from './ui.jsx';

const CREW_DEPTS = ['Direction', 'Production', 'Camera', 'Sound', 'Lighting', 'Grip', 'Art', 'Wardrobe', 'Make-up', 'Locations', 'Post', 'Other'];

function DayOutOfDays() {
  const { production } = useProduction();
  const script = useScript();
  const days = useMemo(() => groupDays(production, script.scenes), [production, script.scenes]);
  const rows = useMemo(() => {
    const ids = [...production.cast.map((c) => c.id)];
    for (const d of days) for (const s of d.scenes) for (const id of sceneCastIds(production, s)) if (!ids.includes(id)) ids.push(id);
    return ids.map((id) => {
      const worked = days.map((d) => d.scenes.some((s) => sceneCastIds(production, s).includes(id)));
      const first = worked.indexOf(true);
      const last = worked.lastIndexOf(true);
      const cells = worked.map((w, i) => {
        if (first === -1 || i < first || i > last) return '';
        if (first === last) return 'SWF';
        if (i === first) return 'SW';
        if (i === last) return 'WF';
        return w ? 'W' : 'H';
      });
      const c = production.cast.find((x) => x.id === id);
      return { id, label: c ? c.character : id, actor: c ? c.actor : '', cells, total: worked.filter(Boolean).length };
    });
  }, [production, days]);

  if (days.length === 0) return <div className="t-card t-empty-card"><p>Place scenes on shooting days in the Schedule and the grid appears here.</p></div>;
  return (<>
    <PrintSheet title="DAY OUT OF DAYS" facts={`${rows.length} cast · ${days.length} shooting ${days.length === 1 ? 'day' : 'days'}`}>
      <table className="pr-dood">
        <thead><tr><th>Cast</th>{days.map((d) => <th key={d.strip.id}>Day {d.number}<br />{formatDate(d.strip.date, { day: 'numeric', month: 'short' })}</th>)}<th>Days</th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r.id}><td><b>{r.id}</b> {r.label}{r.actor ? ` (${r.actor})` : ''}</td>{r.cells.map((c, i) => <td key={i}>{c}</td>)}<td>{r.total}</td></tr>)}</tbody>
      </table>
      <p className="pr-key">SW start work · W work · WF work finish · SWF start, work and finish on the same day · H hold</p>
    </PrintSheet>
    <div className="t-card">
      <p className="t-hint">SW start work · W work · WF work finish · SWF start, work and finish on the same day · H hold (between a start and a finish, not working).</p>
      <div className="t-table-scroll">
        <table className="t-table dood">
          <thead>
            <tr>
              <th className="sticky">Cast</th>
              {days.map((d) => <th key={d.strip.id}><span>{d.number}</span><small>{formatDate(d.strip.date, { day: 'numeric', month: 'short' })}</small></th>)}
              <th>Days</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="sticky"><b>{r.id}</b> {r.label}<small>{r.actor}</small></td>
                {r.cells.map((c, i) => <td key={i} className={`dood-cell ${c.toLowerCase()}`} data-label={`Day ${days[i].number}`} title={formatDate(days[i].strip.date, { weekday: 'short', day: 'numeric', month: 'short' })}>{c}</td>)}
                <td className="dood-total" data-label="Days">{r.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </>);
}

const CAST_COLUMNS = [
  { key: 'id', label: '#', width: 64 },
  { key: 'character', label: 'Character' },
  { key: 'actor', label: 'Actor' },
  { key: 'phone', label: 'Phone' },
  { key: 'email', label: 'Email' },
  { key: 'notes', label: 'Notes', long: true },
];

export function CastScreen() {
  const { production, update } = useProduction();
  const script = useScript();
  const [tab, setTab] = useState('list');
  const known = new Set(production.cast.map((c) => c.character.trim().toUpperCase()));
  const missing = [...new Set(script.scenes.flatMap((s) => s.characters))].filter((n) => !known.has(n));

  const addMissing = () => update((p) => {
    let n = p.cast.reduce((m, c) => Math.max(m, parseInt(c.id, 10) || 0), 0);
    for (const name of missing) {
      const who = script.people.find((x) => x.name === name);
      const notes = who ? [who.age ? `Age ${who.age}` : '', who.speeches ? `${who.speeches} speeches` : 'No lines', `scenes ${who.scenes.join(', ')}`].filter(Boolean).join(' · ') : '';
      p.cast.push({ id: String(++n), character: name, actor: '', phone: '', email: '', notes });
    }
  });

  return (
    <div className="t-screen">
      <ScreenHead title="Casting" sub={`${production.cast.length} cast members`}>
        <div className="t-seg" role="tablist">
          <button role="tab" aria-selected={tab === 'list'} className={tab === 'list' ? 'on' : ''} onClick={() => setTab('list')}>Cast list</button>
          <button role="tab" aria-selected={tab === 'dood'} className={tab === 'dood' ? 'on' : ''} onClick={() => setTab('dood')}>Day out of days</button>
        </div>
        {tab === 'list' ? <PdfButton name="Cast list" disabled={production.cast.length === 0} /> : <PdfButton name="Day out of days" disabled={!production.strips.some((s) => s.type === 'day')} />}
      </ScreenHead>
      {tab === 'list' && <PrintSheet title="CAST LIST" facts={`${production.cast.length} cast members`}><PrintTable columns={CAST_COLUMNS} rows={production.cast} /></PrintSheet>}
      {tab === 'dood' ? <DayOutOfDays /> : (
        <div className="t-card">
          <EditableTable
            rows={production.cast}
            onChange={(rows, undoLabel) => update((p) => { p.cast = rows; }, undoLabel)}
            columns={CAST_COLUMNS}
            newRow={(rows) => ({ id: String(rows.reduce((m, c) => Math.max(m, parseInt(c.id, 10) || 0), 0) + 1), character: '', actor: '', phone: '', email: '', notes: '' })}
            empty="No cast yet."
            extra={missing.length > 0 && <button className="t-btn" onClick={addMissing}>Add {missing.length} {missing.length === 1 ? 'character' : 'characters'} from the script ({missing.join(', ')})</button>}
          />
        </div>
      )}
    </div>
  );
}

const CREW_COLUMNS = [
  { key: 'dept', label: 'Department', options: CREW_DEPTS, width: 150 },
  { key: 'role', label: 'Role' },
  { key: 'name', label: 'Name' },
  { key: 'phone', label: 'Phone' },
  { key: 'email', label: 'Email' },
  { key: 'call', label: 'Call', type: 'time', width: 110 },
];

export function CrewScreen() {
  const { production, update } = useProduction();
  return (
    <div className="t-screen">
      <ScreenHead title="Crew" sub={`${production.crew.length} crew members. Default call times fill the call sheet.`}>
        <PdfButton name="Crew list" disabled={production.crew.length === 0} />
      </ScreenHead>
      <PrintSheet title="CREW LIST" facts={`${production.crew.length} crew members`}><PrintTable columns={CREW_COLUMNS} rows={production.crew} /></PrintSheet>
      <div className="t-card">
        <EditableTable
          rows={production.crew}
          onChange={(rows, undoLabel) => update((p) => { p.crew = rows; }, undoLabel)}
          columns={CREW_COLUMNS}
          newRow={() => ({ dept: 'Production', role: '', name: '', phone: '', email: '', call: '07:00' })}
          empty="No crew yet." searchLabel="Search crew"
        />
      </div>
    </div>
  );
}

const LOCATION_COLUMNS = [
  { key: 'name', label: 'Location', long: true },
  { key: 'address', label: 'Address', long: true },
  { key: 'sets', label: 'Sets used (comma separated)', long: true },
  { key: 'contact', label: 'Contact', long: true },
  { key: 'notes', label: 'Notes', long: true },
];

export function LocationsScreen() {
  const { production, update } = useProduction();
  const script = useScript();
  // sets named in the scene headings that no location row covers yet
  const covered = production.locations.flatMap((l) => `${l.sets || ''},${l.name || ''}`.split(/[,;\n]/).map((x) => x.trim().toLowerCase()).filter(Boolean));
  const sets = [...new Set(script.scenes.map((s) => s.set).filter((x) => x && x !== 'OPENING'))];
  const missing = sets.filter((x) => !covered.some((c) => x.toLowerCase() === c || x.toLowerCase().includes(c) || c.includes(x.toLowerCase())));
  const addMissing = () => update((p) => {
    for (const set of missing) {
      const used = script.scenes.filter((s) => s.set === set);
      const name = set.toLowerCase().replace(/(^|[\s\-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
      p.locations.push({ name, address: '', sets: set, contact: '', notes: `${[...new Set(used.map((s) => s.ie))].join('/')} · scenes ${used.map((s) => s.number).join(', ')}` });
    }
  });
  return (
    <div className="t-screen">
      <ScreenHead title="Locations" sub="List the set names from your script (comma separated) so call sheets can find the address.">
        <PdfButton name="Locations" disabled={production.locations.length === 0} />
      </ScreenHead>
      <PrintSheet title="LOCATIONS" facts={`${production.locations.length} locations`}><PrintTable columns={LOCATION_COLUMNS} rows={production.locations} /></PrintSheet>
      <div className="t-card">
        <EditableTable
          rows={production.locations}
          onChange={(rows, undoLabel) => update((p) => { p.locations = rows; }, undoLabel)}
          columns={LOCATION_COLUMNS}
          newRow={() => ({ name: '', address: '', sets: '', contact: '', notes: '' })}
          empty="No locations yet."
          extra={missing.length > 0 && <button className="t-btn" onClick={addMissing}>Add {missing.length} {missing.length === 1 ? 'set' : 'sets'} from the script ({missing.slice(0, 4).join(', ')}{missing.length > 4 ? '…' : ''})</button>}
        />
      </div>
    </div>
  );
}

const GEAR_COLUMNS = [
  { key: 'dept', label: 'Department', width: 140 },
  { key: 'item', label: 'Item', long: true },
  { key: 'qty', label: 'Qty', width: 70 },
  { key: 'source', label: 'Source', long: true },
  { key: 'notes', label: 'Notes', long: true },
];

export function GearScreen() {
  const { production, update } = useProduction();
  return (
    <div className="t-screen">
      <ScreenHead title="Gear" sub={`${production.gear.length} items`}>
        <PdfButton name="Gear list" disabled={production.gear.length === 0} />
      </ScreenHead>
      <PrintSheet title="GEAR LIST" facts={`${production.gear.length} items`}><PrintTable columns={GEAR_COLUMNS} rows={production.gear} /></PrintSheet>
      <div className="t-card">
        <EditableTable
          rows={production.gear}
          onChange={(rows, undoLabel) => update((p) => { p.gear = rows; }, undoLabel)}
          columns={GEAR_COLUMNS}
          newRow={() => ({ dept: '', item: '', qty: '1', source: '', notes: '' })}
          empty="No gear yet." searchLabel="Search gear"
        />
      </div>
    </div>
  );
}
