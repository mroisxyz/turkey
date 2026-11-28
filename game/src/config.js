// Shared configuration constants for Turkey Run.
export const WIDTH = 1280;
export const HEIGHT = 720;
export const GROUND_Y = 556;
export const DT = 1 / 60;

// Corn pays 25 points and restores a heart for every ten kernels collected.
export const CORN_VALUE = 25;
export const CORN_LIFE_EVERY = 10;
export const TURKEY_HEIGHT = 64;
export const DUCK_HEIGHT = 34;

// Ducking halves the hitbox height; lunge speed is fixed and deterministic.
export const PHYSICS = {
  gravity: 2200,
  jumpVelocity: 900,
  runSpeed: 250,
  sprintSpeed: 430,
  slowSpeed: 150,
  stunTime: 0.45,
  invulnTime: 1.25,
  farmerCalm: 235,
  farmerAlert: 455,
  farmerGap: 170,
  farmerAlertGap: 34,
  alertRise: 0.85,
  alertFall: 0.5,
  searchTime: 2.5,
  spotlightRange: 380,
  lungeSpeed: 760,
};

export const STAGES = [
  { name: 'FARMYARD', start: 0, end: 3000 },
  { name: 'THE BARN', start: 3000, end: 6000 },
  { name: 'THE KITCHEN', start: 6000, end: 9000 },
];
export const EXIT_X = 9000;

export const OBSTACLE = {
  fence: { w: 64, h: 56 },
  haybale: { w: 86, h: 66 },
  crate: { w: 70, h: 74 },
  haystack: { w: 112, h: 82 },
  oven: { w: 122, h: 98 },
  counter: { w: 132, h: 86 },
  knife: { w: 36, h: 70 },
};

export const COLORS = {
  ink: '#3a2114',
  cream: '#f7e8c8',
  gold: '#f2b134',
  amber: '#e07b2a',
  rust: '#b8461f',
  red: '#a32d1c',
  olive: '#7d8a3c',
  leaf: '#d2691e',
  wood: '#8a5230',
  woodDark: '#5c341c',
  straw: '#e8c46a',
  slate: '#4a4a52',
  steel: '#b9c0c6',
  heat: '#ff6b2c',
  spotlight: '#fff3b0',
};

export const BUTTONS = {
  start: { x: 540, y: 452, w: 200, h: 66 },
  restart: { x: 540, y: 486, w: 200, h: 62 },
  mute: { x: 1196, y: 18, w: 64, h: 40 },
};
