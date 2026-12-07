import { localToday } from './script.js';
// The sample production: an original short script, "Salt and Static".

const DRAFT_ONE = `Title: SALT AND STATIC
Credit: Written by
Author: Prod Desk Sample
Source: Based on a true story
Draft date: 3 March
Contact:
    Lantern Row Films
    hello@lanternrow.example
    +44 0000 000000

.EXT. COAST ROAD - DAWN #1#

A thin grey light over the sea. A battered yellow VAN crawls along a cliff road, wipers smearing salt spray across the windscreen.

.INT. VAN - MOVING - DAWN #2#

MARA (30s, practical, tired) drives with one hand and holds a thermos with the other. A dead handheld RADIO sits on the passenger seat.

MARA
(to the radio)
Ten years on the mast and you pick today.

She taps the radio. Static. She turns it off.

.EXT. LIGHTHOUSE - CLIFF TOP - DAY #3#

The van stops beside a white lighthouse with peeling paint. A rusted aerial mast leans against the wind. OSKAR (60s, weathered, gentle) stands at the door with a mug in each hand, as if he knew she was coming.

OSKAR
You're late. The kettle isn't.

MARA
I'm here about the mast.

OSKAR
Everyone's here about the mast.

.INT. LIGHTHOUSE - KITCHEN - DAY #4#

A cramped kitchen. Maps, tide tables and a hundred postcards pinned to every wall. Oskar pours tea. Mara unpacks a toolbag on the table.

MARA
Who sends you postcards?

OSKAR
Nobody. I write them to myself. Saves waiting.

Mara almost smiles. She picks up a screwdriver.

.INT. LIGHTHOUSE - RADIO ROOM - DAY #5#

A round room at the top of the stairs. An old transmitter hums under a dust sheet. Mara pulls the sheet away. The dials glow green.

MARA
It's still live.

OSKAR (O.S.)
Every night at six. Weather and tides.

MARA
For who?

OSKAR (O.S.)
Whoever's listening.

.EXT. LIGHTHOUSE - MAST BASE - DAY #6#

Mara climbs the mast with a harness and a coil of cable. Wind drags at her jacket. Far below, Oskar holds the safety line and watches the horizon.

OSKAR
(shouting up)
Storm by dark!

MARA
(shouting down)
Then I'll be quick!

.INT. LIGHTHOUSE - RADIO ROOM - DUSK #7#

Rain on the glass. Mara wires the last connector. Oskar sits by the window with a paper script and a microphone.

MARA
Try it.

Oskar clears his throat and leans in.

OSKAR
(into microphone)
This is the Marlow light, six o'clock. Wind north-west, seven. Sea rough. Tide turning.

He pauses. Static. Then a faint voice crackles back.

JUN (V.O.)
(over radio)
Marlow light, this is the fishing boat Wren. We hear you. We hear you loud and clear.

Oskar looks at Mara. For the first time he has no words.

.EXT. HARBOUR - NIGHT #8#

A small fishing BOAT noses into harbour through heavy rain. JUN (20s, soaked, grinning) jumps to the quay with a rope and ties off. Floodlights swing in the wind.

JUN
Is there a keeper up there? I want to shake his hand.

.INT. LIGHTHOUSE - KITCHEN - NIGHT #9#

Candles and a storm lamp. Oskar, Mara and Jun crowd around the table with mugs of tea. Jun slides a soggy postcard across the wood.

JUN
Found this in a bottle off the point. Addressed to you.

Oskar reads it. Laughs quietly. Folds it into his pocket.

OSKAR
Saves waiting.

> FADE OUT.
`;

const DRAFT_TWO = DRAFT_ONE
  .replace('Draft date: 3 March', 'Draft date: 17 March')
  .replace(
    'MARA\n(to the radio)\nTen years on the mast and you pick today.',
    'MARA\n(to the radio)\nTen years on the mast and you pick today. Typical.'
  )
  .replace(
    '.INT. LIGHTHOUSE - RADIO ROOM - DAY #5#',
    `.INT. LIGHTHOUSE - STAIRCASE - DAY #4A#

A spiral stair of two hundred steps. Oskar climbs ahead with a lantern. Mara follows, toolbag banging on the rail, counting under her breath.

MARA
How many are there?

OSKAR
Depends who's counting.

.INT. LIGHTHOUSE - RADIO ROOM - DAY #5#`
  )
  .replace('Storm by dark!', 'Storm by six!')
  .replace(
    'Oskar reads it. Laughs quietly. Folds it into his pocket.',
    'Oskar reads it. Laughs quietly. Folds it into his pocket. Mara pours Jun a second tea.'
  );

