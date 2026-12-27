// App state: one production object, saved in the browser (IndexedDB, with localStorage as a fallback).
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { parseScript } from './script.js';
import { makeBlankProduction, makeSampleProduction } from './sample.js';

const DB_NAME = 'prod-desk';
const STORE = 'productions';
const KEY = 'current';
const LS_KEY = 'prod-desk.production';
const MAX_STEPS = 60; // how far back Undo goes

function openDb() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) return reject(new Error('no indexedDB'));
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function loadSaved() {
  try {
    const db = await openDb();
    const value = await new Promise((resolve, reject) => {
      const r = db.transaction(STORE).objectStore(STORE).get(KEY);
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    });
    if (value) return value;
  } catch { /* fall through to localStorage */ }
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* nothing saved */ }
  return null;
}

async function save(production) {
  try {
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(production, KEY);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    try { localStorage.setItem(LS_KEY, JSON.stringify(production)); } catch { /* storage full */ }
  }
}

export function uid(prefix = 'x') {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

export function validateProduction(data) {
  if (!data || typeof data !== 'object' || data.app !== 'prod-desk') throw new Error('This file is not a Prod Desk production.');
  const blank = makeBlankProduction();
  const merged = { ...blank, ...data, info: { ...blank.info, ...(data.info || {}) } };
  if (!Array.isArray(merged.revisions) || merged.revisions.length === 0) merged.revisions = blank.revisions;
  if (!merged.revisions.some((r) => r.id === merged.currentRevision)) merged.currentRevision = merged.revisions[merged.revisions.length - 1].id;
  return merged;
}

// Everything that was planned against a script: used when a different script replaces it.
export function clearPlanning(p) {
  p.hiddenAuto = [];
  p.tags = [];
  p.sceneNotes = {};
  p.strips = [];
  p.shots = {};
  p.callsheets = {};
}

export function hasPlanning(p) {
  return p.tags.length > 0 || p.strips.length > 0 || Object.keys(p.shots).length > 0 || Object.keys(p.callsheets).length > 0;
}

export const Ctx = createContext(null);
export const useProduction = () => useContext(Ctx);

export function ProductionProvider({ children }) {
  const [production, setProduction] = useState(null);
  const timer = useRef(null);
  const latest = useRef(null);
  const [undoable, setUndoable] = useState(null); // { label }: the last delete, until the next change

  useEffect(() => {
    let alive = true;
    loadSaved().then((saved) => {
      if (!alive) return;
      let first;
      try { first = saved ? validateProduction(saved) : makeSampleProduction(); }
      catch { first = makeSampleProduction(); }
      latest.current = first;
      setProduction(first);
    });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!production) return undefined;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => save(production), 250);
    return () => clearTimeout(timer.current);
  }, [production]);

  // Every change can be taken back. `past` and `future` hold whole productions; nothing in them is ever changed.
  const past = useRef([]); // { state, screen }
  const future = useRef([]);
  const lastEdit = useRef({ key: null, at: 0 });
  const [steps, setSteps] = useState({ undo: 0, redo: 0 });
  const show = useCallback((next) => {
    latest.current = next;
    setProduction(next);
    setSteps({ undo: past.current.length, redo: future.current.length });
  }, []);

  // `undoLabel` (for deletes) also puts a message with Undo on screen.
  // `mergeKey`: changes with the same key that follow quickly are one step. Typing in one field does this by itself.
  const update = useCallback((fn, undoLabel, mergeKey) => {
    const before = latest.current;
    const draft = structuredClone(before);
    fn(draft);
    if (JSON.stringify(draft) === JSON.stringify(before)) return; // nothing changed: no empty step
    const ev = window.event;
    const key = mergeKey || (ev && ev.type === 'input' ? ev.target : null);
    const now = Date.now();
    const same = key && key === lastEdit.current.key && now - lastEdit.current.at < 2000;
    lastEdit.current = { key, at: now };
    if (!same) past.current = [...past.current, { state: before, screen: window.location.hash }].slice(-MAX_STEPS);
    future.current = [];
    setUndoable(undoLabel ? { label: undoLabel } : null);
    show(draft);
  }, [show]);

  const replace = useCallback((next) => {
    const checked = validateProduction(next);
    past.current = [];
    future.current = [];
    lastEdit.current = { key: null, at: 0 };
    setUndoable(null);
    show(checked);
  }, [show]);

  // Take one step from one pile to the other. Gives back the screen the change was made on.
  const travel = useCallback((from, to) => {
    window.dispatchEvent(new Event('prod-desk:flush')); // script text still waiting to be saved comes first
    const step = from.current[from.current.length - 1];
    if (!step) return null;
    from.current = from.current.slice(0, -1);
    to.current = [...to.current, { state: latest.current, screen: step.screen }];
    lastEdit.current = { key: null, at: 0 };
    setUndoable(null);
    show(step.state);
    return step.screen;
  }, [show]);
  const undo = useCallback(() => travel(past, future), [travel]);
  const redo = useCallback(() => travel(future, past), [travel]);
  const dropUndo = useCallback(() => setUndoable(null), []);

  const value = useMemo(() => ({ production, update, replace, undoable, undo, redo, steps, dropUndo }), [production, update, replace, undoable, undo, redo, steps, dropUndo]);
  if (!production) return <div className="boot">Opening your production...</div>;
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// ---- derived data -----------------------------------------------------------

