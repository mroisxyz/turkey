// State machine and orchestration for the game.
import {
  WIDTH, HEIGHT, DT, GROUND_Y, PHYSICS, STAGES, EXIT_X, BUTTONS, COLORS,
  CORN_VALUE, CORN_LIFE_EVERY,
} from './config.js';
import { makeRng } from './random.js';
import { createInput } from './input.js';
import {
  generateWorld, stageForX, obstacleKnifeBox,
} from './world.js';
import {
  createTurkey, createFarmer, updateTurkey, updateFarmer,
  turkeyBox, obstacleBox, boxesOverlap, isTurkeyLit,
} from './entities.js';
import { createAudio } from './audio.js';
import { render } from './render.js';
import { applyShot } from './shots.js';

export class Game {
  constructor(canvas, ctx) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.input = createInput(canvas);
    this.audio = createAudio();
    this.lastStep = 0;
    this.reset(1);
  }

  reset(seed) {
    this.seed = seed >>> 0;
    this.rng = makeRng(this.seed);
    this.world = generateWorld(this.rng);
    this.turkey = createTurkey();
    this.farmer = createFarmer();
    this.farmer.lostTimer = 0;
    this.state = 'title';
    this.time = 0;
    this.cameraX = this.turkey.x - 420;
    this.score = 0;
    this.distance = 0;
    this.style = 0;
    this.stageIndex = 0;
    this.bannerTimer = 0;
    this.bannerText = '';
    this.bannerSub = '';
    this.msgTimer = 0;
    this.msgText = '';
    this.msgColor = COLORS.gold;
    this.danger = 0;
    this.particles = [];
    this.hideCover = null;
    this.__freeze = false;
    this.__visualShot = null;
  }

  start() {
    this.state = 'playing';
    this.audio.select();
    this.setBanner('FARMYARD', 'Run! The farmer is behind you.', 1.6);
  }

  restart() {
    const seed = this.seed;
    this.reset(seed);
    this.start();
  }

  setMessage(text, color, dur) {
    this.msgText = text;
    this.msgColor = color || COLORS.gold;
    this.msgTimer = dur || 1.1;
  }

  setBanner(text, sub, dur) {
    this.bannerText = text;
    this.bannerSub = sub || '';
    this.bannerTimer = dur || 1.8;
  }

  spawnBurst(x, y, count, colors, speed) {
    for (let i = 0; i < count; i++) {
      const angle = this.rng() * Math.PI * 2;
      const v = speed * (0.45 + this.rng() * 0.75);
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v - 60,
        life: 0.6 + this.rng() * 0.6,
        color: colors[Math.floor(this.rng() * colors.length) % colors.length],
        size: 4 + this.rng() * 6,
        rot: this.rng() * Math.PI,
        spin: (this.rng() - 0.5) * 9,
      });
    }
  }

  findCover(x) {
    let best = null;
    let bestDist = 62;
    for (const c of this.world.cover) {
      const d = Math.abs(c.x - x);
      if (d < bestDist) { best = c; bestDist = d; }
    }
    return best;
  }

  handleClicks() {
    for (const click of this.input.takeClicks()) {
      if (this.input.inside(click, BUTTONS.mute)) {
        this.audio.toggleMute();
        continue;
      }
      if (this.state === 'title') this.start();
      else if (this.state === 'caught' || this.state === 'escaped') this.restart();
    }
  }

  applyHit(text, byFarmer) {
    const t = this.turkey;
    const f = this.farmer;
    t.lives = Math.max(0, t.lives - 1);
    t.invuln = PHYSICS.invulnTime;
    t.stun = PHYSICS.stunTime;
    this.audio.hit();
    this.setMessage(text, '#e05a3c', 1.0);
    this.spawnBurst(t.x, t.y - 44, 14,
      ['#c0392b', '#e07b2a', '#8a4a2b', '#f7e8c8'], 220);

    if (byFarmer) {
      t.x += 170;
      f.x -= 90;
      f.alerted = false;
      f.alert = 0;
      f.lostTimer = 0;
      f.search = 0;
      f.lunge = 0;
      f.telegraph = 0;
    } else {
      t.x -= 48;
    }

    if (t.lives <= 0) {
      this.state = 'caught';
      this.audio.caught();
      this.setBanner('CAUGHT!', 'The farmer wins this round.', 3);
    }
  }

  updatePlaying(dt) {
    this.time += dt;
    const t = this.turkey;
    const f = this.farmer;
    const inp = this.input;

    if (inp.wasPressed('KeyH')) {
      if (t.hidden) {
        t.hidden = false;
        this.hideCover = null;
        f.search = 0;
        this.audio.unhide();
        this.setMessage('HERE I GO!', COLORS.gold, 0.7);
      } else if (t.onGround) {
        const c = this.findCover(t.x);
        if (c) {
          t.hidden = true;
          this.hideCover = c;
          f.lastSeen = t.x;
          f.search = PHYSICS.searchTime;
          this.audio.hide();
          this.setMessage('HIDING…', COLORS.cream, 0.8);
        } else {
          this.setMessage('NO COVER HERE!', '#e05a3c', 0.6);
        }
      }
    }

    const prevX = t.x;
    const speed = updateTurkey(t, inp, dt, this.audio);
    if (speed && t.onGround && !t.hidden) {
      const step = Math.floor(t.runPhase / 2.2);
      if (step !== this.lastStep) { this.lastStep = step; this.audio.step(); }
    }

    // Kernels close to the turkey are single-use; every tenth restores a heart.
    for (const c of this.world.corn || []) {
      if (c.taken) continue;
      if (Math.abs(c.x - t.x) < 34 && Math.abs(c.y - (t.y - 32)) < 46) {
        c.taken = true;
        t.corn += 1;
        this.score += CORN_VALUE;
        this.setMessage('+25 CORN', COLORS.gold, 0.6);
        this.spawnBurst(c.x, c.y, 8, ['#ffd166', '#f2b134'], 90);
        if (t.corn % CORN_LIFE_EVERY === 0) {
          t.lives = Math.min(3, t.lives + 1);
          this.setMessage('+1 LIFE!', COLORS.gold, 0.8);
        }
      }
    }

    // A lunge that ends without contact leaves the farmer briefly stunned.
    const wasLunging = f.lunge > 0;
    updateFarmer(f, t, dt);
    let hitByLunge = false;
    if (f.lunge > 0 && Math.abs(f.x - t.x) < 60 && t.invuln <= 0) {
      hitByLunge = true;
      this.applyHit('THE FARMER LUNGED!', true);
    }
    if (wasLunging && f.lunge <= 0 && !hitByLunge && f.stunned <= 0) {
      f.stunned = 1.2;
      f.lungeCooldown = Math.max(f.lungeCooldown, 3);
      this.setMessage('HE MISSED! RUN!', COLORS.gold, 0.8);
    }

    const lit = isTurkeyLit(f, t, this.time);
    if (lit) {
      f.alert = Math.min(1, f.alert + dt * PHYSICS.alertRise);
      f.lastSeen = t.x;
      f.lostTimer = 0;
      f.search = 0;
      if (f.alert >= 1 && !f.alerted) {
        f.alerted = true;
        this.audio.spotted();
        this.setMessage('SPOTTED!', '#e05a3c', 1.1);
        this.spawnBurst(t.x, t.y - 56, 9, ['#fff3b0', '#ffb347'], 150);
      }
    } else if (f.alerted) {
      f.lostTimer += dt;
      if (f.search <= 0) f.search = PHYSICS.searchTime;
      if (f.lostTimer >= PHYSICS.searchTime) {
        f.alerted = false;
        f.alert = 0;
        f.lostTimer = 0;
        this.audio.lost();
        this.setMessage('LOST HIM!', COLORS.gold, 0.9);
      }
    } else {
      f.alert = Math.max(0, f.alert - dt * PHYSICS.alertFall);
    }

    if (!t.hidden && t.invuln <= 0) {
      const tb = turkeyBox(t);
      for (const o of this.world.obstacles) {
        if (Math.abs(o.x - t.x) > 360) continue;
        const box = o.type === 'knife' ? obstacleKnifeBox(o, this.time) : obstacleBox(o);
        if (boxesOverlap(tb, box)) {
          this.applyHit(o.type === 'oven' ? 'TOUCHED THE OVEN!' : 'OUCH! WATCH OUT!', false);
          break;
        }
      }
      if (t.invuln <= 0 && f.x > t.x - 42 && f.x < t.x + 26) {
        this.applyHit('THE FARMER GOT YOU!', true);
      }
    }

    for (const o of this.world.obstacles) {
      if (!o.passed && o.x + o.w < t.x) {
        o.passed = true;
        const wasInAir = prevX - t.x < 0 && t.y < GROUND_Y - 46;
        if (wasInAir && !t.hidden && Math.abs(t.x - (o.x + o.w)) < 150) {
          this.style += 1;
          this.setMessage(`+60 NEAR MISS${this.style > 1 ? ' x' + this.style : ''}`, COLORS.gold, 0.7);
        }
      }
    }

    const si = stageForX(t.x);
    if (si !== this.stageIndex) {
      this.stageIndex = si;
      this.setBanner(STAGES[si].name, si === 2 ? 'Duck the knives. Find the window!' : 'The chase heats up.', 1.8);
    }

    this.distance = Math.max(this.distance, Math.floor(t.x / 40));
    this.score = this.distance * 10 + this.style * 60 + t.corn * CORN_VALUE;

    const gap = t.x - f.x;
    this.danger = f.alerted ? Math.max(0, Math.min(1, 1 - (gap - 40) / 300)) : 0;

    if (t.x >= EXIT_X) {
      this.state = 'escaped';
      this.score += 500;
      this.audio.escape();
      this.setBanner('ESCAPED!', 'You made it to the window!', 3);
      this.spawnBurst(t.x, 220, 40,
        ['#f2b134', '#e07b2a', '#a32d1c', '#f7e8c8', '#7d8a3c'], 320);
    }

    this.cameraX = t.x - 420;
    this.updateParticles(dt);
  }

  updateParticles(dt) {
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 700 * dt;
      p.rot += p.spin * dt;
      p.life -= dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
  }

  update(dt) {
    if (this.__freeze) {
      this.updateParticles(dt);
      if (this.bannerTimer > 0) this.bannerTimer -= dt;
      if (this.msgTimer > 0) this.msgTimer -= dt;
      return;
    }
    this.handleClicks();
    const inp = this.input;

    if (inp.wasPressed('KeyR')) {
      if (this.state === 'playing' || this.state === 'caught' || this.state === 'escaped') {
        this.restart();
        inp.endFrame();
        return;
      }
    }
    if (this.state === 'title' && (inp.wasPressed('Space') || inp.wasPressed('Enter'))) {
      this.start();
    } else if (this.state === 'playing') {
      this.updatePlaying(dt);
    }

    if (this.bannerTimer > 0) this.bannerTimer -= dt;
    if (this.msgTimer > 0) this.msgTimer -= dt;
    if (this.state === 'caught' || this.state === 'escaped') {
      this.time += dt;
      this.updateParticles(dt);
    }
    inp.endFrame();
  }

  render() {
    render(this, this.ctx);
  }
}

function bootstrap() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(window.location.search);
  const seed = parseInt(params.get('seed') || '1', 10) || 1;
  const shot = params.get('shot');
  document.body.classList.toggle('shot', Boolean(shot));

  const game = new Game(canvas, ctx);
  game.reset(seed);

  if (shot) {
    applyShot(game, shot);
    game.render();
    return;
  }

  game.state = 'title';
  game.render();

  let accumulator = 0;
  let previous = 0;
  function frame(ts) {
    if (!previous) previous = ts;
    let delta = (ts - previous) / 1000;
    previous = ts;
    if (delta > 0.1) delta = 0.1;
    accumulator += delta;
    while (accumulator >= DT) {
      game.update(DT);
      accumulator -= DT;
    }
    game.render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
