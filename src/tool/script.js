// Screenplay parsing: Fountain / plain text / Final Draft (.fdx) -> scenes, pages in eighths, characters.
import { countWords, findTime, guessIntExt, hasWord, sentences } from './dictionaries.js';
import { SPEECH } from './language-rules.js';
import { NATIVE_IE_ALT, NATIVE_SCENE_ALT, headingWords, nativeIE, scriptOf } from './languages.js';

// English and Kannada heading words need a space or full stop after them; the other Indian languages need
// a full stop, danda or colon ("अंदर. घर - रात"), so a sentence that starts with "बाहर" is not taken for a heading.
const SLUG = new RegExp(String.raw`^(?:(INT\.?\/EXT\.?|EXT\.?\/INT\.?|INT\/EXT|I\/E|INT|EXT|EST|ಒಳಾಂಗಣ|ಹೊರಾಂಗಣ)[.\s]|(${NATIVE_IE_ALT})\s*[.।:])\s*(.*)$`, 'iu');
const NIGHT_WORDS = /\b(NIGHT|EVENING|DUSK|MIDNIGHT|SUNSET)\b/i;
const TIME_WORDS = /\b(DAY|NIGHT|DAWN|DUSK|MORNING|AFTERNOON|EVENING|SUNSET|SUNRISE|MIDNIGHT|LATER|CONTINUOUS|MOMENTS LATER|SAME)\b/i;

export const REVISION_COLORS = [
  { id: 'white', label: 'White', hex: '#edf1f7' },
  { id: 'blue', label: 'Blue', hex: '#8fb0e8' },
  { id: 'pink', label: 'Pink', hex: '#f2a3c0' },
  { id: 'yellow', label: 'Yellow', hex: '#f7d774' },
  { id: 'green', label: 'Green', hex: '#8fd6a2' },
];

// "Scene 4", "SC 12A", "Scene 3: INT. KITCHEN - NIGHT", "ದೃಶ್ಯ 2" also start a scene.
const SCENE_SLUG = new RegExp(String.raw`^(?:SCENE|SC\.?|ದೃಶ್ಯ|${NATIVE_SCENE_ALT})\s*[#:.\-–—।]?\s*(\d+[A-Za-z]?)(?![A-Za-z0-9])\s*[:.\-–—।]*\s*(.*)$`, 'iu');
export const TITLE_KEYS = ['title', 'credit', 'author', 'authors', 'source', 'draft date', 'date', 'contact', 'copyright', 'notes', 'revision'];

// Today's date on this computer (not UTC), as YYYY-MM-DD.
export function localToday() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const isForcedSlug = (t) => t.startsWith('.') && !t.startsWith('..') && t.length > 1;
const NUM_SLUG = new RegExp(String.raw`^(\d{1,3}[A-Za-z]?)[.)]?\s+((?:(?:INT\.?\/EXT|EXT\.?\/INT|INT|EXT|EST|I\/E|ಒಳಾಂಗಣ|ಹೊರಾಂಗಣ)[.\s]|(?:${NATIVE_IE_ALT})\s*[.।:]).*?)(?:\s+\1)?$`, 'iu');

export function isSlugline(line) {
  const t = line.trim();
  return isForcedSlug(t) || SLUG.test(t) || SCENE_SLUG.test(t) || NUM_SLUG.test(t);
}

// A heading normally follows a blank line. Without one, it still counts when it is clearly a heading:
// "Scene 4", an all-capitals line, or "Int." / "Ext." written with the full stop.
function isHeadingLine(line, prevBlank) {
  const t = line.trim();
  if (!isSlugline(t)) return false;
  if (prevBlank || isForcedSlug(t) || SCENE_SLUG.test(t) || NUM_SLUG.test(t)) return true;
  return t === t.toUpperCase() || /^(INT|EXT|EST|I\/E)\./i.test(t);
}

function cleanSlugline(line) {
  let t = line.trim();
  if (t.startsWith('.')) t = t.slice(1).trim();
  return t;
}

// "RAVI: Two more cups." written on one line. The name must look like a name, not a sentence.
const NOT_SPEAKERS = ['NOTE', 'NOTES', 'TITLE', 'SCENE', 'LOCATION', 'TIME', 'PROPS', 'CAST', 'DATE', 'DAY', 'NIGHT', 'MUSIC', 'BGM', 'SFX', 'SOUND',
  'CUT TO', 'FADE IN', 'FADE OUT', 'LATER', 'INSERT', 'SUPER', 'MONTAGE', 'FLASHBACK', 'HOOK', 'CTA', 'INTRO', 'OUTRO', 'VISUAL', 'VISUALS',
  'B-ROLL', 'BROLL', 'SHOT', 'CAMERA', 'TEXT', 'CAPTION', 'ON SCREEN'];
