// The simulation: falling shards and rocks, the salvage drone, waves,
// combo scoring and lives. Pure state + step(); it knows nothing about
// the canvas, so the screenshot mode can drive it deterministically.
import { VIEW, PLAYER, FALL, KIND_ODDS, POINTS, COMBO_MAX, WAVE_CATCHES, ROCK_PENALTY } from './config.js';
import { makeRng, pickWeighted } from './random.js';

export const PHASE = { title: 'title', playing: 'playing', over: 'over' };

export function createWorld(seed) {
  const rng = makeRng(seed);
  const state = {
    phase: PHASE.title,
    score: 0,
    best: 0,
    lives: PLAYER.startLives,
    wave: 1,
    combo: 0,
    catches: 0,
    catchesThisWave: 0,
    time: 0,
    spawnIn: 0.6,
    grace: 0,
    shake: 0,
    playerX: VIEW.width / 2,
    targetX: null, // autopilot target (screenshot mode only)
    items: [], // {kind, x, y, speed, spin, size, drift}
    particles: [], // {x, y, vx, vy, life, maxLife, color, size}
    popups: [], // {x, y, text, life, color}
    events: [], // sound cues consumed by main.js: 'catch' | 'nova' | 'heart' | 'hit' | 'wave' | 'over'
    stars: [],
  };
  for (let i = 0; i < 110; i++) {
    state.stars.push({
      x: rng() * VIEW.width,
      y: rng() * VIEW.height,
      r: 0.6 + rng() * 1.8,
      tw: rng() * Math.PI * 2,
    });
  }
  return state;
}

function fallSpeed(state) {
  return Math.min(FALL.baseSpeed + (state.wave - 1) * FALL.speedPerWave, FALL.maxSpeed);
}

function spawnInterval(state) {
  return Math.max(FALL.baseSpawnSeconds - (state.wave - 1) * FALL.spawnStepPerWave, FALL.minSpawnSeconds);
}

function spawnItem(state, rng) {
  const kind = pickWeighted(rng, KIND_ODDS);
  const size = kind === 'rock' ? 30 + rng() * 14 : kind === 'nova' ? 26 : kind === 'heart' ? 24 : 20 + rng() * 8;
  state.items.push({
    kind,
    x: 40 + rng() * (VIEW.width - 80),
    y: -40,
    speed: fallSpeed(state) * (0.85 + rng() * 0.4),
    spin: (rng() - 0.5) * 3,
    angle: rng() * Math.PI * 2,
    size,
    drift: (rng() - 0.5) * 40,
  });
}

function burst(state, x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 60 + Math.random() * 220;
    state.particles.push({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 60,
      life: 0.5 + Math.random() * 0.4,
      maxLife: 0.9,
      color,
      size: 2 + Math.random() * 4,
    });
  }
}

function addPopup(state, x, y, text, color) {
  state.popups.push({ x, y, text, life: 1, color });
}

function catchItem(state, item) {
  const kind = item.kind;
  if (kind === 'rock') return; // rocks are never "caught"; they hit below
  if (kind === 'heart') {
    state.lives = Math.min(state.lives + 1, PLAYER.maxLives);
    state.events.push('heart');
    addPopup(state, item.x, item.y, '+1 LIFE', '#ff7eb6');
    burst(state, item.x, item.y, '#ff7eb6', 18);
    return;
  }
  state.combo = Math.min(state.combo + 1, COMBO_MAX);
  const gained = POINTS[kind] * state.combo;
  state.score += gained;
  state.catches += 1;
  state.catchesThisWave += 1;
  state.events.push(kind === 'nova' ? 'nova' : 'catch');
  addPopup(state, item.x, item.y, `+${gained}`, kind === 'nova' ? '#ffd166' : kind === 'azure' ? '#6ee7ff' : '#ffb347');
  burst(state, item.x, item.y, kind === 'nova' ? '#ffd166' : kind === 'azure' ? '#6ee7ff' : '#ffb347', kind === 'nova' ? 26 : 12);
  if (state.catchesThisWave >= WAVE_CATCHES) {
    state.catchesThisWave = 0;
    state.wave += 1;
    state.events.push('wave');
    addPopup(state, VIEW.width / 2, 220, `WAVE ${state.wave}`, '#ffd166');
  }
}

