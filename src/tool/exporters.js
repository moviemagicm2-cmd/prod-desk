// Write the script out in other formats: plain text, Fountain, Word (.docx) and old Word (.doc).
import { makeZip } from './zip.js';
import { isRtl, overRtl, RTL } from './languages.js';

const isLatin = (s) => /[A-Za-z]/.test(s);
export const safeName = (s) => (s || 'script').trim().replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').slice(0, 80) || 'script';

export function download(data, name, type) {
  const blob = data instanceof Blob ? data : new Blob([data], { type: type || 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
}

// the centred lines of the title page; the contact block and the draft date go to the bottom corners
const titleLines = (script, title) => [title || 'Untitled', script.title.credit || '', script.title.author || '', script.title.source || ''].filter(Boolean);
const corner = (script) => ({ contact: (script.title.contact || '').split('\n').map((l) => l.trim()).filter(Boolean), date: script.title['draft date'] || '' });
// the title page as "Key: value" lines, which every screenplay text reader (and this app) understands
function titleKeys(script, title) {
  const out = [`Title: ${title || 'Untitled'}`];
  if (script.title.credit) out.push(`Credit: ${script.title.credit}`);
  if (script.title.author) out.push(`Author: ${script.title.author}`);
  if (script.title.source) out.push(`Source: ${script.title.source}`);
  if (script.title['draft date']) out.push(`Draft date: ${script.title['draft date']}`);
  const { contact } = corner(script);
  if (contact.length === 1) out.push(`Contact: ${contact[0]}`);
  if (contact.length > 1) out.push('Contact:', ...contact.map((l) => `    ${l}`));
  return out;
}

// ---- plain text, laid out like a screenplay (opens in Notepad, and comes back in through Add revision) ----
export function scriptToText(script, title) {
  const out = [];
  const pad = (n) => ' '.repeat(n);
  out.push(...titleKeys(script, title), '');
  for (const sc of script.scenes) {
    for (const el of sc.elements) {
      if (el.type === 'heading') out.push('', el.text, '');
      else if (el.type === 'action') out.push(el.text, '');
      else if (el.type === 'character') out.push(pad(22) + (isLatin(el.text) ? el.text.toUpperCase() : `${el.text}:`));
      else if (el.type === 'parenthetical') out.push(pad(16) + el.text);
      else if (el.type === 'dialogue') out.push(pad(10) + el.text);
      else if (el.type === 'transition') out.push('', pad(Math.max(0, 60 - el.text.length)) + el.text.toUpperCase(), '');
      const i = sc.elements.indexOf(el);
      const next = sc.elements[i + 1];
      if (el.type === 'dialogue' && (!next || next.type !== 'dialogue')) out.push('');
    }
  }
  return `${out.join('\r\n').replace(/(\r\n){3,}/g, '\r\n\r\n').trim()}\r\n`;
}

// ---- Fountain (the open screenplay text format; Final Draft, Fade In, Highland and others read it) ----
export function scriptToFountain(script, title) {
  const out = titleKeys(script, title);
  out.push('', '');
  for (const sc of script.scenes) {
    for (let i = 0; i < sc.elements.length; i++) {
      const el = sc.elements[i];
      const next = sc.elements[i + 1];
      if (el.type === 'heading') {
        if (sc.untitled) continue;
        const std = /^(INT|EXT|EST|I\/E)[./\s]/i.test(el.text);
        out.push(`${std ? '' : '.'}${el.text} #${sc.number}#`, '');
      } else if (el.type === 'action') out.push((el.text === el.text.toUpperCase() && /[A-Z]/.test(el.text) ? '!' : '') + el.text, '');
      else if (el.type === 'character') out.push((isLatin(el.text) ? '' : '@') + el.text.toUpperCase());
      else if (el.type === 'parenthetical') out.push(el.text);
      else if (el.type === 'dialogue') { out.push(el.text); if (!next || next.type !== 'dialogue') out.push(''); }
      else if (el.type === 'transition') out.push(/TO:$/.test(el.text) ? el.text.toUpperCase() : `> ${el.text.toUpperCase()}`, '');
    }
  }
  return `${out.join('\n').replace(/\n{3,}/g, '\n\n').trim()}\n`;
}

// ---- fonts and direction for the Word files ----
// A Word file only names its fonts, so each piece of text gets one that has its letters: Kannada the font chosen
// in the app, the other Indian scripts Nirmala UI and Urdu, Kashmiri and Sindhi Times New Roman (both come with Windows).
const INDIAN_FONT = 'Nirmala UI';
const RTL_FONT = 'Times New Roman';
const KANNADA = /[\u0C80-\u0CFF]/;
const INDIAN = /[\u0900-\u0963\u0966-\u0C7F\u0D00-\u0D7F\u1C50-\u1C7F\uA8E0-\uA8FF\uAAE0-\uAAFF\uABC0-\uABFF]/;
const kindOf = (ch) => (RTL.test(ch) ? 'rtl' : KANNADA.test(ch) ? 'kn' : INDIAN.test(ch) ? 'in' : /\p{L}/u.test(ch) ? 'en' : '');
// "EXT. घर" -> [{ kind: 'en', text: 'EXT. ' }, { kind: 'in', text: 'घर' }]; spaces, digits and full stops stay with the letters before them
function pieces(text) {
  const out = [];
  for (const ch of text) {
    const kind = kindOf(ch);
    const last = out[out.length - 1];
    if (!last) out.push({ kind, text: ch });
    else if (!kind || last.kind === kind) last.text += ch;
    else if (!last.kind) { last.kind = kind; last.text += ch; }
    else out.push({ kind, text: ch });
  }
  return out.length ? out : [{ kind: '', text: '' }];
}
const fontOf = (kind, kn) => (kind === 'rtl' ? RTL_FONT : kind === 'in' ? INDIAN_FONT : kn);

// ---- Word .docx ----
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// measurements in twentieths of a point (1440 = one inch)
const WORD_LAYOUT = {
  heading: { before: 240, after: 240, bold: true, keep: true },
  action: { after: 240 },
  character: { left: 3168, keep: true },
  parenthetical: { left: 2304, right: 2880, keep: true },
  dialogue: { left: 1440, right: 2160 },
  transition: { after: 240, align: 'right' },
};

export function scriptToDocx(script, title, fonts) {
  const en = fonts?.en || 'Courier New';
  const kn = fonts?.kn || 'Nirmala UI';
  const run = (text, { bold, size = 24, underline } = {}) => {
    const lines = String(text).split('\n');
    return lines.map((l, i) => pieces(l).map(({ kind, text: part }, k) => {
      const f = esc(fontOf(kind, kn));
      return `<w:r><w:rPr><w:rFonts w:ascii="${esc(en)}" w:hAnsi="${kind === 'in' || kind === 'kn' ? f : esc(en)}" w:cs="${f}" w:eastAsia="${f}"/>${bold ? '<w:b/><w:bCs/>' : ''}${underline ? '<w:u w:val="single"/>' : ''}<w:sz w:val="${size}"/><w:szCs w:val="${size}"/>${kind === 'rtl' ? '<w:rtl/>' : ''}</w:rPr>${i && !k ? '<w:br/>' : ''}<w:t xml:space="preserve">${esc(part)}</w:t></w:r>`;
    }).join('')).join('');
  };
  // rtl: a right-to-left paragraph; Word then measures its "left" indent from the right edge
  // frame: a block pinned to a bottom corner of the page (contact details left, draft date right)
  const para = (inner, o = {}) => `<w:p><w:pPr>${o.keep ? '<w:keepNext/>' : ''}${o.pageBreak ? '<w:pageBreakBefore/>' : ''}${o.frame ? `<w:framePr w:w="${o.frame.w}" w:hSpace="0" w:wrap="around" w:vAnchor="page" w:hAnchor="page" w:x="${o.frame.x}" w:y="${o.frame.y}"/>` : ''}${o.rtl ? '<w:bidi/>' : ''}<w:spacing w:before="${o.before || 0}" w:after="${o.after || 0}" w:line="240" w:lineRule="auto"/>${o.left || o.right ? `<w:ind w:left="${o.left || 0}" w:right="${o.right || 0}"/>` : ''}${o.align ? `<w:jc w:val="${o.align}"/>` : ''}</w:pPr>${inner}</w:p>`;
  const body = [];
  // title page
  const tl = titleLines(script, title);
  // the corner blocks are written first so they are pinned to the title page itself
  const corners = corner(script);
  // A4 is 11906 x 16838 (twentieths of a point). Both blocks stand 1.25 inch (1800) in from their edge of the paper,
  // their foot 1 inch above the bottom, and the date is level with the middle of the contact block.
  const rows = Math.max(corners.contact.length, 1);
  const top = 16838 - 1440 - rows * 240;
  for (const l of corners.contact) body.push(para(run(l), { frame: { x: 1800, y: top, w: 4800 } }));
  if (corners.date) body.push(para(run(corners.date), { frame: { x: 11906 - 1800 - 3600, y: top + (rows - 1) * 120, w: 3600 }, align: 'right' }));
  for (let k = 0; k < 14; k++) body.push(para(run('')));
  body.push(para(run(tl[0].toUpperCase(), { bold: true, size: 28 }), { align: 'center', after: 480, right: 720 }));
  tl.slice(1).forEach((l, k) => body.push(para(run(l), { align: 'center', after: k === 0 && script.title.credit ? 240 : 480, right: 720 })));
  let first = true;
  for (const sc of script.scenes) {
    for (let i = 0; i < sc.elements.length; i++) {
      const el = sc.elements[i];
      const next = sc.elements[i + 1];
      const lay = { ...(WORD_LAYOUT[el.type] || {}) };
      if (first) { lay.pageBreak = true; first = false; }
      if (el.type === 'dialogue' && (!next || next.type !== 'dialogue')) lay.after = 240;
      const text = el.type === 'heading' ? `${sc.number}   ${el.text.toUpperCase()}` : el.type === 'character' || el.type === 'transition' ? el.text.toUpperCase() : el.text;
      lay.rtl = isRtl(el.text);
      if (overRtl(sc.elements, i)) Object.assign(lay, { left: lay.right, right: lay.left, align: 'right' });
      body.push(para(run(text, { bold: lay.bold }), lay));
    }
  }
  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body.join('')}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="2160" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const zip = makeZip([
    { name: '[Content_Types].xml', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>' },
    { name: '_rels/.rels', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>' },
    { name: 'word/document.xml', text: documentXml },
  ]);
  return new Blob([zip], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}

// ---- old Word .doc: a web page that Word opens as a document ----
export function scriptToDoc(script, title, fonts) {
  const en = fonts?.en || 'Courier New';
  const kn = fonts?.kn || 'Nirmala UI';
  const css = {
    heading: 'font-weight:bold;text-transform:uppercase;margin:12pt 0 12pt 0;page-break-after:avoid',
    action: 'margin:0 0 12pt 0',
    character: 'margin:0 0 0 2.2in;text-transform:uppercase;page-break-after:avoid',
    parenthetical: 'margin:0 2in 0 1.6in;page-break-after:avoid',
    dialogue: 'margin:0 1.5in 0 1in',
    transition: 'margin:0 0 12pt 0;text-align:right;text-transform:uppercase',
  };
  // the same, seen from the other side, for right-to-left lines
  const cssRtl = {
    ...css,
    character: 'margin:0 2.2in 0 0;text-transform:uppercase;page-break-after:avoid',
    parenthetical: 'margin:0 1.6in 0 2in;page-break-after:avoid',
    dialogue: 'margin:0 1in 0 1.5in',
    transition: 'margin:0 0 12pt 0;text-align:left;text-transform:uppercase',
  };
  // only a right-to-left line marks its words so: a mark on one Urdu word would turn the whole line around
  const words = (text, rtl) => String(text).split('\n').map((l) => pieces(l).map(({ kind, text: part }) => {
    if (!kind || kind === 'en') return esc(part);
    const f = fontOf(kind, kn);
    const span = (s) => `<span${rtl && kind === 'rtl' ? ' dir="rtl"' : ''} style="font-family:'${f}';mso-ascii-font-family:'${f}';mso-hansi-font-family:'${f}';mso-bidi-font-family:'${f}'">${esc(s)}</span>`;
    // spaces and full stops keep the English font, as in the .docx: some Kannada fonts tuck a full stop under the letter
    return kind === 'rtl' ? span(part) : part.split(/([\x20-\x7E]+)/).map((s) => (!s || /^[\x20-\x7E]/.test(s) ? esc(s) : span(s))).join('');
  }).join('')).join('<br>');
  const tl = titleLines(script, title);
  const parts = [`<p style="text-align:center;margin-top:3in;margin-right:.5in;margin-bottom:0;margin-left:0;font-weight:bold;font-size:14pt">${words(tl[0].toUpperCase())}</p>`];
  tl.slice(1).forEach((l, k) => parts.push(`<p style="text-align:center;margin-top:${k === 0 ? '24pt' : '12pt'};margin-right:.5in;margin-bottom:0;margin-left:0">${words(l)}</p>`));
  const corners = corner(script);
  if (corners.contact.length || corners.date) {
    // pushed down to the foot of the title page: contact details on the left, the draft date on the right
    // an old-style .doc cannot pin a block to the foot of the page, and programs disagree about its page size,
    // so the row simply sits twelve empty lines under the names: always on the title page, in its lower half
    for (let k = 0; k < 12; k++) parts.push('<p style="margin:0">&nbsp;</p>');
    parts.push(`<table width="100%" cellspacing="0" cellpadding="0" style="width:100%;border-collapse:collapse;margin-left:-.25in"><tr><td valign="middle" style="vertical-align:middle">${corners.contact.length ? `<p class="pd-contact" style="margin:0">${corners.contact.map((l) => words(l)).join('<br>')}</p>` : ''}</td><td valign="middle" style="vertical-align:middle;padding-right:.25in">${corners.date ? `<p class="pd-date" style="margin:0;text-align:right">${words(corners.date)}</p>` : ''}</td></tr></table>`);
  }
  parts.push('<br clear="all" style="page-break-before:always">');
  for (const sc of script.scenes) {
    for (let i = 0; i < sc.elements.length; i++) {
      const el = sc.elements[i];
      const next = sc.elements[i + 1];
      const gap = el.type === 'dialogue' && (!next || next.type !== 'dialogue') ? ';margin-bottom:12pt' : '';
      const rtl = isRtl(el.text);
      const text = el.type === 'heading' ? `${sc.number}&nbsp;&nbsp; ${words(el.text, rtl)}` : words(el.text, rtl);
      const over = overRtl(sc.elements, i);
      const look = rtl || over ? cssRtl : css;
      parts.push(`<p${rtl ? ' dir="rtl"' : ''} style="${look[el.type] || look.action}${over ? ';text-align:right' : ''}${gap}">${text}</p>`);
    }
  }
  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>${esc(title || 'Script')}</title>
<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument></xml><![endif]-->
<style>@page Section1{size:21cm 29.7cm;margin:1in 1in 1in 1.5in}div.Section1{page:Section1}p{font-family:"${en}","${kn}",monospace;font-size:12pt;line-height:normal;margin:0}</style></head>
<body><div class="Section1">${parts.join('\n')}</div></body></html>`;
  return new Blob(['﻿', html], { type: 'application/msword' });
}
