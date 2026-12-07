// The fonts you can choose for the script: one for English text, one for Kannada text.
// In a mixed script each letter uses the font that has it, so both choices show at once.
import './script-fonts.css';

export const EN_FONTS = [
  { id: 'courier-prime', name: 'Courier Prime', family: "'Courier Prime'", note: 'the screenplay standard' },
  { id: 'courier-new', name: 'Courier New', family: "'Courier New'", note: 'Windows classic, lighter' },
  { id: 'cutive-mono', name: 'Cutive Mono', family: "'Cutive Mono'", note: 'old typewriter, elegant' },
  { id: 'special-elite', name: 'Special Elite', family: "'Special Elite'", note: 'worn typewriter ink' },
  { id: 'ibm-plex-mono', name: 'IBM Plex Mono', family: "'IBM Plex Mono'", note: 'modern, very clear' },
  { id: 'space-mono', name: 'Space Mono', family: "'Space Mono'", note: 'bold and quirky' },
  { id: 'anonymous-pro', name: 'Anonymous Pro', family: "'Anonymous Pro'", note: 'compact, easy on the eyes' },
  { id: 'consolas', name: 'Consolas', family: 'Consolas', note: 'Windows, crisp on screen' },
];

export const KN_FONTS = [
  { id: 'noto-sans-kannada', name: 'Noto Sans Kannada', family: "'Noto Sans Kannada'", note: 'clean and neutral' },
  { id: 'noto-serif-kannada', name: 'Noto Serif Kannada', family: "'Noto Serif Kannada'", note: 'book style' },
  { id: 'anek-kannada', name: 'Anek Kannada', family: "'Anek Kannada'", note: 'modern, a little narrow' },
  { id: 'baloo-tamma-2', name: 'Baloo Tamma 2', family: "'Baloo Tamma 2'", note: 'round and friendly' },
  { id: 'tiro-kannada', name: 'Tiro Kannada', family: "'Tiro Kannada'", note: 'literary, for long reading' },
  { id: 'akaya-kanadaka', name: 'Akaya Kanadaka', family: "'Akaya Kanadaka'", note: 'hand-lettered feel' },
  { id: 'benne', name: 'Benne', family: "'Benne'", note: 'traditional print' },
  { id: 'hubballi', name: 'Hubballi', family: "'Hubballi'", note: 'simple single-line strokes' },
  { id: 'padyakke-expanded-one', name: 'Padyakke Expanded One', family: "'Padyakke Expanded One'", note: 'wide display, for titles' },
  { id: 'nirmala-ui', name: 'Nirmala UI', family: "'Nirmala UI'", note: 'Windows default' },
  { id: 'tunga', name: 'Tunga', family: 'Tunga', note: 'Windows classic' },
];

export const DEFAULT_FONTS = { en: 'courier-prime', kn: 'noto-sans-kannada' };

export function scriptFonts(production) {
  const f = production.fonts || {};
  return {
    en: EN_FONTS.find((x) => x.id === f.en) || EN_FONTS[0],
    kn: KN_FONTS.find((x) => x.id === f.kn) || KN_FONTS[0],
  };
}

// The CSS font list: the English choice first, then the Kannada choice, then safe fallbacks.
export function fontStack(production) {
  const { en, kn } = scriptFonts(production);
  return `${en.family}, ${kn.family}, 'Courier Prime', 'Courier New', 'Nirmala UI', monospace`;
}
