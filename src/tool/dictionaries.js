// Word lists for the automatic breakdown and the suggested shot list.
// Plain rules, no AI and no internet. Every list can be edited in Breakdown > Word lists
// (English or Kannada words, one per line); edits are saved with the production.

export const WORD_LISTS = {
  props: [
    'phone', 'mobile', 'cellphone', 'laptop', 'computer', 'tablet', 'camera', 'tripod', 'remote',
    'bag', 'backpack', 'suitcase', 'briefcase', 'purse', 'wallet', 'handbag',
    'umbrella', 'key', 'keys', 'ring', 'watch', 'glasses', 'sunglasses', 'helmet',
    'cup', 'mug', 'glass', 'bottle', 'plate', 'bowl', 'spoon', 'knife', 'fork', 'tray', 'flask', 'kettle',
    'tea', 'coffee', 'cigarette', 'lighter', 'matchbox', 'candle', 'torch', 'flashlight',
    'book', 'notebook', 'diary', 'letter', 'envelope', 'newspaper', 'file', 'folder', 'paper', 'papers',
    'pen', 'pencil', 'photo', 'photograph', 'picture', 'map', 'ticket', 'card', 'cheque', 'money', 'cash', 'coin', 'coins',
    'gun', 'pistol', 'rifle', 'sword', 'stick', 'rope', 'chain', 'box', 'parcel', 'gift',
    'flower', 'flowers', 'garland', 'radio', 'speaker', 'microphone', 'mic',
    'ball', 'bat', 'guitar', 'drum', 'toy', 'doll', 'medicine', 'syringe', 'tiffin', 'bucket', 'broom',
    'script', 'clapboard', 'monitor', 'headphones', 'earphones', 'charger', 'pendrive', 'id card', 'badge',
    'ಫೋನ್', 'ಮೊಬೈಲ್', 'ಲ್ಯಾಪ್‌ಟಾಪ್', 'ಕ್ಯಾಮೆರಾ', 'ಬ್ಯಾಗ್', 'ಚೀಲ', 'ಸೂಟ್‌ಕೇಸ್', 'ಪರ್ಸ್', 'ಕೊಡೆ', 'ಛತ್ರಿ', 'ಬೀಗದ ಕೈ', 'ಕನ್ನಡಕ', 'ಗಡಿಯಾರ', 'ವಾಚ್', 'ಹೆಲ್ಮೆಟ್',
    'ಲೋಟ', 'ಕಪ್', 'ಬಾಟಲಿ', 'ತಟ್ಟೆ', 'ಚಮಚ', 'ಚಾಕು', 'ಚಹಾ', 'ಕಾಫಿ', 'ಸಿಗರೇಟ್', 'ದೀಪ', 'ಟಾರ್ಚ್', 'ಪುಸ್ತಕ', 'ಡೈರಿ', 'ಪತ್ರ', 'ಪೇಪರ್', 'ಪೆನ್',
    'ಫೋಟೋ', 'ಟಿಕೆಟ್', 'ಹಣ', 'ದುಡ್ಡು', 'ನೋಟು', 'ಬಂದೂಕು', 'ಕೋಲು', 'ಹಗ್ಗ', 'ಪೆಟ್ಟಿಗೆ', 'ಹೂವು', 'ಹಾರ', 'ರೇಡಿಯೋ', 'ಮೈಕ್', 'ಚೆಂಡು', 'ಔಷಧಿ', 'ಬಕೆಟ್',
  ],
  wardrobe: [
    'shirt', 't-shirt', 'tshirt', 'jacket', 'coat', 'blazer', 'suit', 'tie', 'hoodie', 'sweater', 'vest', 'uniform',
    'jeans', 'trousers', 'pants', 'shorts', 'skirt', 'dress', 'gown', 'saree', 'sari', 'kurta', 'lungi', 'dhoti',
    'shawl', 'dupatta', 'scarf', 'cap', 'hat', 'turban', 'shoes', 'boots', 'sandals', 'slippers', 'chappals',
    'raincoat', 'apron', 'gloves', 'mask', 'belt', 'bangles', 'earrings', 'necklace', 'bindi',
    'ಶರ್ಟ್', 'ಅಂಗಿ', 'ಜಾಕೆಟ್', 'ಕೋಟ್', 'ಪ್ಯಾಂಟ್', 'ಸೀರೆ', 'ಪಂಚೆ', 'ಲುಂಗಿ', 'ಕುರ್ತಾ', 'ಶಾಲು', 'ದುಪಟ್ಟಾ', 'ಟೋಪಿ', 'ಶೂ', 'ಚಪ್ಪಲಿ', 'ಯೂನಿಫಾರ್ಮ್', 'ಸಮವಸ್ತ್ರ',
    'ರೇನ್‌ಕೋಟ್', 'ಬಳೆ', 'ಓಲೆ', 'ಸರ',
  ],
  vehicles: [
    'car', 'coupe', 'sedan', 'jeep', 'truck', 'lorry', 'van', 'bus', 'auto', 'auto rickshaw', 'rickshaw', 'taxi', 'cab',
    'bike', 'motorbike', 'motorcycle', 'scooter', 'bicycle', 'cycle', 'train', 'boat', 'ambulance', 'tractor', 'bullock cart',
    'ಕಾರು', 'ಜೀಪ್', 'ಲಾರಿ', 'ವ್ಯಾನ್', 'ಬಸ್', 'ಆಟೋ', 'ರಿಕ್ಷಾ', 'ಟ್ಯಾಕ್ಸಿ', 'ಬೈಕ್', 'ಸ್ಕೂಟರ್', 'ಸೈಕಲ್', 'ರೈಲು', 'ದೋಣಿ', 'ಆಂಬ್ಯುಲೆನ್ಸ್', 'ಟ್ರ್ಯಾಕ್ಟರ್', 'ಎತ್ತಿನ ಗಾಡಿ',
  ],
  animals: ['dog', 'cat', 'cow', 'bird', 'birds', 'crow', 'goat', 'monkey', 'snake', 'horse', 'elephant',
    'ನಾಯಿ', 'ಬೆಕ್ಕು', 'ಹಸು', 'ದನ', 'ಹಕ್ಕಿ', 'ಕಾಗೆ', 'ಮೇಕೆ', 'ಕೋತಿ', 'ಹಾವು', 'ಕುದುರೆ', 'ಆನೆ', 'ಎತ್ತು'],
  extras: [
    'crowd', 'people', 'passersby', 'passerby', 'pedestrians', 'students', 'workers', 'customers', 'villagers', 'guests',
    'waiter', 'waiters', 'guard', 'guards', 'police', 'policeman', 'policemen', 'officers', 'nurse', 'nurses',
    'vendor', 'vendors', 'shopkeeper', 'commuters', 'passengers', 'audience', 'children', 'kids', 'neighbours', 'neighbors',
    'ಜನರು', 'ಜನಸಂದಣಿ', 'ಗುಂಪು', 'ಪ್ರಯಾಣಿಕರು', 'ವಿದ್ಯಾರ್ಥಿಗಳು', 'ಕೆಲಸಗಾರರು', 'ಗ್ರಾಹಕರು', 'ಹಳ್ಳಿಗರು', 'ಅತಿಥಿಗಳು', 'ಪೊಲೀಸ್', 'ನರ್ಸ್', 'ವ್ಯಾಪಾರಿ', 'ಮಕ್ಕಳು', 'ನೆರೆಹೊರೆಯವರು',
  ],
  stunts: ['fight', 'fights', 'punch', 'punches', 'slaps', 'kicks', 'falls', 'jumps', 'chase', 'chases', 'stabs', 'shoots', 'tackles',
    'ಹೊಡೆದಾಟ', 'ಜಗಳ', 'ಗುದ್ದು', 'ಒದೆ', 'ಹಾರು', 'ಬೀಳು'],
  makeup: ['blood', 'wound', 'scar', 'bruise', 'sweat', 'beard', 'moustache', 'wig', 'tattoo', 'bandage',
    'ರಕ್ತ', 'ಗಾಯ', 'ಬೆವರು', 'ಗಡ್ಡ', 'ಮೀಸೆ', 'ಬ್ಯಾಂಡೇಜ್'],
  sfx: ['rain', 'lightning', 'storm', 'wind', 'fire', 'smoke', 'fog', 'mist', 'snow', 'explosion', 'blast', 'sparks', 'gunshot', 'gunshots',
    'flicker', 'flickers', 'flickering',
    'ಮಳೆ', 'ಮಿಂಚು', 'ಬಿರುಗಾಳಿ', 'ಗಾಳಿ', 'ಬೆಂಕಿ', 'ಹೊಗೆ', 'ಮಂಜು', 'ಸ್ಫೋಟ'],
  sound: ['thunder', 'crash', 'bang', 'knock', 'knocks', 'rings', 'ringing', 'horn', 'honk', 'siren', 'bark', 'barks', 'barking', 'scream',
    'footsteps', 'beep', 'buzz', 'echo', 'whistle', 'squeak', 'squeaks',
    'song', 'music', 'singing', 'sings', 'hums', 'humming', 'melody', 'band', 'drums',
    'ಗುಡುಗು', 'ಹಾರ್ನ್', 'ಸೈರನ್', 'ಬೊಗಳು', 'ಕಿರುಚು', 'ಹೆಜ್ಜೆ ಸದ್ದು', 'ಸದ್ದು', 'ಶಿಳ್ಳೆ', 'ಹಾಡು', 'ಸಂಗೀತ', 'ಗುನುಗು'],
  'set-dressing': ['chair', 'table', 'desk', 'bed', 'sofa', 'bench', 'door', 'window', 'gate', 'curtain', 'fan', 'clock', 'mirror', 'lamp',
    'tv', 'television', 'frame', 'shelf', 'cupboard', 'poster', 'calendar',
    'ಕುರ್ಚಿ', 'ಮೇಜು', 'ಟೇಬಲ್', 'ಹಾಸಿಗೆ', 'ಮಂಚ', 'ಸೋಫಾ', 'ಬೆಂಚ್', 'ಬಾಗಿಲು', 'ಕಿಟಕಿ', 'ಗೇಟ್', 'ಪರದೆ', 'ಫ್ಯಾನ್', 'ಕನ್ನಡಿ', 'ಟಿವಿ', 'ಕಪಾಟು', 'ಪೋಸ್ಟರ್'],
};

