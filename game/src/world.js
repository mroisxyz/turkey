// Deterministic world and level generation.
import { GROUND_Y, OBSTACLE, STAGES, EXIT_X } from './config.js';
import { rngRange, rngInt, rngPick } from './random.js';

export function stageForX(x) {
  if (x < STAGES[1].start) return 0;
  if (x < STAGES[2].start) return 1;
  return 2;
}

const TYPE_BY_STAGE = [
  ['fence', 'haybale', 'fence'],
  ['crate', 'haystack', 'crate', 'haybale'],
  ['oven', 'knife', 'counter', 'knife'],
];

function makeObstacle(type, x, rng) {
  const spec = OBSTACLE[type];
  return {
    type,
    x,
    w: spec.w,
    h: spec.h,
    phase: rngRange(rng, 0, Math.PI * 2),
    passed: false,
    heat: rngRange(rng, 0.6, 1.4),
  };
}

function makeCover(type, x, rng) {
  const sizes = { haystack: [92, 84], barrel: [58, 74], cabinet: [96, 108] };
  const size = sizes[type] || sizes.barrel;
  return {
    type,
    x,
    w: size[0],
    h: size[1],
    variant: rngInt(rng, 0, 2),
  };
}

export function generateWorld(rng) {
  const obstacles = [];
  const cover = [];
  const decor = [];

  let x = 720;
  while (x < EXIT_X - 260) {
    const stage = stageForX(x);
    const type = rngPick(rng, TYPE_BY_STAGE[stage]);
    obstacles.push(makeObstacle(type, x, rng));
    x += rngRange(rng, 300, 470);
  }

  let cx = 980;
  while (cx < EXIT_X - 200) {
    const stage = stageForX(cx);
    const types = stage === 2 ? ['cabinet', 'cabinet', 'barrel']
      : stage === 1 ? ['haystack', 'barrel', 'haystack']
      : ['haystack', 'barrel'];
    cover.push(makeCover(rngPick(rng, types), cx, rng));
    cx += rngRange(rng, 560, 820);
  }

  let dx = -600;
  while (dx < EXIT_X + 900) {
    const stage = stageForX(Math.max(0, dx));
    decor.push({
      x: dx,
      y: GROUND_Y,
      scale: rngRange(rng, 0.78, 1.24),
      kind: rngInt(rng, 0, 5),
      stage,
      flip: rng() < 0.5,
    });
    dx += rngRange(rng, 150, 230);
  }

  return { obstacles, cover, decor, groundY: GROUND_Y };
}

export function knifeDrop(obstacle, time) {
  const s = Math.sin(time * 1.7 + obstacle.phase);
  return (s + 1) * 0.5;
}

export function obstacleKnifeBox(obstacle, time) {
  const drop = knifeDrop(obstacle, time);
  const top = 300 + drop * 196;
  return { x: obstacle.x - obstacle.w / 2, y: top, w: obstacle.w, h: obstacle.h };
}
