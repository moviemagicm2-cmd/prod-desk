// Word lists for the automatic breakdown and the suggested shot list.
// Plain rules, no AI and no internet. Every list can be edited in Breakdown > Word lists
// (English or any Indian language, one word per line); edits are saved with the production.
import { NATIVE_EXT, NATIVE_INT, NATIVE_TIMES } from './languages.js';
import { MORE_WORDS } from './breakdown-words.js';
import { OTHER_WORDS } from './breakdown-words-other.js';
import { RULES } from './language-rules.js';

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

// Hindi, Tamil, Telugu and Malayalam words join each list (breakdown-words.js).
// Then the other Indian languages (breakdown-words-other.js).
for (const lists of [MORE_WORDS, ...Object.values(OTHER_WORDS)]) {
  for (const [cat, words] of Object.entries(lists)) WORD_LISTS[cat] = [...new Set([...WORD_LISTS[cat], ...words])];
}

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

// Hindi, Tamil, Telugu, Malayalam, Bengali, Marathi, Gujarati, Punjabi and Odia verbs (language-rules.js).
for (const r of Object.values(RULES)) for (const [k, words] of Object.entries(r.verbs)) VERBS[k].push(...words);

// Words that tell an inside place from an outside place when the heading does not say INT or EXT.
export const INT_WORDS = ['inside', 'interior', 'room', 'office', 'house', 'home', 'kitchen', 'bedroom', 'hall', 'car', 'auto', 'bus', 'train', 'shop', 'store',
  'restaurant', 'cafe', 'hotel', 'hospital', 'classroom', 'studio', 'theatre', 'theater', 'temple', 'apartment', 'flat', 'cabin', 'corridor', 'lift', 'elevator', 'ಒಳಗೆ',
  'ಒಳಾಂಗಣ', 'ಮನೆ', 'ಕೋಣೆ', 'ರೂಮ್', 'ಆಫೀಸ್', 'ಕಚೇರಿ', 'ಅಡುಗೆಮನೆ', 'ಅಡುಗೆ ಮನೆ', 'ಹಾಲ್', 'ಅಂಗಡಿ', 'ಹೋಟೆಲ್', 'ಆಸ್ಪತ್ರೆ', 'ತರಗತಿ', 'ಶಾಲೆ', 'ಸ್ಟುಡಿಯೋ', 'ದೇವಸ್ಥಾನ', 'ಗುಡಿ', 'ಕಾರು', 'ಆಟೋ', 'ರೈಲು', ...NATIVE_INT, ...Object.values(RULES).flatMap((r) => r.int)];
export const EXT_WORDS = ['outside', 'exterior', 'street', 'road', 'highway', 'garden', 'park', 'beach', 'field', 'forest', 'village', 'market', 'terrace', 'rooftop',
  'bus stand', 'bus stop', 'station', 'bridge', 'river', 'lake', 'hill', 'yard', 'ground', 'parking', 'gate', 'stall', 'ಹೊರಗೆ',
  'ಹೊರಾಂಗಣ', 'ರಸ್ತೆ', 'ಬೀದಿ', 'ಹೆದ್ದಾರಿ', 'ತೋಟ', 'ಪಾರ್ಕ್', 'ಉದ್ಯಾನ', 'ಹೊಲ', 'ಗದ್ದೆ', 'ಕಾಡು', 'ಹಳ್ಳಿ', 'ಊರು', 'ಮಾರುಕಟ್ಟೆ', 'ಸಂತೆ', 'ಟೆರೇಸ್', 'ಮಹಡಿ',
  'ಬಸ್ ನಿಲ್ದಾಣ', 'ನಿಲ್ದಾಣ', 'ಸೇತುವೆ', 'ನದಿ', 'ಕೆರೆ', 'ಬೆಟ್ಟ', 'ಅಂಗಳ', 'ಮೈದಾನ', 'ಸಮುದ್ರ', ...NATIVE_EXT, ...Object.values(RULES).flatMap((r) => r.ext)];