// The breakdown categories the lists can fill, in the order they are shown in Word lists.
export const LIST_CATS = ['props', 'wardrobe', 'vehicles', 'animals', 'extras', 'stunts', 'makeup', 'sfx', 'sound', 'set-dressing'];

// Verbs that suggest a kind of shot.
export const VERBS = {
  move: ['walks', 'walk', 'runs', 'run', 'rushes', 'enters', 'exits', 'leaves', 'arrives', 'follows', 'chases', 'crosses',
    'drives', 'rides', 'rolls', 'moves', 'climbs', 'jumps', 'steps', 'paces', 'approaches', 'turns back', 'gets out', 'gets in', 'goes', 'heads',
    'ನಡೆ', 'ಬರು', 'ಬಂದ', 'ಹೋಗು', 'ಹೋದ', 'ಹತ್ತು', 'ಇಳಿ', 'ಹಿಂಬಾಲಿಸ', 'ದಾಟ', 'ಹೊರಡ', 'ಪ್ರವೇಶಿಸ'],
  fast: ['runs', 'run', 'rushes', 'chases', 'jumps', 'fights', 'falls', 'flees', 'races', 'ಓಡ', 'ಓಡಿ', 'ಹಾರ', 'ಬೀಳ', 'ಬಿದ್ದ'],
  look: ['looks', 'look', 'stares', 'watches', 'glances', 'notices', 'sees', 'checks', 'peers', 'gazes', 'reads', 'studies', 'spots',
    'ನೋಡ', 'ದಿಟ್ಟಿಸ', 'ಗಮನಿಸ', 'ಇಣುಕ', 'ಓದ'],
  hand: ['picks up', 'holds', 'holding', 'grips', 'grabs', 'takes', 'hands', 'gives', 'opens', 'closes', 'puts', 'places', 'pulls',
    'drops', 'throws', 'pours', 'writes', 'types', 'dials', 'lights', 'turns on', 'switches', 'touches', 'points',
    'ಹಿಡಿ', 'ಎತ್ತಿ', 'ತೆಗೆ', 'ಕೊಡ', 'ಕೊಟ್ಟ', 'ತೆರೆ', 'ಮುಚ್ಚ', 'ಇಡ', 'ಇಟ್ಟ', 'ಎಸೆ', 'ಸುರಿ', 'ಬರೆ', 'ಮುಟ್ಟ'],
  emotion: ['cries', 'smiles', 'laughs', 'tears', 'trembles', 'freezes', 'sighs', 'breathes', 'swallows', 'shivers', 'blinks', 'frowns', 'nods',
    'shakes his head', 'shakes her head', 'ಅಳ', 'ಅತ್ತ', 'ನಗ', 'ನಕ್ಕ', 'ಕಣ್ಣೀರ', 'ನಡುಗ', 'ನಿಟ್ಟುಸಿರ', 'ತಲೆ ಅಲ್ಲಾಡಿಸ', 'ತಲೆಯಾಡಿಸ'],
  lookUp: ['looks up', 'towers', 'stands over'],
  lookDown: ['looks down', 'lies on the floor', 'from above'],
};