const cast = [
  { id: '1', character: 'MARA', actor: 'Ines Calder', phone: '555-0101', email: 'ines@example.com', notes: 'Lead. Stunt double for mast climb.' },
  { id: '2', character: 'OSKAR', actor: 'Tomas Reyes', phone: '555-0102', email: 'tomas@example.com', notes: '' },
  { id: '3', character: 'JUN', actor: 'Pia Okafor', phone: '555-0103', email: 'pia@example.com', notes: 'Boat work, life jacket between takes.' },
];

const crew = [
  { dept: 'Direction', role: 'Director', name: 'Sam Whitlock', phone: '555-0201', email: 'sam@example.com', call: '06:30' },
  { dept: 'Direction', role: '1st AD', name: 'Priya Nair', phone: '555-0202', email: 'priya@example.com', call: '06:15' },
  { dept: 'Camera', role: 'DOP', name: 'Leo Marchetti', phone: '555-0203', email: 'leo@example.com', call: '06:30' },
  { dept: 'Camera', role: '1st AC', name: 'Dana Fox', phone: '555-0204', email: 'dana@example.com', call: '06:30' },
  { dept: 'Sound', role: 'Sound mixer', name: 'Ravi Menon', phone: '555-0205', email: 'ravi@example.com', call: '06:30' },
  { dept: 'Art', role: 'Production designer', name: 'Greta Lund', phone: '555-0206', email: 'greta@example.com', call: '05:30' },
  { dept: 'Wardrobe', role: 'Costume', name: 'Hana Ito', phone: '555-0207', email: 'hana@example.com', call: '06:00' },
  { dept: 'Make-up', role: 'Make-up and hair', name: 'Cleo Brandt', phone: '555-0208', email: 'cleo@example.com', call: '06:00' },
  { dept: 'Production', role: 'Producer', name: 'Maya Okonkwo', phone: '555-0209', email: 'maya@example.com', call: '06:00' },
  { dept: 'Production', role: 'Driver', name: 'Ben Archer', phone: '555-0210', email: 'ben@example.com', call: '05:45' },
];

const locations = [
  { name: 'Windward Point Lighthouse', address: 'Cliff Road 1, Marlow Head', sets: 'LIGHTHOUSE - CLIFF TOP, LIGHTHOUSE - MAST BASE, LIGHTHOUSE - KITCHEN, LIGHTHOUSE - RADIO ROOM, LIGHTHOUSE - STAIRCASE', contact: 'Edith (keeper) 555-0301', notes: 'Limited parking, 12 cars. No generators near the lamp.' },
  { name: 'Marlow Coast Road', address: 'Coast Road, lay-by 4, Marlow Head', sets: 'COAST ROAD, VAN - MOVING', contact: 'Council permit desk 555-0302', notes: 'Rolling road closure 05:30-08:00 only.' },
  { name: 'Marlow Old Harbour', address: 'Quay Street, Marlow', sets: 'HARBOUR', contact: 'Harbour master 555-0303', notes: 'Boat must leave before the tide at 21:00.' },
];

const gear = [
  { dept: 'Camera', item: 'Cinema camera body + 3 lenses', qty: '1', source: 'Rental house', notes: '24mm, 35mm, 85mm primes' },
  { dept: 'Camera', item: 'Slider and small crane', qty: '1', source: 'Rental house', notes: '' },
  { dept: 'Sound', item: 'Boom kit + 2 radio mics', qty: '1', source: 'Owned', notes: 'Wind protection for cliff top' },
  { dept: 'Lighting', item: 'LED panels, 4 units', qty: '4', source: 'Rental house', notes: 'Battery powered for the lighthouse' },
  { dept: 'Art', item: 'Postcards (hand-written)', qty: '120', source: 'Art department', notes: '' },
  { dept: 'Safety', item: 'Harness and mast safety line', qty: '2', source: 'Stunt team', notes: 'Checked and logged each morning' },
];

