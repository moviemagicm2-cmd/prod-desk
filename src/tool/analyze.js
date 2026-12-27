// Automatic breakdown and suggested shots. Plain rules read the scene text; nothing is sent anywhere.
import { ALL_PRONOUNS } from './language-rules.js';
import { countWords, findWord, hasWord, LIST_CATS, sentences, VERBS, WORD_LISTS, wordIndex } from './dictionaries.js';

const uid = (prefix) => `${prefix}_${Math.random().toString(36).slice(2, 9)}`;

// The word lists in use: the built-in ones, replaced per category by what was saved in Word lists.
export function wordLists(production) {
  const saved = production.wordLists || {};
  const out = {};
  for (const cat of LIST_CATS) out[cat] = Array.isArray(saved[cat]) ? saved[cat] : WORD_LISTS[cat];
  return out;
}

const PLACE_NOT_VEHICLE = /\b(STAND|STOP|STATION|DEPOT|GARAGE|SHED|PARKING)\b|ನಿಲ್ದಾಣ|ಸ್ಟ್ಯಾಂಡ್|ಗ್ಯಾರೇಜ್|स्टैंड|अड्डा|स्टेशन|गैराज|थांबा|स्थानक|স্ট্যান্ড|স্টেশন|স্টপ|ষ্টেচন|સ્ટેન્ડ|સ્ટેશન|ਸਟੈਂਡ|ਅੱਡਾ|ਸਟੇਸ਼ਨ|ଷ୍ଟାଣ୍ଡ|ଷ୍ଟେସନ|اسٹاپ|اڈا|اڈہ|اسٹیشن|நிலையம்|ஸ்டாண்ட்|நிறுத்தம்|ஸ்டேஷன்|స్టాండ్|స్టేషన్|నిలయం|స్టాప్|സ്റ്റാൻഡ്|സ്റ്റേഷൻ|സ്റ്റോപ്പ്/i;
const CAPS_SKIP = ['INT', 'EXT', 'POV', 'CU', 'OTS', 'TV', 'ID', 'CCTV', 'SMS', 'OK', 'DAY', 'NIGHT', 'CUT', 'FADE', 'THE', 'AND'];

// What the lists find in one scene: [{ cat, text }]. Dialogue is not searched, only action and the heading.
export function autoItems(scene, lists, peopleNames = []) {
  const action = scene.elements.filter((e) => e.type === 'action').map((e) => e.text).join(' \n ');
  const found = {};
  for (const cat of LIST_CATS) {
    found[cat] = new Set();
    for (const w of lists[cat]) {
      if (hasWord(action, w) || (cat === 'vehicles' && !PLACE_NOT_VEHICLE.test(scene.set || '') && hasWord(scene.set || '', w))) found[cat].add(w.toLowerCase());
    }
  }
  // a vehicle or an animal is not also a prop
  for (const w of [...found.props]) if (found.vehicles.has(w) || found.animals.has(w)) found.props.delete(w);
  for (const cat of LIST_CATS) {
    const arr = [...found[cat]];
    // "auto rickshaw" makes "auto" and "rickshaw" redundant
    for (const a of arr) for (const b of arr) if (a !== b && b.includes(' ') && b.split(' ').includes(a)) found[cat].delete(a);
    // "bark" + "barks" -> keep one
    for (const w of [...found[cat]]) {
      const base = w.replace(/(es|s)$/, '');
      if (base !== w && (found[cat].has(base) || found[cat].has(w.replace(/s$/, '')))) found[cat].delete(w);
    }
  }
  // Words in CAPITALS in the action that are not people are sound cues ("Thunder CRASHES").
  const names = new Set(peopleNames.flatMap((n) => n.split(' ')));
  const known = new Set(LIST_CATS.flatMap((cat) => [...found[cat]]));
  const caps = /\b([A-Z]{3,})\b/g;
  let m;
  while ((m = caps.exec(action))) {
    const w = m[1];
    const low = w.toLowerCase();
    if (names.has(w) || CAPS_SKIP.includes(w)) continue;
    const base = low.replace(/(es|s)$/, '');
    if (known.has(low) || known.has(base) || known.has(low.replace(/s$/, ''))) continue;
    found.sound.add(low);
  }
  const out = [];
  for (const cat of LIST_CATS) for (const text of found[cat]) out.push({ cat, text });
  return out;
}

export const hiddenKey = (sceneNumber, cat, text) => `${sceneNumber}|${cat}|${String(text).toLowerCase()}`;

// ---------------------------------------------------------------------------------------------
// Suggested shots
// ---------------------------------------------------------------------------------------------

const LENS = { 'Extreme wide': '18mm', Wide: '24mm', Full: '28mm', Medium: '35mm', 'Two-shot': '35mm', 'Over the shoulder': '50mm',
  'Medium close-up': '50mm', 'Close-up': '85mm', Insert: '100mm', POV: '35mm' };
