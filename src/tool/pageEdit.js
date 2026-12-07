// Editing the script on the page: every line on the page knows which lines of the script text it came from
// (el.src = [first line, last line]). These helpers change those lines and write new ones in a form the
// reader understands, so what you type on the page is the same text you see in "Edit text".
import { isSlugline, TITLE_KEYS } from './script.js';

export const LINE_TYPES = [
  ['heading', 'Scene'],
  ['action', 'Action'],
  ['character', 'Name'],
  ['parenthetical', '( )'],
  ['dialogue', 'Dialogue'],
  ['transition', 'Transition'],
];

export const PLACEHOLDER = {
  heading: 'INT. PLACE - DAY',
  action: 'What we see and hear',
  character: 'NAME',
  parenthetical: '(quietly)',
  dialogue: 'What they say',
  transition: 'CUT TO:',
};

// What usually comes next when you press Enter.
const NEXT = { heading: 'action', action: 'action', character: 'dialogue', parenthetical: 'dialogue', dialogue: 'character', transition: 'heading' };

// The type of the new line under line `last`: inside a speech that carries on, it is more dialogue.
export function followType(type, lines, last) {
  const speechGoesOn = ['character', 'parenthetical', 'dialogue'].includes(type) && (lines[last + 1] || '').trim() !== '';
  return speechGoesOn ? 'dialogue' : NEXT[type] || 'action';
}

// How a new line of a given type is written into the script text.
export function rawFor(type, typed) {
  const one = typed.replace(/\s*\n\s*/g, ' ').trim();
  const latin = /[A-Za-z]/.test(one);
  if (type === 'heading') return isSlugline(one) ? one : `.${one}`;
  if (type === 'character') {
    const name = one.replace(/[:：]\s*$/, '').replace(/^@/, '').trim();
    if (!latin) return `${name}:`;
    const up = name.toUpperCase();
    return up.length <= 40 && !isSlugline(up) ? up : `@${up}`;
  }
  if (type === 'parenthetical') return `(${one.replace(/^\(/, '').replace(/\)$/, '').trim()})`;
  if (type === 'transition') return `> ${(latin ? one.toUpperCase() : one).replace(/^>\s*/, '')}`;
  if (type === 'dialogue') return one;
  return typed.split('\n').map((l) => l.trim()).filter(Boolean).join('\n');
}

// How a held line (a name waiting for its speech) looks on the page.
export function showFor(type, typed) {
  const one = typed.replace(/\s*\n\s*/g, ' ').trim();
  if (type === 'parenthetical') return `(${one.replace(/^\(/, '').replace(/\)$/, '').trim()})`;
  if (type === 'character') return one.replace(/[:：]\s*$/, '');
  return one;
}

// Put new lines under line `after` (-1 = at the very top). `tight` = directly under the line above (speech).
// Otherwise the new lines get an empty line before and after, as a paragraph of their own.
// Returns the index of the last new line.
export function insertAfter(lines, after, raws, tight) {
  const out = [];
  if (!tight && after >= 0 && (lines[after] || '').trim() !== '') out.push('');
  out.push(...raws);
  const nextLine = lines[after + 1];
  const trail = !tight && nextLine !== undefined && nextLine.trim() !== '';
  if (trail) out.push('');
  lines.splice(after + 1, 0, ...out);
  return after + out.length - (trail ? 1 : 0);
}

// Take lines out, without leaving two empty lines in a row behind.
export function removeLines(lines, start, end) {
  lines.splice(start, end - start + 1);
  const blankAbove = start === 0 || (lines[start - 1] || '').trim() === '';
  if (blankAbove && lines[start] !== undefined && lines[start].trim() === '') lines.splice(start, 1);
}

// The lines the page line was made from, as the text to edit.
export function sourceText(lines, start, end) {
  return lines.slice(start, end + 1).map((l) => l.trim()).join('\n');
}

