// Lantern & Line — canvas rendering. Everything is drawn with paths:
// sky, water, boat, fisher, fish and the harbour ledger panels.

import { VIEW, SPOTS, SPECIES, RODS, LINES, LURES, RARITY_NAMES, RARITY_COLORS } from './config.js';
import { BOAT_X, metresToX } from './world.js';

const W = VIEW.width;
const H = VIEW.height;
const WL = VIEW.waterline;
const INK = '#f4ead2';
const DIM = '#c9bfa5';

function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function panel(ctx, x, y, w, h, alpha) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,22,36,' + (alpha == null ? 0.78 : alpha) + ')';
  ctx.strokeStyle = 'rgba(240,200,130,0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function text(ctx, s, x, y, size, color, align, weight, font) {
  ctx.save();
  ctx.fillStyle = color || INK;
  ctx.font = (weight || 600) + ' ' + size + 'px ' + (font || "'Segoe UI', system-ui, sans-serif");
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
  ctx.restore();
}

// ---------------------------------------------------------------- fish art
export function drawFish(ctx, sp, x, y, size, dir, opts) {
  const o = opts || {};
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * size, size);
  ctx.rotate(o.tilt || 0);
  const body = o.silhouette ? 'rgba(8,34,48,0.55)' : sp.body;
  const belly = o.silhouette ? 'rgba(8,34,48,0.55)' : sp.belly;
  const fin = o.silhouette ? 'rgba(8,34,48,0.55)' : sp.fin;

  if (sp.long) {
    // Velvet eel: a waving ribbon body.
    ctx.strokeStyle = body;
    ctx.lineWidth = 17;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i <= 20; i++) {
      const px = 52 - i * 5.4;
      const py = Math.sin(i * 0.62 + (o.wobble || 0)) * 9 * (i / 20);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.fillStyle = belly;
    ctx.beginPath(); ctx.ellipse(50, 2, 13, 8, 0, 0, 6.29); ctx.fill();
  } else {
    // Tail fin (forked).
    ctx.fillStyle = fin;
    ctx.beginPath();
    ctx.moveTo(-38, 0);
    ctx.lineTo(-62, -21); ctx.lineTo(-54, 0); ctx.lineTo(-62, 21);
    ctx.closePath(); ctx.fill();
    // Dorsal fin.
    ctx.beginPath();
    ctx.moveTo(-16, -15); ctx.quadraticCurveTo(2, -34, 20, -16);
    ctx.quadraticCurveTo(2, -11, -16, -15); ctx.fill();
    // Body.
    const grad = ctx.createLinearGradient(0, -20, 0, 20);
    grad.addColorStop(0, body);
    grad.addColorStop(0.62, body);
    grad.addColorStop(1, belly);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(56, 0);
    ctx.quadraticCurveTo(30, -23, -8, -19);
    ctx.quadraticCurveTo(-38, -14, -46, 0);
    ctx.quadraticCurveTo(-38, 14, -8, 19);
    ctx.quadraticCurveTo(30, 23, 56, 0);
    ctx.fill();
    if (!o.silhouette) drawPattern(ctx, sp);
    // Pectoral fin.
    ctx.fillStyle = fin;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.moveTo(18, 8); ctx.quadraticCurveTo(2, 26, -12, 24);
    ctx.quadraticCurveTo(4, 12, 18, 8); ctx.fill();
    ctx.globalAlpha = 1;
    if (sp.bill) {
      ctx.strokeStyle = fin;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(54, -2); ctx.lineTo(96, -7); ctx.stroke();
    }
  }
  if (!o.silhouette) {
    // Gill curve and eye.
    ctx.strokeStyle = 'rgba(0,0,0,0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(30, 0, 15, -1.1, 1.1); ctx.stroke();
    ctx.fillStyle = '#fff8ea';
    ctx.beginPath(); ctx.arc(40, -5, 5.2, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#14202c';
    ctx.beginPath(); ctx.arc(41.5, -5, 2.8, 0, 6.29); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath(); ctx.arc(42.5, -6.2, 1.1, 0, 6.29); ctx.fill();
    if (o.hooked) {
      ctx.strokeStyle = '#d8dde2';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(53, 4, 5, 0.4, 4.4); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawPattern(ctx, sp) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(56, 0);
  ctx.quadraticCurveTo(30, -23, -8, -19);
  ctx.quadraticCurveTo(-38, -14, -46, 0);
  ctx.quadraticCurveTo(-38, 14, -8, 19);
  ctx.quadraticCurveTo(30, 23, 56, 0);
  ctx.clip();
  if (sp.pattern === 'stripes') {
    ctx.fillStyle = 'rgba(20,34,30,0.38)';
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.translate(26 - i * 17, 0);
      ctx.rotate(0.22);
      ctx.fillRect(-4, -24, 8, 48);
      ctx.restore();
    }
  } else if (sp.pattern === 'spots') {
    ctx.fillStyle = 'rgba(30,20,16,0.45)';
    for (let i = 0; i < 26; i++) {
      ctx.beginPath();
      ctx.arc(-40 + hash(i * 3 + sp.id.length) * 88, -15 + hash(i * 7) * 30,
        1.6 + hash(i * 11) * 2.4, 0, 6.29);
      ctx.fill();
    }
  } else if (sp.pattern === 'scales' || sp.pattern === 'mottle') {
    ctx.strokeStyle = 'rgba(60,44,20,0.30)';
    ctx.lineWidth = 1.4;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 7; c++) {
        ctx.beginPath();
        ctx.arc(-36 + c * 13 + (r % 2) * 6, -13 + r * 9, 7, 0.15, 2.9);
        ctx.stroke();
      }
    }
  } else if (sp.pattern === 'plates') {
    ctx.fillStyle = 'rgba(30,36,44,0.5)';
    for (let i = 0; i < 6; i++) {
      const px = 30 - i * 14;
      ctx.beginPath();
      ctx.moveTo(px, -9); ctx.lineTo(px + 7, 0); ctx.lineTo(px, 9); ctx.lineTo(px - 7, 0);
      ctx.closePath(); ctx.fill();
    }
  } else if (sp.pattern === 'patch') {
    ctx.fillStyle = '#c94f3d';
    ctx.beginPath(); ctx.ellipse(12, -9, 19, 11, 0.4, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-24, 8, 14, 9, -0.3, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#2c2c34';
    ctx.beginPath(); ctx.ellipse(-4, 11, 10, 6, 0.2, 0, 6.29); ctx.fill();
  } else if (sp.pattern === 'glow') {
    for (let i = 0; i < 9; i++) {
      const px = 38 - i * 10;
      const g = ctx.createRadialGradient(px, 8, 0, px, 8, 9);
      g.addColorStop(0, 'rgba(255,214,120,0.95)');
      g.addColorStop(1, 'rgba(255,214,120,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(px, 8, 9, 0, 6.29); ctx.fill();
    }
  }
  ctx.restore();
}

// ------------------------------------------------------------- scenery
function drawSky(ctx, state, t) {
  const spot = SPOTS[state.spot];
  const g = ctx.createLinearGradient(0, 0, 0, WL);
  g.addColorStop(0, spot.sky[0]);
  g.addColorStop(0.58, spot.sky[1]);
  g.addColorStop(1, spot.sky[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, WL);

  // Stars fading toward the horizon.
  for (let i = 0; i < 90; i++) {
    const sx = hash(i * 13) * W;
    const sy = hash(i * 29) * 250;
    ctx.fillStyle = 'rgba(255,246,220,' + (0.75 - sy / 380) * (0.6 + 0.4 * Math.sin(t * 2 + i)) + ')';
    ctx.beginPath(); ctx.arc(sx, sy, hash(i * 7) * 1.5 + 0.4, 0, 6.29); ctx.fill();
  }
  // Low sun with a halo.
  const sunX = 905, sunY = WL - 58;
  const halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  halo.addColorStop(0, 'rgba(255,196,110,0.75)');
  halo.addColorStop(1, 'rgba(255,196,110,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = '#ffd9a0';
  ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#fff0d2';
  ctx.beginPath(); ctx.arc(sunX, sunY, 27, 0, 6.29); ctx.fill();

  // Clouds.
  ctx.fillStyle = 'rgba(46,40,76,0.55)';
  for (let i = 0; i < 7; i++) {
    const cx = ((hash(i * 17) * 1500 + t * (4 + i)) % 1500) - 120;
    const cy = 52 + hash(i * 23) * 150;
    const s = 0.7 + hash(i * 31) * 0.9;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 86 * s, 17 * s, 0, 0, 6.29);
    ctx.ellipse(cx + 52 * s, cy + 5, 60 * s, 13 * s, 0, 0, 6.29);
    ctx.ellipse(cx - 56 * s, cy + 6, 54 * s, 12 * s, 0, 0, 6.29);
    ctx.fill();
  }
  // Hill layers.
  hillLayer(ctx, 318, 46, 'rgba(38,44,78,0.75)', 3);
  hillLayer(ctx, 352, 34, 'rgba(26,36,62,0.92)', 7);
  drawLighthouse(ctx, t);
  // Gulls.
  ctx.strokeStyle = 'rgba(24,30,52,0.8)';
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 5; i++) {
    const gx = 180 + i * 190 + Math.sin(t * 0.4 + i * 2) * 26;
    const gy = 96 + hash(i * 41) * 90 + Math.sin(t * 1.7 + i) * 5;
    const flap = Math.sin(t * 6 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(gx - 13, gy + flap);
    ctx.quadraticCurveTo(gx - 4, gy - 5, gx, gy);
    ctx.quadraticCurveTo(gx + 4, gy - 5, gx + 13, gy + flap);
    ctx.stroke();
  }
}

function hillLayer(ctx, base, amp, color, seed) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, WL);
  for (let x = 0; x <= W; x += 32) {
    const y = base - Math.abs(Math.sin(x * 0.004 + seed)) * amp
      - Math.sin(x * 0.013 + seed * 2) * amp * 0.32;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, WL);
  ctx.closePath();
  ctx.fill();
}