function speakerName(raw) {
  if (!/^[\p{L}\p{M}\s.'’()-]+$/u.test(raw)) return '';
  const name = raw.replace(/\(.*?\)/g, ' ').replace(/\s+/g, ' ').trim();
  if (!name || SLUG.test(name)) return '';
  const words = name.split(' ');
  if (words.length > 3 || NOT_SPEAKERS.includes(name.toUpperCase())) return '';
  const ok = words.every((w) => /^[A-Z]/.test(w) || !/[A-Za-z]/.test(w));
  return ok ? raw.replace(/\s+/g, ' ').trim().toUpperCase() : '';
}
// "(V.O.)" and "(O.S.)" stay beside the name; anything else in brackets is how the line is said.
const CUE_EXT = /^(v\.?o\.?|o\.?s\.?|o\.?c\.?|cont'?d|continued|on phone|on the phone|over phone|filtered|pre-?lap)$/i;
const INLINE_SPEECH = /^([^:：()]{1,30}?)\s*(?:\(([^)]*)\))?\s*[:：]\s+(\S.*)$/u;
function inlineSpeech(line) {
  const m = INLINE_SPEECH.exec(line);
  if (!m) return null;
  const name = speakerName(m[1]);
  if (!name) return null;
  let cue = name;
  let paren = '';
  const inBrackets = (m[2] || '').trim();
  if (inBrackets) { if (CUE_EXT.test(inBrackets)) cue = `${name} (${inBrackets.toUpperCase()})`; else paren = inBrackets; }
  let text = m[3].trim();
  const lead = /^\(([^)]+)\)\s*(.*)$/.exec(text); // "Ravi: (stubborn) I'll wait."
  if (lead) { paren = paren || lead[1]; text = lead[2]; }
  return { name: cue, paren: paren ? `(${paren.toLowerCase()})` : '', text };
}

// "ಅನಿತಾ:" or "RAVI (V.O.):" alone on a line: the speech is on the lines under it.
const CUE_ONLY = /^([^:：()]{1,30}?)\s*(?:\(([^)]*)\))?\s*[:：]\s*$/u;
function cueOnly(line) {
  const m = CUE_ONLY.exec(line);
  if (!m || /\bTO$/i.test(m[1].trim())) return null; // "CUT TO:" is a transition, not a person
  const name = speakerName(m[1]);
  if (!name) return null;
  const inBrackets = (m[2] || '').trim();
  if (!inBrackets) return { name, paren: '' };
  return CUE_EXT.test(inBrackets) ? { name: `${name} (${inBrackets.toUpperCase()})`, paren: '' } : { name, paren: `(${inBrackets.toLowerCase()})` };
}

// Kannada: ರವಿ ಹೇಳಿದ, "..."   /   "..." ಎಂದು ಅನಿತಾ ಕೇಳಿದಳು   /   "..." ಎಂದ ರವಿ
const KN_SAY = '(?:ಹೇಳಿದ|ಹೇಳಿದಳು|ಹೇಳಿದರು|ಹೇಳುತ್ತಾನೆ|ಹೇಳುತ್ತಾಳೆ|ಹೇಳ್ತಾನೆ|ಹೇಳ್ತಾಳೆ|ಕೇಳಿದ|ಕೇಳಿದಳು|ಕೇಳುತ್ತಾನೆ|ಕೇಳುತ್ತಾಳೆ|ಕೇಳ್ತಾನೆ|ಕೇಳ್ತಾಳೆ|ಅಂದ|ಅಂದಳು|ಅಂತಾನೆ|ಅಂತಾಳೆ|ಎಂದ|ಎಂದಳು|ಕೂಗಿದ|ಕೂಗಿದಳು|ಪಿಸುಗುಟ್ಟಿದ|ಪಿಸುಗುಟ್ಟಿದಳು|ಉತ್ತರಿಸಿದ|ಉತ್ತರಿಸಿದಳು)';
const KN_NAME = '([^\\sA-Za-z0-9"“”(),.:;!?]{2,20})';
const KN_BEFORE = new RegExp(`(?:^|\\s)${KN_NAME}\\s+(${KN_SAY})\\s*[,:]?\\s*$`, 'u');
const KN_AFTER = new RegExp(`^\\s*,?\\s*(?:ಎಂದು|ಅಂತ)?\\s*${KN_NAME}\\s+(${KN_SAY})\\s*[.,]?`, 'u');
const KN_AFTER_VERB_FIRST = new RegExp(`^\\s*,?\\s*(ಎಂದ|ಎಂದಳು|ಅಂದ|ಅಂದಳು)\\s+${KN_NAME}\\s*[.,]?`, 'u');
const KN_PRONOUNS = ['ಅವನು', 'ಅವಳು', 'ಅವರು', 'ಇವನು', 'ಇವಳು'];