// Time words: as written -> as shown in the heading.
export const TIMES = {
  day: 'DAY', night: 'NIGHT', morning: 'MORNING', 'early morning': 'EARLY MORNING', evening: 'EVENING', afternoon: 'AFTERNOON',
  dusk: 'DUSK', dawn: 'DAWN', sunset: 'SUNSET', sunrise: 'SUNRISE', noon: 'NOON', midnight: 'MIDNIGHT', 'late night': 'LATE NIGHT',
  later: 'LATER', continuous: 'CONTINUOUS', 'moments later': 'MOMENTS LATER', 'same time': 'SAME TIME',
  'ಹಗಲು': 'DAY', 'ರಾತ್ರಿ': 'NIGHT', 'ಬೆಳಿಗ್ಗೆ': 'MORNING', 'ಬೆಳಗ್ಗೆ': 'MORNING', 'ಸಂಜೆ': 'EVENING', 'ಮಧ್ಯಾಹ್ನ': 'AFTERNOON',
  'ಮುಂಜಾನೆ': 'DAWN', 'ಬೆಳಗಿನ ಜಾವ': 'DAWN', 'ಸಾಯಂಕಾಲ': 'EVENING', 'ಮಧ್ಯರಾತ್ರಿ': 'MIDNIGHT', 'ಇರುಳು': 'NIGHT', 'ಮುಸ್ಸಂಜೆ': 'DUSK',
  ...NATIVE_TIMES, // Hindi, Tamil, Telugu ... (languages.js)
};

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const isLatin = (s) => /[A-Za-z]/.test(s);