function drawLighthouse(ctx, t) {
  const x = 1152, base = WL + 6;
  // Rock.
  ctx.fillStyle = '#1d2c40';
  ctx.beginPath();
  ctx.moveTo(x - 74, base); ctx.lineTo(x - 30, base - 42); ctx.lineTo(x + 8, base - 52);
  ctx.lineTo(x + 52, base - 30); ctx.lineTo(x + 84, base);
  ctx.closePath(); ctx.fill();
  // Beam sweeping the water.
  const ang = 2.65 + Math.sin(t * 0.35) * 0.35;
  const beam = ctx.createLinearGradient(x, base - 168, x + Math.cos(ang) * 520, base - 168 + Math.sin(ang) * 520);
  beam.addColorStop(0, 'rgba(255,226,160,0.34)');
  beam.addColorStop(1, 'rgba(255,226,160,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(x, base - 168);
  ctx.lineTo(x + Math.cos(ang - 0.07) * 540, base - 168 + Math.sin(ang - 0.07) * 540);
  ctx.lineTo(x + Math.cos(ang + 0.07) * 540, base - 168 + Math.sin(ang + 0.07) * 540);
  ctx.closePath(); ctx.fill();
  // Tower with bands.
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? '#e8ddc8' : '#b84a3d';
    const y0 = base - 44 - i * 24;
    const w0 = 30 - i * 2.4;
    ctx.fillRect(x - w0 / 2, y0 - 24, w0, 24);
  }
  ctx.fillStyle = '#22344c';
  ctx.fillRect(x - 13, base - 178, 26, 16);
  ctx.fillStyle = '#ffe9b0';
  ctx.fillRect(x - 8, base - 175, 16, 10);
  ctx.fillStyle = '#16233a';
  ctx.beginPath();
  ctx.moveTo(x - 16, base - 178); ctx.lineTo(x, base - 196); ctx.lineTo(x + 16, base - 178);
  ctx.closePath(); ctx.fill();
}

