// Turkey Run canvas rendering module.
import {
  WIDTH, HEIGHT, GROUND_Y, COLORS, BUTTONS, STAGES, EXIT_X,
} from './config.js';
import { stageForX, knifeDrop, obstacleKnifeBox } from './world.js';
import { spotlightOrigin, spotlightAngle } from './entities.js';

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function label(ctx, text, x, y, size, color, align, stroke) {
  ctx.save();
  ctx.font = `bold ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  if (stroke) {
    ctx.lineWidth = Math.max(3, size / 9);
    ctx.strokeStyle = stroke;
    ctx.strokeText(text, x, y);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawBackground(ctx, stage, cam, time) {
  if (stage === 0) {
    const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    g.addColorStop(0, '#f7c978');
    g.addColorStop(0.55, '#f6dcac');
    g.addColorStop(1, '#efc98b');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ellipse(ctx, 1040, 132, 66, 66, '#ffe6a0');
    ellipse(ctx, 1040, 132, 92, 92, 'rgba(255,226,150,0.25)');

    for (let i = 0; i < 5; i++) {
      const cx = ((i * 360 - cam * 0.18) % 1900 + 1900) % 1900 - 200;
      const cy = 90 + (i % 3) * 42;
      ellipse(ctx, cx, cy, 56, 20, 'rgba(255,255,255,0.55)');
      ellipse(ctx, cx + 34, cy - 10, 38, 18, 'rgba(255,255,255,0.5)');
    }

    ctx.fillStyle = '#d9a24e';
    ctx.beginPath();
    ctx.moveTo(0, 430);
    for (let x = 0; x <= WIDTH; x += 40) {
      ctx.lineTo(x, 410 + Math.sin((x + cam * 0.22) * 0.008) * 34);
    }
    ctx.lineTo(WIDTH, HEIGHT); ctx.lineTo(0, HEIGHT); ctx.fill();

    ctx.fillStyle = '#b97a37';
    ctx.beginPath();
    ctx.moveTo(0, 490);
    for (let x = 0; x <= WIDTH; x += 40) {
      ctx.lineTo(x, 470 + Math.sin((x * 0.011) + cam * 0.35) * 20);
    }
    ctx.lineTo(WIDTH, HEIGHT); ctx.lineTo(0, HEIGHT); ctx.fill();

    ctx.fillStyle = '#8f5a2c';
    ctx.fillRect(0, GROUND_Y, WIDTH, HEIGHT - GROUND_Y);
    ctx.fillStyle = '#a9703a';
    ctx.fillRect(0, GROUND_Y, WIDTH, 12);
  } else if (stage === 1) {
    const g = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    g.addColorStop(0, '#6b4024');
    g.addColorStop(1, '#462817');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.strokeStyle = 'rgba(30,14,6,0.35)';
    ctx.lineWidth = 3;
    for (let x = 0; x < WIDTH + 80; x += 80) {
      ctx.beginPath(); ctx.moveTo(x - (cam * 0.4) % 80, 0); ctx.lineTo(x - (cam * 0.4) % 80, HEIGHT); ctx.stroke();
    }
    ctx.fillStyle = '#3a2011';
    for (let x = -80; x < WIDTH + 120; x += 240) {
      const bx = x - (cam * 0.55) % 240;
      ctx.fillRect(bx, 0, 18, HEIGHT);
      ctx.fillRect(bx, 96, 240, 16);
    }
    const lampX = 200 - (cam * 0.5) % 420;
    for (let i = -1; i < 4; i++) {
      const lx = lampX + i * 420;
      ctx.strokeStyle = '#2c180c'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, 118); ctx.stroke();
      ellipse(ctx, lx, 136, 20, 26, '#ffd979');
      ellipse(ctx, lx, 136, 34, 40, 'rgba(255,205,110,0.2)');
    }
    ctx.fillStyle = '#5c341c';
    ctx.fillRect(0, GROUND_Y, WIDTH, HEIGHT - GROUND_Y);
    ctx.fillStyle = '#7a4a28';
    ctx.fillRect(0, GROUND_Y, WIDTH, 10);
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    g.addColorStop(0, '#e7e2d4');
    g.addColorStop(1, '#cfc7b4');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.strokeStyle = 'rgba(120,110,95,0.35)';
    ctx.lineWidth = 2;
    for (let y = 20; y < GROUND_Y; y += 70) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(WIDTH, y); ctx.stroke();
    }
    for (let x = 0; x < WIDTH; x += 90) {
      ctx.beginPath(); ctx.moveTo(x - (cam * 0.4) % 90, 0); ctx.lineTo(x - (cam * 0.4) % 90, GROUND_Y); ctx.stroke();
    }
    const wx = 980 - (cam * 0.2) % 1400;
    ctx.fillStyle = '#8fb7c4';
    roundRect(ctx, wx, 80, 230, 190, 8); ctx.fill();
    ctx.fillStyle = '#c98a3e';
    ctx.fillRect(wx, 214, 230, 56);
    ellipse(ctx, wx + 184, 128, 26, 26, '#ffe6a0');
    ctx.fillStyle = '#5f5346';
    ctx.fillRect(wx + 111, 80, 8, 190);
    ctx.fillRect(wx, 170, 230, 8);
    ctx.fillStyle = '#b9b0a0';
    ctx.fillRect(0, GROUND_Y, WIDTH, HEIGHT - GROUND_Y);
    ctx.fillStyle = '#d8cfbd';
    ctx.fillRect(0, GROUND_Y, WIDTH, 10);
    ctx.strokeStyle = 'rgba(90,80,70,0.3)'; ctx.lineWidth = 2;
    for (let x = 0; x < WIDTH; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, GROUND_Y + 10); ctx.lineTo(x, HEIGHT); ctx.stroke();
    }
  }
}

function drawTree(ctx, x, y, s) {
  ctx.fillStyle = '#6d4323';
  ctx.fillRect(x - 9 * s, y - 110 * s, 18 * s, 110 * s);
  const blobs = [[-38, -140, 42], [30, -150, 46], [0, -186, 52], [-14, -120, 40]];
  blobs.forEach((b, i) => {
    ellipse(ctx, x + b[0] * s, y + b[1] * s, b[2] * s, b[2] * 0.82 * s,
      ['#c9621f', '#e08a24', '#a8441c', '#d4a732'][i % 4]);
  });
}

function drawBarnShape(ctx, x, y, s) {
  ctx.fillStyle = '#9c3f26';
  ctx.fillRect(x - 90 * s, y - 150 * s, 180 * s, 150 * s);
  ctx.beginPath();
  ctx.moveTo(x - 108 * s, y - 150 * s);
  ctx.lineTo(x, y - 214 * s);
  ctx.lineTo(x + 108 * s, y - 150 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2d6a2';
  ctx.fillRect(x - 22 * s, y - 96 * s, 44 * s, 96 * s);
  ctx.strokeStyle = '#f2d6a2'; ctx.lineWidth = 5 * s;
  ctx.beginPath();
  ctx.moveTo(x - 90 * s, y - 150 * s); ctx.lineTo(x + 90 * s, y - 6 * s);
  ctx.moveTo(x + 90 * s, y - 150 * s); ctx.lineTo(x - 90 * s, y - 6 * s);
  ctx.stroke();
}

function drawDecor(ctx, d, cam, stage) {
  const x = d.x - cam * 0.78;
  const s = d.scale;
  if (x < -220 || x > WIDTH + 220) return;
  const y = d.y + 6;
  ctx.save();
  if (d.flip) { ctx.translate(x, 0); ctx.scale(-1, 1); }
  const px = d.flip ? 0 : x;
  if (stage === 0) {
    if (d.kind === 0) drawTree(ctx, px, y, s);
    else if (d.kind === 1) {
      ctx.fillStyle = '#7d4a26';
      ctx.fillRect(px - 50 * s, y - 58 * s, 100 * s, 9 * s);
      ctx.fillRect(px - 50 * s, y - 34 * s, 100 * s, 9 * s);
      ctx.fillRect(px - 44 * s, y - 66 * s, 10 * s, 66 * s);
      ctx.fillRect(px + 34 * s, y - 66 * s, 10 * s, 66 * s);
    } else if (d.kind === 2) drawBarnShape(ctx, px, y, s * 0.78);
    else if (d.kind === 3) {
      ellipse(ctx, px, y - 26 * s, 34 * s, 16 * s, '#a8642c');
    } else if (d.kind === 4) {
      ctx.fillStyle = '#8a5230';
      ctx.fillRect(px - 5 * s, y - 70 * s, 10 * s, 70 * s);
      ctx.fillStyle = '#e8c46a';
      roundRect(ctx, px - 26 * s, y - 96 * s, 52 * s, 26 * s, 4); ctx.fill();
    } else {
      ellipse(ctx, px, y - 12 * s, 26 * s, 12 * s, '#b97a37');
    }
  } else if (stage === 1) {
    if (d.kind === 0 || d.kind === 3) {
      ctx.fillStyle = '#c99a4a';
      roundRect(ctx, px - 40 * s, y - 42 * s, 80 * s, 42 * s, 8); ctx.fill();
      ctx.strokeStyle = '#9a6f30'; ctx.lineWidth = 3 * s;
      ctx.strokeRect(px - 40 * s, y - 42 * s, 80 * s, 42 * s);
    } else if (d.kind === 1) {
      ctx.fillStyle = '#6d4323';
      roundRect(ctx, px - 20 * s, y - 54 * s, 40 * s, 54 * s, 8); ctx.fill();
      ctx.fillStyle = '#4a2c16';
      ctx.fillRect(px - 20 * s, y - 44 * s, 40 * s, 5 * s);
      ctx.fillRect(px - 20 * s, y - 18 * s, 40 * s, 5 * s);
    } else if (d.kind === 4) {
      ctx.fillStyle = '#4a2a14';
      ctx.fillRect(px - 6 * s, 0, 12 * s, GROUND_Y);
    } else if (d.kind === 5) {
      ctx.strokeStyle = 'rgba(240,230,200,0.4)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(px, 20, 40 * s, 0, Math.PI / 2); ctx.stroke();
    }
  } else {
    if (d.kind === 0) {
      ctx.fillStyle = '#8a5230';
      roundRect(ctx, px - 22 * s, y - 26 * s, 44 * s, 26 * s, 4); ctx.fill();
      ellipse(ctx, px, y - 44 * s, 26 * s, 22 * s, '#6f8f42');
      ellipse(ctx, px + 14 * s, y - 54 * s, 16 * s, 16 * s, '#87a552');
    } else if (d.kind === 1) {
      ctx.strokeStyle = '#5c5c62'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, 92); ctx.stroke();
      ellipse(ctx, px, 104, 28 * s, 9 * s, '#8b8b92');
    } else if (d.kind === 2) {
      ctx.fillStyle = '#9c6a3e';
      roundRect(ctx, px - 40 * s, y - 90 * s, 80 * s, 90 * s, 4); ctx.fill();
      ctx.fillStyle = '#7d5230';
      ctx.fillRect(px - 36 * s, y - 78 * s, 72 * s, 4 * s);
      ctx.fillRect(px - 36 * s, y - 46 * s, 72 * s, 4 * s);
    } else if (d.kind === 4) {
      ctx.fillStyle = '#e8dcc4';
      roundRect(ctx, px - 26 * s, y - 16 * s, 52 * s, 16 * s, 3); ctx.fill();
    }
  }
  ctx.restore();
}

function drawCover(ctx, c, cam) {
  const x = c.x - cam;
  const y = GROUND_Y;
  if (x < -160 || x > WIDTH + 160) return;
  ctx.save();
  if (c.type === 'haystack') {
    ellipse(ctx, x, y - c.h * 0.42, c.w / 2, c.h / 2, '#d9a94a');
    ctx.strokeStyle = '#a87b2e'; ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(x + i * 16, y - c.h + 6);
      ctx.lineTo(x + i * 22, y - 6);
      ctx.stroke();
    }
    ctx.fillStyle = '#8a5230';
    ctx.fillRect(x - c.w / 2 + 6, y - 20, c.w - 12, 7);
  } else if (c.type === 'barrel') {
    ctx.fillStyle = '#7a4a28';
    roundRect(ctx, x - c.w / 2, y - c.h, c.w, c.h, 10); ctx.fill();
    ctx.fillStyle = '#b08b4c';
    ctx.fillRect(x - c.w / 2, y - c.h + 14, c.w, 7);
    ctx.fillRect(x - c.w / 2, y - 26, c.w, 7);
    ctx.strokeStyle = '#5c341c'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - c.w / 2 + 10, y - c.h + 8); ctx.lineTo(x - c.w / 2 + 10, y - 6); ctx.stroke();
  } else {
    ctx.fillStyle = '#8a5230';
    roundRect(ctx, x - c.w / 2, y - c.h, c.w, c.h, 5); ctx.fill();
    ctx.fillStyle = '#6b3d20';
    ctx.fillRect(x - c.w / 2 + 5, y - c.h + 8, c.w - 10, 6);
    ctx.fillRect(x - c.w / 2 + 5, y - c.h * 0.52, c.w - 10, c.h * 0.42);
    ellipse(ctx, x + c.w / 2 - 16, y - c.h * 0.3, 4, 4, '#e8c46a');
  }
  ctx.restore();
}

function drawObstacle(ctx, o, cam, time) {
  const x = o.x - cam;
  const y = GROUND_Y;
  if (x < -200 || x > WIDTH + 200) return;
  ctx.save();
  if (o.type === 'fence') {
    ctx.fillStyle = '#7d4a26';
    ctx.fillRect(x + 4, y - 62, 11, 62);
    ctx.fillRect(x + o.w - 15, y - 62, 11, 62);
    ctx.fillStyle = '#9c6234';
    ctx.fillRect(x, y - 50, o.w, 10);
    ctx.fillRect(x, y - 26, o.w, 10);
  } else if (o.type === 'haybale') {
    ctx.fillStyle = '#d9a94a';
    roundRect(ctx, x, y - o.h, o.w, o.h, 10); ctx.fill();
    ctx.strokeStyle = '#a87b2e'; ctx.lineWidth = 3;
    for (let i = 1; i < 5; i++) {
      ctx.beginPath(); ctx.moveTo(x + i * o.w / 5, y - o.h + 4); ctx.lineTo(x + i * o.w / 5, y - 4); ctx.stroke();
    }
    ctx.fillStyle = '#8a5230';
    ctx.fillRect(x + 8, y - o.h + 18, o.w - 16, 6);
    ctx.fillRect(x + 8, y - 24, o.w - 16, 6);
  } else if (o.type === 'crate') {
    ctx.fillStyle = '#a06a38';
    ctx.fillRect(x, y - o.h, o.w, o.h);
    ctx.strokeStyle = '#6b3d20'; ctx.lineWidth = 5;
    ctx.strokeRect(x + 3, y - o.h + 3, o.w - 6, o.h - 6);
    ctx.beginPath();
    ctx.moveTo(x + 5, y - o.h + 5); ctx.lineTo(x + o.w - 5, y - 5);
    ctx.moveTo(x + o.w - 5, y - o.h + 5); ctx.lineTo(x + 5, y - 5);
    ctx.stroke();
  } else if (o.type === 'haystack') {
    ellipse(ctx, x + o.w / 2, y - o.h * 0.42, o.w / 2, o.h / 2, '#c99643');
    ctx.strokeStyle = '#92682b'; ctx.lineWidth = 3;
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.moveTo(x + 8 + i * 15, y - o.h + 10);
      ctx.lineTo(x + 12 + i * 16, y - 8);
      ctx.stroke();
    }
  } else if (o.type === 'oven') {
    ctx.fillStyle = '#6f7378';
    roundRect(ctx, x, y - o.h, o.w, o.h, 8); ctx.fill();
    ctx.fillStyle = '#4b4e52';
    roundRect(ctx, x + 10, y - o.h + 12, o.w - 20, o.h * 0.52, 6); ctx.fill();
    const glow = 0.55 + Math.sin(time * 4 + o.phase) * 0.25;
    ctx.fillStyle = `rgba(255,110,40,${glow})`;
    roundRect(ctx, x + 18, y - o.h + 20, o.w - 36, o.h * 0.42, 4); ctx.fill();
    ctx.strokeStyle = '#b9c0c6'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(x + 18, y - o.h * 0.26); ctx.lineTo(x + o.w - 18, y - o.h * 0.26); ctx.stroke();
    ctx.fillStyle = '#3b3d40';
    ctx.fillRect(x + 8, y - 12, 16, 12);
    ctx.fillRect(x + o.w - 24, y - 12, 16, 12);
  } else if (o.type === 'counter') {
    ctx.fillStyle = '#a8763f';
    ctx.fillRect(x, y - o.h, o.w, o.h);
    ctx.fillStyle = '#ede0c4';
    ctx.fillRect(x - 4, y - o.h - 10, o.w + 8, 14);
    ctx.fillStyle = '#7d5230';
    ctx.fillRect(x + 12, y - o.h + 16, o.w - 24, 24);
    ctx.fillRect(x + 12, y - o.h + 50, o.w - 24, 24);
    ellipse(ctx, x + o.w / 2, y - o.h + 28, 5, 5, '#e8c46a');
    ellipse(ctx, x + o.w / 2, y - o.h + 62, 5, 5, '#e8c46a');
  } else if (o.type === 'knife') {
    const box = obstacleKnifeBox(o, time);
    const top = box.y;
    ctx.strokeStyle = '#5c5c62'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, top + 6); ctx.stroke();
    ctx.fillStyle = '#8a8a92';
    roundRect(ctx, x - 9, top + 2, 18, 22, 4); ctx.fill();
    ctx.fillStyle = '#cfd6dc';
    ctx.beginPath();
    ctx.moveTo(x - o.w / 2, top + 22);
    ctx.lineTo(x + o.w / 2, top + 22);
    ctx.lineTo(x + o.w / 2 - 6, top + o.h);
    ctx.lineTo(x - o.w / 2 + 4, top + o.h);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - o.w / 2 + 4, top + 26); ctx.lineTo(x - o.w / 2 + 8, top + o.h - 4); ctx.stroke();
  }
  ctx.restore();
}

function drawSpotlight(ctx, game, cam, time) {
  const f = game.farmer;
  const o = spotlightOrigin(f);
  const ox = o.x - cam;
  const oy = o.y;
  const a = spotlightAngle(f, time);
  const len = 380;
  const spread = 0.2;
  const p1x = ox + Math.cos(a - spread) * len;
  const p1y = oy + Math.sin(a - spread) * len;
  const p2x = ox + Math.cos(a + spread) * len;
  const p2y = oy + Math.sin(a + spread) * len;
  const grad = ctx.createRadialGradient(ox, oy, 10, ox, oy, len);
  const hot = f.alerted ? 'rgba(255,150,70,0.42)' : 'rgba(255,243,176,0.34)';
  grad.addColorStop(0, hot);
  grad.addColorStop(1, 'rgba(255,243,176,0)');
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(ox, oy); ctx.lineTo(p1x, p1y); ctx.lineTo(p2x, p2y);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawFarmer(ctx, f, cam, time, game) {
  const x = f.x - cam;
  const y = GROUND_Y;
  if (x < -140 || x > WIDTH + 140) return;
  ctx.save();
  if (f.lunge > 0) ctx.translate(-6, 0);
  ellipse(ctx, x, y + 2, 34, 9, 'rgba(0,0,0,0.22)');

  const swing = Math.sin(f.step) * (f.alerted ? 16 : 10);
  ctx.strokeStyle = '#33465e'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 8, y - 34); ctx.lineTo(x - 12 + swing, y - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 8, y - 34); ctx.lineTo(x + 12 - swing, y - 4); ctx.stroke();
  ctx.fillStyle = '#3a2114';
  ctx.fillRect(x - 24 + swing, y - 8, 24, 8);
  ctx.fillRect(x + 2 - swing, y - 8, 24, 8);

  ctx.fillStyle = '#b8461f';
  roundRect(ctx, x - 26, y - 82, 52, 50, 10); ctx.fill();
  ctx.strokeStyle = '#7d2f16'; ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath(); ctx.moveTo(x - 24, y - 76 + i * 12); ctx.lineTo(x + 24, y - 76 + i * 12); ctx.stroke();
  }
  ctx.fillStyle = '#3d5a82';
  roundRect(ctx, x - 20, y - 60, 40, 34, 6); ctx.fill();
  ctx.fillStyle = '#e8c46a';
  ctx.fillRect(x - 18, y - 60, 4, 34);
  ctx.fillRect(x + 14, y - 60, 4, 34);

  ctx.strokeStyle = '#b8461f'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(x + 18, y - 74); ctx.lineTo(x + 30, y - 78); ctx.stroke();
  ellipse(ctx, x + 32, y - 80, 9, 9, '#e8c46a');

  ellipse(ctx, x, y - 96, 19, 21, '#e9b98a');
  ctx.fillStyle = '#7a4a2a';
  ctx.beginPath();
  ctx.moveTo(x - 22, y - 106); ctx.lineTo(x + 22, y - 106);
  ctx.lineTo(x + 14, y - 112); ctx.lineTo(x - 14, y - 112); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d9a24e';
  ctx.fillRect(x - 17, y - 120, 34, 12);
  ctx.fillStyle = '#6b3d20';
  ctx.fillRect(x - 17, y - 112, 34, 4);
  ctx.fillStyle = '#7a4a2a';
  ctx.beginPath();
  ctx.ellipse(x - 9, y - 94, 11, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + 9, y - 94, 11, 5, 0, 0, Math.PI * 2); ctx.fill();
  ellipse(ctx, x - 6, y - 99, 2.4, 2.4, '#2a160e');
  ellipse(ctx, x + 6, y - 99, 2.4, 2.4, '#2a160e');
  if (f.alerted) {
    ctx.strokeStyle = '#6b2114'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - 12, y - 106); ctx.lineTo(x - 2, y - 102); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 12, y - 106); ctx.lineTo(x + 2, y - 102); ctx.stroke();
    label(ctx, '!', x, y - 146, 34, COLORS.red, 'center');
  }

  ctx.fillStyle = '#ffd979';
  ctx.beginPath();
  ctx.arc(x + 26, GROUND_Y - 78, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,225,140,0.4)';
  ctx.beginPath(); ctx.arc(x + 26, GROUND_Y - 78, 18, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawTurkey(ctx, t, cam, game) {
  const x = t.x - cam;
  const y = t.y;
  if (x < -120 || x > WIDTH + 120) return;
  ctx.save();
  if (t.invuln > 0 && Math.floor(t.invuln * 14) % 2 === 0) ctx.globalAlpha = 0.45;
  if (t.hidden) ctx.globalAlpha = 0.82;

  ellipse(ctx, x, GROUND_Y + 2, 30, 8, 'rgba(0,0,0,0.2)');

  const swing = t.onGround && !t.hidden ? Math.sin(t.runPhase) * 11 : -6;
  ctx.strokeStyle = '#d98a2b'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 9, y - 16); ctx.lineTo(x - 10 + swing, y - 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 9, y - 16); ctx.lineTo(x + 10 - swing, y - 2); ctx.stroke();
  ctx.strokeStyle = '#c47620'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x - 18 + swing, y - 2); ctx.lineTo(x - 4 + swing, y - 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 4 - swing, y - 2); ctx.lineTo(x + 18 - swing, y - 2); ctx.stroke();

  const feathers = [
    [-34, -58, 0.5, '#a32d1c'], [-26, -72, 0.32, '#e07b2a'],
    [-14, -80, 0.12, '#f2b134'], [-2, -78, -0.08, '#f7e8c8'],
    [-40, -44, 0.72, '#b8461f'],
  ];
  feathers.forEach((f) => {
    ctx.save();
    ctx.translate(x + f[0], y + f[1]);
    ctx.rotate(f[2]);
    ellipse(ctx, 0, 0, 12, 26, f[3]);
    ellipse(ctx, 0, 2, 5, 18, 'rgba(255,255,255,0.18)');
    ctx.restore();
  });

  ellipse(ctx, x, y - 40, 30, 29, '#8a4a2b');
  ellipse(ctx, x - 4, y - 38, 22, 22, '#a55e31');
  ellipse(ctx, x - 8, y - 42, 12, 16, '#c2793c');

  ctx.strokeStyle = '#8a4a2b'; ctx.lineWidth = 14; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 10, y - 54); ctx.lineTo(x + 16, y - 76); ctx.stroke();
  ellipse(ctx, x + 18, y - 80, 15, 15, '#9c5730');

  ctx.fillStyle = '#f2b134';
  ctx.beginPath();
  ctx.moveTo(x + 28, y - 82); ctx.lineTo(x + 48, y - 76); ctx.lineTo(x + 28, y - 71);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.ellipse(x + 26, y - 88, 5, 10, -0.4, 0, Math.PI * 2); ctx.fill();
  ellipse(ctx, x + 18, y - 68, 5, 8, '#c0392b');

  ellipse(ctx, x + 21, y - 84, 5, 6, '#fff8e6');
  ellipse(ctx, x + 22, y - 84, 2.4, 3, '#2a160e');

  ctx.strokeStyle = '#7d3f22'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x - 2, y - 42, 15, -0.4, 1.2); ctx.stroke();

  if (t.sprinting && t.onGround && !t.hidden) {
    ctx.fillStyle = 'rgba(245,232,205,0.75)';
    for (let i = 0; i < 3; i++) {
      ellipse(ctx, x - 34 - i * 16, y - 30 - i * 6, 4 - i, 3 - i * 0.5, 'rgba(245,232,205,0.6)');
    }
  }
  if (t.hidden) {
    label(ctx, 'shh…', x, y - 104, 18, COLORS.cream, 'center', COLORS.ink);
  }
  ctx.restore();

  if (t.hidden && game.hideCover) {
    drawCover(ctx, game.hideCover, cam);
  }
}

function drawParticles(ctx, game, cam) {
  game.particles.forEach((p) => {
    const x = p.x - cam;
    if (x < -40 || x > WIDTH + 40) return;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.6));
    ctx.translate(x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7);
    ctx.restore();
  });
}

function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, size * 0.32);
  ctx.bezierCurveTo(-size, -size * 0.5, -size * 0.55, -size, 0, -size * 0.36);
  ctx.bezierCurveTo(size * 0.55, -size, size, -size * 0.5, 0, size * 0.32);
  ctx.closePath();
  ctx.fillStyle = filled ? '#d8432c' : 'rgba(255,255,255,0.18)';
  ctx.fill();
  ctx.strokeStyle = '#5c1c12'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}

function drawHud(ctx, game) {
  if (game.state === 'title') return;
  ctx.save();
  ctx.fillStyle = 'rgba(40,22,12,0.72)';
  roundRect(ctx, 20, 16, 1240, 68, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(232,196,106,0.5)'; ctx.lineWidth = 2; ctx.stroke();

  label(ctx, 'SCORE', 44, 36, 15, COLORS.gold);
  label(ctx, String(game.score).padStart(5, '0'), 44, 62, 28, COLORS.cream);

  label(ctx, 'DISTANCE', 470, 36, 15, COLORS.gold, 'center');
  label(ctx, `${game.distance} m`, 470, 62, 26, COLORS.cream, 'center');

  label(ctx, 'LIVES', 800, 36, 15, COLORS.gold);
  for (let i = 0; i < 3; i++) drawHeart(ctx, 818 + i * 34, 60, 14, i < game.turkey.lives);

  const stage = STAGES[game.stageIndex];
  label(ctx, stage.name, 1180, 36, 16, COLORS.gold, 'right');
  label(ctx, `x ${game.distance}/225`, 1180, 62, 20, COLORS.cream, 'right');

  if (game.farmer.alert > 0.02 && !game.farmer.alerted) {
    const bw = 240, bx = WIDTH / 2 - bw / 2, by = 96;
    ctx.fillStyle = 'rgba(40,22,12,0.7)';
    roundRect(ctx, bx - 6, by - 6, bw + 12, 22, 8); ctx.fill();
    ctx.fillStyle = '#6b3d20';
    roundRect(ctx, bx, by, bw, 10, 5); ctx.fill();
    ctx.fillStyle = game.farmer.alert > 0.7 ? COLORS.red : COLORS.gold;
    roundRect(ctx, bx, by, bw * Math.min(1, game.farmer.alert), 10, 5); ctx.fill();
    label(ctx, 'SPOTLIGHT!', WIDTH / 2, by + 24, 14, COLORS.cream, 'center');
  }
  ctx.restore();
}

function drawFeedback(ctx, game) {
  if (game.bannerTimer > 0) {
    const a = Math.min(1, game.bannerTimer * 1.5);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(60,28,14,0.85)';
    roundRect(ctx, WIDTH / 2 - 240, 250, 480, 96, 14); ctx.fill();
    label(ctx, game.bannerText, WIDTH / 2, 284, 42, COLORS.cream, 'center');
    label(ctx, game.bannerSub || '', WIDTH / 2, 322, 18, COLORS.gold, 'center');
    ctx.restore();
  }
  if (game.msgTimer > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, game.msgTimer * 2);
    label(ctx, game.msgText, WIDTH / 2, 168, 38, game.msgColor || COLORS.gold, 'center', COLORS.ink);
    ctx.restore();
  }
  if (game.danger > 0 && game.state === 'playing') {
    ctx.save();
    const g = ctx.createRadialGradient(WIDTH / 2, HEIGHT / 2, 220, WIDTH / 2, HEIGHT / 2, 720);
    g.addColorStop(0, 'rgba(160,40,20,0)');
    g.addColorStop(1, `rgba(160,40,20,${0.3 * game.danger})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.restore();
  }
}

