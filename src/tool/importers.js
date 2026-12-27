// Read a script out of other file formats: Word (.docx, old .doc), Rich Text (.rtf), OpenDocument (.odt).
// Everything runs in the browser; the file never leaves the computer.
import { openZip } from './zip.js';

import { NATIVE_IE_ALT, NATIVE_SCENE_ALT } from './languages.js';

// Headings in English, Kannada and the other Indian languages (अंदर. / உள்ளே: / దృశ్యం 3 ...)
const SLUG = new RegExp(String.raw`^(?:(?:INT|EXT|EST|I\/E|ಒಳಾಂಗಣ|ಹೊರಾಂಗಣ)[.\s/]|(?:${NATIVE_IE_ALT})\s*[.।:])`, 'iu');
const HEADING = new RegExp(String.raw`^(\d{1,3}[A-Za-z]?[.)]?\s+)?(?:(?:INT|EXT|EST|I\/E|ಒಳಾಂಗಣ|ಹೊರಾಂಗಣ)[.\s/]|(?:${NATIVE_IE_ALT})\s*[.।:])|^(scene|sc\.?|ದೃಶ್ಯ|${NATIVE_SCENE_ALT})\s*[-#:.।]?\s*\d`, 'iu');

// Centred lines at the very top of a document are its title page: hand them over as title lines, not as script.
// `corner` = what sat in the bottom corners of the title page: { contact: [lines], date }.
const DATE_LIKE = /\d{4}|\d{1,2}[\/.-]\d{1,2}|\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b|draft|revision/i;
function splitTitle(paras, corner = { contact: [], date: '' }) {
  const lines = [];
  let i = 0;
  while (i < paras.length && (paras[i].center || !paras[i].text.trim())) { if (paras[i].text.trim()) lines.push(paras[i].text.trim()); i++; }
  if (lines.length > 6) return { title: '', rest: paras };
  const out = [];
  let date = corner.date;
  const later = ['Contact', 'Notes'];
  lines.forEach((l, k) => {
    if (k < 3) out.push(`${['Title', 'Credit', 'Author'][k]}: ${l}`);
    else if (!date && DATE_LIKE.test(l)) date = l;
    else if (k === 3) out.push(`Source: ${l}`);
    else if (!corner.contact.length && later.length) out.push(`${later.shift()}: ${l}`);
  });
  if (date) out.push(`Draft date: ${date}`);
  if (corner.contact.length === 1) out.push(`Contact: ${corner.contact[0]}`);
  if (corner.contact.length > 1) out.push('Contact:', ...corner.contact.map((l) => `    ${l}`));
  if (!out.length) return { title: '', rest: paras };
  return { title: `${out.join('\n')}\n\n`, rest: paras.slice(i) };
}
const xml = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
  .replace(/&#x([0-9a-f]+);/gi, (m, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (m, d) => String.fromCodePoint(Number(d))).replace(/&amp;/g, '&');

// A word processor keeps every line as its own paragraph. A screenplay needs a blank line between
// blocks, but none between a character's name and what they say: rebuild that here.
function cueLike(s) {
  const bare = s.replace(/\(.*?\)/g, '').trim();
  return bare.length > 0 && bare.length <= 40 && bare === bare.toUpperCase() && /[A-Z]/.test(bare) && !SLUG.test(s) && !/(TO:|[.!?:])$/.test(bare) && !/^FADE\b/.test(bare);
}
export function parasToScript(paras) {
  const out = [];
  let prev = '';
  // names used with a colon somewhere ("ಅನಿತಾ: ...") also count as names when they stand alone on a line
  const bare = (s) => s.replace(/\(.*?\)/g, '').replace(/[:：]\s*$/, '').trim();
  const known = new Set();
  const textOf = (p) => (typeof p === 'string' ? p : p.text);
  for (const item of paras) { const p = textOf(item); const m = /^([^:：()]{1,30}?)\s*(?:\([^)]*\))?\s*[:：]/u.exec(p.trim()); if (m && m[1].trim().split(/\s+/).length <= 3) known.add(m[1].trim()); }
  // "@" in front is the Fountain way to say "this line is a character name" (set from the layout of the file)
  const isCue = (s) => s.startsWith('@') || cueLike(s) || known.has(bare(s)) || (/[:：]$/.test(s) && s.length <= 34 && !/\bTO:$/i.test(s));
  for (const item of paras) {
    const glue = typeof item === 'object' && item.glue;
    const t = textOf(item).replace(/[ \t]+/g, ' ').replace(/ {2,}/g, ' ').trim();
    if (!t) { if (out.length && out[out.length - 1] !== '') out.push(''); prev = ''; continue; }
    const prevParen = /^\(.*\)$/.test(prev);
    const heading = HEADING.test(t);
    const keep = prev && !heading && (glue || isCue(prev) || (prevParen && out.length >= 2 && isCue(out[out.length - 2] || '')));
    if (out.length && out[out.length - 1] !== '' && !keep) out.push('');
    out.push(t);
    prev = t;
  }
  const text = out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  if (text.replace(/\s/g, '').length < 2) throw new Error('No text was found in that file.');
  return `${text}\n`;
}

