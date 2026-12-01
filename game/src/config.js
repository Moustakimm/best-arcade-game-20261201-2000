// STARLIGHT SALVAGE — tuning constants. One place for every number the
// game balances on, so difficulty and scoring can be tuned without
// touching the simulation or the renderer.
export const VIEW = { width: 1280, height: 720 };

export const PLAYER = {
  width: 110,
  height: 46,
  y: 648,
  speed: 620, // px per second
  startLives: 3,
  maxLives: 5,
  hitGraceSeconds: 1.4, // invulnerable after a rock hit
};

export const FALL = {
  baseSpeed: 170, // px per second at wave 1
  speedPerWave: 26,
  maxSpeed: 520,
  baseSpawnSeconds: 0.85,
  minSpawnSeconds: 0.30,
  spawnStepPerWave: 0.055,
};

// Odds of each falling kind, rolled per spawn (they sum to 1).
export const KIND_ODDS = { ember: 0.52, azure: 0.16, nova: 0.06, rock: 0.22, heart: 0.04 };

export const POINTS = { ember: 10, azure: 25, nova: 50 };
export const COMBO_MAX = 5; // consecutive catches without a miss
export const WAVE_CATCHES = 18; // catches that advance one wave
export const ROCK_PENALTY = 1; // lives lost per rock hit
export const MISS_PENALTY = 0; // a dropped shard only breaks the combo
