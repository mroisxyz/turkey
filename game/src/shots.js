// Screenshot preset builder using fixed state; every frame is deterministic.
import { GROUND_Y, EXIT_X } from './config.js';

export const SHOT_PRESETS = ['title', 'play', 'kitchen', 'escape', 'caught'];

// Each preset owns a fixed clock value; the freeze restores it after staging.
const SHOT_TIME = {
  title: 0.6,
  play: 12.4,
  kitchen: 34.8,
  escape: 76.2,
  caught: 48.6,
};

export function activeShot() {
  if (typeof window === 'undefined' || !window.location) return null;
  const name = new URLSearchParams(window.location.search).get('shot');
  return SHOT_PRESETS.indexOf(name) >= 0 ? name : null;
}

function clearFeedback(game) {
  game.bannerTimer = 0;
  game.msgTimer = 0;
  game.danger = 0;
  game.hideCover = null;
}

function setupTitle(game) {
  const t = game.turkey;
  const f = game.farmer;
  game.state = 'title';
  t.x = 300;
  t.y = GROUND_Y;
  t.vy = 0;
  t.onGround = true;
  t.hidden = false;
  t.invuln = 0;
  t.stun = 0;
  t.sprinting = false;
  t.runPhase = 0.7;
  f.x = 60;
  f.alerted = false;
  f.alert = 0;
  f.lostTimer = 0;
  f.search = 0;
  game.stageIndex = 0;
  game.distance = 0;
  game.score = 0;
  game.style = 0;
  game.cameraX = t.x - 420;
}

// Play shows a held telegraph and one collected kernel in the HUD.
function setupPlay(game) {
  const t = game.turkey;
  const f = game.farmer;
  game.state = 'playing';
  t.x = 1240;
  t.y = GROUND_Y - 96;
  t.vy = -380;
  t.onGround = false;
  t.hidden = false;
  t.invuln = 0;
  t.stun = 0;
  t.runPhase = 1.4;
  t.sprinting = true;
  t.corn = 1;
  f.x = 1100;
  f.alerted = true;
  f.alert = 1;
  f.lastSeen = 1240;
  f.lostTimer = 0;
  f.search = 0;
  f.telegraph = 0.6;
  f.lungeCooldown = 3;
  game.world.obstacles.push({ type: 'fence', x: 1330, w: 64, h: 56, phase: 0, passed: false, heat: 1 });
  game.world.obstacles.push({ type: 'haybale', x: 1480, w: 86, h: 66, phase: 0.4, passed: false, heat: 1 });
  game.distance = 31;
  game.score = 430;
  game.style = 2;
  game.stageIndex = 0;
  game.danger = 0.42;
  game.cameraX = t.x - 420;
  game.setMessage('JUMP THE FENCE!', '#ffd166', 1.0);
  game.spawnBurst(t.x - 30, GROUND_Y - 4, 10, ['#e8c46a', '#d9a24e'], 90);
}

// Kitchen stages the ducking turkey directly beneath the lowered knife.
function setupKitchen(game) {
  const t = game.turkey;
  const f = game.farmer;
  game.state = 'playing';
  t.x = 7230;
  t.y = GROUND_Y;
  t.vy = 0;
  t.onGround = true;
  t.hidden = false;
  t.invuln = 0;
  t.stun = 0;
  t.runPhase = 0.8;
  t.sprinting = false;
  t.ducking = true;
  t.h = 34;
  t.corn = 2;
  f.x = 7000;
  f.alerted = true;
  f.alert = 1;
  f.lastSeen = 7230;
  f.lostTimer = 0;
  f.search = 0;
  game.world.obstacles.push({ type: 'oven', x: 7360, w: 170, h: 124, phase: 1.2, passed: false, heat: 1.2 });
  game.world.obstacles.push({ type: 'knife', x: 7270, w: 52, h: 95, phase: 1.6, passed: false, heat: 1 });
  game.distance = 180;
  game.score = 1980;
  game.style = 3;
  game.stageIndex = 2;
  game.danger = 0.5;
  game.cameraX = t.x - 420;
  game.setMessage('DUCK THE KNIFE!', '#ffd166', 1.0);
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
  t.hidden = false;
  t.invuln = 0;
  t.stun = 0;
  t.runPhase = 0;
  t.sprinting = false;
  f.x = EXIT_X - 620;
  f.alerted = false;
  f.alert = 0;
  f.lostTimer = 0;
  f.search = 0;
  game.distance = 225;
  game.score = 2870;
  game.style = 5;
  game.stageIndex = 2;
  game.danger = 0;
  game.cameraX = t.x - 420;
  game.setBanner('ESCAPED!', 'Through the window and into the sunset.', 3);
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

function setupCaught(game) {
  const t = game.turkey;
  const f = game.farmer;
  game.state = 'caught';
  t.x = 7230;
  t.y = GROUND_Y;
  t.vy = 0;
  t.onGround = true;
  t.hidden = false;
  t.invuln = 0;
  t.stun = 0;
  t.runPhase = 0;
  t.sprinting = false;
  f.x = 7020;
  f.alerted = true;
  f.alert = 1;
  f.lastSeen = 7230;
  f.lostTimer = 0;
  f.search = 0;
  game.distance = 180;
  game.score = 1980;
  game.style = 3;
  game.stageIndex = 2;
  game.danger = 0;
  game.cameraX = t.x - 420;
  game.setBanner('CAUGHT!', 'The farmer got you. Dinner is served.', 3);
  game.spawnBurst(t.x - 24, GROUND_Y - 40, 12,
    ['#a32d1c', '#e05a3c', '#e07b2a', '#f2b134'], 150);
}

export function applyShot(game, name) {
  if (!game || SHOT_PRESETS.indexOf(name) < 0) return game;
  game.__visualShot = name;
  if (!game.__baseUpdate) game.__baseUpdate = game.update;
  else game.update = game.__baseUpdate;

  game.input.endFrame();
  clearFeedback(game);
  game.particles.length = 0;
  game.state = 'playing';
  game.time = SHOT_TIME[name];

  if (name === 'title') setupTitle(game);
  else if (name === 'play') setupPlay(game);
  else if (name === 'kitchen') setupKitchen(game);
  else if (name === 'escape') setupEscape(game);
  else if (name === 'caught') setupCaught(game);

  if (name !== 'title') {
    game.__freeze = true;
    for (let i = 0; i < 24; i++) game.update(1 / 60);
    game.update = () => {};
    game.__freeze = false;
  }

  if (name === 'play' || name === 'kitchen') game.bannerTimer = 0;
  game.time = SHOT_TIME[name];
  return game;
}

export function composeShot(game, shot) {
  if (!game || SHOT_PRESETS.indexOf(shot) < 0) return game;
  if (game.__visualShot === shot) return game;
  game.__visualShot = shot;
  return applyShot(game, shot);
}