export function currentRevision(p) {
  return p.revisions.find((r) => r.id === p.currentRevision) || p.revisions[p.revisions.length - 1];
}

export function useScript() {
  const { production } = useProduction();
  const rev = currentRevision(production);
  return useMemo(() => parseScript(rev.text), [rev.text]);
}

export function castIdFor(production, characterName) {
  const c = production.cast.find((x) => x.character.trim().toUpperCase() === characterName);
  return c ? c.id : '';
}

export function sceneCastIds(production, scene) {
  const ids = new Set();
  const hidden = production.hiddenAuto || [];
  for (const n of scene.characters) {
    if (hidden.includes(`${scene.number}|cast|${n.toLowerCase()}`)) continue; // taken off this scene's breakdown by hand
    ids.add(castIdFor(production, n) || n);
  }
  for (const t of production.tags) {
    if (t.scene === scene.number && t.cat === 'cast') {
      const name = t.text.trim().toUpperCase();
      ids.add(castIdFor(production, name) || t.text.trim());
    }
  }
  return [...ids];
}

// The stripboard colour of a scene (inside/outside, day/night), used wherever a scene is listed.
export const stripClass = (s) => `${s.ie === 'EXT' ? 'ext' : 'int'}-${s.dn === 'N' ? 'n' : 'd'}`;

// Group the stripboard into shooting days: each "day" strip starts a new day.
export function groupDays(production, scenes) {
  const byNumber = new Map(scenes.map((s) => [s.number, s]));
  const days = [];
  let cur = null;
  for (const strip of production.strips) {
    if (strip.type === 'day') {
      cur = { strip, number: days.length + 1, items: [], scenes: [], eighths: 0 };
      days.push(cur);
    } else if (cur) {
      cur.items.push(strip);
      if (strip.type === 'scene' && byNumber.has(strip.scene)) {
        const s = byNumber.get(strip.scene);
        cur.scenes.push(s);
        cur.eighths += s.eighths;
      }
    }
  }
  return days;
}

export function exportJson(production) {
  const blob = new Blob([JSON.stringify(production, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  const safe = (production.info.title || 'production').replace(/[^a-z0-9]+/gi, '-').toLowerCase();
  a.href = URL.createObjectURL(blob);
  a.download = `${safe}.prod-desk.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export function formatDate(iso, opts = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!iso) return '';
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', opts);
}

export function sceneSynopsis(production, scene) {
  const o = production.sceneNotes && production.sceneNotes[scene.number];
  return o && o.synopsis !== undefined && o.synopsis !== '' ? o.synopsis : scene.synopsis;
}
