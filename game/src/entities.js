// Factories and physics helpers for entities.
import { GROUND_Y, PHYSICS, TURKEY_HEIGHT, DUCK_HEIGHT } from './config.js';

export function createTurkey() {
  return {
    x: 300,
    y: GROUND_Y,
    vy: 0,
    w: 54,
    h: TURKEY_HEIGHT,
    onGround: true,
    hidden: false,
    invuln: 0,
    stun: 0,
    runPhase: 0,
    sprinting: false,
    ducking: false,
    corn: 0,
    lives: 3,
  };
}

export function createFarmer() {
  return {
    x: 60,
    y: GROUND_Y,
    w: 62,
    h: 88,
    alert: 0,
    alerted: false,
    search: 0,
    lastSeen: 300,
    sweep: 0,
    step: 0,
    lunge: 0,
    telegraph: 0,
    lungeCooldown: 0,
    stunned: 0,
  };
}

export function turkeyBox(t) {
  return { x: t.x - t.w / 2, y: t.y - t.h, w: t.w, h: t.h };
}

export function obstacleBox(o) {
  return { x: o.x, y: GROUND_Y - o.h, w: o.w, h: o.h };
}

export function coverBox(c) {
  return { x: c.x - c.w / 2, y: GROUND_Y - c.h, w: c.w, h: c.h };
}

export function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x &&
         a.y < b.y + b.h && a.y + a.h > b.y;
}

export function spotlightOrigin(f) {
  return { x: f.x + 26, y: GROUND_Y - 78 };
}

export function spotlightAngle(f, time) {
  const base = 0.26;
  return base + Math.sin(time * 1.9 + f.sweep) * 0.19;
}

export function isTurkeyLit(f, t, time) {
  if (t.hidden) return false;
  const origin = spotlightOrigin(f);
  const dx = t.x - origin.x;
  if (dx < 10 || dx > PHYSICS.spotlightRange) return false;
  const dy = (t.y - t.h * 0.45) - origin.y;
  const target = Math.atan2(dy, dx);
  const beam = spotlightAngle(f, time);
  return Math.abs(target - beam) < 0.2;
}

export function updateTurkey(t, input, dt, audio) {
  if (t.invuln > 0) t.invuln -= dt;

  // Ducking only applies on the ground and swaps to the shorter hitbox.
  const wantsDuck = input.isDown('ArrowDown') || input.isDown('KeyS');
  t.ducking = wantsDuck && t.onGround && !t.hidden && t.stun <= 0;
  t.h = t.ducking ? DUCK_HEIGHT : TURKEY_HEIGHT;

  if (t.stun > 0) {
    t.stun -= dt;
    t.vy += PHYSICS.gravity * dt;
    t.y += t.vy * dt;
    if (t.y > GROUND_Y) { t.y = GROUND_Y; t.vy = 0; t.onGround = true; }
    return;
  }

  if (t.hidden) {
    t.vy = 0;
    t.y = GROUND_Y;
    t.onGround = true;
    return;
  }

  const right = input.isDown('ArrowRight') || input.isDown('KeyD');
  const left = input.isDown('ArrowLeft') || input.isDown('KeyA');
  const jump = input.wasPressed('Space') || input.wasPressed('ArrowUp') || input.wasPressed('KeyW');

  t.sprinting = right && !left && !t.ducking;
  let speed = PHYSICS.runSpeed;
  if (right && !left) speed = PHYSICS.sprintSpeed;
  else if (left && !right) speed = PHYSICS.slowSpeed;
  if (t.ducking) speed = PHYSICS.runSpeed * 0.55;

  if (jump && t.onGround && !t.ducking) {
    t.vy = -PHYSICS.jumpVelocity;
    t.onGround = false;
    audio.jump();
  }

  t.vy += PHYSICS.gravity * dt;
  t.y += t.vy * dt;
  if (t.y >= GROUND_Y) {
    t.y = GROUND_Y;
    t.vy = 0;
    t.onGround = true;
  }

  t.x += speed * dt;
  if (t.onGround) t.runPhase += dt * (speed / 26);
  return speed;
}

// Telegram, lunge and stun each own their frame so the pose stays readable.
export function updateFarmer(f, t, dt) {
  if (f.stunned > 0) {
    f.stunned = Math.max(0, f.stunned - dt);
    return;
  }
  if (f.lunge > 0) {
    f.lunge = Math.max(0, f.lunge - dt);
    f.x += PHYSICS.lungeSpeed * dt;
    return;
  }
  if (f.telegraph > 0) {
    f.telegraph -= dt;
    if (f.telegraph <= 0) {
      f.telegraph = 0;
      f.lunge = 0.35;
      f.lungeCooldown = 3;
    }
    return;
  }
  if (f.lungeCooldown > 0) f.lungeCooldown -= dt;

  f.step += dt * 8;
  f.sweep += dt * 0.7;

  const gap = f.alerted ? PHYSICS.farmerAlertGap : PHYSICS.farmerGap;
  let target = t.x - gap;
  if (f.search > 0) {
    target = f.lastSeen + 40;
    f.search -= dt;
  }

  const speed = f.alerted ? PHYSICS.farmerAlert : PHYSICS.farmerCalm;
  if (f.x < target - 4) f.x = Math.min(target, f.x + speed * dt);
  else if (f.x > target + 60) f.x = Math.max(target, f.x - speed * 0.55 * dt);

  f.y = GROUND_Y;

  const chase = t.x - f.x;
  if (f.alerted && chase > 0 && chase < 210 && f.lungeCooldown <= 0) {
    f.telegraph = 0.8;
  }
}