// Words that tell an inside place from an outside place when the heading does not say INT or EXT.
export const INT_WORDS = ['inside', 'interior', 'room', 'office', 'house', 'home', 'kitchen', 'bedroom', 'hall', 'car', 'auto', 'bus', 'train', 'shop', 'store',
  'restaurant', 'cafe', 'hotel', 'hospital', 'classroom', 'studio', 'theatre', 'theater', 'temple', 'apartment', 'flat', 'cabin', 'corridor', 'lift', 'elevator', 'ಒಳಗೆ',
  'ಒಳಾಂಗಣ', 'ಮನೆ', 'ಕೋಣೆ', 'ರೂಮ್', 'ಆಫೀಸ್', 'ಕಚೇರಿ', 'ಅಡುಗೆಮನೆ', 'ಅಡುಗೆ ಮನೆ', 'ಹಾಲ್', 'ಅಂಗಡಿ', 'ಹೋಟೆಲ್', 'ಆಸ್ಪತ್ರೆ', 'ತರಗತಿ', 'ಶಾಲೆ', 'ಸ್ಟುಡಿಯೋ', 'ದೇವಸ್ಥಾನ', 'ಗುಡಿ', 'ಕಾರು', 'ಆಟೋ', 'ರೈಲು'];
export const EXT_WORDS = ['outside', 'exterior', 'street', 'road', 'highway', 'garden', 'park', 'beach', 'field', 'forest', 'village', 'market', 'terrace', 'rooftop',
  'bus stand', 'bus stop', 'station', 'bridge', 'river', 'lake', 'hill', 'yard', 'ground', 'parking', 'gate', 'stall', 'ಹೊರಗೆ',
  'ಹೊರಾಂಗಣ', 'ರಸ್ತೆ', 'ಬೀದಿ', 'ಹೆದ್ದಾರಿ', 'ತೋಟ', 'ಪಾರ್ಕ್', 'ಉದ್ಯಾನ', 'ಹೊಲ', 'ಗದ್ದೆ', 'ಕಾಡು', 'ಹಳ್ಳಿ', 'ಊರು', 'ಮಾರುಕಟ್ಟೆ', 'ಸಂತೆ', 'ಟೆರೇಸ್', 'ಮಹಡಿ',
  'ಬಸ್ ನಿಲ್ದಾಣ', 'ನಿಲ್ದಾಣ', 'ಸೇತುವೆ', 'ನದಿ', 'ಕೆರೆ', 'ಬೆಟ್ಟ', 'ಅಂಗಳ', 'ಮೈದಾನ', 'ಸಮುದ್ರ'];

