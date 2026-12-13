// Staged screenshot states: real game states, arranged deterministically
// so the cover shows the fight, the counted catch and the day's ledger.

import { speciesById } from './config.js';

function seedLedger(state) {
  const rows = [
    ['perch', 1.1, 19, '17:52'], ['cod', 3.4, 67, '18:27'],
    ['dace', 0.7, 12, '18:58'], ['bream', 2.2, 52, '19:24'],
    ['pike', 2.9, 79, '19:51'], ['trout', 1.8, 128, '20:16'],
    ['eel', 1.4, 95, '20:38'],
  ];
  state.catchesToday = rows.map(([id, kg, value, hour]) => ({
    species: speciesById(id), kg, value, hour,
    spot: 'Lantern Deep', quality: 'good',
  }));
  state.dayWorth = rows.reduce((sum, r) => sum + r[2], 0);
  state.coins = 386;
  state.totalCatches = 13;
  state.castsToday = 9;
  for (const c of state.catchesToday) {
    state.logbook[c.species.id] = { count: 1, best: c.kg };
  }
  state.logbook.minnow = { count: 3, best: 0.4 };
  state.logbook.sturgeon = { count: 1, best: 8.2 };
  state.gear = { rod: 1, line: 1, lure: 1 };
  state.day = 2;
  state.hour = 20.72;
}

function stageFight(state, speciesId, kg, value, distance, tension, leap, surge) {
  const species = speciesById(speciesId);
  state.phase = 'fight';
  state.castDist = 31;
  state.hooked = {
    species, kg, value, quality: 'perfect',
    distance, startDistance: 31,
    stamina: species.fight * 42, maxStamina: species.fight * 78,
    tension, overT: 0,
    state: surge ? 'surge' : 'calm', stateT: 2,
    dir: 1, leap, reeling: true,
  };
  state.message = '';
}

export function stageShot(state, shot) {
  seedLedger(state);
  if (shot === 'cover') {
    // The money frame: a legendary fish leaping on a bent line at dusk,
    // catch count and ledger in view, tension climbing.
    state.spot = 1;
    state.weather = 0;
    stageFight(state, 'leviathan', 14.6, 2104, 17.5, 68, 0.72, false);
  } else if (shot === 'fight') {
    state.spot = 2;
    state.weather = 2; // soft rain
    state.hour = 15.35;
    stageFight(state, 'marlin', 11.8, 1346, 12.5, 86, 0.55, true);
  } else if (shot === 'log') {
    state.spot = 0;
    state.weather = 1;
    state.phase = 'aim';
    state.message = 'Reedmere Shallows — warm reeds, quick bites.';
    return 'log';
  } else if (shot === 'shop') {
    state.spot = 1;
    state.weather = 3;
    state.phase = 'aim';
    state.message = 'Harbour mist — rare fish stir in it.';
    return 'shop';
  }
  return 'game';
}
