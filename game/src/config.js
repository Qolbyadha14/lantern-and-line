// Lantern & Line — species, spots, weather and gear tables.
// Every name here is invented for this game; prices are in harbour coins.

export const VIEW = { width: 1280, height: 720, waterline: 392 };

export const SPOTS = [
  {
    id: 'reedmere', name: 'Reedmere Shallows', depth: '2–5 m', hue: 0,
    blurb: 'Warm reeds, quick bites, small bright fish.',
    sky: ['#2b3a67', '#7a5a8c', '#e8906f'], water: ['#2e7f86', '#175263', '#0b2f42'],
  },
  {
    id: 'lanterndeep', name: 'Lantern Deep', depth: '14–30 m', hue: 1,
    blurb: 'Cold dark water under the harbour lanterns. Slow, heavy, valuable.',
    sky: ['#141d3d', '#3d3a6e', '#c96f5a'], water: ['#1d5f74', '#103d55', '#071f33'],
  },
  {
    id: 'gullrock', name: 'Gullrock Channel', depth: '6–12 m', hue: 2,
    blurb: 'A fast channel past the rocks. Strong fish, strong current.',
    sky: ['#274b6d', '#6d7fa8', '#f0a868'], water: ['#2b7d8c', '#1a5468', '#0d3448'],
  },
];

export const WEATHERS = [
  { id: 'calm', name: 'Calm dusk', bite: 1.0, rare: 1.0, icon: '☾' },
  { id: 'breeze', name: 'Sea breeze', bite: 1.15, rare: 1.1, icon: '≋' },
  { id: 'rain', name: 'Soft rain', bite: 1.35, rare: 1.25, icon: '☂' },
  { id: 'mist', name: 'Harbour mist', bite: 0.85, rare: 1.6, icon: '≡' },
];

// rarity: 0 common, 1 uncommon, 2 rare, 3 legendary
// spots: weight per spot index; hours: [from,to] peak window (24h clock)
// fight: stamina multiplier, surge: how hard it runs, price: coins per kg
export const SPECIES = [
  { id: 'minnow', name: 'Copper Minnow', rarity: 0, kg: [0.1, 0.5], price: 14,
    body: '#c98a4b', belly: '#f2d8a8', fin: '#8a5a2e', pattern: 'plain',
    spots: [6, 1, 2], hours: [6, 20], fight: 0.5, surge: 0.4 },
  { id: 'perch', name: 'Reed Perch', rarity: 0, kg: [0.3, 1.4], price: 18,
    body: '#7fa653', belly: '#e8e4b8', fin: '#c96f3a', pattern: 'stripes',
    spots: [6, 1, 3], hours: [6, 18], fight: 0.7, surge: 0.6 },
  { id: 'dace', name: 'Silver Dace', rarity: 0, kg: [0.2, 0.9], price: 16,
    body: '#aebfd0', belly: '#eef4f8', fin: '#6d87a0', pattern: 'plain',
    spots: [4, 2, 5], hours: [7, 19], fight: 0.6, surge: 0.8 },
  { id: 'bream', name: 'Amber Bream', rarity: 1, kg: [0.8, 3.2], price: 24,
    body: '#c2a24d', belly: '#f0e0ae', fin: '#7a6428', pattern: 'scales',
    spots: [5, 2, 2], hours: [8, 17], fight: 0.9, surge: 0.5 },
  { id: 'pike', name: 'Lantern Pike', rarity: 1, kg: [1.2, 5.5], price: 30,
    body: '#4d7a5e', belly: '#d8e4c0', fin: '#2e4d3a', pattern: 'spots',
    spots: [4, 3, 4], hours: [6, 10], fight: 1.3, surge: 1.2 },
  { id: 'cod', name: 'Duskwater Cod', rarity: 1, kg: [1.5, 6.0], price: 28,
    body: '#8a7a5e', belly: '#e4dcc4', fin: '#5e5240', pattern: 'mottle',
    spots: [1, 6, 3], hours: [16, 22], fight: 1.1, surge: 0.7 },
  { id: 'eel', name: 'Velvet Eel', rarity: 2, kg: [0.6, 2.8], price: 52,
    body: '#4a3d66', belly: '#9a8ab8', fin: '#2c2440', pattern: 'plain', long: true,
    spots: [2, 6, 1], hours: [18, 23], fight: 1.2, surge: 1.0 },
  { id: 'trout', name: 'Ember Trout', rarity: 2, kg: [0.9, 4.2], price: 58,
    body: '#b85c3d', belly: '#f4d9b0', fin: '#7a3620', pattern: 'spots',
    spots: [3, 2, 6], hours: [6, 9], fight: 1.4, surge: 1.3 },
  { id: 'sturgeon', name: 'Harbour Sturgeon', rarity: 2, kg: [4, 14], price: 46,
    body: '#6d7684', belly: '#c8ccd2', fin: '#454c58', pattern: 'plates',
    spots: [1, 5, 3], hours: [15, 21], fight: 1.8, surge: 0.9 },
  { id: 'koi', name: 'Moonveil Koi', rarity: 3, kg: [1.0, 3.6], price: 140,
    body: '#e8e2d4', belly: '#faf6ea', fin: '#c94f3d', pattern: 'patch',
    spots: [3, 3, 1], hours: [19, 22], fight: 1.2, surge: 1.1 },
  { id: 'marlin', name: 'Gullrock Marlin', rarity: 3, kg: [6, 22], price: 95,
    body: '#2e5a8c', belly: '#cfe2f0', fin: '#1c3a5e', pattern: 'stripes', bill: true,
    spots: [0, 2, 6], hours: [10, 16], fight: 2.2, surge: 1.7 },
  { id: 'leviathan', name: 'Old Lanternjaw', rarity: 3, kg: [9, 30], price: 120,
    body: '#24384d', belly: '#7a94a8', fin: '#14242f', pattern: 'glow',
    spots: [0, 6, 1], hours: [19, 23], fight: 2.6, surge: 1.5 },
];