// ---- Word .docx ----
export async function docxToText(buffer) {
  const zip = openZip(buffer);
  const data = await zip.read('word/document.xml');
  if (!data) throw new Error('That .docx file has no document inside it.');
  const doc = new TextDecoder().decode(data);
  const paras = [];
  const corner = { contact: [], date: '' };
  const re = /<w:p[ >][\s\S]*?<\/w:p>|<w:p\/>/g;
  let m;
  while ((m = re.exec(doc))) {
    // a paragraph set far in from the left, or styled "Character", is a character name
    // (measured from the right for a name set on the right, above an Urdu, Kashmiri or Sindhi speech)
    const onRight = /<w:jc\b[^>]*?w:val="(?:right|end)"/.test(m[0]) && !/<w:bidi\b/.test(m[0]);
    const ind = (onRight ? /<w:ind\b[^>]*?w:(?:right|end)="(\d+)"/ : /<w:ind\b[^>]*?w:(?:left|start)="(\d+)"/).exec(m[0]);
    const style = /<w:pStyle\b[^>]*?w:val="([^"]+)"/.exec(m[0]);
    const cueByLayout = (ind && Number(ind[1]) >= 2800) || (style && /character|cue/i.test(style[1]));
    const center = /<w:jc\b[^>]*?w:val="center"/.test(m[0]);
    const glue = !!ind && Number(ind[1]) >= 900 && Number(ind[1]) < 2800;
    let t = '';
    const run = /<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<w:tab\/>|<w:br(?:\s[^>]*)?\/>|<w:cr\/>/g;
    let r;
    while ((r = run.exec(m[0]))) {
      if (r[1] !== undefined) t += xml(r[1]);
      else if (r[0].startsWith('<w:tab')) t += ' ';
      else t += '\n';
    }
    const lines = t.split('\n');
    // a block pinned to a corner of the title page (before any script text): contact details, or the date on the right
    const frame = /<w:framePr\b[^>]*>/.exec(m[0]);
    if (frame && !/w:dropCap/.test(frame[0]) && paras.every((x) => x.center || !x.text.trim())) {
      const fx = /w:x="(\d+)"/.exec(frame[0]);
      if (/w:xAlign="right"/.test(frame[0]) || (fx && Number(fx[1]) > 5000)) corner.date = corner.date || t.replace(/\s+/g, ' ').trim();
      else corner.contact.push(...lines.map((l) => l.trim()).filter(Boolean));
      continue;
    }
    lines.forEach((line, k) => paras.push({ text: k === 0 && cueByLayout ? markCue(line) : line, center, glue }));
  }
  const { title, rest } = splitTitle(paras, corner);
  return title + parasToScript(rest);
}

// A name known from the layout: capitals already say so; anything else (Kannada, mixed case) gets "@" in front.
function markCue(line) {
  const t = line.trim();
  if (!t || t.length > 40 || cueLike(t) || /[:：]$/.test(t)) return line;
  return `@${t}`;
}

