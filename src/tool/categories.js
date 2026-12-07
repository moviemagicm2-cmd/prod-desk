export const CATEGORIES = [
  { id: 'cast', label: 'Cast', color: '#ff6b6b' },
  { id: 'extras', label: 'Extras', color: '#66d38c' },
  { id: 'props', label: 'Props', color: '#b08cf0' },
  { id: 'wardrobe', label: 'Wardrobe', color: '#f4a259' },
  { id: 'vehicles', label: 'Vehicles', color: '#5aa9ff' },
  { id: 'stunts', label: 'Stunts', color: '#ff7bd1' },
  { id: 'makeup', label: 'Makeup', color: '#f7d774' },
  { id: 'sfx', label: 'SFX', color: '#43d5d0' },
  { id: 'animals', label: 'Animals', color: '#c58b5b' },
  { id: 'sound', label: 'Sound', color: '#9fb4c7' },
  { id: 'set-dressing', label: 'Set dressing', color: '#d4e157' },
  { id: 'notes', label: 'Notes', color: '#e4e0d8' },
];

export const CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