// Time words: as written -> as shown in the heading.
export const TIMES = {
  day: 'DAY', night: 'NIGHT', morning: 'MORNING', 'early morning': 'EARLY MORNING', evening: 'EVENING', afternoon: 'AFTERNOON',
  dusk: 'DUSK', dawn: 'DAWN', sunset: 'SUNSET', sunrise: 'SUNRISE', noon: 'NOON', midnight: 'MIDNIGHT', 'late night': 'LATE NIGHT',
  later: 'LATER', continuous: 'CONTINUOUS', 'moments later': 'MOMENTS LATER', 'same time': 'SAME TIME',
  'ಹಗಲು': 'DAY', 'ರಾತ್ರಿ': 'NIGHT', 'ಬೆಳಿಗ್ಗೆ': 'MORNING', 'ಬೆಳಗ್ಗೆ': 'MORNING', 'ಸಂಜೆ': 'EVENING', 'ಮಧ್ಯಾಹ್ನ': 'AFTERNOON',
  'ಮುಂಜಾನೆ': 'DAWN', 'ಬೆಳಗಿನ ಜಾವ': 'DAWN', 'ಸಾಯಂಕಾಲ': 'EVENING', 'ಮಧ್ಯರಾತ್ರಿ': 'MIDNIGHT', 'ಇರುಳು': 'NIGHT', 'ಮುಸ್ಸಂಜೆ': 'DUSK',
};

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const isLatin = (s) => /[A-Za-z]/.test(s);