// ---- dialogue written as prose: Ravi says, "Thank you."  /  "Wait," Anu asks. "Morning?" ----
const SAY = '(?:says|said|asks|asked|shouts|shouted|whispers|whispered|replies|replied|yells|yelled|mutters|muttered|screams|screamed|cries|cried|answers|answered|continues|continued|adds|added|snaps|snapped|calls|called)';
const SAY_PAREN = { whispers: 'whispering', whispered: 'whispering', shouts: 'shouting', shouted: 'shouting', yells: 'shouting', yelled: 'shouting',
  mutters: 'muttering', muttered: 'muttering', screams: 'screaming', screamed: 'screaming', snaps: 'snapping', snapped: 'snapping' };
const PRONOUNS = ['he', 'she', 'they', 'i', 'we'];
const NAME = "(\\b[\\p{Lu}][\\p{L}'’]*)";
const SAY_BEFORE = new RegExp(`${NAME}\\s+(?:\\p{L}+ly\\s+)?(${SAY})(?:\\s+\\p{L}+ly)?(?:\\s+to\\s+\\p{L}+)?\\s*[,:]?\\s*$`, 'u');
const SAY_AFTER = new RegExp(`^\\s*,?\\s*${NAME}\\s+(${SAY})(?:\\s+\\p{L}+ly)?\\s*[.,]?`, 'u');
const SAY_AFTER_VERB_FIRST = new RegExp(`^\\s*,?\\s*(${SAY})\\s+${NAME}\\s*[.,]?`, 'u');

