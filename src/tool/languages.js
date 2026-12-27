// The 22 languages of India (Eighth Schedule) that a script can be written in, besides English.
// Each entry: the script it is written in, the words a scene heading may use for inside / outside,
// the word for "scene", and the time-of-day words. English INT./EXT. always works in every language.
//
// A native inside/outside word only starts a heading when a full stop, danda or colon follows it,
// e.g. "अंदर. घर - रात" or "உள்ளே: வீடு - இரவு", so an ordinary sentence starting with "बाहर" stays action.

export const SCRIPTS = {
  devanagari: { name: 'Devanagari', range: '\\u0900-\\u097F\\uA8E0-\\uA8FF', font: "'Noto Sans Devanagari'" },
  bengali: { name: 'Bengali', range: '\\u0980-\\u09FF', font: "'Noto Sans Bengali'" },
  gurmukhi: { name: 'Gurmukhi', range: '\\u0A00-\\u0A7F', font: "'Noto Sans Gurmukhi'" },
  gujarati: { name: 'Gujarati', range: '\\u0A80-\\u0AFF', font: "'Noto Sans Gujarati'" },
  odia: { name: 'Odia', range: '\\u0B00-\\u0B7F', font: "'Noto Sans Oriya'" },
  tamil: { name: 'Tamil', range: '\\u0B80-\\u0BFF', font: "'Noto Sans Tamil'" },
  telugu: { name: 'Telugu', range: '\\u0C00-\\u0C7F', font: "'Noto Sans Telugu'" },
  kannada: { name: 'Kannada', range: '\\u0C80-\\u0CFF', font: "'Noto Sans Kannada'" },
  malayalam: { name: 'Malayalam', range: '\\u0D00-\\u0D7F', font: "'Noto Sans Malayalam'" },
  meetei: { name: 'Meetei Mayek', range: '\\uABC0-\\uABFF\\uAAE0-\\uAAFF', font: "'Noto Sans Meetei Mayek'" },
  olchiki: { name: 'Ol Chiki', range: '\\u1C50-\\u1C7F', font: "'Noto Sans Ol Chiki'" },
  arabic: { name: 'Perso-Arabic', range: '\\u0600-\\u06FF\\u0750-\\u077F\\uFB50-\\uFDFF\\uFE70-\\uFEFF', font: "'Noto Nastaliq Urdu'", rtl: true },
};

