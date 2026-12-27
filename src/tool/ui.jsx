import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { localToday } from './script.js';
import { formatDate, uid, useProduction } from './store.jsx';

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
  undo: 'M9 5L4 10l5 5M4 10h10a6 6 0 0 1 0 12h-3',
  redo: 'M15 5l5 5-5 5M20 10H10a6 6 0 0 0 0 12h3',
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
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={name === 'drag' ? 3 : 1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

// A text box that grows with what is written in it, so the whole text is always visible.
export function GrowText({ value, onChange, label, className }) {
  const ref = useRef(null);
  const fit = () => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`;
  };
  useLayoutEffect(fit, [value]);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(fit); // a narrower or wider column wraps the text differently
    ro.observe(el.parentElement);
    return () => ro.disconnect();
  }, []);
  return <textarea ref={ref} className={className} rows={1} value={value} aria-label={label} onChange={(e) => onChange(e.target.value.replace(/\n/g, ' '))} />;
}

export function Modal({ title, onClose, children, wide }) {
  const boxRef = useRef(null);
  // The keyboard moves into the box when it opens, stays in it, and goes back to where it was when it closes.
  useEffect(() => {
    const box = boxRef.current;
    const before = document.activeElement;
    if (!box.contains(before)) box.focus();
    return () => { if (before && before.isConnected && !box.contains(before)) before.focus({ preventScroll: true }); };
  }, []);
  const keepInside = (e) => {
    if (e.key !== 'Tab') return;
    const all = [...boxRef.current.querySelectorAll('button, input, select, textarea, a[href]')].filter((el) => !el.disabled && el.offsetParent);
    if (!all.length) return;
    const first = all[0];
    const last = all[all.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === boxRef.current)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  useEffect(() => {
    const on = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [onClose]);
  return (
    <div className="t-modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={boxRef} tabIndex={-1} onKeyDown={keepInside} className={`t-modal${wide ? ' wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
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

// Save as PDF: the browser's print window does it (pick "Save as PDF"). The page title becomes the file name.
export function printAs(name) {
  const old = document.title;
  const back = () => { document.title = old; window.removeEventListener('afterprint', back); };
  window.addEventListener('afterprint', back);
  document.title = name;
  window.print();
  setTimeout(back, 1500);
}

export function PdfButton({ name, disabled, primary }) {
  const { production } = useProduction();
  return (
    <button className={`t-btn${primary ? ' primary' : ''}`} disabled={disabled} onClick={() => printAs(`${production.info.title || 'Production'} - ${name}`)} title='Opens the print window: choose "Save as PDF"'>
      <Icon name="print" size={16} /> Save as PDF
    </button>
  );
}

// What goes on paper / into the PDF for a screen: plain text, no boxes or buttons. Hidden on screen.
// It must sit directly inside .t-screen: when printing, everything beside it is hidden.
export function PrintSheet({ title, facts, children }) {
  const { production } = useProduction();
  return (
    <div className="sl-print pr">
      <header>
        <div>
          <h1>{production.info.title || 'Untitled production'}</h1>
          <p>{[production.info.company, production.info.director ? `Director: ${production.info.director}` : ''].filter(Boolean).join(' · ')}</p>
        </div>
        <div className="r">
          <strong>{title}</strong>
          <span>{facts}</span>
          <span>{formatDate(localToday(), { day: 'numeric', month: 'long', year: 'numeric' })}</span>
        </div>
      </header>
      {children}
    </div>
  );
}

export function PrintTable({ columns, rows }) {
  return (
    <table>
      <thead><tr>{columns.map((c) => <th key={c.key}>{c.label}</th>)}</tr></thead>
      <tbody>{rows.map((row, i) => <tr key={row.id || i}>{columns.map((c) => <td key={c.key}>{row[c.key]}</td>)}</tr>)}</tbody>
    </table>
  );
}

// A search field above a list. `count` says how much is left, e.g. "3 of 10".
export function ListSearch({ value, onChange, label, count }) {
  return (
    <div className="find list-find no-print" role="search">
      <Icon name="search" size={15} />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={label} aria-label={label} spellCheck={false}
        onKeyDown={(e) => { if (e.key === 'Escape') { onChange(''); e.target.blur(); } }} />
      {value.trim() !== '' && <span role="status">{count}</span>}
      {value !== '' && <button onClick={() => onChange('')} title="Clear" aria-label="Clear the search"><Icon name="close" size={13} /></button>}
    </div>
  );
}

// A simple editable table: columns = [{ key, label, width?, options?, type?, long? }]. `long` text wraps instead of being cut off.
// `searchLabel` puts a search field above it.
export function EditableTable({ rows, columns, onChange, newRow, empty, extra, searchLabel }) {
  const [query, setQueryState] = useState('');
  const [active, setActive] = useState(-1); // the row being edited stays in view, even when it stops matching
  const setQuery = (v) => { setQueryState(v); setActive(-1); };
  const q = query.trim().toLowerCase();
  const matches = (r) => !q || columns.some((c) => String(r[c.key] || '').toLowerCase().includes(q));
  const found = rows.filter(matches).length;
  const setCell = (i, key, value) => onChange(rows.map((r, j) => (j === i ? { ...r, [key]: value } : r)));
  const remove = (i) => { setActive(-1); onChange(rows.filter((_, j) => j !== i), 'Row deleted'); };
  const add = () => { setQuery(''); onChange([...rows, { ...(newRow ? newRow(rows) : {}) }]); };
  return (
    <div className="t-table-wrap">
      {searchLabel && rows.length > 0 && <ListSearch value={query} onChange={setQuery} label={searchLabel} count={`${found} of ${rows.length}`} />}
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
            {rows.length > 0 && found === 0 && active < 0 && <tr><td colSpan={columns.length + 1} className="t-empty">Nothing matches “{query.trim()}”.</td></tr>}
            {rows.map((r, i) => (matches(r) || i === active) && (
              <tr key={r.id || i} onFocus={() => setActive(i)}>
                {columns.map((c) => (
                  <td key={c.key} data-label={c.label}>
                    {c.options ? (
                      <select value={r[c.key] || ''} onChange={(e) => setCell(i, c.key, e.target.value)} aria-label={c.label}>
                        <option value="" />
                        {c.options.map((o) => <option key={o} value={o}>{o}</option>)}
                      </select>
                    ) : c.long ? (
                      <GrowText value={r[c.key] || ''} onChange={(v) => setCell(i, c.key, v)} label={c.label} />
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