// English: whole word with an optional plural.
// Kannada and other scripts: the word at the start of a word, with its usual endings allowed
// (ಕಾರು also finds ಕಾರಿನಲ್ಲಿ and ಕಾರನ್ನು, but not ಕಾರಣ).
const KN_END = '(?:[\\u0CBE-\\u0CCC]|\\u0CCD)?(?:ನ್ನು|ವನ್ನು|ಯನ್ನು|ಅನ್ನು|ನಲ್ಲಿ|ದಲ್ಲಿ|ಯಲ್ಲಿ|ಲ್ಲಿ|ಗೆ|ಕ್ಕೆ|ನಿಂದ|ದಿಂದ|ಯಿಂದ|ಿಂದ|ನ|ದ|ಯ|ಗಳು|ಗಳ[\\p{L}\\p{M}]*|ುತ್ತ[\\p{L}\\p{M}]*|ಿದ[\\p{L}\\p{M}]*|ಿ|ಳ[\\p{L}\\p{M}]{0,4}|ನಿಗೆ|ಗೂ|ನೂ|ಯೂ)?';
function otherScript(w) {
  const stem = w.replace(/[\u0CC1\u0CCD]$/u, ''); // drop a final "u" sign or virama: ಕಾರು -> ಕಾರ, ಬ್ಯಾಗ್ -> ಬ್ಯಾಗ
  return new RegExp(`(^|[^\\p{L}\\p{M}])${esc(stem)}${KN_END}(?=$|[^\\p{L}\\p{M}])`, 'u');
}
export function hasWord(text, w) {
  if (!isLatin(w)) return otherScript(w).test(text);
  return new RegExp(`(^|[^\\p{L}])${esc(w)}(?:s|es)?(?=$|[^\\p{L}])`, 'iu').test(text);
}
export function findWord(text, list) {
  return list.find((w) => hasWord(text, w));
}
// Where a word sits in a sentence (-1 when it is not there).
export function wordIndex(text, w) {
  if (!isLatin(w)) { const k = otherScript(w).exec(text); return k ? k.index + k[1].length : -1; }
  const m = new RegExp(`(^|[^\\p{L}])${esc(w)}(?:s|es)?(?=$|[^\\p{L}])`, 'iu').exec(text);
  return m ? m.index + m[1].length : -1;
}

export function findTime(text) {
  const low = text.toLowerCase();
  const keys = Object.keys(TIMES).sort((a, b) => b.length - a.length);
  for (const k of keys) {
    const hit = isLatin(k) ? new RegExp(`\\b${esc(k)}\\b`, 'i').test(low) : low.includes(k);
    if (hit) return { key: k, value: TIMES[k] };
  }
  return null;
}

export function guessIntExt(text) {
  let i = 0;
  let e = 0;
  for (const w of EXT_WORDS) if (hasWord(text, w)) e += w.includes(' ') ? 2 : 1;
  for (const w of INT_WORDS) if (hasWord(text, w)) i += w.includes(' ') ? 2 : 1;
  if (/\b(outside|exterior)\b|ಹೊರಗೆ/i.test(text)) e += 3;
  if (/\b(inside|interior)\b|ಒಳಗೆ/i.test(text)) i += 3;
  return e > i ? 'EXT' : 'INT';
}

export function sentences(text) {
  return text.replace(/\n/g, ' ').split(/(?<=[.!?…])\s+(?=[^a-z])/u).map((s) => s.trim()).filter(Boolean);
}
export function countWords(text) {
  return (text.match(/[\p{L}\p{M}\p{N}'’]+/gu) || []).length;
}