// ---- a Word document saved as a web page (this app's own "old Word (.doc)" export is one) ----
export function htmlToText(html) {
  const body = html.replace(/<head[\s\S]*?<\/head>/i, '').replace(/<(script|style)[\s\S]*?<\/\1>/gi, '');
  const paras = [];
  const corner = { contact: [], date: '' };
  const re = /<(p|h[1-6]|div|li)\b([^>]*)>([\s\S]*?)<\/\1>/gi;
  let m;
  let found = false;
  while ((m = re.exec(body))) {
    if (m[1].toLowerCase() === 'div' && /<(p|h[1-6])\b/i.test(m[3])) { re.lastIndex = m.index + m[0].indexOf('>') + 1; continue; } // look inside wrappers
    found = true;
    const center = /text-align\s*:\s*center/i.test(m[2]) || /align\s*=\s*"?center/i.test(m[2]);
    // a right-to-left line, or a name set on the right above one, is set in from the right
    const rtl = /\bdir\s*=\s*["']?rtl/i.test(m[2]) || /text-align\s*:\s*right/i.test(m[2]);
    const left = rtl ? rightInches(m[2]) : leftInches(m[2]);
    const cue = left >= 2 && !center;
    const glue = left >= 0.6 && left < 2;
    const text = xml(m[3].replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' '));
    const lines = text.split('\n');
    const pin = /class\s*=\s*["']?pd-(contact|date)\b/i.exec(m[2]); // the corner blocks this app writes on its title page
    if (pin) {
      if (pin[1].toLowerCase() === 'date') corner.date = corner.date || text.replace(/\s+/g, ' ').trim();
      else corner.contact.push(...lines.map((l) => l.trim()).filter(Boolean));
      continue;
    }
    lines.forEach((line, k) => paras.push({ text: k === 0 && cue ? markCue(line) : line, center, glue }));
  }
  if (!found) return parasToScript(xml(body.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '\n').replace(/&nbsp;/g, ' ')).split('\n'));
  const { title, rest } = splitTitle(paras, corner);
  return title + parasToScript(rest);
}

