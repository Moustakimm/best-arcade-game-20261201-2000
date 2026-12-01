// Entry point: wires input, audio, the world and the renderer together,
// runs the fixed-timestep loop, and owns the title -> playing -> game
// over state machine. Screenshot mode (?shot=...) freezes one frame.
import { VIEW } from './config.js';
import { createWorld, bindRng, stepWorld, PHASE } from './world.js';
import { render } from './render.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { applyShotMode } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || (Date.now() % 2147483647));
const state = bindRng(createWorld(seed), seed);
const input = createInput(canvas);
const audio = createAudio();

let frozen = false; // screenshot mode: one frame, no further stepping
let last = performance.now();
let acc = 0;
const STEP = 1 / 60;

function startGame() {
  const keepBest = state.best;
  const fresh = bindRng(createWorld(seed === 0 ? 1 : (Date.now() % 2147483647)), Date.now() % 2147483647);
  Object.assign(state, fresh, { best: keepBest, phase: PHASE.playing });
  audio.unlock();
}

function drainEvents() {
  for (const ev of state.events) {
    if (ev === 'catch') audio.catch(state.combo);
    else if (ev === 'nova') audio.nova();
    else if (ev === 'heart') audio.heart();
    else if (ev === 'hit') audio.hit();
    else if (ev === 'wave') audio.wave();
    else if (ev === 'over') audio.over();
  }
  state.events.length = 0;
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  if (frozen) {
    render(ctx, state);
    input.endFrame();
    return;
  }
  if (state.phase === PHASE.title) {
    state.time += dt;
    if (input.wasPressed('Space') || input.wasPressed('Enter') || input.wasPressed('Mouse')) {
      startGame();
    }
  } else if (state.phase === PHASE.playing) {
    acc += dt;
    while (acc >= STEP) {
      stepWorld(state, STEP, input.axis(), input.mouseX());
      acc -= STEP;
    }
    drainEvents();
    if (input.wasPressed('KeyR')) startGame();
  } else if (state.phase === PHASE.over) {
    state.time += dt;
    if (input.wasPressed('KeyR') || input.wasPressed('Space') || input.wasPressed('Enter') || input.wasPressed('Mouse')) {
      startGame();
    }
  }
  render(ctx, state);
  input.endFrame();
}

// Screenshot mode pre-simulates, then freezes the frame.
frozen = applyShotMode(state, params);
if (frozen) {
  render(ctx, state);
  document.title = `Starlight Salvage — shot ${params.get('shot')}`;
} else {
  requestAnimationFrame(frame);
}

// Expose the live state for play-testing harnesses (read-only use).
window.__salvage = { state, PHASE };