// Splits one action paragraph into action and speeches. `talk` remembers who spoke, for "she said".
function splitProse(text, talk) {
  const flat = text.replace(/\n/g, ' ');
  const re = /["“]([^"”]+)["”]/g;
  const quotes = [];
  let m;
  while ((m = re.exec(flat))) quotes.push({ start: m.index, end: re.lastIndex, q: m[1].trim() });
  if (!quotes.length) return null;
  const segs = [];
  let cursor = 0;
  let last = null;
  const pushAction = (part) => {
    const t = part.replace(/^[\s,.;:]+/, '').replace(/\s+$/, '');
    if (/[\p{L}]{2,}/u.test(t) && t.split(/\s+/).length >= 2) { segs.push({ type: 'action', text: t }); last = null; }
  };
  let found = false;
  for (const q of quotes) {
    let before = flat.slice(cursor, q.start);
    let afterStart = q.end;
    let speaker = null;
    let verb = null;
    let paren = '';
    const mb = SAY_BEFORE.exec(before);
    if (mb) { speaker = mb[1]; verb = mb[2]; before = before.slice(0, mb.index); }
    else {
      const after = flat.slice(q.end);
      let ma = SAY_AFTER.exec(after);
      // "Morning?" She whispered, "Go."  ->  "She whispered" belongs to the quote after it, not this one
      if (ma && last && !/[\p{L}]{2,}/u.test(before) && /^\s*["“]/.test(after.slice(ma[0].length))) ma = null;
      const mv = ma ? null : SAY_AFTER_VERB_FIRST.exec(after);
      if (ma) { speaker = ma[1]; verb = ma[2]; afterStart = q.end + ma[0].length; }
      else if (mv) { verb = mv[1]; speaker = mv[2]; afterStart = q.end + mv[0].length; }
      else { // the same patterns in Kannada
        const kb = KN_BEFORE.exec(before);
        const ka = kb ? null : KN_AFTER.exec(after);
        const kv = kb || ka ? null : KN_AFTER_VERB_FIRST.exec(after);
        if (kb) { speaker = kb[1]; before = before.slice(0, kb.index); }
        else if (ka) { speaker = ka[1]; afterStart = q.end + ka[0].length; }
        else if (kv) { speaker = kv[2]; afterStart = q.end + kv[0].length; }
        if (speaker && KN_PRONOUNS.includes(speaker)) speaker = talk.other();
        // the same patterns in Hindi, Tamil, Telugu, Malayalam, Bengali, Marathi, Gujarati, Punjabi and Odia
        for (const L of speaker ? [] : SPEECH) {
          const b = L.before.exec(before);
          const a = b ? null : L.after.exec(after);
          const v = b || a ? null : L.verbFirst.exec(after);
          const hit = b || a || v;
          if (!hit) continue;
          const said = v ? hit[1] : hit[2];
          speaker = v ? hit[2] : hit[1];
          if (b) before = before.slice(0, b.index);
          else afterStart = q.end + hit[0].length;
          if (L.rule.ending && speaker.replace(L.rule.ending, '').length >= 2) speaker = speaker.replace(L.rule.ending, ''); // રાહુલે -> રાહુલ
          if (L.rule.pronouns.includes(speaker)) speaker = talk.other();
          paren = L.rule.shout.includes(said) ? '(shouting)' : L.rule.whisper.includes(said) ? '(whispering)' : '';
          break;
        }
      }
    }
    if (speaker && PRONOUNS.includes(speaker.toLowerCase())) speaker = talk.other();
    const nothingBefore = !/[\p{L}]{2,}/u.test(before);
    if (!speaker && last && nothingBefore) { last.lines.push(q.q); cursor = afterStart; continue; } // the same person carries on
    if (!speaker) continue; // nobody to give it to: it stays in the action
    found = true;
    pushAction(before);
    last = { type: 'speech', name: speaker.toUpperCase(), paren: SAY_PAREN[verb] ? `(${SAY_PAREN[verb]})` : paren, lines: [q.q] };
    segs.push(last);
    talk.note(last.name);
    cursor = afterStart;
  }
  if (!found) return null;
  pushAction(flat.slice(cursor));
  return segs;
}

// A heading written in plain words: "bus stand, night" -> EXT, BUS STAND, NIGHT.
function slugFromWords(rest) {
  let tod = '';
  let text = rest;
  const t = findTime(rest);
  if (t) {
    tod = t.value;
    text = /[a-z]/i.test(t.key) ? text.replace(new RegExp(`\\b${t.key}\\b`, 'i'), ' ') : text.replace(t.key, ' ');
  }
  const set = text.replace(/[(),|]/g, ' ').replace(/\s[-–—]\s/g, ' ').replace(/^[\s,.:;\-–—|]+|[\s,.:;\-–—|]+$/g, '').replace(/\s{2,}/g, ' ').toUpperCase();
  return { ie: guessIntExt(rest), set, tod, todAsWritten: t ? t.key : '', dn: NIGHT_WORDS.test(tod) ? 'N' : 'D', free: true };
}

// The inside / outside word for a heading written in an Indian language: ಒಳಾಂಗಣ for Kannada, अंदर for Hindi ...
function nativeHeadingWord(info) {
  const w = headingWords(scriptOf(info.set));
  if (!w) return info.ie === 'EXT' ? 'ಹೊರಾಂಗಣ' : 'ಒಳಾಂಗಣ';
  return info.ie === 'EXT' ? w.ext : w.int;
}

export function parseSlugline(heading) {
  const m = SLUG.exec(heading.trim());
  let ie = 'INT';
  let rest = heading.trim();
  if (!m && !/^(SCENE \w+|OPENING)$/i.test(rest)) return slugFromWords(rest);
  if (m) {
    if (m[1]) {
      const k = m[1].toUpperCase().replace(/\./g, '');
      ie = k === 'EXT' || k === 'EST' || k === 'ಹೊರಾಂಗಣ' ? 'EXT' : k === 'INT' || k === 'ಒಳಾಂಗಣ' ? 'INT' : 'INT/EXT';
    } else ie = nativeIE(m[2]) || 'INT';
    rest = m[3];
  }
  const parts = rest.split(/\s+-\s+|\s+–\s+|\s+—\s+/).map((s) => s.trim()).filter(Boolean);
  let tod = '';
  let set = rest;
  const lastPart = parts[parts.length - 1] || '';
  const knTime = /[A-Za-z]/.test(lastPart) ? null : findTime(lastPart); // ರಾತ್ರಿ, रात, இரவு ...
  let todAsWritten = '';
  if (parts.length > 1 && knTime) {
    tod = knTime.value;
    todAsWritten = lastPart;
    set = parts.slice(0, -1).join(' - ');
  } else if (parts.length > 1 && TIME_WORDS.test(parts[parts.length - 1])) {
    tod = parts[parts.length - 1].toUpperCase();
    set = parts.slice(0, -1).join(' - ');
  } else if (parts.length === 1 && TIME_WORDS.test(parts[0]) && parts[0].split(/\s+/).length <= 2) {
    tod = parts[0].toUpperCase();
    set = '';
  }
  return { ie, set: set.toUpperCase(), tod, todAsWritten, dn: NIGHT_WORDS.test(tod) ? 'N' : 'D', free: false };
}

// ---- text -> elements -------------------------------------------------------

function splitTitlePage(text) {
  const lines = text.replace(/\r/g, '').split('\n');
  const title = {};
  let i = 0;
  const keyed = /^([A-Za-z ]{2,20}):\s*(.*)$/;
  const titleKey = (line) => {
    const m = keyed.exec(line);
    return m && TITLE_KEYS.includes(m[1].trim().toLowerCase()) ? m : null;
  };
  while (i < lines.length && lines[i].trim() === '') i++;
  if (i < lines.length && titleKey(lines[i]) && !isSlugline(lines[i])) {
    let key = '';
    while (i < lines.length && lines[i].trim() !== '') {
      const m = titleKey(lines[i]);
      if (m) { key = m[1].trim().toLowerCase(); title[key] = m[2].trim(); }
      else if (key) title[key] = (title[key] + (key === 'contact' ? '\n' : ' ') + lines[i].trim()).trim(); // an address keeps its lines
      i++;
    }
    while (i < lines.length && lines[i].trim() === '') i++;
  }
  return { title, body: lines.slice(i), offset: i };
}

export function parseElements(text) {
  const { title, body, offset } = splitTitlePage(text);
  const els = [];
  // src: the lines of the whole text an element was read from, so the page can edit them in place
  let at = [0, 0];
  const put = (el) => { els.push({ ...el, src: [at[0] + offset, at[1] + offset] }); };
  const lines = body;
  // who spoke, in order: lets "she said" find the other person in the conversation
  const spoke = [];
  const talk = {
    note(n) { const k = characterName(n); if (k && spoke[spoke.length - 1] !== k) spoke.push(k); },
    other() { const lastOne = spoke[spoke.length - 1]; for (let k = spoke.length - 2; k >= 0; k--) if (spoke[k] !== lastOne) return spoke[k]; return null; },
  };
  const cue = (text) => { put({ type: 'character', text }); talk.note(text); };
  const known = new Set();
  for (const l of lines) {
    const t = l.trim();
    const c = t.startsWith('@') ? { name: t.slice(1) } : inlineSpeech(t) || cueOnly(t);
    if (c) known.add(characterName(c.name));
  }
  let i = 0;
  while (i < lines.length) {
    const raw = lines[i];
    const line = raw.trim();
    if (line === '') { i++; continue; }
    at = [i, i];
    const prevBlank = i === 0 || lines[i - 1].trim() === '';
    const next = lines[i + 1] ? lines[i + 1].trim() : '';
    const lastEl = els[els.length - 1];

    // "Location: market" names the scene; under a bare "Scene 2" it fills that heading in.
    const loc = /^(?:location|place|setting|ಸ್ಥಳ)\s*[:\-–]\s*(.+)$/i.exec(line);
    if (loc) {
      if (lastEl && lastEl.type === 'heading' && lastEl.bare) { lastEl.text = loc[1].trim().toUpperCase(); lastEl.bare = false; lastEl.src[1] = i + offset; }
      else put({ type: 'heading', text: loc[1].trim().toUpperCase(), number: '' });
      i++;
      continue;
    }
    // "Time: night" adds the time of day to the heading just above.
    const tm = /^(?:time|ಸಮಯ)\s*[:\-–]\s*(.+)$/i.exec(line);
    if (tm && lastEl && lastEl.type === 'heading') {
      const t = findTime(tm[1]);
      const written = tm[1].trim();
      lastEl.text = `${lastEl.text} - ${/[A-Za-z]/.test(written) ? (t ? t.value : written.toUpperCase()) : written}`;
      lastEl.bare = false;
      lastEl.src[1] = i + offset;
      i++;
      continue;
    }

    if (isHeadingLine(line, prevBlank)) {
      let heading = cleanSlugline(line);
      let number = '';
      const nm = /\s*#([^#]+)#\s*$/.exec(heading);
      if (nm) { number = nm[1].trim(); heading = heading.slice(0, nm.index).trim(); }
      const ns = NUM_SLUG.exec(heading);
      if (ns) { number = number || ns[1].toUpperCase(); heading = ns[2].trim(); }
      const sm = SCENE_SLUG.exec(heading);
      let bare = false;
      if (sm) { number = number || sm[1].toUpperCase(); bare = !sm[2].trim(); heading = sm[2].trim() || `SCENE ${sm[1].toUpperCase()}`; }
      put({ type: 'heading', text: heading.toUpperCase(), number, bare });
      i++;
      continue;
    }
    // "NAME:" alone, with the speech on the next lines
    const alone = next !== '' ? cueOnly(line) : null;
    if (alone) {
      cue(alone.name);
      if (alone.paren) put({ type: 'parenthetical', text: alone.paren });
      i++;
      while (i < lines.length && lines[i].trim() !== '') {
        const l = lines[i].trim();
        at = [i, i];
        if (inlineSpeech(l) || cueOnly(l) || isHeadingLine(l, false)) break;
        if (/^\(.*\)$/.test(l)) put({ type: 'parenthetical', text: l });
        else put({ type: 'dialogue', text: l });
        i++;
      }
      continue;
    }
    // "NAME: what they say" on one line
    const speech = inlineSpeech(line);
    if (speech) {
      cue(speech.name);
      if (speech.paren) put({ type: 'parenthetical', text: speech.paren });
      if (speech.text) put({ type: 'dialogue', text: speech.text });
      i++;
      while (i < lines.length && lines[i].trim() !== '') {
        const l = lines[i].trim();
        at = [i, i];
        if (inlineSpeech(l) || isHeadingLine(l, false)) break;
        if (/^\(.*\)$/.test(l)) put({ type: 'parenthetical', text: l });
        else put({ type: 'dialogue', text: l });
        i++;
      }
      continue;
    }
    const isTransition = /^>[^<]*$/.test(line) || (prevBlank && next === '' && line === line.toUpperCase() && /(TO:|^FADE (IN|OUT)[.:]?|^CUT TO BLACK[.:]?)$/.test(line));
    if (isTransition) {
      put({ type: 'transition', text: line.replace(/^>\s*/, '') });
      i++;
      continue;
    }
    const forcedChar = line.startsWith('@');
    const upperLine = line.replace(/\(.*?\)/g, '').replace(/\^$/, '').trim();
    const looksChar = prevBlank && next !== '' && upperLine.length > 0 && upperLine === upperLine.toUpperCase() && /[A-Z]/.test(upperLine) && upperLine.length <= 40 && !isSlugline(line);
    // a name we already know, alone on a line with a speech under it (scripts without capital letters)
    const knownChar = prevBlank && next !== '' && upperLine.length <= 40 && known.has(characterName(line)) && !isSlugline(line);
    if (forcedChar || looksChar || knownChar) {
      cue(line.replace(/^@/, '').replace(/\^$/, '').trim());
      i++;
      while (i < lines.length && lines[i].trim() !== '') {
        const l = lines[i].trim();
        at = [i, i];
        if (isHeadingLine(l, false)) break;
        if (/^\(.*\)$/.test(l)) put({ type: 'parenthetical', text: l });
        else put({ type: 'dialogue', text: l });
        i++;
      }
      continue;
    }
    // action block: consecutive non-blank lines
    const from = i;
    const block = [];
    while (i < lines.length && lines[i].trim() !== '') {
      const l = lines[i].trim();
      if (block.length && (isHeadingLine(l, false) || inlineSpeech(l))) break;
      block.push(l.startsWith('!') ? l.slice(1) : l);
      i++;
    }
    const text = block.join('\n');
    at = [from, i - 1];
    const prose = splitProse(text, talk);
    if (!prose) { put({ type: 'action', text }); continue; }
    for (const seg of prose) {
      if (seg.type === 'action') { put({ type: 'action', text: seg.text }); continue; }
      put({ type: 'character', text: seg.name });
      if (seg.paren) put({ type: 'parenthetical', text: seg.paren });
      for (const l of seg.lines) put({ type: 'dialogue', text: l });
    }
  }
  return { title, elements: els };
}

// ---- elements -> scenes -----------------------------------------------------

export function characterName(raw) {
  return raw.replace(/\(.*?\)/g, '').replace(/\^/g, '').replace(/\s+/g, ' ').trim().toUpperCase();
}

function wrapCount(text, width) {
  return text.split('\n').reduce((n, l) => n + Math.max(1, Math.ceil(l.length / width)), 0);
}

function linesOf(el) {
  switch (el.type) {
    case 'heading': return 2;
    case 'action': return wrapCount(el.text, 60) + 1;
    case 'character': return 1;
    case 'parenthetical': return 1;
    case 'dialogue': return wrapCount(el.text, 35) + 0.0;
    case 'transition': return 2;
    default: return 1;
  }
}

export function formatEighths(eighths) {
  const whole = Math.floor(eighths / 8);
  const rem = eighths % 8;
  if (whole === 0) return `${rem}/8`;
  return rem === 0 ? `${whole}` : `${whole} ${rem}/8`;
}

export function parseScript(text) {
  const { title, elements } = parseElements(text || '');
  const scenes = [];
  let cur = null;
  let counter = 0;
  const used = new Set();
  const uniqueNumber = (wanted) => {
    let n = wanted;
    for (let k = 0; used.has(n); k++) n = `${wanted}${String.fromCharCode(65 + (k % 26))}${k >= 26 ? Math.floor(k / 26) : ''}`;
    used.add(n);
    return n;
  };
  const startScene = (el) => {
    counter++;
    const info = parseSlugline(el.text);
    // a heading written in plain words is shown the standard way: EXT. BUS STAND - NIGHT
    if (info.free && info.set) {
      el.text = /[A-Za-z]/.test(info.set)
        ? `${info.ie}. ${info.set}${info.tod ? ` - ${info.tod}` : ''}`
        : `${nativeHeadingWord(info)}. ${info.set}${info.todAsWritten ? ` - ${info.todAsWritten}` : ''}`; // a heading in an Indian language stays in that language
    }
    cur = { number: uniqueNumber(el.number || String(counter)), heading: el.text, ...info, elements: [el], characters: [] };
    scenes.push(cur);
  };
  for (const el of elements) {
    if (el.type === 'heading') startScene(el);
    else {
      // Writing that comes before any scene heading is kept as an opening scene, never thrown away.
      // It is numbered 0 so the scenes that follow still count from 1.
      if (!cur) { startScene({ type: 'heading', text: 'OPENING', number: '0' }); counter = 0; cur.untitled = true; }
      cur.elements.push(el);
    }
  }
  // ---- people: everyone who speaks, plus anyone introduced with an age ("RAVI (28)", "the DRIVER (50s)") ----
  const people = new Map();
  const person = (name) => {
    const key = name.replace(/^(the|a|an|old|young)\s+/i, '').toUpperCase().replace(/\s+/g, ' ').trim();
    if (!people.has(key)) people.set(key, { name: key, age: '', description: '', speeches: 0, words: 0, scenes: [] });
    return people.get(key);
  };
  const AGE = "\\(\\s*((?:early|mid|late)\\s*\\d0s|\\d{1,2}s?|\\d{1,2}\\s*-\\s*\\d{1,2})\\s*\\)";
  const ageCaps = new RegExp(`\\b((?:[A-Z][A-Z'’\\-]+)(?:\\s[A-Z][A-Z'’\\-]+)?)\\s*${AGE}`, 'g');
  const ageTitle = new RegExp(`\\b([A-Z][a-z]+(?:\\s[A-Z][a-z]+)?)\\s*${AGE}`, 'g');
  const ageOther = new RegExp(`(^|[\\s,.;:!?"“”])([^\\sA-Za-z0-9(),.:;!?"“”]{2,20})\\s*${AGE}`, 'gu');
  for (const s of scenes) {
    let speaker = null;
    for (const el of s.elements) {
      if (el.type === 'character') { speaker = person(characterName(el.text)); speaker.speeches++; }
      else if (el.type === 'dialogue' && speaker) speaker.words += countWords(el.text);
      else if (el.type === 'action') {
        ageOther.lastIndex = 0;
        let ao;
        while ((ao = ageOther.exec(el.text))) { const c = person(ao[2]); if (!c.age) c.age = ao[3].replace(/\s+/g, ' '); }
        for (const re of [ageCaps, ageTitle]) {
          re.lastIndex = 0;
          let am;
          while ((am = re.exec(el.text))) { const c = person(am[1]); if (!c.age) c.age = am[2].replace(/\s+/g, ' '); }
        }
      }
    }
  }
  const everyone = [...people.values()];

  let wordsAction = 0;
  let wordsDialogue = 0;
  for (const s of scenes) {
    let lines = 0;
    const speaking = [];
    const present = [];
    let seconds = 2;
    for (const el of s.elements) {
      lines += linesOf(el);
      if (el.type === 'character') {
        const n = person(characterName(el.text)).name;
        if (n && !speaking.includes(n)) speaking.push(n);
        if (n && !present.includes(n)) present.push(n);
      }
      if (el.type === 'dialogue') { const w = countWords(el.text); wordsDialogue += w; seconds += w / 2.6 + 0.4; }
      if (el.type === 'action') {
        const w = countWords(el.text);
        wordsAction += w;
        seconds += w / 3.2 + 1;
        // anyone named in the action is in the scene too, even without a line
        for (const c of everyone) {
          if (!hasWord(el.text, c.name)) continue;
          if (!present.includes(c.name)) present.push(c.name);
          if (!c.description) c.description = sentences(el.text).find((x) => hasWord(x, c.name)) || '';
        }
      }
    }
    s.speaking = speaking;
    s.characters = present;
    s.seconds = Math.round(seconds);
    for (const n of present) people.get(n).scenes.push(s.number);
    s.eighths = Math.max(1, Math.ceil(lines / (55 / 8)));
    const firstAction = s.elements.find((e) => e.type === 'action');
    const syn = firstAction ? firstAction.text.replace(/\s+/g, ' ') : '';
    s.synopsis = syn.length > 140 ? syn.slice(0, 137).trimEnd() + '...' : syn;
    s.plain = s.elements.map((e) => e.text).join('\n');
  }
  const cast = everyone.filter((c) => c.scenes.length || c.speeches).sort((a, b) => (b.speeches - a.speeches) || (b.scenes.length - a.scenes.length));
  return {
    title, scenes, people: cast,
    totalEighths: scenes.reduce((n, s) => n + s.eighths, 0),
    totalSeconds: scenes.reduce((n, s) => n + s.seconds, 0),
    wordsAction, wordsDialogue,
  };
}

// ---- import formats ---------------------------------------------------------

export function fdxToFountain(xml) {
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  if (doc.querySelector('parsererror')) throw new Error('That file is not a valid Final Draft (.fdx) file.');
  const out = [];
  const titleText = doc.querySelector('TitlePage Paragraph Text');
  if (titleText && titleText.textContent.trim()) out.push(`Title: ${titleText.textContent.trim()}`, '');
  const content = doc.querySelector('Content');
  const paras = content ? content.querySelectorAll(':scope > Paragraph') : [];
  for (const p of paras) {
    const type = p.getAttribute('Type') || 'Action';
    const text = Array.from(p.querySelectorAll('Text')).map((t) => t.textContent).join('').trim();
    if (!text) continue;
    if (type === 'Scene Heading') {
      const num = p.getAttribute('Number');
      out.push('', `.${text.toUpperCase()}${num ? ` #${num}#` : ''}`, '');
    } else if (type === 'Character') out.push('', text.toUpperCase());
    else if (type === 'Dialogue') out.push(text);
    else if (type === 'Parenthetical') out.push(text.startsWith('(') ? text : `(${text})`);
    else if (type === 'Transition') out.push('', `> ${text.toUpperCase()}`, '');
    else out.push('', text, '');
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

// Every kind of file a script may arrive in. Returns plain script text.
export const SCRIPT_FILE_TYPES = '.txt,.text,.fountain,.spmd,.md,.fdx,.pdf,.docx,.doc,.rtf,.odt,text/plain,application/pdf';
export async function readScriptFile(file) {
  const name = file.name.toLowerCase();
  const ext = name.includes('.') ? name.slice(name.lastIndexOf('.') + 1) : '';
  if (ext === 'pdf' || file.type === 'application/pdf') {
    const { pdfToScriptText } = await import('./pdf.js');
    return pdfToScriptText(file);
  }
  if (['docx', 'odt', 'doc', 'rtf'].includes(ext)) {
    const imp = await import('./importers.js');
    const buffer = await file.arrayBuffer();
    const head = new Uint8Array(buffer.slice(0, 8));
    const isZip = head[0] === 0x50 && head[1] === 0x4b;
    const isOle = head[0] === 0xd0 && head[1] === 0xcf;
    const isRtf = head[0] === 0x7b && head[1] === 0x5c; // "{\"
    // go by what the file really is: a .doc is sometimes a renamed .docx or .rtf
    if (isRtf) return imp.rtfToText(new TextDecoder('windows-1252').decode(buffer));
    if (isOle) return imp.docToText(buffer);
    if (isZip) return ext === 'odt' ? imp.odtToText(buffer) : imp.docxToText(buffer).catch(() => imp.odtToText(buffer));
    const asText = new TextDecoder('utf-8').decode(buffer);
    if (/<html[\s>]/i.test(asText.slice(0, 2000))) return imp.htmlToText(asText);
    throw new Error(`That .${ext} file could not be read.`);
  }
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let text;
  if (bytes[0] === 0xff && bytes[1] === 0xfe) text = new TextDecoder('utf-16le').decode(buffer); // Notepad "Unicode"
  else if (bytes[0] === 0xfe && bytes[1] === 0xff) text = new TextDecoder('utf-16be').decode(buffer);
  else text = new TextDecoder('utf-8').decode(buffer);
  text = text.replace(/^\ufeff/, '');
  if (ext === 'fdx' || /<FinalDraft/i.test(text.slice(0, 500))) return fdxToFountain(text);
  if ((text.match(/\u0000/g) || []).length > 4) throw new Error(`Prod Desk cannot read .${ext || 'this'} files. Save the script as text, Word, RTF, PDF, Fountain or Final Draft and open that.`);
  return text;
}

// ---- revision comparison ----------------------------------------------------

function lineDiff(a, b) {
  const n = a.length;
  const m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const out = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) { out.push({ op: 'same', text: a[i] }); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) { out.push({ op: 'del', text: a[i] }); i++; }
    else { out.push({ op: 'add', text: b[j] }); j++; }
  }
  while (i < n) out.push({ op: 'del', text: a[i++] });
  while (j < m) out.push({ op: 'add', text: b[j++] });
  return out;
}

function sceneLines(scene) {
  return scene.elements.map((e) => e.text.replace(/\s+/g, ' ').trim());
}

export function compareRevisions(textA, textB) {
  const A = parseScript(textA).scenes;
  const B = parseScript(textB).scenes;
  const byA = new Map(A.map((s) => [s.number, s]));
  const byB = new Map(B.map((s) => [s.number, s]));
  const rows = [];
  for (const s of B) {
    const old = byA.get(s.number);
    if (!old) rows.push({ number: s.number, heading: s.heading, status: 'added', diff: sceneLines(s).map((t) => ({ op: 'add', text: t })) });
    else {
      const diff = lineDiff(sceneLines(old), sceneLines(s));
      const changed = diff.some((d) => d.op !== 'same');
      rows.push({ number: s.number, heading: s.heading, status: changed ? 'changed' : 'unchanged', diff });
    }
  }
  for (const s of A) {
    if (!byB.has(s.number)) rows.push({ number: s.number, heading: s.heading, status: 'removed', diff: sceneLines(s).map((t) => ({ op: 'del', text: t })) });
  }
  return rows;
}

export function sceneStatusMap(rows) {
  const map = {};
  for (const r of rows) map[r.number] = r.status;
  return map;
}