export function makeSampleProduction() {
  const id = (p) => `${p}_${Math.random().toString(36).slice(2, 9)}`;
  const strips = [
    { id: id('s'), type: 'day', date: '2026-03-23', note: 'Lighthouse day. Keep generators off the cliff top.' },
    ...['3', '6', '4', '5', '7'].map((n) => ({ id: id('s'), type: 'scene', scene: n })),
    { id: id('s'), type: 'day', date: '2026-03-24', note: '' },
    { id: id('s'), type: 'scene', scene: '9' },
    { id: id('s'), type: 'banner', text: 'Company move: lighthouse to coast road' },
    ...['1', '2'].map((n) => ({ id: id('s'), type: 'scene', scene: n })),
  ];
  const tag = (scene, cat, text) => ({ id: id('t'), scene, cat, text });
  return {
    app: 'prod-desk',
    version: 1,
    info: {
      title: 'Salt and Static',
      company: 'Lantern Row Films',
      director: 'Sam Whitlock',
      producer: 'Maya Okonkwo',
      email: 'office@example.com',
    },
    revisions: [
      { id: 'rev1', name: 'First draft', color: 'white', date: '2026-03-03', text: DRAFT_ONE },
      { id: 'rev2', name: 'Director notes', color: 'blue', date: '2026-03-17', text: DRAFT_TWO },
    ],
    currentRevision: 'rev2',
    tags: [
      tag('2', 'vehicles', 'VAN'),
      tag('2', 'props', 'thermos'),
      tag('2', 'props', 'RADIO'),
      tag('3', 'vehicles', 'van'),
      tag('3', 'props', 'mug'),
      tag('3', 'set-dressing', 'rusted aerial mast'),
      tag('4', 'set-dressing', 'postcards'),
      tag('4', 'props', 'screwdriver'),
      tag('4', 'props', 'toolbag'),
      tag('5', 'sfx', 'dials glow green'),
      tag('5', 'props', 'dust sheet'),
      tag('6', 'stunts', 'climbs the mast'),
      tag('6', 'props', 'harness'),
      tag('7', 'sound', 'Rain on the glass'),
      tag('7', 'props', 'microphone'),
      tag('8', 'vehicles', 'fishing BOAT'),
      tag('8', 'extras', 'harbour workers'),
      tag('8', 'wardrobe', 'soaked'),
      tag('9', 'props', 'soggy postcard'),
      tag('9', 'set-dressing', 'storm lamp'),
      tag('1', 'vehicles', 'yellow VAN'),
    ],
    sceneNotes: {},
    strips,
    shots: {
      '1': [{ id: id('h'), no: '1A', size: 'Wide', angle: 'High', lens: '24mm', move: 'Static', desc: 'Van on the cliff road, sea behind', done: true }],
      '2': [
        { id: id('h'), no: '2A', size: 'Medium', angle: 'Eye level', lens: '35mm', move: 'Handheld', desc: 'Mara driving, talking to the radio', done: false },
        { id: id('h'), no: '2B', size: 'Close-up', angle: 'Eye level', lens: '85mm', move: 'Static', desc: 'Radio static, her thumb on the switch', done: false },
      ],
      '3': [
        { id: id('h'), no: '3A', size: 'Wide', angle: 'Low', lens: '24mm', move: 'Slider', desc: 'Van arrives, Oskar waiting at the door', done: false },
        { id: id('h'), no: '3B', size: 'Two-shot', angle: 'Eye level', lens: '35mm', move: 'Static', desc: 'Mara and Oskar at the door', done: false },
      ],
    },
    callsheets: {},
    cast,
    crew,
    locations,
    gear,
  };
}

export function makeBlankProduction() {
  return {
    app: 'prod-desk',
    version: 1,
    info: { title: 'Untitled production', company: '', director: '', producer: '', email: '' },
    revisions: [{ id: 'rev1', name: 'Draft', color: 'white', date: localToday(), text: '' }],
    currentRevision: 'rev1',
    tags: [],
    hiddenAuto: [],
    wordLists: null,
    fonts: null,
    sceneNotes: {},
    strips: [],
    shots: {},
    callsheets: {},
    cast: [],
    crew: [],
    locations: [],
    gear: [],
  };
}
