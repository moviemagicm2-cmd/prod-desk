// PDF screenplay -> plain text the script parser understands.
// Runs fully in the browser with pdf.js (bundled with the app): the file is never uploaded anywhere.
import * as pdfjs from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

const HEADING = '(?:INT\\.?\\/EXT|EXT\\.?\\/INT|INT|EXT|EST|I\\/E)[.\\s]';
const NUMBERED_BOTH = new RegExp(`^(\\d+[A-Z]?)\\s+(${HEADING}.*?)\\s+\\1\\s*\\*?$`, 'i');
const NUMBERED_LEFT = new RegExp(`^(\\d+[A-Z]?)\\s+(${HEADING}.*)$`, 'i');
const PLAIN_HEADING = new RegExp(`^${HEADING}`, 'i');

// One page's text items -> lines, top to bottom, with a blank line wherever the page leaves a gap.
function pageLines(items) {
  const rows = [];
  for (const it of items) {
    if (!it.str || !it.str.trim()) continue;
    const x = it.transform[4];
    const y = it.transform[5];
    const h = Math.abs(it.transform[3]) || it.height || 12;
    let row = rows.find((r) => Math.abs(r.y - y) < h * 0.5);
    if (!row) { row = { y, h, parts: [] }; rows.push(row); }
    row.parts.push({ x, w: it.width || 0, str: it.str });
    row.h = Math.max(row.h, h);
  }
  rows.sort((a, b) => b.y - a.y);
  const lines = [];
  let prev = null;
  for (const r of rows) {
    r.parts.sort((a, b) => a.x - b.x);
    let text = '';
    let end = null;
    for (const p of r.parts) {
      if (end !== null && p.x - end > r.h * 0.2 && !text.endsWith(' ') && !p.str.startsWith(' ')) text += ' ';
      text += p.str;
      end = p.x + p.w;
    }
    text = text.replace(/\s+/g, ' ').trim();
    if (!text) continue;
    if (prev && prev.y - r.y > Math.max(prev.h, r.h) * 1.6) lines.push('');
    lines.push(text);
    prev = r;
  }
  return lines;
}

// Drop page furniture (page numbers, CONTINUED, revision stars) and tidy scene headings.
function cleanLines(lines) {
  const out = [];
  for (let line of lines) {
    if (/^\d{1,3}\.?$/.test(line)) continue; // page number
    if (/^\(?(CONTINUED|MORE|CONT'D)\)?:?(\s*\(\d+\))?$/i.test(line)) continue;
    line = line.replace(/\s+\*+$/, '');
    const both = NUMBERED_BOTH.exec(line);
    const left = both ? null : NUMBERED_LEFT.exec(line);
    if (both || left) {
      const m = both || left;
      out.push('', `${m[2].trim()} #${m[1].toUpperCase()}#`, '');
      continue;
    }
    if (PLAIN_HEADING.test(line) && line === line.toUpperCase()) { out.push('', line, ''); continue; }
    out.push(line);
  }
  return out;
}

export async function pdfToScriptText(file) {
  const data = new Uint8Array(await file.arrayBuffer());
  let doc;
  try {
    doc = await pdfjs.getDocument({ data }).promise;
  } catch {
    throw new Error('That PDF could not be opened. It may be damaged or password-protected.');
  }
  const all = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    const content = await page.getTextContent();
    all.push(...cleanLines(pageLines(content.items)), '');
  }
  await doc.destroy();
  const text = all.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  if (text.replace(/\s/g, '').length < 20) {
    throw new Error('This PDF has no readable text. It is probably a scan (pictures of pages). Export the script as text, Fountain or .fdx instead.');
  }
  return `${text}\n`;
}