function drawButton(ctx, rect, text, accent) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  roundRect(ctx, rect.x + 3, rect.y + 5, rect.w, rect.h, 12); ctx.fill();
  const g = ctx.createLinearGradient(0, rect.y, 0, rect.y + rect.h);
  g.addColorStop(0, accent || '#f2b134');
  g.addColorStop(1, '#d8861f');
  ctx.fillStyle = g;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12); ctx.fill();
  ctx.strokeStyle = '#6b3d20'; ctx.lineWidth = 4; ctx.stroke();
  label(ctx, text, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, 26, '#4a2510', 'center');
  ctx.restore();
}

function drawTitle(ctx, game) {
  ctx.save();
  const g = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  g.addColorStop(0, 'rgba(30,15,8,0.55)');
  g.addColorStop(0.5, 'rgba(30,15,8,0.30)');
  g.addColorStop(1, 'rgba(30,15,8,0.72)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.fillStyle = 'rgba(40,20,10,0.78)';
  roundRect(ctx, 300, 118, 680, 430, 22); ctx.fill();
  ctx.strokeStyle = COLORS.gold; ctx.lineWidth = 4; ctx.stroke();

  label(ctx, 'TURKEY RUN', WIDTH / 2, 196, 78, COLORS.gold, 'center', '#4a2510');
  label(ctx, 'ESCAPE THE THANKSGIVING FEAST', WIDTH / 2, 252, 22, COLORS.cream, 'center');

  ctx.save();
  ctx.translate(WIDTH / 2 - 190, 340);
  ctx.scale(1.7, 1.7);
  drawTurkey(ctx, { x: 0, y: 50, w: 54, h: 64, vy: 0, onGround: true, hidden: false, invuln: 0, stun: 0, runPhase: 0.4, sprinting: false }, 0, game);
  ctx.restore();
  drawButton(ctx, BUTTONS.start, 'START RUN');
  label(ctx, 'Arrows / WASD · Space jump · H hide · R restart', WIDTH / 2, 550, 17, '#e9cf9e', 'center');
  ctx.restore();
}

function drawEnd(ctx, game) {
  ctx.save();
  ctx.fillStyle = 'rgba(26,12,6,0.72)';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = 'rgba(40,20,10,0.9)';
  roundRect(ctx, 340, 118, 600, 470, 22); ctx.fill();
  ctx.strokeStyle = game.state === 'escaped' ? COLORS.gold : COLORS.red;
  ctx.lineWidth = 5; ctx.stroke();

  const escaped = game.state === 'escaped';
  label(ctx, escaped ? 'ESCAPED!' : 'CAUGHT!', WIDTH / 2, 196, 74,
    escaped ? COLORS.gold : '#e05a3c', 'center', '#3a140c');
  label(ctx, escaped ? 'You made it to the window. Turkey is safe!' : 'The farmer got you. Dinner is served…',
    WIDTH / 2, 252, 19, COLORS.cream, 'center');

  label(ctx, 'FINAL SCORE', WIDTH / 2, 310, 16, COLORS.gold, 'center');
  label(ctx, String(game.score), WIDTH / 2, 350, 46, COLORS.cream, 'center');
  label(ctx, `Distance ${game.distance} m  ·  Near misses ${game.style}`, WIDTH / 2, 392, 18, '#e9cf9e', 'center');
  label(ctx, `Stage reached: ${STAGES[game.stageIndex].name}`, WIDTH / 2, 422, 16, '#e9cf9e', 'center');

  drawButton(ctx, BUTTONS.restart, 'RUN AGAIN', escaped ? '#f2b134' : '#e07b2a');
  label(ctx, 'Press R or click to restart', WIDTH / 2, 568, 14, '#c9ad7c', 'center');
  ctx.restore();
}

function drawMuteButton(ctx, game) {
  if (game.state === 'title') return;
  const r = BUTTONS.mute;
  ctx.save();
  ctx.fillStyle = 'rgba(40,22,12,0.7)';
  roundRect(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
  label(ctx, game.audio.muted ? 'OFF' : 'ON', r.x + r.w / 2, r.y + r.h / 2, 16, COLORS.cream, 'center');
  ctx.restore();
}

export function render(game, ctx) {
  const cam = game.cameraX;
  const time = game.time;
  const stage = stageForX(Math.max(0, game.turkey.x));

  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  drawBackground(ctx, stage, cam, time);
  game.world.decor.forEach((d) => drawDecor(ctx, d, cam, stage));
  game.world.cover.forEach((c) => drawCover(ctx, c, cam));
  game.world.obstacles.forEach((o) => drawObstacle(ctx, o, cam, time));

  drawSpotlight(ctx, game, cam, time);
  drawFarmer(ctx, game.farmer, cam, time, game);
  drawTurkey(ctx, game.turkey, cam, game);
  drawParticles(ctx, game, cam);

  if (game.state !== 'title' && game.turkey.x > EXIT_X - 700) {
    const ex = EXIT_X - cam;
    ctx.save();
    ctx.strokeStyle = COLORS.gold; ctx.lineWidth = 8;
    ctx.strokeRect(ex - 40, 200, 80, GROUND_Y - 200);
    label(ctx, 'EXIT', ex, 180, 22, COLORS.gold, 'center', COLORS.ink);
    ctx.restore();
  }

  drawHud(ctx, game);
  drawFeedback(ctx, game);
  if (game.state === 'title') drawTitle(ctx, game);
  if (game.state === 'caught' || game.state === 'escaped') drawEnd(ctx, game);
  drawMuteButton(ctx, game);
}