// int / ext: heading words. times: word as written -> DAY, NIGHT, ...
export const LANGUAGES = [
  { id: 'as', name: 'Assamese', native: 'অসমীয়া', script: 'bengali',
    int: ['ভিতৰত', 'ভিতৰ'], ext: ['বাহিৰত', 'বাহিৰ'], scene: ['দৃশ্য'],
    times: { 'দিন': 'DAY', 'দিনত': 'DAY', 'ৰাতি': 'NIGHT', 'পুৱা': 'MORNING', 'পুৱতি': 'DAWN', 'সন্ধিয়া': 'EVENING', 'আবেলি': 'AFTERNOON', 'দুপৰীয়া': 'AFTERNOON', 'মাজনিশা': 'MIDNIGHT' } },
  { id: 'bn', name: 'Bengali', native: 'বাংলা', script: 'bengali',
    int: ['ভিতরে', 'অন্দর'], ext: ['বাইরে', 'বহির্ভাগ'], scene: ['দৃশ্য'],
    times: { 'দিন': 'DAY', 'রাত': 'NIGHT', 'রাত্রি': 'NIGHT', 'সকাল': 'MORNING', 'ভোর': 'DAWN', 'দুপুর': 'AFTERNOON', 'বিকেল': 'AFTERNOON', 'সন্ধ্যা': 'EVENING', 'মাঝরাত': 'MIDNIGHT', 'মধ্যরাত': 'MIDNIGHT' } },
  { id: 'brx', name: 'Bodo', native: 'बड़ो', script: 'devanagari',
    int: [], ext: [], scene: ['दृश्य'], times: {} },
  { id: 'doi', name: 'Dogri', native: 'डोगरी', script: 'devanagari',
    int: ['अंदर'], ext: ['बाह्‌र', 'बाहर'], scene: ['दृश्य'],
    times: { 'दिन': 'DAY', 'रात': 'NIGHT' } },
  { id: 'gu', name: 'Gujarati', native: 'ગુજરાતી', script: 'gujarati',
    int: ['અંદર'], ext: ['બહાર'], scene: ['દ્રશ્ય', 'દૃશ્ય'],
    times: { 'દિવસ': 'DAY', 'રાત': 'NIGHT', 'રાત્રે': 'NIGHT', 'સવાર': 'MORNING', 'સવારે': 'MORNING', 'બપોર': 'AFTERNOON', 'બપોરે': 'AFTERNOON', 'સાંજ': 'EVENING', 'સાંજે': 'EVENING', 'પરોઢ': 'DAWN', 'મધરાત': 'MIDNIGHT' } },
  { id: 'hi', name: 'Hindi', native: 'हिन्दी', script: 'devanagari',
    int: ['अंदर', 'आंतरिक'], ext: ['बाहर', 'बाहरी'], scene: ['दृश्य'],
    times: { 'दिन': 'DAY', 'रात': 'NIGHT', 'सुबह': 'MORNING', 'सवेरा': 'MORNING', 'दोपहर': 'AFTERNOON', 'शाम': 'EVENING', 'भोर': 'DAWN', 'आधी रात': 'MIDNIGHT' } },
  { id: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ', script: 'kannada',
    int: ['ಒಳಾಂಗಣ'], ext: ['ಹೊರಾಂಗಣ'], scene: ['ದೃಶ್ಯ'], times: {} }, // Kannada words live in dictionaries.js and script.js
  { id: 'ks', name: 'Kashmiri', native: 'کٲشُر', script: 'arabic',
    int: ['اندر'], ext: ['نیبر'], scene: ['منظر'],
    times: { 'دۄہ': 'DAY', 'راتھ': 'NIGHT', 'صُبح': 'MORNING', 'شام': 'EVENING' } },
  { id: 'kok', name: 'Konkani', native: 'कोंकणी', script: 'devanagari',
    int: ['भितर'], ext: ['भायर'], scene: ['दृश्य'],
    times: { 'दीस': 'DAY', 'रात': 'NIGHT', 'सकाळ': 'MORNING', 'सकाळीं': 'MORNING', 'दनपार': 'AFTERNOON', 'सांज': 'EVENING', 'सांजे': 'EVENING', 'मदरात': 'MIDNIGHT' } },
  { id: 'mai', name: 'Maithili', native: 'मैथिली', script: 'devanagari',
    int: ['भीतर'], ext: ['बाहर'], scene: ['दृश्य'],
    times: { 'दिन': 'DAY', 'राति': 'NIGHT', 'भोर': 'DAWN', 'सबेर': 'MORNING', 'दुपहरिया': 'AFTERNOON', 'साँझ': 'EVENING' } },
  { id: 'ml', name: 'Malayalam', native: 'മലയാളം', script: 'malayalam',
    int: ['അകത്ത്', 'ഉൾവശം'], ext: ['പുറത്ത്', 'പുറംവശം'], scene: ['രംഗം', 'സീൻ'],
    times: { 'പകൽ': 'DAY', 'രാത്രി': 'NIGHT', 'രാവിലെ': 'MORNING', 'പുലർച്ചെ': 'DAWN', 'ഉച്ച': 'AFTERNOON', 'ഉച്ചയ്ക്ക്': 'AFTERNOON', 'വൈകുന്നേരം': 'EVENING', 'സന്ധ്യ': 'DUSK', 'അർദ്ധരാത്രി': 'MIDNIGHT' } },
  { id: 'mni', name: 'Manipuri', native: 'ꯃꯩꯇꯩꯂꯣꯟ', script: 'meetei',
    int: ['ꯃꯅꯨꯡ', 'মনুং'], ext: ['ꯃꯄꯥꯟ', 'মপান'], scene: [],
    times: { 'ꯅꯨꯃꯤꯠ': 'DAY', 'ꯑꯍꯤꯡ': 'NIGHT', 'ꯑꯌꯨꯛ': 'MORNING', 'ꯅꯨꯃꯤꯗꯥꯡ': 'EVENING', 'নুমিৎ': 'DAY', 'অহিং': 'NIGHT', 'অয়ুক': 'MORNING', 'নুমিদাং': 'EVENING' } },
  { id: 'mr', name: 'Marathi', native: 'मराठी', script: 'devanagari',
    int: ['आत', 'अंतर्गत'], ext: ['बाहेर'], scene: ['दृश्य'],
    times: { 'दिवस': 'DAY', 'रात्र': 'NIGHT', 'रात्री': 'NIGHT', 'सकाळ': 'MORNING', 'सकाळी': 'MORNING', 'दुपार': 'AFTERNOON', 'दुपारी': 'AFTERNOON', 'संध्याकाळ': 'EVENING', 'संध्याकाळी': 'EVENING', 'पहाट': 'DAWN', 'मध्यरात्र': 'MIDNIGHT', 'मध्यरात्री': 'MIDNIGHT' } },
  { id: 'ne', name: 'Nepali', native: 'नेपाली', script: 'devanagari',
    int: ['भित्र'], ext: ['बाहिर'], scene: ['दृश्य'],
    times: { 'दिउँसो': 'DAY', 'राति': 'NIGHT', 'बिहान': 'MORNING', 'साँझ': 'EVENING', 'बेलुका': 'EVENING', 'मध्यरात': 'MIDNIGHT' } },
  { id: 'or', name: 'Odia', native: 'ଓଡ଼ିଆ', script: 'odia',
    int: ['ଭିତରେ'], ext: ['ବାହାରେ'], scene: ['ଦୃଶ୍ୟ'],
    times: { 'ଦିନ': 'DAY', 'ରାତି': 'NIGHT', 'ସକାଳ': 'MORNING', 'ଭୋର': 'DAWN', 'ମଧ୍ୟାହ୍ନ': 'AFTERNOON', 'ଅପରାହ୍ନ': 'AFTERNOON', 'ସନ୍ଧ୍ୟା': 'EVENING', 'ମଧ୍ୟରାତ୍ରି': 'MIDNIGHT', 'ଅଧରାତି': 'MIDNIGHT' } },
  { id: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ', script: 'gurmukhi',
    int: ['ਅੰਦਰ'], ext: ['ਬਾਹਰ'], scene: ['ਦ੍ਰਿਸ਼'],
    times: { 'ਦਿਨ': 'DAY', 'ਰਾਤ': 'NIGHT', 'ਸਵੇਰ': 'MORNING', 'ਸਵੇਰੇ': 'MORNING', 'ਤੜਕੇ': 'DAWN', 'ਦੁਪਹਿਰ': 'AFTERNOON', 'ਸ਼ਾਮ': 'EVENING', 'ਅੱਧੀ ਰਾਤ': 'MIDNIGHT' } },
  { id: 'sa', name: 'Sanskrit', native: 'संस्कृतम्', script: 'devanagari',
    int: ['अन्तः'], ext: ['बहिः'], scene: ['दृश्यम्', 'दृश्य'],
    times: { 'दिवसः': 'DAY', 'रात्रिः': 'NIGHT', 'प्रातः': 'MORNING', 'मध्याह्ने': 'AFTERNOON', 'सायम्': 'EVENING', 'उषःकाले': 'DAWN' } },
  { id: 'sat', name: 'Santali', native: 'ᱥᱟᱱᱛᱟᱲᱤ', script: 'olchiki',
    int: ['ᱵᱷᱤᱛᱨᱤ'], ext: ['ᱵᱟᱦᱨᱮ'], scene: [],
    times: { 'ᱢᱟᱦᱟᱸ': 'DAY', 'ᱧᱤᱫᱟᱹ': 'NIGHT', 'ᱥᱮᱛᱟᱜ': 'MORNING', 'ᱟᱭᱩᱵ': 'EVENING' } },
  { id: 'sd', name: 'Sindhi', native: 'سنڌي', script: 'arabic',
    int: ['اندر'], ext: ['ٻاهر'], scene: ['منظر'],
    times: { 'ڏينهن': 'DAY', 'رات': 'NIGHT', 'صبح': 'MORNING', 'ٻپهر': 'AFTERNOON', 'شام': 'EVENING' } },
  { id: 'ta', name: 'Tamil', native: 'தமிழ்', script: 'tamil',
    int: ['உள்ளே', 'உட்புறம்'], ext: ['வெளியே', 'வெளிப்புறம்'], scene: ['காட்சி'],
    times: { 'பகல்': 'DAY', 'இரவு': 'NIGHT', 'காலை': 'MORNING', 'அதிகாலை': 'DAWN', 'விடியல்': 'DAWN', 'மதியம்': 'AFTERNOON', 'மாலை': 'EVENING', 'நள்ளிரவு': 'MIDNIGHT' } },
  { id: 'te', name: 'Telugu', native: 'తెలుగు', script: 'telugu',
    int: ['లోపల'], ext: ['బయట'], scene: ['సన్నివేశం', 'దృశ్యం'],
    times: { 'పగలు': 'DAY', 'రాత్రి': 'NIGHT', 'ఉదయం': 'MORNING', 'తెల్లవారుజాము': 'DAWN', 'మధ్యాహ్నం': 'AFTERNOON', 'సాయంత్రం': 'EVENING', 'అర్ధరాత్రి': 'MIDNIGHT' } },
  { id: 'ur', name: 'Urdu', native: 'اردو', script: 'arabic',
    int: ['اندر', 'اندرونی'], ext: ['باہر', 'بیرونی'], scene: ['منظر'],
    times: { 'دن': 'DAY', 'رات': 'NIGHT', 'صبح': 'MORNING', 'سحر': 'DAWN', 'دوپہر': 'AFTERNOON', 'شام': 'EVENING', 'آدھی رات': 'MIDNIGHT' } },
];