function hitRock(state, item) {
  state.lives -= ROCK_PENALTY;
  state.combo = 0;
  state.grace = PLAYER.hitGraceSeconds;
  state.shake = 14;
  state.events.push('hit');
  addPopup(state, item.x, item.y, 'CRACK!', '#ff5d73');
  burst(state, item.x, item.y, '#ff5d73', 24);
  if (state.lives <= 0) {
    state.lives = 0;
    state.phase = PHASE.over;
    state.best = Math.max(state.best, state.score);
    state.events.push('over');
  }
}

// One fixed step of the simulation. `steer` is -1..1 (keyboard) and
// `mouseX` a pixel target or null; autopilot sets state.targetX instead.
export function stepWorld(state, dt, steer, mouseX) {
  state.time += dt;
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 30);
  if (state.grace > 0) state.grace -= dt;

  // Player movement: mouse glides the drone, keys nudge it.
  const half = PLAYER.width / 2;
  if (state.targetX !== null) {
    const dx = state.targetX - state.playerX;
    state.playerX += Math.max(-PLAYER.speed * dt, Math.min(PLAYER.speed * dt, dx));
  } else if (mouseX !== null) {
    const dx = mouseX - state.playerX;
    state.playerX += Math.max(-PLAYER.speed * 1.4 * dt, Math.min(PLAYER.speed * 1.4 * dt, dx));
  } else if (steer !== 0) {
    state.playerX += steer * PLAYER.speed * dt;
  }
  state.playerX = Math.max(half, Math.min(VIEW.width - half, state.playerX));

  // Spawning.
  state.spawnIn -= dt;
  if (state.spawnIn <= 0) {
    spawnItem(state, state._rng);
    state.spawnIn = spawnInterval(state) * (0.7 + state._rng() * 0.6);
  }

  // Falling items.
  const netTop = PLAYER.y - PLAYER.height / 2;
  const netBottom = PLAYER.y + PLAYER.height / 2;
  for (let i = state.items.length - 1; i >= 0; i--) {
    const it = state.items[i];
    it.y += it.speed * dt;
    it.x += it.drift * dt;
    it.angle += it.spin * dt;
    if (it.x < 20) { it.x = 20; it.drift = Math.abs(it.drift); }
    if (it.x > VIEW.width - 20) { it.x = VIEW.width - 20; it.drift = -Math.abs(it.drift); }

    const inNetX = Math.abs(it.x - state.playerX) < PLAYER.width / 2 + it.size * 0.4;
    const inNetY = it.y > netTop - it.size * 0.5 && it.y < netBottom + it.size * 0.5;
    if (inNetX && inNetY) {
      if (it.kind === 'rock') {
        if (state.grace <= 0) hitRock(state, it);
        else burst(state, it.x, it.y, '#8d7bff', 6);
      } else {
        catchItem(state, it);
      }
      state.items.splice(i, 1);
      continue;
    }
    if (it.y > VIEW.height + 50) {
      // A shard that hits the ground breaks the combo; a rock just passes.
      if (it.kind !== 'rock' && it.kind !== 'heart') state.combo = 0;
      state.items.splice(i, 1);
    }
  }

  // Particles and popups.
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 320 * dt;
    if (p.life <= 0) state.particles.splice(i, 1);
  }
  for (let i = state.popups.length - 1; i >= 0; i--) {
    const p = state.popups[i];
    p.life -= dt * 0.9;
    p.y -= 42 * dt;
    if (p.life <= 0) state.popups.splice(i, 1);
  }
  if (state.phase === PHASE.over) return;
}

// Attach the RNG to the world (kept out of the plain state above so the
// state stays serialisable for the screenshot driver).
export function bindRng(state, seed) {
  state._rng = makeRng(seed);
  return state;
}
