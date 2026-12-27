export const CATEGORIES = [
  { id: 'cast', label: 'Cast', color: '#7ca3ba' },
  { id: 'extras', label: 'Extras', color: '#dbe6ee' },
  { id: 'props', label: 'Props', color: '#a3c1d3' },
  { id: 'wardrobe', label: 'Wardrobe', color: '#c6d3df' },
  { id: 'vehicles', label: 'Vehicles', color: '#8fb6cc' },
  { id: 'stunts', label: 'Stunts', color: '#b9d6e4' },
  { id: 'makeup', label: 'Makeup', color: '#a1b5c9' },
  { id: 'sfx', label: 'SFX', color: '#cfe3ec' },
  { id: 'animals', label: 'Animals', color: '#94aec0' },
  { id: 'sound', label: 'Sound', color: '#bccad6' },
  { id: 'set-dressing', label: 'Set dressing', color: '#aed0df' },
  { id: 'notes', label: 'Notes', color: '#e6ebf0' },
];

export const CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