// The left or right margin of an HTML paragraph in inches (from "margin: top right bottom left" or "margin-left").
const leftInches = (attrs) => sideInches(attrs, 'left');
const rightInches = (attrs) => sideInches(attrs, 'right');
function sideInches(attrs, side) {
  const toIn = (v) => { const k = /^(-?[\d.]+)(in|pt|cm|mm|px)?$/i.exec(v || ''); if (!k) return 0; const n = parseFloat(k[1]); const u = (k[2] || 'px').toLowerCase(); return u === 'in' ? n : u === 'pt' ? n / 72 : u === 'cm' ? n / 2.54 : u === 'mm' ? n / 25.4 : n / 96; };
  const ml = new RegExp(`margin-${side}\\s*:\\s*([^;"']+)`, 'i').exec(attrs);
  if (ml) return toIn(ml[1].trim());
  const mg = /margin\s*:\s*([^;"']+)/i.exec(attrs);
  if (!mg) return 0;
  const v = mg[1].trim().split(/\s+/);
  return toIn(v.length === 4 && side === 'left' ? v[3] : v.length >= 2 ? v[1] : v[0]);
}

// ---- OpenDocument .odt ----
export async function odtToText(buffer) {
  const zip = openZip(buffer);
  const data = await zip.read('content.xml');
  if (!data) throw new Error('That .odt file has no document inside it.');
  const doc = new TextDecoder().decode(data);
  const body = doc.slice(Math.max(0, doc.indexOf('<office:body')));
  const paras = [];
  const re = /<text:(p|h)(?:\s[^>]*)?>([\s\S]*?)<\/text:\1>|<text:(?:p|h)(?:\s[^>]*)?\/>/g;
  let m;
  while ((m = re.exec(body))) {
    const inner = (m[2] || '')
      .replace(/<text:s(?:\s+text:c="(\d+)")?\s*\/>/g, (x, n) => ' '.repeat(Number(n) || 1))
      .replace(/<text:tab\s*\/>/g, ' ')
      .replace(/<text:line-break\s*\/>/g, '\n')
      .replace(/<[^>]+>/g, '');
    for (const line of xml(inner).split('\n')) paras.push(line);
  }
  return parasToScript(paras);
}

// ---- Rich Text .rtf ----
const RTF_SKIP = new Set(['fonttbl', 'colortbl', 'stylesheet', 'info', 'pict', 'header', 'footer', 'headerl', 'headerr', 'headerf', 'footerl', 'footerr', 'footerf',
  'themedata', 'colorschememapping', 'latentstyles', 'datastore', 'generator', 'xmlnstbl', 'listtable', 'listoverridetable', 'rsidtbl', 'object', 'objdata',
  'fldinst', 'revtbl', 'operator', 'company', 'author', 'title', 'subject', 'keywords', 'comment', 'doccomm', 'filetbl', 'ftnsep', 'ftnsepc', 'aftnsep', 'aftnsepc',
  'bkmkstart', 'bkmkend', 'pgdsctbl', 'pntext', 'listtext', 'shpinst', 'nonshppict', 'mmathPr', 'falt', 'panose', 'template', 'userprops', 'wgrffmtfilter']);
const RTF_CHARS = { emdash: '—', endash: '–', lquote: '‘', rquote: '’', ldblquote: '“', rdblquote: '”', bullet: '•', emspace: ' ', enspace: ' ' };

export function rtfToText(rtf) {
  if (!/^\s*\{\\rtf/.test(rtf)) throw new Error('That file is not a Rich Text (.rtf) file.');
  const latin = new TextDecoder('windows-1252');
  let out = '';
  const stack = [];
  let skip = false;
  let uc = 1;
  let i = 0;
  const n = rtf.length;
  while (i < n) {
    const ch = rtf[i];
    if (ch === '{') { stack.push({ skip, uc }); i++; continue; }
    if (ch === '}') { const s = stack.pop(); if (s) { skip = s.skip; uc = s.uc; } i++; continue; }
    if (ch === '\r' || ch === '\n') { i++; continue; }
    if (ch !== '\\') { if (!skip) out += ch; i++; continue; }
    i++;
    const c = rtf[i];
    if (c === '\\' || c === '{' || c === '}') { if (!skip) out += c; i++; continue; }
    if (c === "'") { if (!skip) out += latin.decode(new Uint8Array([parseInt(rtf.substr(i + 1, 2), 16) || 32])); i += 3; continue; }
    if (c === '*') { skip = true; i++; continue; }
    if (c === '~') { if (!skip) out += ' '; i++; continue; }
    if (c === '_') { if (!skip) out += '-'; i++; continue; }
    if (c === '\r' || c === '\n') { if (!skip) out += '\n'; i++; continue; }
    const w = /^[a-zA-Z]+/.exec(rtf.slice(i, i + 40));
    if (!w) { i++; continue; }
    const word = w[0];
    i += word.length;
    let num = '';
    const nm = /^-?\d+/.exec(rtf.slice(i, i + 12));
    if (nm) { num = nm[0]; i += num.length; }
    if (rtf[i] === ' ') i++;
    if (RTF_SKIP.has(word)) { skip = true; continue; }
    if (skip) continue;
    if (word === 'par' || word === 'line' || word === 'sect' || word === 'page' || word === 'row') out += '\n';
    else if (word === 'tab' || word === 'cell') out += ' ';
    else if (word === 'uc') uc = parseInt(num, 10) || 0;
    else if (word === 'u') {
      let code = parseInt(num, 10);
      if (code < 0) code += 65536;
      out += String.fromCharCode(code);
      for (let k = uc; k > 0 && i < n; k--) { // skip the plain-text stand-in that follows
        if (rtf[i] === '\\' && rtf[i + 1] === "'") i += 4;
        else if (rtf[i] === '\\' || rtf[i] === '{' || rtf[i] === '}') break;
        else i++;
      }
    } else if (RTF_CHARS[word]) out += RTF_CHARS[word];
  }
  return parasToScript(out.split('\n'));
}

// ---- old Word .doc (Word 97 to 2003) ----
// The file is a small file system (OLE). The text sits in the "WordDocument" stream; a table tells where each piece is.
export function docToText(buffer) {
  const b = new Uint8Array(buffer);
  const dv = new DataView(buffer);
  const bad = () => new Error('That .doc file could not be read. Open it in Word and save it as .docx, then try again.');
  if (b.length < 1536 || dv.getUint32(0, true) !== 0xe011cfd0 || dv.getUint32(4, true) !== 0xe11ab1a1) throw bad();
  const sectorSize = 1 << dv.getUint16(30, true);
  const miniSize = 1 << dv.getUint16(32, true);
  const dirStart = dv.getUint32(48, true);
  const miniCutoff = dv.getUint32(56, true);
  const miniFatStart = dv.getUint32(60, true);
  const difatStart = dv.getUint32(68, true);
  const sectorAt = (n) => (n + 1) * sectorSize;
  const END = 0xfffffffe;
  // the list of FAT sectors: 109 in the header, more in DIFAT sectors
  const fatSectors = [];
  for (let k = 0; k < 109; k++) { const s = dv.getUint32(76 + k * 4, true); if (s < END) fatSectors.push(s); }
  for (let s = difatStart, guard = 0; s < END && guard < 1000; guard++) {
    const at = sectorAt(s);
    for (let k = 0; k < sectorSize / 4 - 1; k++) { const v = dv.getUint32(at + k * 4, true); if (v < END) fatSectors.push(v); }
    s = dv.getUint32(at + sectorSize - 4, true);
  }
  const perSector = sectorSize / 4;
  const fat = (n) => { const fs = fatSectors[Math.floor(n / perSector)]; return fs === undefined ? END : dv.getUint32(sectorAt(fs) + (n % perSector) * 4, true); };
  const chain = (start, size) => {
    const out = new Uint8Array(size === undefined ? 0 : size);
    const parts = [];
    let total = 0;
    for (let s = start, guard = 0; s < END && guard < 2000000; guard++) {
      const at = sectorAt(s);
      if (at + sectorSize > b.length + sectorSize) break;
      parts.push(b.subarray(at, Math.min(b.length, at + sectorSize)));
      total += sectorSize;
      if (size !== undefined && total >= size) break;
      s = fat(s);
    }
    const all = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
    let o = 0;
    for (const p of parts) { all.set(p, o); o += p.length; }
    return size === undefined ? all : (out.set(all.subarray(0, size)), out);
  };
  // directory
  const dir = chain(dirStart);
  const ddv = new DataView(dir.buffer, dir.byteOffset, dir.byteLength);
  const files = {};
  for (let o = 0; o + 128 <= dir.length; o += 128) {
    const len = ddv.getUint16(o + 64, true);
    if (len < 2) continue;
    const name = new TextDecoder('utf-16le').decode(dir.subarray(o, o + len - 2));
    files[name] = { start: ddv.getUint32(o + 116, true), size: ddv.getUint32(o + 120, true), type: dir[o + 66] };
  }
  const root = files['Root Entry'];
  const miniStream = root ? chain(root.start, root.size) : new Uint8Array(0);
  const miniFat = miniFatStart < END ? chain(miniFatStart) : new Uint8Array(0);
  const mfdv = new DataView(miniFat.buffer, miniFat.byteOffset, miniFat.byteLength);
  const readStream = (f) => {
    if (!f) return null;
    if (f.size >= miniCutoff) return chain(f.start, f.size);
    const out = new Uint8Array(f.size);
    let o = 0;
    for (let s = f.start, guard = 0; s < END && o < f.size && guard < 2000000; guard++) {
      const at = s * miniSize;
      out.set(miniStream.subarray(at, Math.min(at + miniSize, at + (f.size - o))), o);
      o += miniSize;
      if ((s + 1) * 4 > miniFat.length) break;
      s = mfdv.getUint32(s * 4, true);
    }
    return out;
  };
  const wd = readStream(files.WordDocument);
  if (!wd || wd.length < 0x1aa) throw bad();
  const wdv = new DataView(wd.buffer, wd.byteOffset, wd.byteLength);
  if (wdv.getUint16(0, true) !== 0xa5ec) throw bad();
  const flags = wdv.getUint16(0x0a, true);
  if (flags & 0x0100) throw new Error('That .doc file is password protected.');
  const table = readStream(files[flags & 0x0200 ? '1Table' : '0Table']);
  const ccpText = wdv.getUint32(0x4c, true);
  const fcClx = wdv.getUint32(0x1a2, true);
  const lcbClx = wdv.getUint32(0x1a6, true);
  if (!table || fcClx + lcbClx > table.length || lcbClx === 0) throw bad();
  const tdv = new DataView(table.buffer, table.byteOffset, table.byteLength);
  // find the piece table inside the Clx
  let p = fcClx;
  const clxEnd = fcClx + lcbClx;
  while (p < clxEnd && table[p] === 1) p += 3 + tdv.getUint16(p + 1, true);
  if (p >= clxEnd || table[p] !== 2) throw bad();
  const lcb = tdv.getUint32(p + 1, true);
  const plc = p + 5;
  const pieces = (lcb - 4) / 12;
  if (pieces < 1 || !Number.isFinite(pieces)) throw bad();
  const latin = new TextDecoder('windows-1252');
  const wide = new TextDecoder('utf-16le');
  let text = '';
  for (let k = 0; k < pieces && text.length < ccpText; k++) {
    const cpStart = tdv.getUint32(plc + k * 4, true);
    const cpEnd = tdv.getUint32(plc + (k + 1) * 4, true);
    const fcRaw = tdv.getUint32(plc + (pieces + 1) * 4 + k * 8 + 2, true);
    const chars = Math.min(cpEnd - cpStart, ccpText - text.length);
    if (chars <= 0) continue;
    if (fcRaw & 0x40000000) { const fc = (fcRaw & 0x3fffffff) >>> 1; text += latin.decode(wd.subarray(fc, fc + chars)); }
    else text += wide.decode(wd.subarray(fcRaw, fcRaw + chars * 2));
  }
  // paragraph marks become line ends; field codes and other control marks are dropped
  text = text.replace(/\x13[^\x14\x15]*\x14/g, '').replace(/[\x13\x14\x15]/g, '').replace(/\x0b/g, '\n').replace(/[\x07\x0c]/g, '\r');
  const paras = text.split('\r').map((s) => s.replace(/[\x00-\x08\x0e-\x1f]/g, ''));
  return parasToScript(paras);
}
