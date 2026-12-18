// cards.js - the suits, the card catalogue, the foes, and deck building.
// LANTERNFALL DUEL: three river lanes, four elemental suits, one lantern
// keeper to out-shine. Every name and rule here is original to this game.

// The clash cycle: each suit beats the next one round the ring.
// Ember burns Gale, Gale scatters Stone, Stone dams Tide, Tide douses Ember.
export const SUITS = {
  ember: { name: 'EMBER', color: '#ff7a2f', deep: '#8a2c07', pale: '#ffd9b0', beats: 'gale', glyph: 'flame' },
  tide:  { name: 'TIDE',  color: '#2fb7ff', deep: '#074a7a', pale: '#c4ecff', beats: 'ember', glyph: 'drop' },
  gale:  { name: 'GALE',  color: '#2fe0b0', deep: '#06664c', pale: '#c2ffe9', beats: 'stone', glyph: 'feather' },
  stone: { name: 'STONE', color: '#b78cff', deep: '#4a2578', pale: '#e7dbff', beats: 'tide', glyph: 'peak' },
};
export const SUIT_ORDER = ['ember', 'gale', 'stone', 'tide'];

// The three lanes of the river. A card played into the lane of its own
// suit burns one brighter (+1 power).
export const LANES = [
  { name: 'EMBER LANE', suit: 'ember', hint: 'Ember cards +1' },
  { name: 'TIDE LANE', suit: 'tide', hint: 'Tide cards +1' },
  { name: 'GALE LANE', suit: 'gale', hint: 'Gale cards +1' },
];

// Card catalogue. kind: strike (plain power), guard (+shield when played),
// draw (draw cards), surge (+3 to its lane at the clash), mirror (copies
// the strongest enemy card already in its lane).
export const CATALOGUE = [
  { key: 'ember-spark', name: 'Ember Spark', suit: 'ember', cost: 1, power: 2, kind: 'strike', text: 'A quick tongue of fire.' },
  { key: 'ember-hound', name: 'Cinder Hound', suit: 'ember', cost: 2, power: 4, kind: 'strike', text: 'It fetches burning sticks.' },
  { key: 'ember-titan', name: 'Kiln Titan', suit: 'ember', cost: 3, power: 7, kind: 'strike', text: 'The kiln learned to walk.' },
  { key: 'tide-spark', name: 'Tide Spark', suit: 'tide', cost: 1, power: 2, kind: 'strike', text: 'Cold, bright, sudden.' },
  { key: 'tide-serpent', name: 'Reed Serpent', suit: 'tide', cost: 2, power: 4, kind: 'strike', text: 'It ties knots in the current.' },
  { key: 'tide-titan', name: 'Drowned Bell', suit: 'tide', cost: 3, power: 7, kind: 'strike', text: 'It tolls under the river.' },
  { key: 'gale-spark', name: 'Gale Spark', suit:  'gale', cost: 1, power: 2, kind: 'strike', text: 'A draught with opinions.' },
  { key: 'gale-kite', name: 'Storm Kite', suit: 'gale', cost: 2, power: 4, kind: 'strike', text: 'String sold separately.' },
  { key: 'gale-titan', name: 'Cyclone Shepherd', suit: 'gale', cost: 3, power: 7, kind: 'strike', text: 'He herds the weather home.' },
  { key: 'stone-spark', name: 'Stone Spark', suit: 'stone', cost: 1, power: 3, kind: 'strike', text: 'Small. Patient. Heavy.' },
  { key: 'stone-warden', name: 'Bridge Warden', suit: 'stone', cost: 2, power: 5, kind: 'strike', text: 'No toll, no crossing.' },
  { key: 'stone-titan', name: 'Old Mountain', suit: 'stone', cost: 4, power: 9, kind: 'strike', text: 'It was here before the river.' },
  { key: 'lantern-guard', name: 'Lantern Guard', suit: 'ember', cost: 1, power: 2, kind: 'guard', text: 'Play: gain 4 shield.' },
  { key: 'tide-ward', name: 'Tide Ward', suit: 'tide', cost: 2, power: 3, kind: 'guard', text: 'Play: gain 6 shield.' },
  { key: 'second-wind', name: 'Second Wind', suit: 'gale', cost: 1, power: 1, kind: 'draw', text: 'Play: draw 2 cards.' },
  { key: 'river-letter', name: 'River Letter', suit: 'tide', cost: 1, power: 1, kind: 'draw', text: 'Play: draw 2 cards.' },
  { key: 'surge-sigil', name: 'Surge Sigil', suit: 'stone', cost: 2, power: 2, kind: 'surge', text: 'Its lane gains +3 at the clash.' },
  { key: 'mirror-moth', name: 'Mirror Moth', suit: 'gale', cost: 2, power: 2, kind: 'mirror', text: 'Copies the strongest foe card in its lane.' },
];
const BY_KEY = Object.fromEntries(CATALOGUE.map((c) => [c.key, c]));

// Three lantern keepers to out-shine, easiest first. skill 0..1 steers how
// greedily the keeper places cards; deckBias swaps in heavier cards.
export const FOES = [
  { name: 'PIP THE GULL', title: 'Keeper of the First Lantern', life: 16, skill: 0.35, hue: '#ffd166', kind: 'gull',
    taunt: 'Mine! Mine! Every lantern on this river is mine!' },
  { name: 'SISTER BRINE', title: 'Keeper of the Sunken Lantern', life: 20, skill: 0.65, hue: '#2fb7ff', kind: 'sister',
    taunt: 'The river keeps what it is owed, little spark.' },
  { name: 'THE MOTHKEEPER', title: 'Keeper of the Last Lantern', life: 24, skill: 0.92, hue: '#b78cff', kind: 'moth',
    taunt: 'Come closer. The light is so much warmer up close.' },
];

let nextId = 1;
export function makeCard(key) {
  const base = BY_KEY[key];
  return { id: nextId++, key, name: base.name, suit: base.suit, cost: base.cost, power: base.power, kind: base.kind, text: base.text, born: 0 };
}

// A 26-card duelling deck. Foes later in the ladder trade sparks for titans.
export function buildDeck(rng, foeIndex = 0, forFoe = false) {
  const recipe = [
    'ember-spark', 'ember-spark', 'tide-spark', 'tide-spark', 'gale-spark', 'gale-spark',
    'stone-spark', 'stone-spark', 'ember-hound', 'tide-serpent', 'gale-kite', 'stone-warden',
    'ember-hound', 'tide-serpent', 'gale-kite', 'lantern-guard', 'tide-ward', 'second-wind',
    'river-letter', 'surge-sigil', 'mirror-moth', 'ember-titan', 'tide-titan', 'gale-titan',
    'stone-warden', 'lantern-guard',
  ];
  if (forFoe && foeIndex >= 1) recipe.splice(0, 2, 'stone-titan', 'surge-sigil');
  if (forFoe && foeIndex >= 2) recipe.splice(2, 2, 'ember-titan', 'tide-ward');
  const deck = recipe.map(makeCard);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// Deterministic RNG so screenshots and playtests can pin a deal.
export function mulberry(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
