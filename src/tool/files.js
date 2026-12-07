// Save, Save as and Open for the whole production as a file on this computer.
// In Chrome and Edge the browser's own file windows are used, so Save writes back to the same file.
// Where those windows are not available (the Claude pane, Firefox), Save downloads the file instead.
import { download, safeName } from './exporters.js';

export const hasFileWindows = typeof window !== 'undefined' && 'showSaveFilePicker' in window && !/\bClaude\//.test(navigator.userAgent);

const TYPES = [{ description: 'Prod Desk production', accept: { 'application/json': ['.json'] } }];
export const fileNameFor = (production) => `${safeName(production.info.title || 'production').replace(/\s+/g, '-').toLowerCase()}.prod-desk.json`;
const toJson = (production) => JSON.stringify(production, null, 2);

async function write(handle, production) {
  const w = await handle.createWritable();
  await w.write(toJson(production));
  await w.close();
}

// Save as: ask where. Returns { handle, name } or null if the window was closed.
export async function saveAs(production) {
  if (!hasFileWindows) { download(toJson(production), fileNameFor(production), 'application/json'); return { handle: null, name: fileNameFor(production), downloaded: true }; }
  let handle;
  try { handle = await window.showSaveFilePicker({ suggestedName: fileNameFor(production), types: TYPES }); }
  catch (e) { if (e && e.name === 'AbortError') return null; throw e; }
  await write(handle, production);
  await rememberHandle(handle);
  return { handle, name: handle.name };
}

// Save: write to the file already chosen; if there is none yet, this is Save as.
export async function save(production, handle) {
  if (!hasFileWindows || !handle) return saveAs(production);
  if ((await handle.queryPermission({ mode: 'readwrite' })) !== 'granted' && (await handle.requestPermission({ mode: 'readwrite' })) !== 'granted') return null;
  await write(handle, production);
  return { handle, name: handle.name };
}

// Open: returns { data, handle, name } or null. `fallbackInput` is a hidden <input type=file> for browsers without file windows.
export async function open(fallbackInput) {
  if (!hasFileWindows) { fallbackInput.click(); return null; }
  let handle;
  try { [handle] = await window.showOpenFilePicker({ types: TYPES }); }
  catch (e) { if (e && e.name === 'AbortError') return null; throw e; }
  const file = await handle.getFile();
  const data = JSON.parse(await file.text());
  await rememberHandle(handle);
  return { data, handle, name: handle.name };
}

// The chosen file is remembered across reloads (the browser asks once before writing to it again).
const DB = 'prod-desk';
const STORE = 'productions';
const KEY = 'file-handle';
function db() {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}
export async function rememberHandle(handle) {
  try {
    const d = await db();
    await new Promise((res, rej) => { const tx = d.transaction(STORE, 'readwrite'); if (handle) tx.objectStore(STORE).put(handle, KEY); else tx.objectStore(STORE).delete(KEY); tx.oncomplete = res; tx.onerror = () => rej(tx.error); });
    d.close();
  } catch { /* not remembered: Save will ask again */ }
}
export async function recallHandle() {
  if (!hasFileWindows) return null;
  try {
    const d = await db();
    const h = await new Promise((res) => { const r = d.transaction(STORE).objectStore(STORE).get(KEY); r.onsuccess = () => res(r.result || null); r.onerror = () => res(null); });
    d.close();
    return h;
  } catch { return null; }
}
