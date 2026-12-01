// Canvas rendering: the night sky, the salvage drone, falling shards and
// rocks, the HUD (score top, lives top-left, wave top-right) and the
// title / game-over screens. Bold flat shapes with glow, no image assets.
import { VIEW, PLAYER } from './config.js';
import { PHASE } from './world.js';

const COLORS = {
  ember: '#ffb347',
  azure: '#6ee7ff',
  nova: '#ffd166',
  rock: '#8d7bff',
  heart: '#ff7eb6',
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawShard(ctx, it) {
  const c = COLORS[it.kind];
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.rotate(it.angle);
  ctx.shadowColor = c;
  ctx.shadowBlur = 18;
  ctx.fillStyle = c;
  if (it.kind === 'rock') {
    // Spiky void rock.
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r = i % 2 === 0 ? it.size : it.size * 0.55;
      ctx[i === 0 ? 'moveTo' : 'lineTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#3d2b8f';
    ctx.beginPath();
    ctx.arc(0, 0, it.size * 0.42, 0, Math.PI * 2);
    ctx.fill();
  } else if (it.kind === 'heart') {
    ctx.shadowBlur = 0;
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(0, it.size * 0.5);
    ctx.bezierCurveTo(-it.size, -it.size * 0.2, -it.size * 0.5, -it.size, 0, -it.size * 0.35);
    ctx.bezierCurveTo(it.size * 0.5, -it.size, it.size, -it.size * 0.2, 0, it.size * 0.5);
    ctx.fill();
  } else {
    // Four-point star shard.
    const s = it.size;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.quadraticCurveTo(s * 0.22, -s * 0.22, s, 0);
    ctx.quadraticCurveTo(s * 0.22, s * 0.22, 0, s);
    ctx.quadraticCurveTo(-s * 0.22, s * 0.22, -s, 0);
    ctx.quadraticCurveTo(-s * 0.22, -s * 0.22, 0, -s);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.28, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawDrone(ctx, state) {
  const x = state.playerX;
  const y = PLAYER.y;
  const blink = state.grace > 0 && Math.floor(state.time * 12) % 2 === 0;
  ctx.save();
  if (blink) ctx.globalAlpha = 0.35;
  ctx.translate(x, y);
  // Glow.
  ctx.shadowColor = '#7ef0c1';
  ctx.shadowBlur = 22;
  // Hull: a round salvage pod with a net scoop on top.
  ctx.fillStyle = '#2dd4a7';
  roundRect(ctx, -PLAYER.width / 2, -14, PLAYER.width, 34, 17);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#0f7a5c';
  roundRect(ctx, -PLAYER.width / 2, 8, PLAYER.width, 12, 6);
  ctx.fill();
  // Net scoop.
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, -16, 34, Math.PI, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-34, -16);
  ctx.lineTo(-44, -34);
  ctx.moveTo(34, -16);
  ctx.lineTo(44, -34);
  ctx.stroke();
  // Eye.
  ctx.fillStyle = '#08231a';
  ctx.beginPath();
  ctx.arc(0, 2, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#eafff6';
  ctx.beginPath();
  ctx.arc(3, -1, 3, 0, Math.PI * 2);
  ctx.fill();
  // Thruster flame.
  const flick = 8 + Math.sin(state.time * 30) * 4;
  ctx.fillStyle = '#ff9f43';
  ctx.beginPath();
  ctx.moveTo(-12, 20);
  ctx.lineTo(0, 20 + flick + 10);
  ctx.lineTo(12, 20);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHud(ctx, state) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  // Score, top centre, big.
  ctx.font = '800 30px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fillText('SCORE', VIEW.width / 2, 14);
  ctx.font = '800 46px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = '#ffd166';
  ctx.shadowBlur = 14;
  ctx.fillText(String(state.score).padStart(6, '0'), VIEW.width / 2, 42);
  ctx.shadowBlur = 0;

  // Lives, top-left corner, as hearts.
  ctx.textAlign = 'left';
  ctx.font = '800 22px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fillText('LIVES', 24, 16);
  for (let i = 0; i < PLAYER.maxLives; i++) {
    const hx = 30 + i * 34;
    const hy = 56;
    ctx.fillStyle = i < state.lives ? '#ff7eb6' : 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.moveTo(hx, hy + 8);
    ctx.bezierCurveTo(hx - 13, hy - 3, hx - 7, hy - 13, hx, hy - 5);
    ctx.bezierCurveTo(hx + 7, hy - 13, hx + 13, hy - 3, hx, hy + 8);
    ctx.fill();
  }

  // Wave, top-right corner.
  ctx.textAlign = 'right';
  ctx.font = '800 22px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fillText('WAVE', VIEW.width - 24, 16);
  ctx.font = '800 40px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText(String(state.wave), VIEW.width - 24, 42);

  // Combo meter under the score.
  if (state.combo >= 2) {
    ctx.textAlign = 'center';
    ctx.font = '800 24px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = '#ffd166';
    ctx.fillText(`COMBO x${state.combo}`, VIEW.width / 2, 96);
  }
  ctx.restore();
}

function drawTitle(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 10, 38, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 84px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.shadowColor = '#ff9f43';
  ctx.shadowBlur = 30;
  ctx.fillText('STARLIGHT', VIEW.width / 2, 210);
  ctx.fillText('SALVAGE', VIEW.width / 2, 300);
  ctx.shadowBlur = 0;
  ctx.font = '600 28px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#eafff6';
  ctx.fillText('Catch the falling star shards. Dodge the void rocks.', VIEW.width / 2, 392);
  ctx.fillStyle = '#ffb347';
  ctx.fillText('Golden novas pay x5 combo — but they fall where the rocks are.', VIEW.width / 2, 432);
  ctx.font = '800 30px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#ffffff';
  const pulse = 0.75 + Math.sin(state.time * 4) * 0.25;
  ctx.globalAlpha = pulse;
  ctx.fillText('CLICK or press SPACE to play', VIEW.width / 2, 520);
  ctx.globalAlpha = 1;
  ctx.font = '600 22px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.fillText('Move:  ← →  or  A / D  or  mouse      •      R: instant restart', VIEW.width / 2, 580);
  ctx.restore();
}

function drawGameOver(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 10, 38, 0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 78px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#ff5d73';
  ctx.shadowColor = '#ff5d73';
  ctx.shadowBlur = 28;
  ctx.fillText('GAME OVER', VIEW.width / 2, 210);
  ctx.shadowBlur = 0;
  ctx.font = '800 30px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.fillText('FINAL SCORE', VIEW.width / 2, 300);
  ctx.font = '800 96px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.shadowColor = '#ffd166';
  ctx.shadowBlur = 24;
  ctx.fillText(String(state.score), VIEW.width / 2, 380);
  ctx.shadowBlur = 0;
  ctx.font = '600 28px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#eafff6';
  ctx.fillText(`You reached WAVE ${state.wave}  •  ${state.catches} shards salvaged`, VIEW.width / 2, 470);
  if (state.score >= state.best && state.score > 0) {
    ctx.fillStyle = '#6ee7ff';
    ctx.fillText('★ NEW BEST SCORE ★', VIEW.width / 2, 512);
  }
  const pulse = 0.75 + Math.sin(state.time * 4) * 0.25;
  ctx.globalAlpha = pulse;
  ctx.font = '800 30px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Press R or CLICK to play again', VIEW.width / 2, 580);
  ctx.globalAlpha = 1;
  ctx.restore();
}

export function render(ctx, state) {
  ctx.save();
  // Sky.
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, '#0b1030');
  sky.addColorStop(0.6, '#1b1445');
  sky.addColorStop(1, '#2c1a4d');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  // Stars.
  for (const s of state.stars) {
    ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(state.time * 1.5 + s.tw));
    ctx.fillStyle = '#cfe4ff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Moon.
  ctx.fillStyle = '#ffe9a8';
  ctx.shadowColor = '#ffe9a8';
  ctx.shadowBlur = 40;
  ctx.beginPath();
  ctx.arc(1120, 110, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#f5cd6b';
  ctx.beginPath();
  ctx.arc(1106, 100, 9, 0, Math.PI * 2);
  ctx.arc(1132, 122, 6, 0, Math.PI * 2);
  ctx.fill();

  // Hills.
  ctx.fillStyle = '#171038';
  ctx.beginPath();
  ctx.moveTo(0, VIEW.height);
  ctx.lineTo(0, 660);
  ctx.quadraticCurveTo(320, 600, 640, 660);
  ctx.quadraticCurveTo(960, 712, 1280, 640);
  ctx.lineTo(1280, VIEW.height);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#120b2e';
  ctx.fillRect(0, VIEW.height - 14, VIEW.width, 14);

  // Screen shake on rock hits.
  if (state.shake > 0) {
    ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  }

  for (const it of state.items) drawShard(ctx, it);
  if (state.phase !== PHASE.title) drawDrone(ctx, state);

  // Particles.
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Floating score popups.
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const p of state.popups) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.font = '800 26px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y);
  }
  ctx.globalAlpha = 1;

  ctx.restore();

  if (state.phase !== PHASE.title) drawHud(ctx, state);
  if (state.phase === PHASE.title) drawTitle(ctx, state);
  if (state.phase === PHASE.over) drawGameOver(ctx, state);
}
