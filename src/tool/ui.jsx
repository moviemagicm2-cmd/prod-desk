import { useEffect } from 'react';
import { uid } from './store.jsx';

const PATHS = {
  script: 'M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7',
  breakdown: 'M4 5h16M4 10h10M4 15h16M4 20h10',
  schedule: 'M4 6h16v4H4zM4 12h16v3H4zM4 17h10v3H4z',
  callsheet: 'M5 3h14v18H5zM8 8h8M8 12h8M8 16h5',
  shots: 'M3 7h13v10H3zM16 10l5-3v10l-5-3',
  cast: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2 20a7 7 0 0 1 14 0M17 5a3 3 0 0 1 0 6M18 14a6 6 0 0 1 4 6',
  crew: 'M4 20v-2a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2M12 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  locations: 'M12 22s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  gear: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  edit: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
  plus: 'M12 5v14M5 12h14',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4.5-4.5',
  trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
  up: 'M12 19V5M6 11l6-6 6 6',
  down: 'M12 5v14M6 13l6 6 6-6',
  print: 'M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z',
  download: 'M12 4v12M7 11l5 5 5-5M5 20h14',
  upload: 'M12 16V4M7 9l5-5 5 5M5 20h14',
  close: 'M5 5l14 14M19 5L5 19',
  drag: 'M9 6h.01M9 12h.01M9 18h.01M15 6h.01M15 12h.01M15 18h.01',
  check: 'M5 12l5 5 9-10',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5',
};

export function Icon({ name, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

export function Modal({ title, onClose, children, wide }) {
  useEffect(() => {
    const on = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [onClose]);
  return (
    <div className="t-modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`t-modal${wide ? ' wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="t-modal-head">
          <h2>{title}</h2>
          <button className="t-icon-btn" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
        </div>
        <div className="t-modal-body">{children}</div>
      </div>
    </div>
  );
}

// An in-page "are you sure?" box. (The browser's own confirm() pop-up is blocked in some embedded browsers.)
export function ConfirmModal({ title, message, yes = 'Yes', onYes, onClose }) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="t-hint">{message}</p>
      <div className="t-row end">
        <button className="t-btn" onClick={onClose}>Cancel</button>
        <button className="t-btn primary" onClick={() => { onYes(); onClose(); }}>{yes}</button>
      </div>
    </Modal>
  );
}

export function ScreenHead({ title, sub, children }) {
  return (
    <div className="t-screen-head">
      <div>
        <h1>{title}</h1>
        {sub ? <p>{sub}</p> : null}
      </div>
      <div className="t-screen-actions">{children}</div>
    </div>
  );
}

// A simple editable table: columns = [{ key, label, width?, options?, type? }]
export function EditableTable({ rows, columns, onChange, newRow, empty, extra }) {
  const setCell = (i, key, value) => onChange(rows.map((r, j) => (j === i ? { ...r, [key]: value } : r)));
  const remove = (i) => onChange(rows.filter((_, j) => j !== i));
  const add = () => onChange([...rows, { ...(newRow ? newRow(rows) : {}) }]);
  return (
    <div className="t-table-wrap">
      <div className="t-table-scroll">
        <table className="t-table">
          <thead>
            <tr>
              {columns.map((c) => <th key={c.key} style={c.width ? { width: c.width } : undefined}>{c.label}</th>)}
              <th className="t-narrow" />
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr><td colSpan={columns.length + 1} className="t-empty">{empty || 'Nothing here yet.'}</td></tr>
            )}
            {rows.map((r, i) => (
              <tr key={r.id || i}>
                {columns.map((c) => (
                  <td key={c.key} data-label={c.label}>
                    {c.options ? (
                      <select value={r[c.key] || ''} onChange={(e) => setCell(i, c.key, e.target.value)}>
                        <option value="" />
                        {c.options.map((o) => <option key={o} value={o}>{o}</option>)}
                      </select>
                    ) : (
                      <input type={c.type || 'text'} value={r[c.key] || ''} onChange={(e) => setCell(i, c.key, e.target.value)} aria-label={c.label} />
                    )}
                  </td>
                ))}
                <td className="t-narrow">
                  <button className="t-icon-btn" onClick={() => remove(i)} aria-label="Remove row"><Icon name="trash" size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="t-table-foot">
        <button className="t-btn" onClick={add}><Icon name="plus" size={16} /> Add row</button>
        {extra}
      </div>
    </div>
  );
}

export const newId = uid;
