// Deterministic screenshot mode (?shot=start|play|end&seed=N): drives the
// simulation with a scripted autopilot and fixed steps, then freezes on a
// single frame so a screenshot is the same render every time.
import { PHASE, stepWorld } from './world.js';
import { PLAYER, VIEW } from './config.js';

const STEP = 1 / 60;

// Autopilot: chase the shard nearest the net that the drone can still
// reach in time; sidestep a rock that is about to land on the drone.
export function autopilotTarget(state) {
  const netY = PLAYER.y - PLAYER.height / 2;
  let best = null;
  let bestScore = Infinity;
  for (const it of state.items) {
    if (it.kind === 'rock') continue;
    if (it.y < 0 || it.y > netY) continue;
    const timeToNet = (netY - it.y) / it.speed;
    const timeToReach = Math.abs(it.x - state.playerX) / PLAYER.speed;
    if (timeToReach > timeToNet + 0.15) continue; // cannot make it
    const score = timeToNet * 10 + Math.abs(it.x - state.playerX) * 0.01;
    if (score < bestScore) {
      bestScore = score;
      best = it;
    }
  }
  // A rock about to land on the drone: sidestep away from it.
  for (const it of state.items) {
    if (it.kind !== 'rock') continue;
    if (it.y > 400 && Math.abs(it.x - state.playerX) < 70) {
      const away = it.x >= state.playerX ? state.playerX - 110 : state.playerX + 110;
      return Math.max(PLAYER.width / 2, Math.min(VIEW.width - PLAYER.width / 2, away));
    }
  }
  return best ? best.x : null;
}

// Reckless autopilot for the game-over shot: stand still and let the rocks
// come. A stationary drone is hit within a few seconds at any wave.
function runSteps(state, steps, drive) {
  for (let i = 0; i < steps; i++) {
    if (state.phase === PHASE.over) break;
    state.targetX = drive === 'still' ? state.playerX : autopilotTarget(state);
    stepWorld(state, STEP, 0, null);
  }
  state.targetX = null;
}

export function applyShotMode(state, params) {
  const shot = params.get('shot');
  if (!shot) return false;
  if (shot === 'start') {
    state.phase = PHASE.title;
    return true; // frozen title frame
  }
  if (shot === 'play') {
    state.phase = PHASE.playing;
    runSteps(state, 60 * 16, 'catch'); // ~16s of skilled play
    return true;
  }
  if (shot === 'end') {
    state.phase = PHASE.playing;
    runSteps(state, 60 * 60, 'still'); // stand still until game over
    if (state.phase !== PHASE.over) {
      // Safety net: a freak seed with no rock hits — force the ending by
      // draining the last life through the same code path as a rock hit.
      state.lives = 0;
      state.phase = PHASE.over;
      state.best = Math.max(state.best, state.score);
    }
    return true;
  }
  return false;
}