function drawWater(ctx, state, t) {
  const spot = SPOTS[state.spot];
  const g = ctx.createLinearGradient(0, WL, 0, H);
  g.addColorStop(0, spot.water[0]);
  g.addColorStop(0.35, spot.water[1]);
  g.addColorStop(1, spot.water[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, WL, W, H - WL);

  // Light rays slanting down.
  ctx.fillStyle = 'rgba(255,205,140,0.05)';
  for (let i = 0; i < 6; i++) {
    const rx = 560 + i * 120 + Math.sin(t * 0.5 + i) * 14;
    ctx.beginPath();
    ctx.moveTo(rx, WL); ctx.lineTo(rx + 44, WL);
    ctx.lineTo(rx - 60, H); ctx.lineTo(rx - 130, H);
    ctx.closePath(); ctx.fill();
  }
  // Sun glitter path.
  for (let i = 0; i < 46; i++) {
    const gy = WL + 8 + hash(i * 19) * 250;
    const spread = 26 + (gy - WL) * 0.55;
    const gx = 905 + (hash(i * 23 + Math.floor(t * 2)) - 0.5) * spread * 2;
    ctx.fillStyle = 'rgba(255,205,140,' + (0.34 - (gy - WL) / 900) + ')';
    ctx.fillRect(gx, gy, 12 + hash(i * 7) * 26, 2.2);
  }
  // Ambient fish shadows under the surface.
  for (const s of state.shadows) {
    drawFish(ctx, s.species, s.x, s.y + Math.sin(s.wobble) * 6,
      s.scale * 0.85, s.dir, { silhouette: true, wobble: s.wobble });
  }
  // Kelp and reeds.
  ctx.strokeStyle = 'rgba(24,80,66,0.75)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const kx = 30 + hash(i * 37) * 1220;
    const kh = 60 + hash(i * 43) * 110;
    ctx.beginPath();
    ctx.moveTo(kx, H);
    ctx.quadraticCurveTo(kx + Math.sin(t * 1.3 + i) * 16, H - kh * 0.6,
      kx + Math.sin(t * 1.3 + i + 1) * 22, H - kh);
    ctx.stroke();
  }
  // Surface waves.
  for (let row = 0; row < 5; row++) {
    const wy = WL + 4 + row * 26;
    ctx.strokeStyle = 'rgba(220,245,245,' + (0.30 - row * 0.045) + ')';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const y = wy + Math.sin(x * 0.02 + t * (1.6 + row * 0.3) + row * 2) * 3;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Splashes: rings and droplets.
  for (const sp of state.splashes) {
    const k = sp.t / 1.15;
    ctx.strokeStyle = 'rgba(235,250,250,' + (0.75 * (1 - k)) + ')';
    ctx.lineWidth = 2.4;
    for (let r = 0; r < 3; r++) {
      ctx.beginPath();
      ctx.ellipse(sp.x, sp.y + 8, (sp.big ? 66 : 34) * k + r * 13,
        ((sp.big ? 66 : 34) * k + r * 13) * 0.24, 0, 0, 6.29);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(240,252,252,' + (0.9 * (1 - k)) + ')';
    const drops = sp.big ? 22 : 10;
    for (let i = 0; i < drops; i++) {
      const a = hash(i * 13 + sp.x) * 6.28;
      const v = (sp.big ? 130 : 70) * (0.4 + hash(i * 7));
      const dx = Math.cos(a) * v * sp.t * 0.55;
      const dy = -Math.abs(Math.sin(a)) * v * sp.t + 190 * sp.t * sp.t;
      ctx.beginPath();
      ctx.arc(sp.x + dx, sp.y + dy, 2.4 - k * 1.2, 0, 6.29);
      ctx.fill();
    }
  }
  // Weather dressing.
  if (state.weatherInfo.id === 'rain') {
    ctx.strokeStyle = 'rgba(200,225,245,0.4)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 90; i++) {
      const rx = (hash(i * 31) * 1400 + t * 260) % 1400 - 60;
      const ry = (hash(i * 17) * 760 + t * 620) % 760;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 7, ry + 20); ctx.stroke();
    }
  } else if (state.weatherInfo.id === 'mist') {
    for (let i = 0; i < 4; i++) {
      const my = WL - 26 + i * 44;
      const mg = ctx.createLinearGradient(0, my - 22, 0, my + 22);
      mg.addColorStop(0, 'rgba(225,235,240,0)');
      mg.addColorStop(0.5, 'rgba(225,235,240,0.20)');
      mg.addColorStop(1, 'rgba(225,235,240,0)');
      ctx.fillStyle = mg;
      ctx.fillRect(0, my - 22, W, 44);
    }
  }
}

// ------------------------------------------------------------- boat & rod
export function rodTip(state) {
  const bend = state.phase === 'fight' && state.hooked
    ? state.hooked.tension / 100
    : state.phase === 'charge' ? state.power * 0.45 : 0.08;
  return {
    x: BOAT_X + 196 + bend * 66,
    y: 196 + bend * 92,
    bend,
    handle: { x: BOAT_X + 74, y: 306 },
  };
}

