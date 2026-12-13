// Lantern & Line — the harbour simulation. Pure logic, no DOM:
// the browser shell renders this state and the tests drive it headless.

import {
  SPECIES, SPOTS, WEATHERS, RODS, LINES, LURES,
  DAY_START_HOUR, DAY_END_HOUR, CAST_MINUTES, dayTarget,
} from './config.js';
import { Rng } from './random.js';

export const BOAT_X = 308;
export function metresToX(m) { return 372 + m * 21.5; }

export class Harbour {
  constructor(seed) {
    this.rng = new Rng(seed || 'lantern-1');
    this.day = 1;
    this.hour = 17.4; // first evening: the light is already kind
    this.spot = 1;    // Lantern Deep
    this.weather = 0;
    this.coins = 40;
    this.gear = { rod: 0, line: 0, lure: 0 };
    this.phase = 'aim'; // aim charge cast wait bite fight caught escaped dayend
    this.phaseT = 0;
    this.message = 'Hold SPACE or mouse to charge your cast.';
    this.aim = 0.62;        // cast angle, radians above horizontal
    this.power = 0;
    this.powerDir = 1;
    this.bobber = null;     // {x,y,vx,vy,dist}
    this.castDist = 0;
    this.biteIn = 0;
    this.nibbles = 0;
    this.biteWindow = 0;
    this.pending = null;    // fish that is about to bite
    this.hooked = null;     // the fight in progress
    this.lastCatch = null;
    this.catchesToday = [];
    this.dayWorth = 0;
    this.castsToday = 0;
    this.totalCatches = 0;
    this.logbook = {};      // speciesId -> {count, best}
    this.events = [];
    this.splashes = [];     // {x,y,t,big}
    this.shadows = [];
    for (let i = 0; i < 10; i++) this.shadows.push(this.makeShadow(true));
  }

  makeShadow(anywhere) {
    const sp = this.rng.pick(SPECIES);
    return {
      species: sp,
      x: anywhere ? this.rng.range(420, 1240) : (this.rng.chance(0.5) ? 380 : 1280),
      y: this.rng.range(452, 668),
      dir: this.rng.chance(0.5) ? 1 : -1,
      speed: this.rng.range(9, 30),
      scale: this.rng.range(0.45, 1.05),
      wobble: this.rng.range(0, 6.28),
    };
  }

  get spotInfo() { return SPOTS[this.spot]; }
  get weatherInfo() { return WEATHERS[this.weather]; }
  get rod() { return RODS[this.gear.rod]; }
  get line() { return LINES[this.gear.line]; }
  get lure() { return LURES[this.gear.lure]; }
  get target() { return dayTarget(this.day); }
  get clockText() {
    const h = Math.floor(this.hour);
    const m = Math.floor((this.hour - h) * 60);
    return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
  }

  emit(name) { this.events.push(name); }
  drainEvents() { const e = this.events; this.events = []; return e; }

  setSpot(i) {
    if (this.phase !== 'aim' || i === this.spot || i < 0 || i >= SPOTS.length) return false;
    this.spot = i;
    this.shadows = [];
    for (let k = 0; k < 10; k++) this.shadows.push(this.makeShadow(true));
    this.message = SPOTS[i].name + ' — ' + SPOTS[i].blurb;
    this.emit('splash');
    return true;
  }

  startCharge() {
    if (this.phase !== 'aim') return false;
    this.phase = 'charge';
    this.phaseT = 0;
    this.power = 0;
    this.powerDir = 1;
    this.message = 'Release to cast — farther water hides rarer fish.';
    return true;
  }

  releaseCast() {
    if (this.phase !== 'charge') return false;
    const reach = (7 + this.power * 30) * this.rod.cast * (0.72 + this.aim * 0.45);
    this.castDist = Math.min(38, reach);
    const tx = metresToX(this.castDist);
    this.bobber = { x: BOAT_X + 92, y: 268, tx, t: 0, flight: 0.85 + this.power * 0.5 };
    this.phase = 'cast';
    this.phaseT = 0;
    this.castsToday++;
    this.hour += CAST_MINUTES / 60;
    this.message = 'Cast away — ' + this.castDist.toFixed(0) + ' m into ' + this.spotInfo.name + '.';
    this.emit('cast');
    return true;
  }

  // Which fish is down there? Spot, hour, weather, lure and cast depth
  // all lean on the weights, so where and when you fish matters.
  rollSpecies() {
    const depthBoost = 0.55 + this.castDist / 26; // far casts reach the rare ones
    const entries = SPECIES.map((sp) => {
      let w = sp.spots[this.spot] * 10;
      const [from, to] = sp.hours;
      const inHours = this.hour >= from && this.hour <= to;
      w *= inHours ? 2.1 : 0.32;
      w *= Math.pow(depthBoost, sp.rarity);
      w *= Math.pow(this.weatherInfo.rare * this.lure.rare, sp.rarity);
      w *= [1, 0.62, 0.3, 0.11][sp.rarity];
      return { item: sp, weight: w };
    });
    const species = this.rng.weighted(entries);
    const kg = this.rng.range(species.kg[0], species.kg[1]);
    // Price grows slower than weight, so one monster cannot buy the shop.
    const value = Math.max(2, Math.round(
      species.price * Math.pow(kg, 0.72) * (1 + species.rarity * 0.22)));
    return { species, kg, value };
  }