const uniq = (a) => [...new Set(a)];
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const alt = (words) => uniq(words).sort((a, b) => b.length - a.length).map(esc).join('|');

// Inside / outside words of every language except Kannada (which keeps its own rule in script.js).
const others = LANGUAGES.filter((l) => l.id !== 'kn');
export const NATIVE_INT = uniq(others.flatMap((l) => l.int));
export const NATIVE_EXT = uniq(others.flatMap((l) => l.ext));
export const NATIVE_IE_ALT = alt([...NATIVE_INT, ...NATIVE_EXT]);
export const NATIVE_SCENE_ALT = alt(others.flatMap((l) => l.scene));
export const NATIVE_TIMES = Object.assign({}, ...others.map((l) => l.times));

export function nativeIE(word) {
  if (NATIVE_EXT.includes(word)) return 'EXT';
  if (NATIVE_INT.includes(word)) return 'INT';
  return null;
}

// Which script a piece of text is written in (the first Indian script found), or null.
export function scriptOf(text) {
  for (const [id, s] of Object.entries(SCRIPTS)) if (new RegExp(`[${s.range}]`, 'u').test(text)) return id;
  return null;
}

// The inside / outside heading word to use when a plain-words heading in this script is tidied up.
const FIRST_BY_SCRIPT = { devanagari: 'hi', bengali: 'bn', arabic: 'ur', meetei: 'mni' };
export function headingWords(scriptId) {
  const lang = LANGUAGES.find((l) => l.id === FIRST_BY_SCRIPT[scriptId]) || LANGUAGES.find((l) => l.script === scriptId && l.int.length);
  return lang ? { int: lang.int[0], ext: lang.ext[0] } : null;
}

// Fallback fonts for every Indian script, after the chosen English and Kannada fonts.
// ---- right-to-left lines (Urdu, Kashmiri, Sindhi) ----
export const RTL = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
// a line runs from the right when its first letter does
export const isRtl = (text) => { const m = /\p{L}/u.exec(text); return !!m && RTL.test(m[0]); };
// A name (or a note in brackets) written in another script, above a right-to-left speech: it stands on the speech's side.
export function overRtl(elements, i) {
  const name = (el) => !!el && (el.type === 'character' || el.type === 'parenthetical');
  if (!name(elements[i]) || isRtl(elements[i].text)) return false;
  let k = i + 1;
  while (name(elements[k])) k++;
  return !!elements[k] && elements[k].type === 'dialogue' && isRtl(elements[k].text);
}

export const INDIAN_FONT_STACK = uniq(Object.values(SCRIPTS).map((s) => s.font)).join(', ');