const short = (t, n = 600) => (t.length > n ? `${t.slice(0, n - 1).replace(/\s+\S*$/, '')}…` : t);
const title = (n) => n.toLowerCase().replace(/(^|[\s\-'’])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(v)));
const speakSecs = (words) => clamp(words / 2.6 + 1, 2, 20);
const actSecs = (words) => clamp(words / 3.2 + 1.5, 2, 10);

// Group a scene into beats: each action sentence, and each speech (name + its lines).
function beats(scene) {
  const out = [];
  let speech = null;
  for (const el of scene.elements) {
    if (el.type === 'character') { speech = { type: 'speech', who: el.text.replace(/\(.*?\)/g, '').trim().toUpperCase(), text: '' }; out.push(speech); continue; }
    if (el.type === 'dialogue' && speech) { speech.text = `${speech.text} ${el.text}`.trim(); continue; }
    if (el.type === 'parenthetical') continue;
    speech = null;
    if (el.type === 'action') for (const s of sentences(el.text)) out.push({ type: 'action', text: s });
  }
  return out.filter((b) => b.type === 'action' || b.text);
}

// level: 1 = light, 2 = normal, 3 = full. Each rule gives a shot the lowest level it appears at.
export function suggestShots(scene, { lists, people = [], coverage = 2, firstTimeHere = true, met = [] } = {}) {
  const props = lists.props;
  const names = people;
  const shots = [];
  const add = (o) => {
    const prev = shots[shots.length - 1];
    // the same framing on the same person twice in a row is one shot covering both beats
    if (prev && o.merge !== false && prev.merge !== false && prev.size === o.size && prev.who && prev.who === o.who && o.size !== 'Insert') {
      prev.desc = short(`${prev.desc} / ${o.desc}`, 900);
      prev.secs = clamp(prev.secs + o.secs, 2, 30);
      return;
    }
    shots.push({ angle: 'Eye level', move: 'Static', who: '', level: 2, ...o });
  };
  const ext = scene.ie !== 'INT';
  const moving = /\b(MOVING|DRIVING)\b/.test(`${scene.set} ${scene.tod}`);
  const place = (scene.set || scene.heading || '').toLowerCase();

  add(firstTimeHere
    ? { size: ext ? 'Extreme wide' : 'Wide', angle: ext ? 'High' : 'Eye level', move: ext ? 'Crane' : 'Static', desc: `Establishing: ${place}${scene.tod ? `, ${scene.todAsWritten || scene.tod.toLowerCase()}` : ''}.`, secs: 4, level: 1, merge: false, frame: scene.characters }
    : { size: 'Wide', desc: `Master: ${place}.`, secs: 4, level: 1, merge: false, frame: scene.characters });

  const speakers = [];
  const list = beats(scene);
  for (const b of list) if (b.type === 'speech' && !speakers.includes(b.who)) speakers.push(b.who);
  const introduced = new Set();
  let lastActor = null;
  let lastSpeaker = null;
  let talkCount = 0;
  let firstAction = true;

  for (const b of list) {
    if (b.type === 'speech') {
      const words = countWords(b.text);
      const quote = `"${short(b.text, 400)}"`;
      const secs = speakSecs(words);
      lastActor = b.who;
      introduced.add(b.who);
      if (b.who === lastSpeaker) { // the same person keeps talking: stay on them
        const prev = shots[shots.length - 1];
        prev.desc = short(`${prev.desc} ${quote}`, 900);
        prev.secs = clamp(prev.secs + secs, 2, 30);
        continue;
      }
      const other = speakers.find((x) => x !== b.who);
      if (talkCount === 0 && speakers.length >= 2) {
        add({ size: 'Two-shot', desc: `Two-shot, ${title(b.who)}: ${quote}`, secs, level: 1, merge: false, talk: true, frame: speakers.slice(0, 2) });
      } else if (speakers.length === 2 && talkCount < 3) {
        add({ size: 'Over the shoulder', desc: `Over ${title(other)}'s shoulder onto ${title(b.who)}: ${quote}`, secs, level: 2, merge: false, talk: true, who: b.who, frame: [b.who, other] });
      } else {
        add({ size: 'Medium close-up', move: words > 40 ? 'Push in' : 'Static', desc: `${title(b.who)}: ${quote}`, secs, level: speakers.length === 1 ? 1 : 2, merge: false, talk: true, who: b.who, frame: [b.who] });
      }
      talkCount++;
      lastSpeaker = b.who;
      continue;
    }
    lastSpeaker = null;
    const sent = b.text;
    let who = names.filter((n) => hasWord(sent, n));
    if (!who.length && lastActor && (/^(he|she|they)\b/i.test(sent) || /^(ಅವನು|ಅವಳು|ಅವರು|ಇವನು|ಇವಳು)(?=\s|$)/u.test(sent) || ALL_PRONOUNS.includes(sent.split(/\s/)[0]))) who = [lastActor];
    if (who.length) {
      who.sort((a, c) => wordIndex(sent, a) - wordIndex(sent, c)); // the first person named is usually the one acting
      lastActor = who[0];
    }
    const label = who.map(title).join(' & ');
    const secs = actSecs(countWords(sent));
    const newFace = who.find((n) => !introduced.has(n));
    for (const n of who) introduced.add(n);
    const count = shots.length;

    // the prop being handled: the one named nearest after the hand verb
    const handVerb = findWord(sent, VERBS.hand);
    let prop = '';
    if (handVerb) {
      const at = wordIndex(sent, handVerb);
      const after = props.map((p) => [p, wordIndex(sent, p)]).filter(([, i]) => i > at).sort((a, c) => a[1] - c[1]);
      prop = after.length ? after[0][0] : '';
    }

    if (newFace) { // the first time we meet someone: show them, whatever they are holding
      add({ size: who.length >= 2 ? 'Two-shot' : 'Medium', move: findWord(sent, VERBS.move) ? 'Track' : 'Static', desc: who.every((n) => met.includes(n)) ? short(sent) : `Introduce ${who.filter((n) => !met.includes(n)).map(title).join(' & ')}: ${short(sent)}`, secs, level: 1, who: who.join('+'), merge: false });
      if (prop && coverage >= 3) add({ size: 'Insert', desc: `Insert on the ${prop}.`, secs: 2, level: 3, merge: false });
    } else if (findWord(sent, VERBS.fast)) {
      add({ size: who.length ? 'Medium' : 'Wide', move: 'Handheld', desc: short(sent), secs, level: 1, who: who.join('+') });
    } else if (findWord(sent, VERBS.move)) {
      add({ size: who.length ? 'Medium' : 'Wide', move: moving ? 'Handheld' : 'Track', desc: short(sent), secs, level: who.length ? 2 : 3, who: who.join('+') });
    } else if (prop) {
      add({ size: 'Insert', desc: `Insert on the ${prop}: ${short(sent)}`, secs: clamp(secs, 2, 4), level: 2, merge: false });
    } else if (findWord(sent, VERBS.look)) {
      const angle = findWord(sent, VERBS.lookUp) ? 'Low' : findWord(sent, VERBS.lookDown) ? 'High' : 'Eye level';
      add({ size: 'Close-up', angle, desc: short(sent), secs, level: 2, who: who[0] || '' });
      if (/\b(at|toward|towards|out at|through)\b/i.test(sent)) add({ size: 'POV', desc: `POV${who[0] ? ` (${title(who[0])})` : ''}: ${short(sent, 300)}`, secs: 3, level: 3, merge: false });
    } else if (findWord(sent, VERBS.emotion)) {
      add({ size: 'Close-up', desc: short(sent), secs, level: 1, who: who[0] || '' });
    } else if (who.length >= 2) {
      add({ size: 'Two-shot', desc: short(sent), secs, level: 2, who: who.join('+') });
    } else if (who.length === 1) {
      add({ size: 'Medium', desc: short(sent), secs, level: 2, who: who[0] });
    } else if (firstAction) {
      // the opening scenery line is what the establishing shot shows
    } else {
      add({ size: 'Wide', desc: short(sent), secs, level: 3 });
    }
    // the people named in the sentence are the ones in frame (inserts and POVs show no one)
    for (const s of shots.slice(count)) if (!s.frame) s.frame = ['Insert', 'POV'].includes(s.size) ? [] : who;
    firstAction = false;
  }

  const kept = shots.filter((s) => s.level <= coverage);
  // In light coverage a conversation is held on the shots that were kept: give them the time of the lines that were dropped.
  if (coverage < 3) {
    let holder = null;
    for (const s of shots) {
      if (kept.includes(s)) { if (s.talk) holder = s; continue; }
      if (s.talk && holder) { holder.secs = clamp(holder.secs + s.secs, 2, 60); holder.desc = short(`${holder.desc} / ${s.desc.replace(/^Over .*? onto /, '')}`, 900); }
    }
  }
  return kept.map((s, i) => ({
    id: uid('h'), no: `${scene.number}${letter(i)}`, size: s.size, angle: s.angle, lens: LENS[s.size] || '35mm', move: s.move,
    frame: (s.frame || []).map(title).join(', '), desc: s.desc, secs: s.secs, done: false,
  }));
}

export function letter(n) { // 0 -> A, 25 -> Z, 26 -> AA
  let s = '';
  let k = n + 1;
  while (k > 0) { const r = (k - 1) % 26; s = String.fromCharCode(65 + r) + s; k = Math.floor((k - 1) / 26); }
  return s;
}

export function clock(seconds) {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