  beginWait() {
    this.phase = 'wait';
    this.phaseT = 0;
    const pace = this.weatherInfo.bite * this.lure.bite;
    this.biteIn = this.rng.range(2.4, 6.4) / pace;
    this.nibbles = 0;
    this.pending = this.rollSpecies();
    this.message = 'Watch the bobber… ripples mean interest.';
    this.emit('plop');
    this.addSplash(this.bobber.x, 404, false);
  }

  addSplash(x, y, big) {
    this.splashes.push({ x, y, t: 0, big: !!big });
    if (this.splashes.length > 14) this.splashes.shift();
  }

  hook() {
    if (this.phase !== 'bite') return false;
    const quality = this.biteWindow > 0.55 ? 'perfect' : this.biteWindow > 0.28 ? 'good' : 'late';
    const p = this.pending;
    const stamina = p.species.fight * (55 + p.kg * 7);
    this.hooked = {
      species: p.species, kg: p.kg, value: p.value, quality,
      distance: this.castDist, startDistance: this.castDist,
      stamina, maxStamina: stamina,
      tension: quality === 'perfect' ? 12 : quality === 'good' ? 24 : 40,
      overT: 0, state: 'calm', stateT: this.rng.range(1.4, 2.4),
      dir: this.rng.chance(0.5) ? -1 : 1, leap: 0, reeling: false,
    };
    this.phase = 'fight';
    this.phaseT = 0;
    this.message = (quality === 'perfect' ? 'Perfect hook! ' : 'Hooked! ')
      + 'Hold to reel — ease off when it surges.';
    this.emit('hook');
    this.addSplash(metresToX(this.castDist), 404, true);
    return true;
  }

  landCatch() {
    const h = this.hooked;
    const entry = {
      species: h.species, kg: h.kg, value: h.value,
      hour: this.clockText, spot: this.spotInfo.name, quality: h.quality,
    };
    this.lastCatch = entry;
    this.catchesToday.push(entry);
    this.dayWorth += h.value;
    this.coins += h.value;
    this.totalCatches++;
    const log = this.logbook[h.species.id] || { count: 0, best: 0 };
    log.count++;
    log.best = Math.max(log.best, h.kg);
    this.logbook[h.species.id] = log;
    this.hooked = null;
    this.phase = 'caught';
    this.phaseT = 0;
    this.message = h.species.name + ' — ' + h.kg.toFixed(1) + ' kg, worth ' + h.value + ' coins.';
    this.emit('catch' + h.species.rarity);
    this.emit('coin');
    this.addSplash(BOAT_X + 130, 404, true);
  }

  loseFish(reason) {
    const name = this.hooked ? this.hooked.species.name : 'The fish';
    this.hooked = null;
    this.pending = null;
    this.phase = 'escaped';
    this.phaseT = 0;
    this.message = reason === 'snap'
      ? 'The line snapped! ' + name + ' is gone — a stronger line would hold.'
      : name + ' shook the hook and slipped away.';
    this.emit(reason === 'snap' ? 'snap' : 'splash');
  }

  dismiss() {
    if (this.phase !== 'caught' && this.phase !== 'escaped') return false;
    this.lastCatch = null;
    if (this.hour >= DAY_END_HOUR) {
      this.phase = 'dayend';
      this.message = 'The lanterns dim. The ledger closes for today.';
    } else {
      this.phase = 'aim';
      this.message = 'Cast again, change spot (1–3), shop (B) or logbook (L).';
    }
    this.phaseT = 0;
    return true;
  }

  nextDay() {
    if (this.phase !== 'dayend') return false;
    this.day++;
    this.hour = DAY_START_HOUR + 0.5;
    this.catchesToday = [];
    this.dayWorth = 0;
    this.castsToday = 0;
    this.weather = this.rng.int(0, WEATHERS.length - 1);
    this.phase = 'aim';
    this.phaseT = 0;
    this.message = 'Day ' + this.day + ' — ' + this.weatherInfo.name.toLowerCase()
      + '. Target: ' + this.target + ' coins by 22:00.';
    return true;
  }

  buy(kind) {
    const table = { rod: RODS, line: LINES, lure: LURES }[kind];
    if (!table) return { ok: false, why: 'unknown' };
    const tier = this.gear[kind];
    if (tier >= table.length - 1) return { ok: false, why: 'best owned' };
    const next = table[tier + 1];
    if (this.coins < next.cost) return { ok: false, why: 'need ' + next.cost + ' coins' };
    this.coins -= next.cost;
    this.gear[kind]++;
    this.emit('coin');
    return { ok: true, item: next };
  }

