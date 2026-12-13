// Lantern & Line — browser shell: input, the frame loop, screen routing.
// All rules live in world.js; all drawing lives in render.js.

import { Harbour } from './world.js';
import { drawScene, shopButtons } from './render.js';
import { stageShot } from './shots.js';
import { HarbourAudio } from './audio.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = params.get('seed') || 'lantern-1';

const canvas = document.getElementById('sea');
const ctx = canvas.getContext('2d');
const state = new Harbour(seed);
const audio = new HarbourAudio();
const ui = { screen: shot ? 'game' : 'title', shopMsg: '' };

if (shot) {
  document.body.classList.add('shot');
  ui.screen = stageShot(state, shot);
}

// In shot mode the clock is frozen so screenshots replay byte for byte.
const FROZEN_T = 4.2;
let startMs = null;
let lastMs = null;
const keys = new Set();
let mouseHold = false;

function nowSeconds(ms) {
  if (shot) return FROZEN_T;
  if (startMs === null) startMs = ms;
  return (ms - startMs) / 1000;
}

function playEvents() {
  for (const e of state.drainEvents()) {
    if (e === 'cast') audio.castWhoosh();
    else if (e === 'plop') audio.plop();
    else if (e === 'nibble') audio.nibble();
    else if (e === 'bite') audio.bite();
    else if (e === 'hook') { audio.hookSet(); audio.splash(); }
    else if (e === 'reel') audio.reelClick();
    else if (e === 'surge') { audio.surge(); audio.splash(); }
    else if (e === 'snap') audio.lineSnap();
    else if (e === 'splash') audio.splash();
    else if (e === 'coin') audio.coin();
    else if (e.startsWith('catch')) audio.catchFanfare(Number(e.slice(5)) || 0);
  }
}

function pressAction() {
  audio.wake();
  if (ui.screen === 'title') { ui.screen = 'game'; return; }
  if (ui.screen !== 'game') return;
  if (state.phase === 'aim') state.startCharge();
  else if (state.phase === 'bite') state.hook();
  else if (state.phase === 'caught' || state.phase === 'escaped') state.dismiss();
  else if (state.phase === 'dayend') state.nextDay();
}

function releaseAction() {
  if (ui.screen !== 'game') return;
  if (state.phase === 'charge') state.releaseCast();
}

function steerInput() {
  let s = 0;
  if (keys.has('ArrowLeft') || keys.has('a')) s -= 1;
  if (keys.has('ArrowRight') || keys.has('d')) s += 1;
  return s;
}

function frame(ms) {
  const t = nowSeconds(ms);
  if (!shot) {
    const dt = lastMs === null ? 0.016 : Math.min(0.05, (ms - lastMs) / 1000);
    lastMs = ms;
    if (ui.screen === 'game') {
      const hold = mouseHold || keys.has(' ');
      state.update(dt, { hold, steer: steerInput() });
      playEvents();
    }
  }
  drawScene(ctx, state, t, ui);
  if (shot) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.addEventListener('keydown', (ev) => {
  const key = ev.key;
  if (key === ' ' || key.startsWith('Arrow')) ev.preventDefault();
  if (ev.repeat) return;
  keys.add(key === ' ' ? ' ' : key.toLowerCase());
  audio.wake();
  if (key === 'm' || key === 'M') {
    state.message = audio.toggleMute() ? 'Sound off.' : 'Sound on.';
    return;
  }
  if (key === 'b' || key === 'B') {
    ui.screen = ui.screen === 'shop' ? 'game' : 'shop';
    ui.shopMsg = '';
    return;
  }
  if (key === 'l' || key === 'L') {
    ui.screen = ui.screen === 'log' ? 'game' : 'log';
    return;
  }
  if (key === 'Escape') { ui.screen = 'game'; return; }
  if (ui.screen === 'game' && ['1', '2', '3'].includes(key)) {
    state.setSpot(Number(key) - 1);
    playEvents();
    return;
  }
  if (key === ' ' || key === 'Enter') pressAction();
});

window.addEventListener('keyup', (ev) => {
  keys.delete(ev.key === ' ' ? ' ' : ev.key.toLowerCase());
  if (ev.key === ' ') releaseAction();
});

function canvasPoint(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - rect.left) * (canvas.width / rect.width),
    y: (ev.clientY - rect.top) * (canvas.height / rect.height),
  };
}

canvas.addEventListener('pointerdown', (ev) => {
  audio.wake();
  const p = canvasPoint(ev);
  if (ui.screen === 'shop') {
    for (const b of shopButtons()) {
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
        const result = state.buy(b.kind);
        ui.shopMsg = result.ok
          ? result.item.name + ' is yours. The harbour approves.'
          : 'Not yet — ' + result.why + '.';
        playEvents();
        return;
      }
    }
    return;
  }
  if (ui.screen === 'log') { ui.screen = 'game'; return; }
  mouseHold = true;
  // Clicking a spot tab in the bottom bar changes water.
  if (p.y > 672 && state.phase === 'aim') {
    const idx = Math.floor((p.x - 22) / 252);
    if (idx >= 0 && idx <= 2 && p.x < 800) {
      state.setSpot(idx);
      mouseHold = false;
      playEvents();
      return;
    }
  }
  pressAction();
});

window.addEventListener('pointerup', () => {
  if (mouseHold) releaseAction();
  mouseHold = false;
});

// Aim follows the mouse height while waiting to cast.
canvas.addEventListener('pointermove', (ev) => {
  if (state.phase !== 'aim' && state.phase !== 'charge') return;
  const p = canvasPoint(ev);
  state.aim = Math.max(0.25, Math.min(1.05, 1.15 - p.y / 720));
});
