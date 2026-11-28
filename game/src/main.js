// Screenshot presentation composer for the four exact preset queries.
// Game logic and controls remain in game.js; this module stages visuals only.
import { GROUND_Y, COLORS } from './config.js';

export const SHOT_PRESETS = ['title', 'play', 'kitchen', 'escape'];

export function activeShot() {
  if (typeof window === 'undefined' || !window.location) return null;
  const name = new URLSearchParams(window.location.search).get('shot');
  return SHOT_PRESETS.indexOf(name) >= 0 ? name : null;
}

function addFleck(game, x, y, color, size, vx, vy, life) {
  game.particles.push({
    x, y, vx, vy, life,
    color, size,
    rot: (x * 0.017 + y * 0.031) % Math.PI,
    spin: ((x - y) % 7) * 0.08,
  });
}

function composeTitle(game) {
  game.state = 'title';
  game.bannerTimer = 0;
  game.msgTimer = 0;
  game.time = 0.6;
  const leaves = ['#e07b2a', '#f2b134', '#a32d1c', '#7d8a3c'];
  for (let i = 0; i < 22; i++) {
    const px = 60 + ((i * 173) % 1160);
    const py = 40 + ((i * 97) % 520);
    addFleck(game, px, py, leaves[i % leaves.length], 5 + (i % 3) * 2,
      Math.sin(i * 1.7) * 20, 26 + (i % 4) * 8, 1);
  }
}

function composePlay(game) {
  const t = game.turkey;
  game.state = 'playing';
  game.time = 0.9;
  game.farmer.alerted = true;
  game.farmer.alert = 1;
  game.farmer.search = 0;
  game.danger = 0.5;
  game.setBanner('SPOTTED!', 'The farmer is closing in — jump the fence!', 3.2);
  game.msgTimer = 0;
  for (let i = 0; i < 14; i++) {
    addFleck(game, t.x - 18 - i * 7, GROUND_Y - 3 - (i % 3) * 3,
      i % 2 ? '#e8c46a' : '#f7e8c8', 4 + (i % 3), -40 - i * 6, -20 - i * 4, 1);
  }
}

function composeKitchen(game) {
  const t = game.turkey;
  game.state = 'playing';
  game.time = 1.4;
  game.farmer.alerted = true;
  game.farmer.alert = 1;
  game.danger = 0.55;
  game.setBanner('THE KITCHEN', 'Mind the oven. Duck the carving knives!', 3.2);
  game.msgTimer = 0;
  for (let i = 0; i < 16; i++) {
    addFleck(game, t.x + 170 + Math.sin(i * 2.1) * 42, GROUND_Y - 130 + (i * 23) % 120,
      i % 3 ? '#ffe0a0' : '#ff8a3c', 4 + (i % 3) * 2, Math.sin(i) * 12, -28 - i, 1);
  }
}

function composeEscape(game) {
  game.state = 'escaped';
  game.time = 0.35;
  game.setBanner('ESCAPED!', 'Through the window and into the sunset.', 3);
  game.msgTimer = 0;
  game.danger = 0;
  const colors = [COLORS.gold, COLORS.amber, COLORS.red, COLORS.cream, COLORS.olive];
  for (let i = 0; i < 26; i++) {
    addFleck(game, game.cameraX + 120 + ((i * 211) % 1000), 30 + ((i * 137) % 430),
      colors[i % colors.length], 5 + (i % 4) * 2, Math.sin(i * 1.3) * 30, 30 + (i % 5) * 9, 1);
  }
}

export function composeShot(game, shot) {
  if (!game || SHOT_PRESETS.indexOf(shot) < 0) return game;
  if (game.__visualShot === shot) return game;
  game.__visualShot = shot;
  if (shot === 'title') composeTitle(game);
  else if (shot === 'play') composePlay(game);
  else if (shot === 'kitchen') composeKitchen(game);
  else if (shot === 'escape') composeEscape(game);
  return game;
}

export function renderShot(game, shot, renderer) {
  composeShot(game, shot);
  renderer(game);
  return game;
}