  update(dt, input) {
    const hold = !!(input && input.hold);
    const steer = (input && input.steer) || 0;
    this.phaseT += dt;

    for (const s of this.shadows) {
      s.x += s.dir * s.speed * dt;
      s.wobble += dt * 2.2;
      if (s.x < 360 || s.x > 1300) Object.assign(s, this.makeShadow(false));
    }
    for (const sp of this.splashes) sp.t += dt;
    this.splashes = this.splashes.filter((sp) => sp.t < 1.15);

    if (this.phase === 'charge') {
      this.power += this.powerDir * dt * 0.85;
      if (this.power >= 1) { this.power = 1; this.powerDir = -1; }
      if (this.power <= 0) { this.power = 0; this.powerDir = 1; }
    } else if (this.phase === 'cast' && this.bobber) {
      const b = this.bobber;
      b.t += dt / b.flight;
      const k = Math.min(1, b.t);
      b.x = BOAT_X + 92 + (b.tx - BOAT_X - 92) * k;
      b.y = 268 + (404 - 268) * k - Math.sin(k * Math.PI) * (90 + this.castDist * 3.2);
      if (k >= 1) { b.y = 404; this.beginWait(); }
    } else if (this.phase === 'wait') {
      this.biteIn -= dt;
      const nibbleAt = [0.62, 0.3];
      if (this.nibbles < 2 && this.biteIn < nibbleAt[this.nibbles] * 3) {
        this.nibbles++;
        this.emit('nibble');
        if (this.bobber) this.addSplash(this.bobber.x, 404, false);
      }
      if (this.biteIn <= 0) {
        this.phase = 'bite';
        this.phaseT = 0;
        this.biteWindow = 0.9;
        this.message = 'BITE! Strike now — SPACE or click!';
        this.emit('bite');
        if (this.bobber) this.addSplash(this.bobber.x, 404, true);
      }
    } else if (this.phase === 'bite') {
      this.biteWindow -= dt;
      if (this.biteWindow <= 0) this.loseFish('missed');
    } else if (this.phase === 'fight' && this.hooked) {
      this.updateFight(dt, hold, steer);
    }
  }

  updateFight(dt, hold, steer) {
    const h = this.hooked;
    h.reeling = hold;
    h.stateT -= dt;
    h.leap = Math.max(0, h.leap - dt * 1.6);

    if (h.stateT <= 0) {
      if (h.state === 'calm') {
        h.state = 'telegraph';
        h.stateT = 0.55;
        h.dir = this.rng.chance(0.5) ? -1 : 1;
        this.message = 'It is gathering itself — a surge is coming…';
      } else if (h.state === 'telegraph') {
        h.state = 'surge';
        h.stateT = this.rng.range(0.85, 1.35);
        h.leap = 1;
        this.message = 'SURGE! Ease off and lean ' + (h.dir < 0 ? 'LEFT ◀' : 'RIGHT ▶') + ' with it!';
        this.emit('surge');
        this.addSplash(metresToX(h.distance), 404, true);
      } else {
        h.state = 'calm';
        h.stateT = this.rng.range(1.5, 2.7) * (h.stamina <= 0 ? 1.8 : 1);
        this.message = h.stamina <= 0 ? 'It is tiring — reel it home!' : 'Steady… hold to reel.';
      }
    }

    const surging = h.state === 'surge';
    const tired = h.stamina <= 0;
    const steerMatch = steer === h.dir ? 0.55 : steer === -h.dir ? 1.45 : 1.0;

    if (hold) {
      const pull = this.rod.reel * (tired ? 3.4 : 2.05) * (1 - Math.min(0.45, h.kg / 46));
      h.distance -= pull * dt * (surging ? 0.25 : 1);
      const strain = (surging ? 58 * h.species.surge : 17) * steerMatch / this.line.strength;
      h.tension += strain * dt;
      h.stamina -= dt * (surging ? 4 : 11) * this.rod.reel;
      if (this.rng.chance(dt * 9)) this.emit('reel');
    } else {
      h.tension -= 34 * dt;
      h.stamina = Math.min(h.maxStamina, h.stamina + dt * 2.2);
      if (surging) h.distance += dt * 1.15 * h.species.surge;
    }
    if (surging && hold) h.distance += dt * 0.5 * h.species.surge;

    h.tension = Math.max(0, Math.min(112, h.tension));
    h.distance = Math.max(0, Math.min(40, h.distance));

    if (h.tension >= 100) {
      h.overT += dt;
      if (h.overT > 0.35) { this.loseFish('snap'); return; }
    } else {
      h.overT = Math.max(0, h.overT - dt * 2);
    }
    if (h.distance <= 2.1) this.landCatch();
  }

  // A simple autopilot used by the tests (and honest about its skill):
  // charges a strong cast, strikes on the bite, reels except in surges.
  autopilotStep(dt) {
    if (this.phase === 'aim') this.startCharge();
    else if (this.phase === 'charge' && this.power > 0.82) this.releaseCast();
    else if (this.phase === 'bite') this.hook();
    else if (this.phase === 'caught' || this.phase === 'escaped') this.dismiss();
    else if (this.phase === 'dayend') this.nextDay();
    const hold = this.phase === 'fight' && this.hooked.state !== 'surge'
      && this.hooked.tension < 82;
    const steer = this.phase === 'fight' ? this.hooked.dir : 0;
    this.update(dt, { hold, steer });
  }
}