export const RARITY_NAMES = ['Common', 'Uncommon', 'Rare', 'Legendary'];
export const RARITY_COLORS = ['#b8c4cc', '#7fd08c', '#6db8f0', '#f0b84d'];

// Gear tiers. Index 0 is what you start the first morning with.
export const RODS = [
  { name: 'Cane Rod', cost: 0, cast: 1.0, reel: 1.0, blurb: 'Bent cane and hope.' },
  { name: 'Ashwood Rod', cost: 120, cast: 1.18, reel: 1.15, blurb: 'Casts farther, reels steadier.' },
  { name: 'Carbon Lantern Rod', cost: 340, cast: 1.38, reel: 1.35, blurb: 'Feather-light, harbour-proud.' },
  { name: 'Old Mariner’s Rod', cost: 800, cast: 1.6, reel: 1.6, blurb: 'It has seen things. It bends, never breaks.' },
];
export const LINES = [
  { name: 'Twine Line', cost: 0, strength: 1.0, blurb: 'Snaps if you bully it.' },
  { name: 'Braided Line', cost: 90, strength: 1.3, blurb: 'Forgives a hard surge.' },
  { name: 'Silksteel Line', cost: 260, strength: 1.65, blurb: 'Thin as thread, stubborn as wire.' },
  { name: 'Ghostline', cost: 620, strength: 2.1, blurb: 'The fish never see it. Neither do you.' },
];
export const LURES = [
  { name: 'Bread Crumb', cost: 0, bite: 1.0, rare: 1.0, blurb: 'The harbour classic.' },
  { name: 'Glow Grub', cost: 80, bite: 1.2, rare: 1.15, blurb: 'Pulses softly in dark water.' },
  { name: 'Ember Fly', cost: 220, bite: 1.35, rare: 1.35, blurb: 'Trout cannot leave it alone.' },
  { name: 'Moon Moth Lure', cost: 540, bite: 1.5, rare: 1.7, blurb: 'It flutters like something alive and lost.' },
];

export const DAY_START_HOUR = 6;
export const DAY_END_HOUR = 22;
export const CAST_MINUTES = 35; // each cast moves the harbour clock on

export function dayTarget(day) {
  return 420 + (day - 1) * 260;
}

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}
