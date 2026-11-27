// Screenshot preset builder using fixed state.
import { GROUND_Y, PHYSICS, EXIT_X } from './config.js';

function clearFeedback(game) {
  game.bannerTimer = 0;
  game.msgTimer = 0;
  game.danger = 0;
  game.hideCover = null;
}

function setupPlay(game) {
  const t = game.turkey;
  const f = game.farmer;
  t.x = 1240;
  t.y = GROUND_Y - 96;
  t.vy = -380;
  t.onGround = false;
  t.runPhase = 1.4;
  t.sprinting = true;
  f.x = 1010;
  f.alerted = true;
  f.alert = 1;
  f.lastSeen = 1240;
  f.lostTimer = 0;
  f.search = 0;
  game.world.obstacles.push({ type: 'fence', x: 1370, w: 64, h: 56, phase: 0, passed: false, heat: 1 });
  game.distance = 31;
  game.score = 430;
  game.style = 2;
  game.stageIndex = 0;
  game.danger = 0.42;
  game.cameraX = t.x - 420;
  game.spawnBurst(t.x - 30, GROUND_Y - 4, 10, ['#e8c46a', '#d9a24e'], 90);
}

function setupKitchen(game) {
  const t = game.turkey;
  const f = game.farmer;
  t.x = 7230;
  t.y = GROUND_Y - 74;
  t.vy = -300;
  t.onGround = false;
  t.runPhase = 0.8;
  t.sprinting = true;
  f.x = 6900;
  f.alerted = true;
  f.alert = 1;
  f.lastSeen = 7230;
  f.lostTimer = 0;
  f.search = 0;
  game.world.obstacles.push({ type: 'oven', x: 7400, w: 122, h: 98, phase: 1.2, passed: false, heat: 1.2 });
  game.world.obstacles.push({ type: 'knife', x: 7580, w: 36, h: 70, phase: 1.6, passed: false, heat: 1 });
  game.distance = 180;
  game.score = 1980;
  game.style = 3;
  game.stageIndex = 2;
  game.danger = 0.5;
  game.cameraX = t.x - 420;
  game.spawnBurst(t.x - 28, GROUND_Y - 6, 8, ['#d8cfbd', '#b9b0a0'], 70);
}

function setupEscape(game) {
  const t = game.turkey;
  const f = game.farmer;
  game.state = 'escaped';
  t.x = EXIT_X - 60;
  t.y = GROUND_Y;
  t.vy = 0;
  t.onGround = true;
  t.runPhase = 0;
  t.sprinting = false;
  t.hidden = false;
  f.x = EXIT_X - 620;
  f.alerted = false;
  f.alert = 0;
  f.lostTimer = 0;
  f.search = 0;
  game.distance = 225;
  game.score = 2870;
  game.style = 5;
  game.stageIndex = 2;
  game.cameraX = t.x - 420;
  const colors = ['#f2b134', '#e07b2a', '#a32d1c', '#f7e8c8', '#7d8a3c'];
  for (let i = 0; i < 56; i++) {
    game.particles.push({
      x: game.cameraX + 80 + game.rng() * 1100,
      y: 40 + game.rng() * 480,
      vx: (game.rng() - 0.5) * 60,
      vy: 20 + game.rng() * 40,
      life: 1,
      color: colors[Math.floor(game.rng() * colors.length) % colors.length],
      size: 5 + game.rng() * 8,
      rot: game.rng() * Math.PI,
      spin: (game.rng() - 0.5) * 4,
    });
  }
}

export function applyShot(game, name) {
  game.input.endFrame();
  game.time = 0;
  game.particles.length = 0;
  clearFeedback(game);
  game.state = 'playing';

  if (name === 'title') {
    game.state = 'title';
    game.turkey.x = 300;
    game.farmer.x = 60;
    game.cameraX = game.turkey.x - 420;
  } else if (name === 'play') {
    setupPlay(game);
  } else if (name === 'kitchen') {
    setupKitchen(game);
  } else if (name === 'escape') {
    setupEscape(game);
  }
}