// English: whole word with an optional plural.
// Kannada and other scripts: the word at the start of a word, with its usual endings allowed
// (ಕಾರು also finds ಕಾರಿನಲ್ಲಿ and ಕಾರನ್ನು, but not ಕಾರಣ).
const KN_END = '(?:[\\u0CBE-\\u0CCC]|\\u0CCD)?(?:ನ್ನು|ವನ್ನು|ಯನ್ನು|ಅನ್ನು|ನಲ್ಲಿ|ದಲ್ಲಿ|ಯಲ್ಲಿ|ಲ್ಲಿ|ಗೆ|ಕ್ಕೆ|ನಿಂದ|ದಿಂದ|ಯಿಂದ|ಿಂದ|ನ|ದ|ಯ|ಗಳು|ಗಳ[\\p{L}\\p{M}]*|ುತ್ತ[\\p{L}\\p{M}]*|ಿದ[\\p{L}\\p{M}]*|ಿ|ಳ[\\p{L}\\p{M}]{0,4}|ನಿಗೆ|ಗೂ|ನೂ|ಯೂ)?';
// Tamil, Telugu and Malayalam also join endings to the word (வீட்டில், ఇంట్లో), so a few letters may follow.
// Other scripts (Hindi, Bengali, Urdu ...) write most endings as separate words, so only vowel signs may follow.
const DRAVIDIAN = /[\u0B80-\u0D7F]/u;
// Endings that Marathi, Nepali, Konkani, Bengali, Assamese, Odia, Gujarati and Punjabi join to a word
// (खुर्चीवर, ফোনটা, ଚୌକିରେ, ઘરમાં, ਘਰਾਂ). Only these listed endings are allowed, so कार does not find कारण.
const JOINED_ENDINGS = [
  [/[\u0900-\u097F]/u, 'च्या|मध्ये|स्य|ेन|म्|ार|ावर|ीवर|ांना|ांनी|ाला|ाने|ाचा|ाची|ाचे|ीत|ीला|ीने|ीचा|ीची|ात|ांत|हरू|लाई|बाट|ला|ने|चा|ची|चे|चो|चें|वर|मा|त|ं|ें|ों|ाँ|ां'],
  [/[\u0980-\u09FF]/u, 'গুলো|গুলি|বোৰ|খানা|টা|টি|টো|খন|কে|তে|তো|য়ে|য়|ের|এর|েরা|রা|লৈ|র|ৰ|ত|ক|ে'],
  [/[\u0B00-\u0B7F]/u, 'ମାନଙ୍କ|ମାନେ|ଗୁଡ଼ିକ|ଟିଏ|ଟି|ଟା|ରେ|କୁ|ଙ୍କ|ର|େ'],
  [/[\u0A80-\u0AFF]/u, 'માં|ને|નો|ની|નું|ના|થી|પર|ઓ|એ|ે'],
  [/[\u0A00-\u0A7F]/u, 'ਵਿੱਚ|ਨੂੰ|ੀਆਂ|ਿਆਂ|ਆਂ|ਦਾ|ਦੀ|ਦੇ|ਤੇ|ਾਂ|ਂ'],
  [/[\u0600-\u06FF]/u, 'وں|یں'],
];
function otherScript(w) {
  // a verb stem ending in *: every longer form of it (दौड़* -> दौड़ता, दौड़कर; ஓடு* -> ஓடுகிறான்)
  if (w.endsWith('*')) return new RegExp(`(^|[^\\p{L}\\p{M}])${esc(w.slice(0, -1))}[\\p{L}\\p{M}]*(?=$|[^\\p{L}\\p{M}])`, 'u');
  if (/[\u0C80-\u0CFF]/u.test(w)) {
    const stem = w.replace(/[\u0CC1\u0CCD]$/u, ''); // drop a final "u" sign or virama: ಕಾರು -> ಕಾರ, ಬ್ಯಾಗ್ -> ಬ್ಯಾಗ
    return new RegExp(`(^|[^\\p{L}\\p{M}])${esc(stem)}${KN_END}(?=$|[^\\p{L}\\p{M}])`, 'u');
  }
  if (!DRAVIDIAN.test(w)) {
    const end = JOINED_ENDINGS.find(([re]) => re.test(w));
    return new RegExp(`(^|[^\\p{L}\\p{M}])${esc(w)}\\p{M}{0,2}${end ? `(?:${end[1]})?` : ''}(?=$|[^\\p{L}\\p{M}])`, 'u');
  }
  // The last letter changes when an ending is joined: a final virama or "u" sign goes (நாய் -> நாயை, కారు -> కారులో),
  // and a Malayalam chillu becomes its full letter (വാതിൽ -> വാതിലിൽ). A short word takes a short ending only,
  // so ആന (elephant) finds ആനയെ but not the name ആനന്ദ്.
  let stem = w.length > 2 ? w.replace(/[\u0BCD\u0BC1\u0C4D\u0C41\u0D4D\u0D41]$/u, '') : w;
  let tail = '';
  const chillu = { '\u0D7A': '\u0D23', '\u0D7B': '\u0D28', '\u0D7C': '\u0D30', '\u0D7D': '\u0D32', '\u0D7E': '\u0D33' };
  const last = stem.slice(-1);
  if (chillu[last]) { tail = `(?:${last}|${chillu[last]})`; stem = stem.slice(0, -1); }
  return new RegExp(`(^|[^\\p{L}\\p{M}])${esc(stem)}${tail}[\\p{L}\\p{M}]{0,${stem.length <= 3 ? 3 : 6}}(?=$|[^\\p{L}\\p{M}])`, 'u');
}
export function hasWord(text, w) {
  if (!isLatin(w)) return otherScript(w.normalize('NFC')).test(text.normalize('NFC')); // फ़ is typed two ways; NFC makes them one
  return new RegExp(`(^|[^\\p{L}])${esc(w)}(?:s|es)?(?=$|[^\\p{L}])`, 'iu').test(text);
}
export function findWord(text, list) {
  return list.find((w) => hasWord(text, w));
}
// Where a word sits in a sentence (-1 when it is not there).
export function wordIndex(text, w) {
  if (!isLatin(w)) { const k = otherScript(w.normalize('NFC')).exec(text.normalize('NFC')); return k ? k.index + k[1].length : -1; }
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
  return text.replace(/\n/g, ' ').split(/(?<=[.!?…।॥۔؟])\s+(?=[^a-z])/u).map((s) => s.trim()).filter(Boolean);
}
export function countWords(text) {
  return (text.match(/[\p{L}\p{M}\p{N}'’]+/gu) || []).length;
}