// What was typed in the box, as clean lines (no empty lines at the ends).
export function typedLines(text) {
  const out = text.replace(/\r/g, '').split('\n').map((l) => l.trim());
  while (out.length && out[0] === '') out.shift();
  while (out.length && out[out.length - 1] === '') out.pop();
  return out;
}

// The last line of the script that has writing on it (-1 when the script is empty).
export function lastWrittenLine(lines) {
  for (let i = lines.length - 1; i >= 0; i--) if (lines[i].trim() !== '') return i;
  return -1;
}

// Every place the search words appear: [which page line, where in its text].
export function findHits(elements, query) {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  const out = [];
  elements.forEach((el, i) => {
    const hay = el.text.toLowerCase();
    let k = hay.indexOf(needle);
    while (k !== -1) { out.push([i, k]); k = hay.indexOf(needle, k + needle.length); }
  });
  return out;
}

// ---- the title page ----
// The title page is the block of "Title: ...", "Credit: ...", "Author: ...", "Draft date: ..." lines at the very top
// of the script text. This sets one of them (an empty value takes the line out) and leaves every other line alone.
const KEY_LINE = /^([A-Za-z ]{2,20}):\s*(.*)$/;
const KEY_NAMES = { title: 'Title', credit: 'Credit', author: 'Author', source: 'Source', 'draft date': 'Draft date', contact: 'Contact' };
// The standard screenplay title page: title, credit and name centred a third of the way down, a "based on" line
// under them if there is one, contact details at the bottom left and the draft date at the bottom right.
export const TITLE_FIELDS = [
  ['title', 'Title', 'center'],
  ['credit', 'Written by', 'center'],
  ['author', "Writer's name", 'center'],
  ['source', 'Based on', 'center'],
  ['contact', 'Contact', 'left'],
  ['draft date', 'Draft date', 'right'],
];
// What was typed for a title-page line, tidied: one line, except the contact block which keeps its lines.
export function tidyTitleValue(key, value) {
  if (key !== 'contact') return value.replace(/\s+/g, ' ').trim();
  return value.replace(/\r/g, '').split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n');
}
export function setTitleField(text, key, value) {
  const lines = text.replace(/\r/g, '').split('\n');
  const keyOf = (l) => { const m = KEY_LINE.exec(l); const k = m ? m[1].trim().toLowerCase() : ''; return m && TITLE_KEYS.includes(k) ? k : null; };
  const val = tidyTitleValue(key, value);
  // several lines (an address) are written the Fountain way: the key alone, then the lines set in under it
  const entry = val.includes('\n') ? [`${KEY_NAMES[key] || key}:`, ...val.split('\n').map((l) => `    ${l}`)] : [`${KEY_NAMES[key] || key}: ${val}`];
  let a = 0;
  while (a < lines.length && lines[a].trim() === '') a++;
  const hasBlock = a < lines.length && keyOf(lines[a]) && !isSlugline(lines[a]);
  if (!hasBlock) return val ? [...entry, '', ...lines.slice(a)].join('\n') : text;
  let b = a;
  while (b < lines.length && lines[b].trim() !== '') b++; // the block is lines a .. b-1
  let k = -1;
  for (let i = a; i < b; i++) if (keyOf(lines[i]) === key) { k = i; break; }
  if (k >= 0) {
    let e = k + 1;
    while (e < b && !keyOf(lines[e])) e++; // lines that carry the same entry on
    lines.splice(k, e - k, ...(val ? entry : []));
    b -= (e - k) - (val ? entry.length : 0);
  } else if (val) {
    const order = TITLE_KEYS.indexOf(key);
    let at = b;
    for (let i = a; i < b; i++) { const kk = keyOf(lines[i]); if (kk && TITLE_KEYS.indexOf(kk) > order) { at = i; break; } }
    lines.splice(at, 0, ...entry);
    b += entry.length;
  }
  if (b === a) { // nothing left of the title page: take out the empty lines that followed it too
    let c = a;
    while (c < lines.length && lines[c].trim() === '') c++;
    lines.splice(a, c - a);
  }
  return lines.join('\n');
}