function drawBoat(ctx, state, t) {
  const bob = Math.sin(t * 1.25) * 4;
  const tilt = Math.sin(t * 0.9) * 0.012;
  ctx.save();
  ctx.translate(BOAT_X, WL + bob);
  ctx.rotate(tilt);
  // Reflection.
  ctx.fillStyle = 'rgba(10,30,44,0.4)';
  ctx.beginPath(); ctx.ellipse(6, 44, 168, 15, 0, 0, 6.29); ctx.fill();
  // Hull.
  const hull = ctx.createLinearGradient(0, -34, 0, 42);
  hull.addColorStop(0, '#8a5a34');
  hull.addColorStop(1, '#5a3a20');
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-158, -30);
  ctx.lineTo(158, -30);
  ctx.quadraticCurveTo(138, 30, 74, 42);
  ctx.lineTo(-84, 42);
  ctx.quadraticCurveTo(-142, 26, -158, -30);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(40,24,12,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-150 + i * 8, -12 + i * 16);
    ctx.quadraticCurveTo(0, 2 + i * 16, 150 - i * 10, -12 + i * 16);
    ctx.stroke();
  }
  ctx.fillStyle = '#a87444';
  ctx.fillRect(-164, -40, 332, 13);
  ctx.fillStyle = '#c98f56';
  ctx.fillRect(-164, -40, 332, 4);
  // Crates and creel of caught fish.
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(-132, -66, 44, 27);
  ctx.strokeStyle = 'rgba(40,24,12,0.6)';
  ctx.strokeRect(-132, -66, 44, 27);
  ctx.beginPath(); ctx.moveTo(-132, -66); ctx.lineTo(-88, -39);
  ctx.moveTo(-88, -66); ctx.lineTo(-132, -39); ctx.stroke();
  if (state.catchesToday.length) {
    const last = state.catchesToday[state.catchesToday.length - 1];
    drawFish(ctx, last.species, -108, -72, 0.5, 1, { tilt: -0.5 });
  }
  // Painted name plate, rope coil and a bait bucket on deck.
  ctx.fillStyle = 'rgba(246,230,196,0.92)';
  ctx.font = "700 13px 'Segoe UI', system-ui, sans-serif";
  ctx.textAlign = 'center';
  ctx.fillText('D U S K W A T E R', 18, 12);
  ctx.strokeStyle = 'rgba(214,178,116,0.9)';
  ctx.lineWidth = 3;
  for (let coil = 0; coil < 3; coil++) {
    ctx.beginPath();
    ctx.ellipse(-58, -34 + coil * 2, 17 - coil * 4, 5.5 - coil, 0, 0, 6.29);
    ctx.stroke();
  }
  ctx.fillStyle = '#3f6472';
  ctx.beginPath();
  ctx.moveTo(96, -40); ctx.lineTo(124, -40); ctx.lineTo(119, -14); ctx.lineTo(101, -14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(190,228,232,0.85)';
  ctx.beginPath(); ctx.ellipse(110, -40, 14, 3.6, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = 'rgba(20,36,44,0.7)';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(110, -40, 13, 3.3, 6.1); ctx.stroke();
  // Lantern pole at the stern.
  ctx.strokeStyle = '#4a3420';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-148, -38); ctx.lineTo(-156, -142); ctx.stroke();
  const glow = ctx.createRadialGradient(-156, -150, 2, -156, -150, 74);
  glow.addColorStop(0, 'rgba(255,214,130,0.85)');
  glow.addColorStop(1, 'rgba(255,214,130,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(-156, -150, 74, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(-166, -166, 20, 26);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(-162, -162, 12, 18);
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath(); ctx.arc(-156, -153, 4.5 + Math.sin(t * 9) * 0.7, 0, 6.29); ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,130,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(-156, -153, 30 + Math.sin(t * 3.2) * 3, 0, 6.29); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,214,130,0.16)';
  ctx.beginPath(); ctx.arc(-156, -153, 52 + Math.cos(t * 2.6) * 4, 0, 6.29); ctx.stroke();

  // The fisher: oilskin coat, hat, arms to the rod.
  const fx = 34, fy = -38;
  ctx.strokeStyle = '#2e3d55';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(fx - 4, fy); ctx.lineTo(fx + 30, fy + 4); ctx.stroke(); // leg
  ctx.fillStyle = '#c9542e'; // coat
  ctx.beginPath();
  ctx.moveTo(fx - 17, fy + 2);
  ctx.quadraticCurveTo(fx - 20, fy - 52, fx - 2, fy - 66);
  ctx.quadraticCurveTo(fx + 20, fy - 62, fx + 22, fy - 30);
  ctx.lineTo(fx + 18, fy + 2);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(fx - 17, fy - 16, 38, 6);
  // Wool scarf trailing in the harbour breeze.
  ctx.strokeStyle = '#2e7d74';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(fx - 2, fy - 62);
  ctx.quadraticCurveTo(fx - 26, fy - 58 + Math.sin(t * 4.4) * 4,
    fx - 40, fy - 44 + Math.cos(t * 3.8) * 5);
  ctx.stroke();
  ctx.fillStyle = '#37988c';
  ctx.beginPath(); ctx.ellipse(fx + 2, fy - 63, 12, 6, 0.15, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#e8b98d'; // head
  ctx.beginPath(); ctx.arc(fx + 3, fy - 78, 13, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#e0a83d'; // sou'wester hat
  ctx.beginPath(); ctx.ellipse(fx + 3, fy - 86, 21, 6, -0.08, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(fx + 3, fy - 87, 12, 3.14, 0); ctx.fill();
  // Arms reaching for the handle.
  const tip = rodTip(state);
  const hx = tip.handle.x - BOAT_X, hy = tip.handle.y - WL - bob;
  ctx.strokeStyle = '#c9542e';
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(fx + 12, fy - 52); ctx.lineTo(hx - 8, hy + 6); ctx.stroke();
  ctx.strokeStyle = '#a8431f';
  ctx.beginPath(); ctx.moveTo(fx + 8, fy - 44); ctx.lineTo(hx + 14, hy - 4); ctx.stroke();
  ctx.restore();

  // Rod (drawn unrotated so the line maths stays honest).
  const tip2 = rodTip(state);
  const lift = state.phase === 'charge' ? -state.power * 26 : 0;
  ctx.strokeStyle = '#3d2c1c';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(tip2.handle.x - 26, tip2.handle.y + 16);
  ctx.quadraticCurveTo(
    tip2.handle.x + 92, tip2.handle.y - 118 + lift,
    tip2.x, tip2.y + lift);
  ctx.stroke();
  ctx.strokeStyle = '#6d4c2a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(tip2.handle.x + 30, tip2.handle.y - 34);
  ctx.quadraticCurveTo(tip2.handle.x + 104, tip2.handle.y - 112 + lift, tip2.x, tip2.y + lift);
  ctx.stroke();
  // Reel.
  ctx.fillStyle = '#c9a24d';
  ctx.beginPath(); ctx.arc(tip2.handle.x + 16, tip2.handle.y + 4, 10, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#5a4a26';
  ctx.beginPath(); ctx.arc(tip2.handle.x + 16, tip2.handle.y + 4, 4.5, 0, 6.29); ctx.fill();
  return { x: tip2.x, y: tip2.y + lift };
}

function drawLine(ctx, state, t, tip) {
  let end = null;
  if (state.phase === 'cast' || state.phase === 'wait' || state.phase === 'bite') {
    if (state.bobber) end = { x: state.bobber.x, y: state.bobber.y };
  } else if (state.phase === 'fight' && state.hooked) {
    end = fightFishPos(state, t);
    end = { x: end.x - 52 * end.size, y: end.y };
  } else if (state.phase === 'aim' || state.phase === 'charge') {
    end = { x: tip.x + 6, y: tip.y + 58 + Math.sin(t * 2) * 4 };
  }
  if (!end) return;
  const tension = state.hooked ? state.hooked.tension / 100 : 0;
  const sag = state.phase === 'fight' ? 8 - tension * 6 : 46;
  ctx.strokeStyle = tension > 0.78 ? 'rgba(255,120,90,0.95)' : 'rgba(245,248,250,0.88)';
  ctx.lineWidth = state.phase === 'fight' ? 2.2 : 1.6;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + end.x) / 2, Math.max(tip.y, end.y) + sag, end.x, end.y);
  ctx.stroke();

  if (state.phase === 'wait' || state.phase === 'bite' || state.phase === 'cast') {
    const b = state.bobber;
    const dip = state.phase === 'bite' ? 9 : state.phase === 'wait' ? Math.sin(t * 3.2) * 3 : 0;
    ctx.fillStyle = '#e8e2d2';
    ctx.beginPath(); ctx.arc(b.x, b.y + dip, 8, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#c93d2e';
    ctx.beginPath(); ctx.arc(b.x, b.y + dip, 8, 3.14, 0); ctx.fill();
    ctx.fillStyle = '#f0b84d';
    ctx.fillRect(b.x - 1.6, b.y + dip - 17, 3.2, 10);
    if (state.phase === 'bite') {
      text(ctx, '!', b.x, b.y - 52 + Math.sin(t * 14) * 3, 44, '#ffd94d', 'center', 900);
    } else if (state.phase === 'wait' && state.nibbles > 0) {
      text(ctx, '…', b.x, b.y - 34, 26, 'rgba(255,244,214,0.9)', 'center', 900);
    }
  }
}

export function fightFishPos(state, t) {
  const h = state.hooked;
  const size = 1.02 + Math.min(1.38, h.kg * 0.088);
  const leapY = h.leap > 0 ? Math.sin(Math.min(1, h.leap) * Math.PI) * 118 : 0;
  return {
    x: metresToX(h.distance),
    y: WL + 26 + Math.sin(t * 3.1) * 7 - leapY,
    size,
    tilt: h.leap > 0 ? -0.55 + (1 - h.leap) * 0.9 : Math.sin(t * 4) * 0.12,
  };
}

// ---------------------------------------------------------------- HUD
function drawHud(ctx, state) {
  panel(ctx, 16, 14, 392, 74);
  text(ctx, 'Day ' + state.day + '  ·  ' + state.clockText + '  ·  ' + state.weatherInfo.icon + ' ' + state.weatherInfo.name,
    34, 38, 19, INK);
  text(ctx, state.spotInfo.name + '  ·  ' + state.spotInfo.depth, 34, 66, 16, '#f0c882');

  panel(ctx, W - 408, 14, 392, 74);
  text(ctx, '✦ ' + state.catchesToday.length + ' fish counted', W - 390, 38, 20, INK);
  text(ctx, state.coins + ' coins', W - 34, 38, 20, '#ffd94d', 'right');
  // Day target progress.
  const k = Math.min(1, state.dayWorth / state.target);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.roundRect(W - 390, 58, 356, 13, 6); ctx.fill();
  ctx.fillStyle = k >= 1 ? '#7fd08c' : '#f0b84d';
  if (k > 0) { ctx.beginPath(); ctx.roundRect(W - 390, 58, 356 * k, 13, 6); ctx.fill(); }
  text(ctx, 'today ' + state.dayWorth + ' / ' + state.target + ' coins', W - 390, 64.5, 12.5, '#16233a');
}

function drawLedger(ctx, state) {
  const rows = state.catchesToday.slice(-4);
  const hgt = 64 + Math.max(1, rows.length) * 25;
  panel(ctx, 16, H - 56 - hgt, 348, hgt);
  text(ctx, 'Today’s ledger — ' + state.catchesToday.length + ' fish · ' + state.dayWorth + ' coins',
    32, H - 56 - hgt + 24, 16.5, '#f0c882');
  if (!rows.length) {
    text(ctx, 'Nothing landed yet. The harbour is watching.', 32, H - 56 - hgt + 54, 14.5, DIM);
  }
  rows.forEach((c, i) => {
    const y = H - 56 - hgt + 54 + i * 25;
    drawFish(ctx, c.species, 52, y, 0.34, 1, {});
    text(ctx, c.species.name, 84, y, 15, INK);
    text(ctx, c.kg.toFixed(1) + ' kg · ' + c.value + 'c', 348, y, 15, '#ffd94d', 'right');
  });
}

function drawBottomBar(ctx, state) {
  panel(ctx, 16, H - 46, W - 32, 34, 0.62);
  SPOTS.forEach((s, i) => {
    const x = 30 + i * 252;
    if (i === state.spot) {
      ctx.fillStyle = 'rgba(240,184,77,0.28)';
      ctx.beginPath(); ctx.roundRect(x - 8, H - 42, 240, 26, 8); ctx.fill();
    }
    text(ctx, (i + 1) + ' ' + s.name, x, H - 29, 15, i === state.spot ? '#ffd94d' : DIM);
  });
  text(ctx, 'SPACE/click cast & reel · ←→ lean · B shop · L logbook · M mute',
    W - 30, H - 29, 14.5, DIM, 'right');
}

function drawFightMeters(ctx, state) {
  const h = state.hooked;
  panel(ctx, 404, 14, 472, 96);
  text(ctx, h.species.name + '  ·  ' + h.kg.toFixed(1) + ' kg  ·  ' + h.distance.toFixed(1) + ' m out',
    640, 36, 18, RARITY_COLORS[h.species.rarity], 'center');
  // Tension bar with danger zone.
  text(ctx, 'LINE TENSION', 428, 62, 12, DIM);
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.beginPath(); ctx.roundRect(428, 72, 424, 14, 7); ctx.fill();
  const grad = ctx.createLinearGradient(428, 0, 852, 0);
  grad.addColorStop(0, '#7fd08c'); grad.addColorStop(0.62, '#f0b84d'); grad.addColorStop(1, '#e84d3d');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(428, 72, 424 * Math.min(1, h.tension / 100), 14, 7); ctx.fill();
  ctx.fillStyle = 'rgba(232,77,61,0.5)';
  ctx.fillRect(428 + 424 * 0.86, 72, 424 * 0.14, 14);
  // Fish stamina.
  text(ctx, 'FISH STRENGTH', 428, 98, 12, DIM);
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.beginPath(); ctx.roundRect(556, 91, 296, 12, 6); ctx.fill();
  ctx.fillStyle = '#6db8f0';
  const sk = Math.max(0, h.stamina / h.maxStamina);
  if (sk > 0) { ctx.beginPath(); ctx.roundRect(556, 91, 296 * sk, 12, 6); ctx.fill(); }
  if (h.state === 'surge') {
    text(ctx, '⚠ SURGE — EASE OFF ' + (h.dir < 0 ? '◀◀' : '▶▶'), 640, 132, 21, '#ff8a6d', 'center', 900);
  } else if (h.state === 'telegraph') {
    text(ctx, '…it gathers itself…', 640, 132, 17, '#f0c882', 'center', 700);
  }
}

function drawMessage(ctx, state) {
  if (!state.message) return;
  ctx.save();
  ctx.font = "600 18px 'Segoe UI', system-ui, sans-serif";
  const w = ctx.measureText(state.message).width + 44;
  panel(ctx, (W - w) / 2, 118, w, 38, 0.66);
  text(ctx, state.message, W / 2, 137, 18, INK, 'center');
  ctx.restore();
}

function drawAimAndPower(ctx, state, t) {
  if (state.phase === 'aim') {
    // Dotted preview arc.
    ctx.fillStyle = 'rgba(255,240,200,0.75)';
    for (let i = 1; i <= 9; i++) {
      const k = i / 10;
      const x = BOAT_X + 92 + k * 430;
      const y = 268 + (WL + 12 - 268) * k - Math.sin(k * Math.PI) * 150;
      ctx.beginPath(); ctx.arc(x, y, 3.4 - k * 1.2, 0, 6.29); ctx.fill();
    }
    text(ctx, 'hold to charge the cast', BOAT_X + 300, 150, 16, 'rgba(255,240,200,0.9)', 'center', 700);
  }
  if (state.phase === 'charge') {
    panel(ctx, 490, 560, 300, 54);
    text(ctx, 'CAST POWER', 640, 578, 13, DIM, 'center');
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.beginPath(); ctx.roundRect(512, 590, 256, 14, 7); ctx.fill();
    const grad = ctx.createLinearGradient(512, 0, 768, 0);
    grad.addColorStop(0, '#7fd08c'); grad.addColorStop(1, '#f0b84d');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.roundRect(512, 590, 256 * state.power, 14, 7); ctx.fill();
  }
}

function drawCaughtCard(ctx, state, t) {
  const c = state.lastCatch;
  if (!c) return;
  const pop = Math.min(1, state.phaseT * 3.2);
  const x = 700, y = 150, w = 430, h = 300;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.scale(0.86 + pop * 0.14, 0.86 + pop * 0.14);
  ctx.translate(-(x + w / 2), -(y + h / 2));
  panel(ctx, x, y, w, h, 0.9);
  text(ctx, 'CATCH #' + state.catchesToday.length + ' COUNTED ✓', x + w / 2, y + 34, 17, '#7fd08c', 'center', 900);
  drawFish(ctx, c.species, x + w / 2, y + 118, 2.1, -1,
    { tilt: Math.sin(t * 5) * 0.07, wobble: t * 3 });
  text(ctx, c.species.name, x + w / 2, y + 196, 30, INK, 'center', 800, 'Georgia, serif');
  text(ctx, RARITY_NAMES[c.species.rarity] + '  ·  ' + c.kg.toFixed(2) + ' kg  ·  ' + c.spot,
    x + w / 2, y + 228, 16, RARITY_COLORS[c.species.rarity], 'center');
  text(ctx, '+ ' + c.value + ' coins   ·   today: ' + state.dayWorth + ' coins',
    x + w / 2, y + 258, 18, '#ffd94d', 'center', 800);
  text(ctx, 'SPACE / click to cast again', x + w / 2, y + 284, 14, DIM, 'center');
  ctx.restore();
}

// ------------------------------------------------------------- overlays
export function shopButtons() {
  return [
    { kind: 'rod', x: 196, y: 500, w: 252, h: 46 },
    { kind: 'line', x: 514, y: 500, w: 252, h: 46 },
    { kind: 'lure', x: 832, y: 500, w: 252, h: 46 },
  ];
}

function drawShop(ctx, state, ui) {
  ctx.fillStyle = 'rgba(6,14,26,0.55)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 156, 84, 968, 512, 0.94);
  text(ctx, 'The Lantern Chandlery', 640, 126, 32, INK, 'center', 800, 'Georgia, serif');
  text(ctx, 'Gear changes the cast, the fight and the fish.   You hold ' + state.coins + ' coins · today’s catch is worth ' + state.dayWorth + ' coins.',
    640, 158, 16, DIM, 'center');
  const cols = [
    { kind: 'rod', title: 'ROD — cast & reel', table: RODS, icon: '✦' },
    { kind: 'line', title: 'LINE — tension held', table: LINES, icon: '✦' },
    { kind: 'lure', title: 'LURE — bites & rarity', table: LURES, icon: '✦' },
  ];
  cols.forEach((col, ci) => {
    const x = 196 + ci * 318;
    text(ctx, col.icon + ' ' + col.title, x + 126, 196, 16, '#f0c882', 'center', 800);
    col.table.forEach((item, ti) => {
      const y = 220 + ti * 66;
      const owned = ti <= state.gear[col.kind];
      const current = ti === state.gear[col.kind];
      ctx.fillStyle = current ? 'rgba(240,184,77,0.22)' : 'rgba(255,255,255,0.06)';
      ctx.beginPath(); ctx.roundRect(x, y, 252, 58, 10); ctx.fill();
      if (current) {
        ctx.strokeStyle = 'rgba(240,184,77,0.8)';
        ctx.stroke();
      }
      text(ctx, item.name, x + 14, y + 19, 16.5, owned ? INK : DIM);
      text(ctx, item.blurb, x + 14, y + 41, 12.5, DIM);
      text(ctx, current ? 'EQUIPPED' : owned ? 'owned' : item.cost + 'c',
        x + 238, y + 19, 13, current ? '#ffd94d' : '#ffd94d', 'right', 800);
    });
  });
  for (const b of shopButtons()) {
    const table = { rod: RODS, line: LINES, lure: LURES }[b.kind];
    const tier = state.gear[b.kind];
    const maxed = tier >= table.length - 1;
    const afford = !maxed && state.coins >= table[tier + 1].cost;
    ctx.fillStyle = afford ? '#c9542e' : 'rgba(255,255,255,0.12)';
    ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 10); ctx.fill();
    text(ctx, maxed ? 'Best owned ✓' : 'Buy next tier — ' + table[tier + 1].cost + ' coins',
      b.x + b.w / 2, b.y + b.h / 2, 15.5, afford ? '#fff6e6' : DIM, 'center', 800);
  }
  if (ui && ui.shopMsg) text(ctx, ui.shopMsg, 640, 562, 15, '#ff9a7d', 'center', 700);
  else text(ctx, 'B / ESC to return to the water', 640, 562, 14.5, DIM, 'center');
}

function drawLogbook(ctx, state) {
  ctx.fillStyle = 'rgba(6,14,26,0.55)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 96, 64, 1088, 560, 0.94);
  text(ctx, 'The Duskwater Logbook', 640, 102, 32, INK, 'center', 800, 'Georgia, serif');
  const known = SPECIES.filter((s) => state.logbook[s.id]).length;
  text(ctx, known + ' of ' + SPECIES.length + ' species landed · ' + state.totalCatches
    + ' fish all told · today: ' + state.catchesToday.length + ' fish worth ' + state.dayWorth + ' coins',
    640, 134, 16, DIM, 'center');
  SPECIES.forEach((sp, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 132 + col * 356, y = 162 + row * 104;
    const log = state.logbook[sp.id];
    ctx.fillStyle = log ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.03)';
    ctx.beginPath(); ctx.roundRect(x, y, 332, 92, 10); ctx.fill();
    drawFish(ctx, sp, x + 74, y + 46, 0.92, 1, log ? {} : { silhouette: true });
    text(ctx, log ? sp.name : '??? — not yet landed', x + 148, y + 26, 17,
      log ? INK : DIM);
    text(ctx, RARITY_NAMES[sp.rarity], x + 148, y + 50, 13.5, RARITY_COLORS[sp.rarity], 'left', 800);
    text(ctx, log ? '×' + log.count + ' · best ' + log.best.toFixed(1) + ' kg'
      : 'try ' + SPOTS[sp.spots.indexOf(Math.max(...sp.spots))].name,
      x + 148, y + 72, 13.5, DIM);
  });
  text(ctx, 'L / ESC to return to the water', 640, 600, 14.5, DIM, 'center');
}

function drawTitle(ctx, state, t) {
  ctx.fillStyle = 'rgba(6,14,30,0.38)';
  ctx.fillRect(0, 0, W, H);
  text(ctx, '✦ LANTERN & LINE ✦', 640, 148, 64, '#ffe9b8', 'center', 800, 'Georgia, serif');
  text(ctx, 'The Duskwater Ledger — one boat, three waters, a day that must pay.',
    640, 196, 20, INK, 'center', 600, 'Georgia, serif');
  panel(ctx, 340, 238, 600, 252, 0.82);
  const lines = [
    '✦  Hold SPACE / mouse to charge, release to cast far.',
    '✦  Watch the bobber. Strike the instant it plunges!',
    '✦  Hold to reel, ease off in the SURGE, lean ← → with the fish.',
    '✦  Every catch is counted in the ledger. Beat the day target.',
    '✦  Spend coins at the chandlery (B); fill the logbook (L).',
    '✦  Spot, hour and weather decide what bites. Choose well.',
  ];
  lines.forEach((s, i) => text(ctx, s, 386, 276 + i * 36, 17.5, INK));
  const pulse = 0.72 + Math.sin(t * 3.4) * 0.28;
  ctx.save();
  ctx.globalAlpha = pulse;
  text(ctx, '— click or press SPACE to cast off —', 640, 548, 22, '#ffd94d', 'center', 800);
  ctx.restore();
}

function drawDayEnd(ctx, state) {
  ctx.fillStyle = 'rgba(6,14,26,0.6)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 340, 110, 600, 470, 0.94);
  const met = state.dayWorth >= state.target;
  text(ctx, 'Day ' + state.day + ' — the ledger closes', 640, 156, 30, INK, 'center', 800, 'Georgia, serif');
  text(ctx, state.catchesToday.length + ' fish counted · ' + state.dayWorth + ' coins earned · target '
    + state.target, 640, 194, 17, met ? '#7fd08c' : '#ff9a7d', 'center', 800);
  text(ctx, met ? 'The harbour nods. Tomorrow asks a little more.'
    : 'Short of the mark — new gear, a new spot, an earlier start.',
    640, 224, 15.5, DIM, 'center');
  state.catchesToday.slice(-8).forEach((c, i) => {
    const y = 262 + i * 32;
    drawFish(ctx, c.species, 440, y, 0.42, 1, {});
    text(ctx, c.species.name, 486, y, 16, INK);
    text(ctx, c.kg.toFixed(1) + ' kg · ' + c.value + 'c', 844, y, 16, '#ffd94d', 'right');
  });
  text(ctx, 'SPACE for day ' + (state.day + 1) + ' — weather turns, target rises', 640, 548, 17, '#ffd94d', 'center', 800);
}

// ------------------------------------------------- v2 atmosphere layer
// Pure dressing: harbour lights, fireflies, foam, reflections, splash
// spray and foreground reeds. Deterministic in t; no state is touched.
function drawHarbourGlow(ctx, state, t) {
  // A crescent moon riding above the far shore.
  ctx.fillStyle = 'rgba(246,238,214,0.92)';
  ctx.beginPath();
  ctx.arc(648, 152, 17, 0, 6.29);
  ctx.arc(661, 144, 14.5, 0, 6.29);
  ctx.fill('evenodd');
  // Village windows strung along the dark shoreline, each with a
  // shimmering reflection dash on the water below it.
  for (let i = 0; i < 34; i++) {
    const wx = 24 + hash(i * 53 + 9) * (W - 48);
    const wy = WL - 14 - hash(i * 61) * 34;
    const warm = 0.45 + 0.4 * Math.sin(t * 1.4 + i * 2.3);
    ctx.fillStyle = 'rgba(255,196,110,' + Math.max(0.12, warm) + ')';
    ctx.fillRect(wx, wy, 3.4, 2.6);
    ctx.fillStyle = 'rgba(255,196,110,' + Math.max(0.05, warm * 0.4) + ')';
    const drift = Math.sin(t * 2.1 + i) * 3;
    ctx.fillRect(wx + drift - 2, WL + 10 + hash(i * 71) * 46, 8, 1.8);
  }
  // Fireflies drifting over the reeds near the lantern.
  for (let i = 0; i < 26; i++) {
    const fx = 60 + hash(i * 37 + 4) * 520 + Math.sin(t * 0.7 + i * 1.9) * 22;
    const fy = WL - 46 - hash(i * 43) * 120 + Math.cos(t * 0.9 + i * 2.7) * 13;
    const pulse = 0.25 + 0.65 * Math.max(0, Math.sin(t * 2.2 + i * 3.1));
    ctx.fillStyle = 'rgba(255,226,150,' + pulse + ')';
    ctx.beginPath(); ctx.arc(fx, fy, 1.9, 0, 6.29); ctx.fill();
    ctx.fillStyle = 'rgba(255,226,150,' + pulse * 0.22 + ')';
    ctx.beginPath(); ctx.arc(fx, fy, 5.5, 0, 6.29); ctx.fill();
  }
}

function drawFoamAndReflections(ctx, state, t) {
  // Lantern light spilling in a broken golden column under the stern.
  const lx = BOAT_X - 156;
  for (let i = 0; i < 30; i++) {
    const ry = WL + 12 + i * 7.5;
    const widen = 8 + i * 1.7;
    const sway = Math.sin(t * 2.4 + i * 1.3) * (3 + i * 0.35);
    ctx.fillStyle = 'rgba(255,205,120,' + Math.max(0.03, 0.34 - i * 0.011) + ')';
    ctx.fillRect(lx + sway - widen / 2, ry, widen, 2.4);
  }
  // Hull wake: soft foam arcs breathing out from the waterline.
  ctx.lineCap = 'round';
  for (let ring = 0; ring < 4; ring++) {
    const phase = (t * 0.35 + ring * 0.25) % 1;
    ctx.strokeStyle = 'rgba(225,246,244,' + 0.34 * (1 - phase) + ')';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(BOAT_X + 6, WL + 34, 150 + phase * 86, 13 + phase * 9, 0, 0.15, 2.99);
    ctx.stroke();
  }
  // Wind-combed foam streaks scattered across the surface.
  for (let i = 0; i < 42; i++) {
    const sx = hash(i * 83 + Math.floor(t * 0.6)) * W;
    const sy = WL + 18 + hash(i * 89) * 210;
    const len = 14 + hash(i * 97) * 44;
    ctx.strokeStyle = 'rgba(215,242,240,' + (0.10 + hash(i * 101) * 0.16) + ')';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(sx + len / 2, sy - 3, sx + len, sy);
    ctx.stroke();
  }
}

function drawLeapSpray(ctx, pos, leap, t) {
  // Crown splash where the fish left the water, plus droplets
  // sheeting off its flank while it hangs in the air.
  const baseY = WL + 30;
  ctx.strokeStyle = 'rgba(238,252,250,0.8)';
  ctx.lineWidth = 2.6;
  for (let ring = 0; ring < 3; ring++) {
    ctx.beginPath();
    ctx.ellipse(pos.x - 26, baseY, 44 + ring * 26, 9 + ring * 5, 0, 0, 6.29);
    ctx.stroke();
  }
  for (let i = 0; i < 46; i++) {
    const seed = hash(i * 113 + 7);
    const spread = (seed - 0.5) * 190;
    const rise = Math.sin(Math.min(1, leap) * Math.PI) * (54 + hash(i * 127) * 96);
    const dx = pos.x - 30 + spread;
    const dy = baseY - rise * (0.35 + hash(i * 131) * 0.75);
    ctx.fillStyle = 'rgba(242,253,252,' + (0.35 + seed * 0.6) + ')';
    ctx.beginPath(); ctx.arc(dx, dy, 1.4 + seed * 2.3, 0, 6.29); ctx.fill();
  }
  for (let i = 0; i < 18; i++) {
    const trail = i / 18;
    const tx = pos.x + 30 + trail * 130;
    const ty = pos.y + 26 + trail * trail * 120 + Math.sin(t * 7 + i) * 3;
    ctx.fillStyle = 'rgba(235,250,248,' + 0.75 * (1 - trail) + ')';
    ctx.beginPath(); ctx.arc(tx, ty, 2.6 - trail * 1.5, 0, 6.29); ctx.fill();
  }
}

function drawForegroundReeds(ctx, t) {
  // Near-shore reed silhouettes framing the bottom corners.
  const clumps = [18, 64, 112, W - 128, W - 76, W - 26];
  ctx.lineCap = 'round';
  clumps.forEach((baseX, c) => {
    for (let i = 0; i < 7; i++) {
      const x = baseX + (hash(c * 31 + i * 7) - 0.5) * 34;
      const height = 92 + hash(c * 41 + i * 11) * 118;
      const lean = Math.sin(t * 1.1 + c + i) * 7 + (x < W / 2 ? 9 : -9);
      ctx.strokeStyle = 'rgba(9,26,30,0.88)';
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(x, H + 6);
      ctx.quadraticCurveTo(x + lean * 0.4, H - height * 0.62, x + lean, H - height);
      ctx.stroke();
      if (i % 3 === 0) {
        ctx.fillStyle = 'rgba(52,34,20,0.95)';
        ctx.beginPath();
        ctx.ellipse(x + lean, H - height - 12, 4.6, 15, lean * 0.01, 0, 6.29);
        ctx.fill();
      }
    }
  });
  // Gentle vignette so the lantern and the fish hold the eye.
  const vg = ctx.createRadialGradient(W / 2, H * 0.46, H * 0.42, W / 2, H * 0.52, W * 0.72);
  vg.addColorStop(0, 'rgba(4,10,20,0)');
  vg.addColorStop(1, 'rgba(4,10,20,0.38)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
}

// ---------------------------------------------------------------- scene
export function drawScene(ctx, state, t, ui) {
  const screen = (ui && ui.screen) || 'game';
  drawSky(ctx, state, t);
  drawHarbourGlow(ctx, state, t);
  drawWater(ctx, state, t);
  drawFoamAndReflections(ctx, state, t);
  const tip = drawBoat(ctx, state, t);
  drawLine(ctx, state, t, tip);

  if (state.phase === 'fight' && state.hooked) {
    const pos = fightFishPos(state, t);
    const flash = state.hooked.state === 'telegraph' && Math.sin(t * 18) > 0;
    if (state.hooked.leap > 0.12) drawLeapSpray(ctx, pos, state.hooked.leap, t);
    drawFish(ctx, state.hooked.species, pos.x, pos.y, pos.size, -1,
      { tilt: pos.tilt, hooked: true, wobble: t * 6 });
    if (flash) {
      ctx.strokeStyle = 'rgba(255,217,77,0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(pos.x, pos.y, 74 * pos.size, 0, 6.29); ctx.stroke();
    }
    if (state.hooked.leap > 0.25) {
      text(ctx, state.hooked.species.name + '!', pos.x, pos.y - 92, 19,
        RARITY_COLORS[state.hooked.species.rarity], 'center', 900);
    }
  }

  drawForegroundReeds(ctx, t);
  if (screen === 'title') { drawTitle(ctx, state, t); return; }
  drawHud(ctx, state);
  if (state.phase === 'fight' && state.hooked) drawFightMeters(ctx, state);
  else drawMessage(ctx, state);
  drawAimAndPower(ctx, state, t);
  drawLedger(ctx, state);
  drawBottomBar(ctx, state);
  if (state.phase === 'caught') drawCaughtCard(ctx, state, t);
  if (state.phase === 'dayend') drawDayEnd(ctx, state);
  if (screen === 'shop') drawShop(ctx, state, ui);
  if (screen === 'log') drawLogbook(ctx, state);
}
