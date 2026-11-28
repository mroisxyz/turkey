// Turkey Run canvas renderer: hand-crafted autumn indie-game art throughout.
import {
  WIDTH, HEIGHT, GROUND_Y, COLORS, BUTTONS, STAGES, EXIT_X,
} from './config.js';
import { stageForX, knifeDrop, obstacleKnifeBox } from './world.js';
import { spotlightOrigin, spotlightAngle } from './entities.js';
import { drawTurkey, drawFarmer } from './player.js';
import { activeShot, composeShot } from './shots.js';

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
    ctx.lineJoin = 'round';
    ctx.strokeText(text, x, y);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function ellipse(ctx, x, y, rx, ry, color, rot) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2);
  ctx.fill();
}

function polygon(ctx, pts, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fill();
}

function drawSky(ctx, top, mid, low) {
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, top); g.addColorStop(0.58, mid); g.addColorStop(1, low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

function drawClouds(ctx, cam, tint) {
  for (let i = 0; i < 7; i++) {
    const cx = ((i * 330 - cam * 0.12) % 2200 + 2200) % 2200 - 260;
    const cy = 70 + (i % 4) * 46;
    ellipse(ctx, cx, cy, 62, 17, tint);
    ellipse(ctx, cx + 38, cy - 11, 44, 19, tint);
    ellipse(ctx, cx - 34, cy + 3, 36, 13, tint);
  }
}

function drawStringLights(ctx, cam, y) {
  ctx.save();
  ctx.strokeStyle = '#3a2114'; ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x <= WIDTH; x += 24) {
    const yy = y + Math.sin((x + cam * 0.3) * 0.012) * 16;
    if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
  }
  ctx.stroke();
  const warm = ['#ffd979', '#ffb347', '#fff3b0', '#f2a25a'];
  for (let x = 30; x < WIDTH; x += 104) {
    const yy = y + Math.sin((x + cam * 0.3) * 0.012) * 16 + 4;
    ctx.strokeStyle = '#3a2114'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x, yy + 10); ctx.stroke();
    const glow = ctx.createRadialGradient(x, yy + 14, 1, x, yy + 14, 22);
    glow.addColorStop(0, 'rgba(255,214,120,0.5)');
    glow.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = glow; ctx.fillRect(x - 24, yy - 10, 48, 48);
    ellipse(ctx, x, yy + 14, 6, 8, warm[(x / 104 | 0) % warm.length]);
    ellipse(ctx, x - 1.6, yy + 12, 1.8, 2.4, '#fffbe6');
  }
  ctx.restore();
}

function drawCloudShadows(ctx, cam) {
  ctx.save();
  ctx.fillStyle = 'rgba(48,26,14,0.09)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 420 - cam * 0.26) % 2600 + 2600) % 2600 - 400;
    ellipse(ctx, cx, GROUND_Y + 18, 150, 26, 'rgba(48,26,14,0.09)');
    ellipse(ctx, cx + 74, GROUND_Y + 26, 92, 18, 'rgba(48,26,14,0.07)');
  }
  ctx.restore();
}

function drawFarmSoil(ctx, cam) {
  const g = ctx.createLinearGradient(0, GROUND_Y, 0, HEIGHT);
  g.addColorStop(0, '#a9703a'); g.addColorStop(0.45, '#8f5a2c'); g.addColorStop(1, '#6b4020');
  ctx.fillStyle = g; ctx.fillRect(0, GROUND_Y, WIDTH, HEIGHT - GROUND_Y);
  ctx.fillStyle = '#c08a4a'; ctx.fillRect(0, GROUND_Y, WIDTH, 9);
  ctx.strokeStyle = 'rgba(60,32,14,0.28)'; ctx.lineWidth = 3;
  for (let row = 0; row < 5; row++) {
    const by = GROUND_Y + 24 + row * 34;
    ctx.beginPath();
    for (let x = 0; x <= WIDTH; x += 18) {
      const yy = by + Math.sin((x + cam * 0.9 + row * 53) * 0.018) * 5;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(226,182,96,0.35)';
  for (let i = 0; i < 54; i++) {
    const px = ((i * 137 - cam) % 1400 + 1400) % 1400 - 60;
    const py = GROUND_Y + 16 + ((i * 71) % 148);
    ctx.fillRect(px, py, 3, 2);
  }
  ctx.strokeStyle = '#7d8a3c'; ctx.lineWidth = 3;
  for (let i = 0; i < 16; i++) {
    const px = ((i * 181 - cam * 0.95) % 1900 + 1900) % 1900 - 70;
    const py = GROUND_Y + 33 + (i % 3) * 34;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 4, py - 10);
    ctx.moveTo(px, py); ctx.lineTo(px + 5, py - 9); ctx.stroke();
  }
}

function drawBackground(ctx, stage, cam, time) {
  if (stage === 0) {
    drawSky(ctx, '#6a4a3c', '#b86a43', '#f2c07a');
    const sun = ctx.createRadialGradient(1040, 146, 18, 1040, 146, 190);
    sun.addColorStop(0, 'rgba(255,235,170,0.95)');
    sun.addColorStop(0.35, 'rgba(255,205,120,0.45)');
    sun.addColorStop(1, 'rgba(255,205,120,0)');
    ctx.fillStyle = sun; ctx.fillRect(800, 0, 480, 400);
    ellipse(ctx, 1040, 146, 60, 60, '#ffe6a0');
    drawClouds(ctx, cam, 'rgba(255,232,198,0.42)');

    polygon(ctx, [[0, 450], [180, 386], [360, 432], [600, 360], [860, 424],
      [1080, 372], [1280, 430], [1280, HEIGHT], [0, HEIGHT]], '#c98a4a');
    polygon(ctx, [[0, 492], [220, 436], [470, 486], [720, 424], [980, 480],
      [1280, 440], [1280, HEIGHT], [0, HEIGHT]], '#a96a38');
    polygon(ctx, [[0, 530], [280, 490], [560, 528], [840, 486], [1120, 524],
      [1280, 500], [1280, HEIGHT], [0, HEIGHT]], '#8a5229');
    drawFarmSoil(ctx, cam);
    drawCloudShadows(ctx, cam);
    drawStringLights(ctx, cam, 118);
  } else if (stage === 1) {
    drawSky(ctx, '#3a2114', '#563019', '#6b4024');
    ctx.fillStyle = '#5c341c'; ctx.fillRect(0, 0, WIDTH, HEIGHT);
    for (let x = -60; x < WIDTH + 80; x += 74) {
      const px = x - (cam * 0.34) % 74;
      ctx.fillStyle = (Math.floor(x / 74) % 2) ? 'rgba(110,62,30,0.35)' : 'rgba(36,18,8,0.28)';
      ctx.fillRect(px, 0, 68, HEIGHT);
      ctx.fillStyle = 'rgba(24,12,6,0.32)'; ctx.fillRect(px + 68, 0, 6, HEIGHT);
    }
    ctx.fillStyle = '#3a2011';
    for (let x = -120; x < WIDTH + 180; x += 240) {
      const bx = x - (cam * 0.55) % 240;
      ctx.fillRect(bx, 0, 22, HEIGHT);
      ctx.fillRect(bx, 92, 240, 18);
      ctx.fillRect(bx, 300, 240, 14);
    }
    const loftX = 720 - (cam * 0.42) % 1300;
    const shaft = ctx.createLinearGradient(loftX, 0, loftX + 260, GROUND_Y);
    shaft.addColorStop(0, 'rgba(255,214,130,0.32)');
    shaft.addColorStop(1, 'rgba(255,214,130,0)');
    polygon(ctx, [[loftX, 96], [loftX + 150, 96], [loftX + 350, GROUND_Y], [loftX - 60, GROUND_Y]], shaft);
    ctx.fillStyle = '#2a160c'; ctx.fillRect(loftX - 4, 88, 158, 118);
    ctx.fillStyle = '#f0c070'; ctx.fillRect(loftX + 6, 98, 138, 98);
    ctx.fillStyle = '#5c341c'; ctx.fillRect(loftX + 72, 98, 8, 98);
    ctx.fillRect(loftX + 6, 144, 138, 8);
    const lampX = 200 - (cam * 0.5) % 420;
    for (let i = -1; i < 4; i++) {
      const lx = lampX + i * 420;
      ctx.strokeStyle = '#2c180c'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, 118); ctx.stroke();
      const lg = ctx.createRadialGradient(lx, 136, 3, lx, 136, 52);
      lg.addColorStop(0, 'rgba(255,225,150,0.6)'); lg.addColorStop(1, 'rgba(255,225,150,0)');
      ctx.fillStyle = lg; ctx.fillRect(lx - 54, 82, 108, 108);
      ellipse(ctx, lx, 136, 18, 24, '#ffd979');
      ellipse(ctx, lx, 132, 7, 10, '#fff3b0');
    }
    const floor = ctx.createLinearGradient(0, GROUND_Y, 0, HEIGHT);
    floor.addColorStop(0, '#8a5530'); floor.addColorStop(1, '#4c2a16');
    ctx.fillStyle = floor; ctx.fillRect(0, GROUND_Y, WIDTH, HEIGHT - GROUND_Y);
    ctx.fillStyle = '#a9703a'; ctx.fillRect(0, GROUND_Y, WIDTH, 10);
    ctx.strokeStyle = 'rgba(232,196,106,0.22)'; ctx.lineWidth = 2;
    for (let i = 0; i < 90; i++) {
      const sx = ((i * 97 - cam) % 1500 + 1500) % 1500 - 80;
      const sy = GROUND_Y + 14 + (i * 41) % 150;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 10, sy - 5); ctx.stroke();
    }
  } else {
    drawSky(ctx, '#e9e2d2', '#d8ceb8', '#bfb29b');
    ctx.fillStyle = '#efe6d2'; ctx.fillRect(0, 0, WIDTH, HEIGHT);
    const cool = ctx.createLinearGradient(0, 0, WIDTH, GROUND_Y);
    cool.addColorStop(0, 'rgba(150,184,198,0.34)');
    cool.addColorStop(0.55, 'rgba(255,248,226,0)');
    cool.addColorStop(1, 'rgba(255,170,80,0.16)');
    ctx.fillStyle = cool; ctx.fillRect(0, 0, WIDTH, GROUND_Y);
    ctx.strokeStyle = 'rgba(112,100,84,0.24)'; ctx.lineWidth = 2;
    for (let y = 24; y < GROUND_Y; y += 72) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(WIDTH, y); ctx.stroke();
    }
    for (let x = 0; x < WIDTH; x += 92) {
      const px = x - (cam * 0.4) % 92;
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, GROUND_Y); ctx.stroke();
    }
    ctx.fillStyle = '#9a7048'; ctx.fillRect(0, GROUND_Y - 46, WIDTH, 46);
    ctx.fillStyle = '#c49a62'; ctx.fillRect(0, GROUND_Y - 46, WIDTH, 8);
    for (let x = 0; x < WIDTH; x += 128) {
      const px = x - (cam * 0.4) % 128;
      ctx.fillStyle = 'rgba(80,56,32,0.2)'; ctx.fillRect(px, GROUND_Y - 38, 5, 38);
    }
    const wx = 980 - (cam * 0.2) % 1400;
    ctx.fillStyle = '#5c5346'; ctx.fillRect(wx - 10, 70, 250, 12);
    ctx.fillStyle = '#8fb7c4'; roundRect(ctx, wx, 80, 230, 190, 8); ctx.fill();
    ctx.fillStyle = '#b9d5d8'; ctx.fillRect(wx + 8, 88, 214, 84);
    const skyGlow = ctx.createLinearGradient(0, 88, 0, 170);
    skyGlow.addColorStop(0, 'rgba(255,236,178,0.9)'); skyGlow.addColorStop(1, 'rgba(240,160,90,0.3)');
    ctx.fillStyle = skyGlow; ctx.fillRect(wx + 8, 88, 214, 84);
    ellipse(ctx, wx + 184, 128, 26, 26, '#ffe6a0');
    polygon(ctx, [[wx + 20, 172], [wx + 100, 120], [wx + 170, 172]], '#8a6a4a');
    ctx.fillStyle = '#c98a3e'; ctx.fillRect(wx, 214, 230, 56);
    ctx.fillStyle = '#5f5346'; ctx.fillRect(wx + 111, 80, 8, 190);
    ctx.fillRect(wx, 170, 230, 8);
    ctx.fillStyle = '#d8cfbd'; ctx.fillRect(0, GROUND_Y, WIDTH, HEIGHT - GROUND_Y);
    for (let y = GROUND_Y; y < HEIGHT; y += 42) {
      ctx.strokeStyle = 'rgba(120,108,90,0.3)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(WIDTH, y); ctx.stroke();
    }
    for (let x = 0; x < WIDTH; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, GROUND_Y); ctx.lineTo(x - 30, HEIGHT); ctx.stroke();
    }
    const ovenGlow = ctx.createRadialGradient(760, GROUND_Y - 30, 10, 760, GROUND_Y - 30, 420);
    ovenGlow.addColorStop(0, 'rgba(255,150,60,0.22)');
    ovenGlow.addColorStop(1, 'rgba(255,150,60,0)');
    ctx.fillStyle = ovenGlow; ctx.fillRect(340, GROUND_Y - 260, 840, 340);
  }
}

function drawTree(ctx, x, y, s) {
  ctx.fillStyle = 'rgba(40,20,10,0.22)';
  ellipse(ctx, x + 8, y + 2, 34 * s, 9 * s, 'rgba(40,20,10,0.2)');
  ctx.fillStyle = '#5e3820'; ctx.fillRect(x - 11 * s, y - 112 * s, 22 * s, 112 * s);
  ctx.strokeStyle = '#5e3820'; ctx.lineWidth = 8 * s;
  ctx.beginPath(); ctx.moveTo(x, y - 86 * s); ctx.lineTo(x - 40 * s, y - 140 * s);
  ctx.moveTo(x, y - 96 * s); ctx.lineTo(x + 38 * s, y - 152 * s); ctx.stroke();
  const blobs = [
    [-42, -146, 44], [34, -156, 48], [0, -196, 56], [-20, -126, 42], [22, -122, 40],
  ];
  const cols = ['#a63f18', '#d9761f', '#8f3517', '#e29a2a', '#c45a1c'];
  blobs.forEach((b, i) => {
    ellipse(ctx, x + b[0] * s, y + b[1] * s, b[2] * s, b[2] * 0.86 * s, cols[i]);
    ellipse(ctx, x + (b[0] - 8) * s, (y + b[1] * s) - b[2] * 0.24 * s,
      b[2] * 0.42 * s, b[2] * 0.3 * s, 'rgba(255,200,110,0.22)');
  });
  for (let i = 0; i < 7; i++) {
    const lx = x + Math.sin(i * 2.3) * 62 * s;
    const ly = y - 150 * s + ((i * 37) % 110) * s;
    ellipse(ctx, lx, ly, 4 * s, 2.4 * s, i % 2 ? '#f2b134' : '#b8461f', i);
  }
}

function drawBarnShape(ctx, x, y, s) {
  ellipse(ctx, x + 6 * s, y + 2, 100 * s, 11 * s, 'rgba(40,20,10,0.22)');
  ctx.fillStyle = '#7d2e1c'; ctx.fillRect(x - 92 * s, y - 152 * s, 184 * s, 152 * s);
  ctx.fillStyle = '#9c3f26'; ctx.fillRect(x - 90 * s, y - 150 * s, 180 * s, 150 * s);
  ctx.fillStyle = 'rgba(255,190,110,0.12)'; ctx.fillRect(x - 90 * s, y - 150 * s, 84 * s, 150 * s);
  ctx.strokeStyle = 'rgba(60,20,10,0.35)'; ctx.lineWidth = 2 * s;
  for (let i = 1; i < 9; i++) {
    ctx.beginPath(); ctx.moveTo(x - 90 * s + i * 20 * s, y - 150 * s);
    ctx.lineTo(x - 90 * s + i * 20 * s, y); ctx.stroke();
  }
  polygon(ctx, [[x - 110 * s, y - 150 * s], [x, y - 218 * s], [x + 110 * s, y - 150 * s]], '#5e2418');
  polygon(ctx, [[x - 104 * s, y - 150 * s], [x, y - 210 * s], [x + 104 * s, y - 150 * s]], '#a84426');
  ctx.strokeStyle = '#f2d6a2'; ctx.lineWidth = 5 * s;
  ctx.beginPath();
  ctx.moveTo(x - 90 * s, y - 150 * s); ctx.lineTo(x + 90 * s, y - 6 * s);
  ctx.moveTo(x + 90 * s, y - 150 * s); ctx.lineTo(x - 90 * s, y - 6 * s);
  ctx.stroke();
  ctx.fillStyle = '#f2d6a2'; ctx.fillRect(x - 23 * s, y - 98 * s, 46 * s, 98 * s);
  ctx.strokeStyle = '#5e2418'; ctx.lineWidth = 3 * s;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(x - 23 * s, y - 98 * s + i * 19 * s);
    ctx.lineTo(x + 23 * s, y - 98 * s + i * 19 * s); ctx.stroke();
  }
  ctx.fillStyle = '#f6c46a'; ctx.fillRect(x - 20 * s, y - 206 * s, 40 * s, 28 * s);
  ctx.fillStyle = '#5e2418'; ctx.fillRect(x - 2 * s, y - 206 * s, 4 * s, 28 * s);
  ctx.fillRect(x - 20 * s, y - 194 * s, 40 * s, 3 * s);
  ctx.strokeStyle = '#3a2114'; ctx.lineWidth = 4 * s;
  ctx.beginPath(); ctx.moveTo(x, y - 210 * s); ctx.lineTo(x, y - 246 * s); ctx.stroke();
  polygon(ctx, [[x, y - 246 * s], [x + 34 * s, y - 236 * s], [x, y - 226 * s]], '#e8c46a');
}

function drawPumpkin(ctx, x, y, s, time) {
  ellipse(ctx, x, y + 2, 40 * s, 10 * s, 'rgba(40,20,10,0.22)');
  ctx.fillStyle = '#4a6b2a'; ctx.fillRect(x - 4 * s, y - 44 * s, 8 * s, 14 * s);
  const parts = [[-20, '#b85017'], [0, '#e07b2a'], [20, '#b85017']];
  parts.forEach((p) => ellipse(ctx, x + p[0] * s, y - 22 * s, 20 * s, 22 * s, p[1]));
  ellipse(ctx, x, y - 22 * s, 18 * s, 22 * s, '#ef932f');
  ctx.strokeStyle = 'rgba(120,50,12,0.4)'; ctx.lineWidth = 2 * s;
  [-12, 12].forEach((o) => {
    ctx.beginPath(); ctx.ellipse(x + o * s, y - 22 * s, 7 * s, 21 * s, 0, 0, Math.PI * 2); ctx.stroke();
  });
  const flick = 0.78 + Math.sin(time * 5 + x) * 0.14;
  ctx.fillStyle = `rgba(255,214,110,${flick})`;
  polygon(ctx, [[x - 15 * s, y - 30 * s], [x - 5 * s, y - 24 * s], [x - 14 * s, y - 18 * s]], '#ffd979');
  polygon(ctx, [[x + 15 * s, y - 30 * s], [x + 5 * s, y - 24 * s], [x + 14 * s, y - 18 * s]], '#ffd979');
  polygon(ctx, [[x - 16 * s, y - 10 * s], [x - 6 * s, y - 16 * s], [x, y - 8 * s],
    [x + 7 * s, y - 16 * s], [x + 16 * s, y - 10 * s], [x + 10 * s, y - 2 * s],
    [x - 10 * s, y - 2 * s]], '#ffd979');
}

function drawFence(ctx, x, y, s) {
  ctx.fillStyle = 'rgba(40,20,10,0.2)'; ctx.fillRect(x - 46 * s + 5, y - 2, 96 * s, 6);
  for (let i = -1; i <= 1; i++) {
    const px = x + i * 42 * s;
    ctx.fillStyle = '#6b3d20'; ctx.fillRect(px - 7 * s, y - 70 * s, 14 * s, 70 * s);
    ctx.fillStyle = '#8a5230'; ctx.fillRect(px - 6 * s, y - 70 * s, 11 * s, 68 * s);
    polygon(ctx, [[px - 8 * s, y - 70 * s], [px, y - 80 * s], [px + 8 * s, y - 70 * s]], '#a06a38');
  }
  ctx.fillStyle = '#9c6234'; ctx.fillRect(x - 50 * s, y - 54 * s, 100 * s, 11 * s);
  ctx.fillStyle = '#7d4a26'; ctx.fillRect(x - 50 * s, y - 30 * s, 100 * s, 10 * s);
  ctx.strokeStyle = 'rgba(60,30,14,0.4)'; ctx.lineWidth = 2 * s;
  ctx.beginPath(); ctx.moveTo(x - 46 * s, y - 52 * s); ctx.lineTo(x + 46 * s, y - 52 * s);
  ctx.moveTo(x - 46 * s, y - 29 * s); ctx.lineTo(x + 46 * s, y - 29 * s); ctx.stroke();
}

function drawDecor(ctx, d, cam, stage, time) {
  const x = d.x - cam * 0.78;
  const s = d.scale;
  if (x < -220 || x > WIDTH + 220) return;
  const y = d.y + 6;
  ctx.save();
  if (d.flip) { ctx.translate(x, 0); ctx.scale(-1, 1); }
  const px = d.flip ? 0 : x;
  if (stage === 0) {
    if (d.kind === 0) drawTree(ctx, px, y, s);
    else if (d.kind === 1) drawFence(ctx, px, y, s);
    else if (d.kind === 2) drawBarnShape(ctx, px, y, s * 0.78);
    else if (d.kind === 3) drawPumpkin(ctx, px, y, s, time);
    else if (d.kind === 4) {
      ctx.fillStyle = '#8a5230'; ctx.fillRect(px - 5 * s, y - 72 * s, 10 * s, 72 * s);
      ctx.fillStyle = '#e8c46a'; roundRect(ctx, px - 26 * s, y - 98 * s, 52 * s, 28 * s, 5); ctx.fill();
      const g = ctx.createRadialGradient(px, y - 84 * s, 2, px, y - 84 * s, 60 * s);
      g.addColorStop(0, 'rgba(255,214,120,0.5)'); g.addColorStop(1, 'rgba(255,214,120,0)');
      ctx.fillStyle = g; ctx.fillRect(px - 62 * s, y - 146 * s, 124 * s, 124 * s);
      ellipse(ctx, px, y - 84 * s, 15 * s, 18 * s, '#ffd979');
    } else {
      ellipse(ctx, px, y - 12 * s, 28 * s, 13 * s, '#c99643');
      ctx.strokeStyle = '#8a5a26'; ctx.lineWidth = 2 * s;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath(); ctx.moveTo(px + i * 9 * s, y - 22 * s); ctx.lineTo(px + i * 11 * s, y - 3 * s); ctx.stroke();
      }
    }
  } else if (stage === 1) {
    if (d.kind === 0 || d.kind === 3) {
      ctx.fillStyle = 'rgba(30,14,6,0.25)'; roundRect(ctx, px - 38 * s + 4, y - 40 * s + 4, 80 * s, 42 * s, 8); ctx.fill();
      ctx.fillStyle = '#d9a94a'; roundRect(ctx, px - 40 * s, y - 42 * s, 80 * s, 42 * s, 8); ctx.fill();
      ctx.strokeStyle = '#9a6f30'; ctx.lineWidth = 3 * s;
      ctx.strokeRect(px - 40 * s, y - 42 * s, 80 * s, 42 * s);
      ctx.fillStyle = '#8a5230';
      ctx.fillRect(px - 46 * s, y - 36 * s, 92 * s, 7 * s);
      ctx.fillRect(px - 46 * s, y - 14 * s, 92 * s, 7 * s);
      for (let i = -1; i <= 1; i++) ellipse(ctx, px + i * 26 * s, y - 22 * s, 8 * s, 5 * s, '#e8c46a');
    } else if (d.kind === 1) {
      ctx.fillStyle = '#6d4323'; roundRect(ctx, px - 20 * s, y - 56 * s, 40 * s, 56 * s, 8); ctx.fill();
      ctx.fillStyle = '#4a2c16'; ctx.fillRect(px - 20 * s, y - 44 * s, 40 * s, 5 * s);
      ctx.fillRect(px - 20 * s, y - 18 * s, 40 * s, 5 * s);
      ctx.strokeStyle = '#b98a4a'; ctx.lineWidth = 3 * s;
      ctx.beginPath(); ctx.moveTo(px, y - 56 * s); ctx.lineTo(px, y - 6 * s); ctx.stroke();
    } else if (d.kind === 4) {
      ctx.fillStyle = '#4a2a14'; ctx.fillRect(px - 7 * s, 0, 14 * s, GROUND_Y);
      ctx.fillStyle = '#3a2011'; ctx.fillRect(px - 13 * s, 0, 26 * s, 12);
    } else if (d.kind === 5) {
      ctx.strokeStyle = 'rgba(240,230,200,0.35)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(px, 20, 42 * s, 0, Math.PI / 2); ctx.stroke();
    }
  } else {
    if (d.kind === 0) {
      ctx.fillStyle = '#8a5230'; roundRect(ctx, px - 22 * s, y - 26 * s, 44 * s, 26 * s, 4); ctx.fill();
      ctx.fillStyle = '#5c341c'; ctx.fillRect(px - 24 * s, y - 30 * s, 48 * s, 6 * s);
      ellipse(ctx, px, y - 46 * s, 26 * s, 22 * s, '#6f8f42');
      ellipse(ctx, px + 14 * s, y - 56 * s, 16 * s, 16 * s, '#87a552');
      ellipse(ctx, px - 12 * s, y - 58 * s, 14 * s, 14 * s, '#7d9b48');
      ellipse(ctx, px + 3 * s, y - 62 * s, 4 * s, 4 * s, '#e07b2a');
    } else if (d.kind === 1) {
      ctx.strokeStyle = '#5c5c62'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, 92); ctx.stroke();
      ctx.strokeStyle = '#9aa0a6'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(px, 104, 26 * s, 0.2, Math.PI - 0.2); ctx.stroke();
      ellipse(ctx, px, 104, 28 * s, 9 * s, '#8b8b92');
    } else if (d.kind === 2) {
      ctx.fillStyle = '#9c6a3e'; roundRect(ctx, px - 40 * s, y - 90 * s, 80 * s, 90 * s, 4); ctx.fill();
      ctx.fillStyle = '#7d5230'; ctx.fillRect(px - 40 * s, y - 90 * s, 80 * s, 8 * s);
      ctx.fillRect(px - 36 * s, y - 78 * s, 72 * s, 4 * s);
      ctx.fillRect(px - 36 * s, y - 46 * s, 72 * s, 4 * s);
      ellipse(ctx, px, y - 62 * s, 5 * s, 5 * s, '#e8c46a');
      ellipse(ctx, px, y - 30 * s, 5 * s, 5 * s, '#e8c46a');
    } else if (d.kind === 4) {
      ellipse(ctx, px, y - 3 * s, 30 * s, 6 * s, 'rgba(60,50,40,0.2)');
      ctx.fillStyle = '#e8dcc4'; roundRect(ctx, px - 26 * s, y - 16 * s, 52 * s, 16 * s, 3); ctx.fill();
      ellipse(ctx, px, y - 17 * s, 22 * s, 5 * s, '#fff8e6');
    }
  }
  ctx.restore();
}

function drawCover(ctx, c, cam) {
  const x = c.x - cam;
  const y = GROUND_Y;
  if (x < -160 || x > WIDTH + 160) return;
  ctx.save();
  ellipse(ctx, x, y + 3, c.w * 0.55, 9, 'rgba(30,14,6,0.25)');
  if (c.type === 'haystack') {
    ellipse(ctx, x, y - c.h * 0.42, c.w / 2, c.h / 2, '#d9a94a');
    ellipse(ctx, x - c.w * 0.12, y - c.h * 0.6, c.w * 0.28, c.h * 0.28, '#ecc46a');
    ctx.strokeStyle = '#a87b2e'; ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(x + i * 16, y - c.h + 6); ctx.lineTo(x + i * 22, y - 6); ctx.stroke();
    }
    ctx.fillStyle = '#8a5230'; ctx.fillRect(x - c.w / 2 + 6, y - 20, c.w - 12, 7);
  } else if (c.type === 'barrel') {
    ctx.fillStyle = '#7a4a28'; roundRect(ctx, x - c.w / 2, y - c.h, c.w, c.h, 10); ctx.fill();
    ctx.fillStyle = '#b08b4c';
    for (let i = 1; i < 4; i++) ctx.fillRect(x - c.w / 2 + i * c.w / 4 - 3, y - c.h + 8, 6, c.h - 16);
    ctx.fillStyle = '#c99a4a'; ctx.fillRect(x - c.w / 2, y - c.h + 14, c.w, 7);
    ctx.fillRect(x - c.w / 2, y - 26, c.w, 7);
    ctx.strokeStyle = '#5c341c'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - c.w / 2 + 10, y - c.h + 8); ctx.lineTo(x - c.w / 2 + 10, y - 6); ctx.stroke();
  } else {
    ctx.fillStyle = '#8a5230'; roundRect(ctx, x - c.w / 2, y - c.h, c.w, c.h, 5); ctx.fill();
    ctx.fillStyle = '#6b3d20';
    ctx.fillRect(x - c.w / 2 + 5, y - c.h + 8, c.w - 10, 6);
    ctx.fillRect(x - c.w / 2 + 5, y - c.h * 0.52, c.w - 10, c.h * 0.42);
    ctx.strokeStyle = '#b98a4a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - c.w / 2 + 8, y - c.h + 6); ctx.lineTo(x + c.w / 2 - 8, y - 6); ctx.stroke();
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
    ellipse(ctx, x + o.w / 2, y + 3, o.w * 0.6, 8, 'rgba(30,14,6,0.22)');
    ctx.fillStyle = '#6b3d20';
    ctx.fillRect(x + 3, y - 66, 13, 66); ctx.fillRect(x + o.w - 16, y - 66, 13, 66);
    ctx.fillStyle = '#9c6234';
    ctx.fillRect(x + 5, y - 66, 10, 64); ctx.fillRect(x + o.w - 14, y - 66, 10, 64);
    ctx.fillStyle = '#a9703a'; ctx.fillRect(x, y - 52, o.w, 12);
    ctx.fillStyle = '#7d4a26'; ctx.fillRect(x, y - 28, o.w, 11);
    ctx.fillStyle = 'rgba(255,214,150,0.18)'; ctx.fillRect(x, y - 52, o.w, 4);
    ctx.strokeStyle = '#5c341c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + 4, y - 48); ctx.lineTo(x + o.w - 4, y - 48); ctx.stroke();
  } else if (o.type === 'haybale') {
    ellipse(ctx, x + o.w / 2, y + 3, o.w * 0.6, 8, 'rgba(30,14,6,0.2)');
    ctx.fillStyle = '#c99643'; roundRect(ctx, x, y - o.h, o.w, o.h, 10); ctx.fill();
    ctx.fillStyle = '#e0b45c'; roundRect(ctx, x + 3, y - o.h + 3, o.w - 9, o.h - 9, 8); ctx.fill();
    ctx.strokeStyle = '#a87b2e'; ctx.lineWidth = 3;
    for (let i = 1; i < 6; i++) {
      ctx.beginPath(); ctx.moveTo(x + i * o.w / 6, y - o.h + 5); ctx.lineTo(x + i * o.w / 6, y - 5); ctx.stroke();
    }
    ctx.fillStyle = '#8a5230';
    ctx.fillRect(x + 8, y - o.h + 18, o.w - 16, 6); ctx.fillRect(x + 8, y - 24, o.w - 16, 6);
  } else if (o.type === 'crate') {
    ellipse(ctx, x + o.w / 2, y + 3, o.w * 0.6, 8, 'rgba(30,14,6,0.2)');
    ctx.fillStyle = '#a06a38'; ctx.fillRect(x, y - o.h, o.w, o.h);
    ctx.fillStyle = '#c08747'; ctx.fillRect(x + 4, y - o.h + 4, o.w - 12, o.h - 12);
    ctx.strokeStyle = '#6b3d20'; ctx.lineWidth = 5;
    ctx.strokeRect(x + 3, y - o.h + 3, o.w - 6, o.h - 6);
    ctx.beginPath();
    ctx.moveTo(x + 5, y - o.h + 5); ctx.lineTo(x + o.w - 5, y - 5);
    ctx.moveTo(x + o.w - 5, y - o.h + 5); ctx.lineTo(x + 5, y - 5);
    ctx.stroke();
  } else if (o.type === 'haystack') {
    ellipse(ctx, x + o.w / 2, y + 3, o.w * 0.6, 8, 'rgba(30,14,6,0.2)');
    ellipse(ctx, x + o.w / 2, y - o.h * 0.42, o.w / 2, o.h / 2, '#c99643');
    ellipse(ctx, x + o.w * 0.36, y - o.h * 0.62, o.w * 0.28, o.h * 0.25, '#e0b45c');
    ctx.strokeStyle = '#92682b'; ctx.lineWidth = 3;
    for (let i = 0; i < 7; i++) {
      ctx.beginPath(); ctx.moveTo(x + 8 + i * 15, y - o.h + 10); ctx.lineTo(x + 12 + i * 16, y - 8); ctx.stroke();
    }
  } else if (o.type === 'oven') {
    ellipse(ctx, x + o.w / 2, y + 4, o.w * 0.66, 10, 'rgba(30,14,6,0.28)');
    const aura = ctx.createRadialGradient(x + o.w / 2, y - o.h * 0.5, 8, x + o.w / 2, y - o.h * 0.5, 150);
    aura.addColorStop(0, 'rgba(255,120,40,0.42)'); aura.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = aura; ctx.fillRect(x - 140, y - o.h - 110, o.w + 280, o.h + 150);
    ctx.fillStyle = '#565b60'; roundRect(ctx, x, y - o.h, o.w, o.h, 8); ctx.fill();
    ctx.fillStyle = '#7f868c'; roundRect(ctx, x + 4, y - o.h + 4, o.w - 8, o.h - 8, 7); ctx.fill();
    ctx.fillStyle = '#3b3d40'; roundRect(ctx, x + 12, y - o.h + 14, o.w - 24, o.h * 0.6, 6); ctx.fill();
    const glow = 0.62 + Math.sin(time * 5 + o.phase) * 0.22;
    const door = ctx.createLinearGradient(0, y - o.h + 20, 0, y - o.h * 0.34);
    door.addColorStop(0, `rgba(255,196,72,${glow})`);
    door.addColorStop(1, `rgba(255,92,28,${glow})`);
    ctx.fillStyle = door; roundRect(ctx, x + 19, y - o.h + 21, o.w - 38, o.h * 0.48, 5); ctx.fill();
    ctx.strokeStyle = '#2a2220'; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(x + 26, y - o.h + 36 + i * 15); ctx.lineTo(x + o.w - 26, y - o.h + 36 + i * 15); ctx.stroke();
    }
    ctx.strokeStyle = '#c8ced2'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(x + 18, y - o.h * 0.27); ctx.lineTo(x + o.w - 18, y - o.h * 0.27); ctx.stroke();
    ctx.fillStyle = '#d9dfe2';
    ctx.fillRect(x + o.w - 42, y - o.h + 26, 6, 6); ctx.fillRect(x + 36, y - o.h + 26, 6, 6);
    ctx.fillStyle = '#3b3d40'; ctx.fillRect(x + 8, y - 12, 16, 12); ctx.fillRect(x + o.w - 24, y - 12, 16, 12);
  } else if (o.type === 'counter') {
    ellipse(ctx, x + o.w / 2, y + 3, o.w * 0.6, 8, 'rgba(30,14,6,0.2)');
    ctx.fillStyle = '#a8763f'; ctx.fillRect(x, y - o.h, o.w, o.h);
    ctx.fillStyle = '#c49152'; ctx.fillRect(x + 4, y - o.h + 4, o.w - 8, o.h - 8);
    ctx.fillStyle = '#ede0c4'; ctx.fillRect(x - 4, y - o.h - 12, o.w + 8, 16);
    ctx.fillStyle = '#fff6e2'; ctx.fillRect(x - 4, y - o.h - 12, o.w + 8, 5);
    ctx.fillStyle = '#7d5230'; ctx.fillRect(x + 12, y - o.h + 18, o.w - 24, 24);
    ctx.fillRect(x + 12, y - o.h + 52, o.w - 24, 24);
    ellipse(ctx, x + o.w / 2, y - o.h + 30, 5, 5, '#e8c46a');
    ellipse(ctx, x + o.w / 2, y - o.h + 64, 5, 5, '#e8c46a');
    ellipse(ctx, x + o.w - 22, y - o.h - 14, 12, 6, '#b9c0c6');
  } else if (o.type === 'knife') {
    const box = obstacleKnifeBox(o, time);
    const top = box.y;
    ctx.strokeStyle = '#5c5c62'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, top + 8); ctx.stroke();
    ctx.fillStyle = 'rgba(220,230,238,0.22)';
    for (let i = 1; i <= 3; i++) {
      polygon(ctx, [[x - o.w / 2 - i * 4, top + 24 + i * 9],
        [x + o.w / 2 + i * 3, top + 24 + i * 9],
        [x + o.w / 2 - 4 + i * 3, top + o.h + i * 9],
        [x - o.w / 2 + 4 - i * 4, top + o.h + i * 9]], 'rgba(220,230,238,0.16)');
    }
    ctx.fillStyle = '#8a8a92'; roundRect(ctx, x - 10, top + 2, 20, 22, 4); ctx.fill();
    ctx.fillStyle = '#5c5c62'; ctx.fillRect(x - 7, top + 8, 14, 3);
    const blade = ctx.createLinearGradient(x - o.w / 2, top, x + o.w / 2, top);
    blade.addColorStop(0, '#8f989f'); blade.addColorStop(0.4, '#f2f7fa'); blade.addColorStop(1, '#aeb8bf');
    ctx.fillStyle = blade;
    polygon(ctx, [[x - o.w / 2, top + 22], [x + o.w / 2, top + 22],
      [x + o.w / 2 - 6, top + o.h], [x - o.w / 2 + 4, top + o.h]], blade);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - o.w / 2 + 5, top + 26); ctx.lineTo(x - o.w / 2 + 9, top + o.h - 4); ctx.stroke();
  }
  ctx.restore();
}

function drawSpotlight(ctx, game, cam, time) {
  const f = game.farmer;
  const o = spotlightOrigin(f);
  const ox = o.x - cam;
  const oy = o.y;
  const a = spotlightAngle(f, time);
  const len = 390;
  const spread = 0.23;
  const p1x = ox + Math.cos(a - spread) * len;
  const p1y = oy + Math.sin(a - spread) * len;
  const p2x = ox + Math.cos(a + spread) * len;
  const p2y = oy + Math.sin(a + spread) * len;
  const grad = ctx.createRadialGradient(ox, oy, 10, ox, oy, len);
  const hot = f.alerted ? 'rgba(255,146,66,0.5)' : 'rgba(255,243,176,0.4)';
  grad.addColorStop(0, hot); grad.addColorStop(0.6, 'rgba(255,214,120,0.14)');
  grad.addColorStop(1, 'rgba(255,243,176,0)');
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(ox, oy); ctx.lineTo(p1x, p1y); ctx.lineTo(p2x, p2y);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = f.alerted ? 'rgba(255,140,70,0.32)' : 'rgba(255,240,180,0.26)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(p1x, p1y); ctx.lineTo(p2x, p2y); ctx.stroke();
  ctx.restore();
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

function drawExit(ctx, game) {
  const ex = EXIT_X - game.cameraX;
  if (ex < -140 || ex > WIDTH + 140) return;
  const glow = ctx.createRadialGradient(ex, 300, 20, ex, 300, 240);
  glow.addColorStop(0, 'rgba(255,214,120,0.45)'); glow.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = glow; ctx.fillRect(ex - 240, 60, 480, 480);
  ctx.fillStyle = '#5c341c'; ctx.fillRect(ex - 50, 196, 100, GROUND_Y - 196);
  ctx.fillStyle = '#f2b134'; ctx.fillRect(ex - 40, 206, 80, GROUND_Y - 216);
  ctx.fillStyle = '#ffe6a0'; ctx.fillRect(ex - 34, 212, 68, GROUND_Y - 228);
  ctx.fillStyle = '#5c341c'; ctx.fillRect(ex - 4, 206, 8, GROUND_Y - 216);
  ctx.fillRect(ex - 40, 350, 80, 8);
  ctx.strokeStyle = COLORS.gold; ctx.lineWidth = 4;
  ctx.strokeRect(ex - 50, 196, 100, GROUND_Y - 196);
  label(ctx, 'EXIT', ex, 176, 24, COLORS.gold, 'center', COLORS.ink);
  label(ctx, 'FREEDOM', ex, 150, 14, COLORS.cream, 'center', COLORS.ink);
}

// Kernels are drawn behind the characters and disappear once collected.
function drawCorn(ctx, game, cam) {
  for (const c of game.world.corn || []) {
    if (c.taken) continue;
    const x = c.x - cam;
    if (x < -40 || x > WIDTH + 40) continue;
    ellipse(ctx, x, c.y, 8, 12, '#ffd166');
    ellipse(ctx, x - 2, c.y - 3, 3, 5, '#fff3b0');
    ellipse(ctx, x + 7, c.y + 7, 8, 3, c.risky ? '#7d8a3c' : '#6f8f42', -0.5);
  }
}

function drawCornIcon(ctx, x, y, scale) {
  ellipse(ctx, x, y, 7 * scale, 11 * scale, '#ffd166');
  ellipse(ctx, x - 1.5 * scale, y - 3 * scale, 2.5 * scale, 4 * scale, '#fff3b0');
  ellipse(ctx, x + 6 * scale, y + 6 * scale, 6 * scale, 2.5 * scale, '#6f8f42', -0.5);
}

function drawForeground(ctx, stage, cam, time) {
  ctx.save();
  ctx.globalAlpha = stage === 1 ? 0.3 : 0.42;
  for (let i = 0; i < 34; i++) {
    const px = ((i * 191 - cam * 1.35) % 1500 + 1500) % 1500 - 110;
    const py = HEIGHT - ((i * 47) % 26);
    ctx.strokeStyle = stage === 2 ? '#9a8870' : (i % 2 ? '#5e3418' : '#7d8a3c');
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 6, py - 14 - (i % 3) * 4);
    ctx.moveTo(px, py); ctx.lineTo(px + 7, py - 12); ctx.stroke();
  }
  for (let i = 0; i < 12; i++) {
    const px = ((i * 271 - cam * 1.5 + time * 14) % 1500 + 1500) % 1500 - 110;
    const py = 150 + ((i * 113 + time * 9) % 470);
    ellipse(ctx, px, py, 5, 3, i % 2 ? 'rgba(224,123,42,0.5)' : 'rgba(242,177,52,0.5)', i);
  }
  const vignette = ctx.createRadialGradient(WIDTH / 2, HEIGHT / 2, 300, WIDTH / 2, HEIGHT / 2, 780);
  vignette.addColorStop(0, 'rgba(30,14,6,0)'); vignette.addColorStop(1, 'rgba(30,14,6,0.28)');
  ctx.globalAlpha = 1;
  ctx.fillStyle = vignette; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.restore();
}

function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, size * 0.32);
  ctx.bezierCurveTo(-size, -size * 0.5, -size * 0.55, -size, 0, -size * 0.36);
  ctx.bezierCurveTo(size * 0.55, -size, size, -size * 0.5, 0, size * 0.32);
  ctx.closePath();
  ctx.fillStyle = filled ? '#d8432c' : 'rgba(255,255,255,0.15)';
  ctx.fill();
  ctx.strokeStyle = '#5c1c12'; ctx.lineWidth = 2; ctx.stroke();
  if (filled) ellipse(ctx, -size * 0.25, -size * 0.35, size * 0.16, size * 0.1, 'rgba(255,255,255,0.5)');
  ctx.restore();
}

function drawHud(ctx, game) {
  if (game.state === 'title') return;
  ctx.save();
  ctx.fillStyle = 'rgba(28,14,8,0.42)';
  roundRect(ctx, 24, 20, 1156, 70, 14); ctx.fill();
  const bar = ctx.createLinearGradient(0, 16, 0, 86);
  bar.addColorStop(0, 'rgba(58,32,18,0.9)'); bar.addColorStop(1, 'rgba(34,18,10,0.86)');
  ctx.fillStyle = bar;
  roundRect(ctx, 20, 16, 1160, 70, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(232,196,106,0.62)'; ctx.lineWidth = 2; ctx.stroke();
  [280, 470, 700, 1030].forEach((dx) => {
    ctx.strokeStyle = 'rgba(232,196,106,0.22)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(dx, 28); ctx.lineTo(dx, 74); ctx.stroke();
  });

  label(ctx, 'SCORE', 44, 36, 14, COLORS.gold);
  label(ctx, String(game.score).padStart(5, '0'), 44, 63, 27, COLORS.cream);
  label(ctx, 'DISTANCE', 330, 36, 14, COLORS.gold, 'center');
  label(ctx, `${game.distance} m`, 330, 63, 25, COLORS.cream, 'center');
  // Corn count sits left of LIVES; STYLE sits right of the centre alert pill.
  drawCornIcon(ctx, 452, 63, 0.6);
  label(ctx, String(game.turkey.corn || 0), 468, 63, 18, COLORS.cream);
  label(ctx, 'LIVES', 510, 36, 14, COLORS.gold);
  for (let i = 0; i < 3; i++) drawHeart(ctx, 526 + i * 36, 61, 14, i < game.turkey.lives);
  label(ctx, 'STAGE', 855, 36, 14, COLORS.gold, 'center');
  label(ctx, STAGES[game.stageIndex].name, 855, 63, 21, COLORS.cream, 'center');
  const secs = Math.floor(game.time);
  label(ctx, 'TIME', 1096, 36, 14, COLORS.gold, 'center');
  label(ctx, `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`,
    1096, 63, 23, COLORS.cream, 'center');
  if (game.style > 0) label(ctx, `STYLE x${game.style}`, 1096, 104, 14, COLORS.gold, 'center', COLORS.ink);

  if (game.farmer.alerted) {
    ctx.fillStyle = 'rgba(120,26,16,0.9)';
    roundRect(ctx, WIDTH / 2 - 126, 96, 252, 30, 15); ctx.fill();
    ctx.strokeStyle = '#ffb37a'; ctx.lineWidth = 2; ctx.stroke();
    label(ctx, '!  SPOTTED — RUN!', WIDTH / 2, 112, 16, '#fff0d0', 'center');
  } else if (game.farmer.alert > 0.02) {
    const bw = 240, bx = WIDTH / 2 - bw / 2, by = 102;
    ctx.fillStyle = 'rgba(28,14,8,0.72)';
    roundRect(ctx, bx - 8, by - 6, bw + 16, 30, 10); ctx.fill();
    ctx.fillStyle = '#6b3d20'; roundRect(ctx, bx, by, bw, 10, 5); ctx.fill();
    ctx.fillStyle = game.farmer.alert > 0.7 ? COLORS.red : COLORS.gold;
    roundRect(ctx, bx, by, bw * Math.min(1, game.farmer.alert), 10, 5); ctx.fill();
    label(ctx, 'SPOTLIGHT', WIDTH / 2, by + 20, 13, COLORS.cream, 'center');
  }
  ctx.restore();
}

function bannerAccent(text) {
  const t = (text || '').toUpperCase();
  if (/CAUGHT|HIT|OUCH|TOUCHED|FIRE/.test(t)) return '#e05a3c';
  if (/ESCAPED|SAFE|WIN/.test(t)) return COLORS.gold;
  if (/SPOTTED|BARN|KITCHEN|FARMYARD/.test(t)) return '#ff9d43';
  return COLORS.gold;
}

function drawFeedback(ctx, game) {
  if (game.bannerTimer > 0) {
    const a = Math.min(1, game.bannerTimer * 1.5);
    const accent = bannerAccent(game.bannerText);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(20,10,6,0.42)';
    roundRect(ctx, WIDTH / 2 - 326, 244, 652, 116, 20); ctx.fill();
    const g = ctx.createLinearGradient(0, 250, 0, 354);
    g.addColorStop(0, 'rgba(66,32,16,0.96)'); g.addColorStop(1, 'rgba(34,16,8,0.96)');
    ctx.fillStyle = g;
    roundRect(ctx, WIDTH / 2 - 316, 250, 632, 104, 16); ctx.fill();
    ctx.strokeStyle = accent; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = accent;
    [[WIDTH / 2 - 316, 250], [WIDTH / 2 + 316, 250],
      [WIDTH / 2 - 316, 354], [WIDTH / 2 + 316, 354]].forEach((p) => {
      ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(Math.PI / 4); ctx.fillRect(-5, -5, 10, 10); ctx.restore();
    });
    label(ctx, game.bannerText, WIDTH / 2, 285, 44, COLORS.cream, 'center', '#2a1208');
    label(ctx, game.bannerSub || '', WIDTH / 2, 328, 19, accent, 'center');
    ctx.restore();
  }
  if (game.msgTimer > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, game.msgTimer * 2);
    label(ctx, game.msgText, WIDTH / 2, 170, 38, game.msgColor || COLORS.gold, 'center', COLORS.ink);
    ctx.restore();
  }
  if (game.danger > 0 && game.state === 'playing') {
    ctx.save();
    const g = ctx.createRadialGradient(WIDTH / 2, HEIGHT / 2, 220, WIDTH / 2, HEIGHT / 2, 720);
    g.addColorStop(0, 'rgba(160,40,20,0)');
    g.addColorStop(1, `rgba(160,40,20,${0.32 * game.danger})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.restore();
  }
}

function drawButton(ctx, rect, text, accent) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  roundRect(ctx, rect.x + 3, rect.y + 6, rect.w, rect.h, 13); ctx.fill();
  const g = ctx.createLinearGradient(0, rect.y, 0, rect.y + rect.h);
  g.addColorStop(0, accent || '#f2b134'); g.addColorStop(1, '#d8861f');
  ctx.fillStyle = g; roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 13); ctx.fill();
  ctx.strokeStyle = '#6b3d20'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  roundRect(ctx, rect.x + 6, rect.y + 5, rect.w - 12, 12, 6); ctx.fill();
  label(ctx, text, rect.x + rect.w / 2, rect.y + rect.h / 2 + 2, 25, '#4a2510', 'center');
  ctx.restore();
}

function drawTitle(ctx, game) {
  ctx.save();
  drawSky(ctx, '#6a4a3c', '#b86a43', '#f2c07a');
  const soil = ctx.createLinearGradient(0, GROUND_Y, 0, HEIGHT);
  soil.addColorStop(0, '#a9703a'); soil.addColorStop(1, '#6b4020');
  ctx.fillStyle = soil; ctx.fillRect(0, GROUND_Y, WIDTH, HEIGHT - GROUND_Y);
  ctx.fillStyle = '#c08a4a'; ctx.fillRect(0, GROUND_Y, WIDTH, 9);

  drawFarmer(ctx, game.farmer, game.cameraX, game.time, game);
  drawTurkey(ctx, game.turkey, game.cameraX, game);

  ctx.save();
  ctx.translate(1024, GROUND_Y + 4);
  ctx.scale(1.6, 1.6);
  drawTurkey(ctx, { x: 0, y: 0, vy: 0, onGround: true, hidden: false, invuln: 0,
    stun: 0, runPhase: 0.7, sprinting: true }, 0, { danger: 1 });
  ctx.restore();

  label(ctx, 'TURKEY RUN', WIDTH / 2, 104, 82, COLORS.gold, 'center', COLORS.ink);
  label(ctx, 'ESCAPE THE THANKSGIVING FEAST', WIDTH / 2, 162, 21, COLORS.cream, 'center', 'rgba(58,33,20,0.55)');
  ctx.strokeStyle = 'rgba(242,177,52,0.75)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(452, 190); ctx.lineTo(828, 190); ctx.stroke();

  drawButton(ctx, BUTTONS.start, 'START RUN');
  ctx.fillStyle = 'rgba(28,14,8,0.72)';
  roundRect(ctx, 540, 538, 200, 30, 15); ctx.fill();
  ctx.strokeStyle = 'rgba(242,177,52,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  label(ctx, '3 STAGES · 3 LIVES', 640, 553, 14, COLORS.gold, 'center');
  ctx.restore();
}

function drawEnd(ctx, game) {
  ctx.save();
  ctx.fillStyle = 'rgba(26,12,6,0.76)'; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; roundRect(ctx, 346, 124, 608, 472, 24); ctx.fill();
  const escaped = game.state === 'escaped';
  const accent = escaped ? COLORS.gold : '#e05a3c';
  const panel = ctx.createLinearGradient(0, 118, 0, 590);
  panel.addColorStop(0, 'rgba(72,36,18,0.96)'); panel.addColorStop(1, 'rgba(34,16,8,0.96)');
  ctx.fillStyle = panel; roundRect(ctx, 340, 118, 600, 470, 24); ctx.fill();
  ctx.strokeStyle = accent; ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = 'rgba(242,177,52,0.3)'; ctx.lineWidth = 2;
  roundRect(ctx, 352, 130, 576, 446, 18); ctx.stroke();

  label(ctx, escaped ? 'ESCAPED!' : 'CAUGHT!', WIDTH / 2, 190, 76, accent, 'center', '#2a1208');
  label(ctx, escaped ? 'You made it to the window. Turkey is safe!'
    : 'The farmer got you. Dinner is served…', WIDTH / 2, 248, 19, COLORS.cream, 'center');
  ctx.strokeStyle = accent; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(440, 274); ctx.lineTo(840, 274); ctx.stroke();

  label(ctx, 'FINAL SCORE', WIDTH / 2, 310, 16, COLORS.gold, 'center');
  label(ctx, String(game.score), WIDTH / 2, 352, 48, COLORS.cream, 'center');
  label(ctx, `Distance ${game.distance} m  ·  Near misses ${game.style}`, WIDTH / 2, 394, 18, '#e9cf9e', 'center');
  label(ctx, `Stage reached: ${STAGES[game.stageIndex].name}`, WIDTH / 2, 424, 16, '#e9cf9e', 'center');
  drawButton(ctx, BUTTONS.restart, 'RUN AGAIN', escaped ? '#f2b134' : '#e07b2a');
  label(ctx, 'Press R or click to restart', WIDTH / 2, 560, 14, '#c9ad7c', 'center');
  ctx.restore();
}

function drawMuteButton(ctx, game) {
  if (game.state === 'title') return;
  const r = BUTTONS.mute;
  ctx.save();
  ctx.fillStyle = 'rgba(28,14,8,0.85)'; roundRect(ctx, r.x, r.y, r.w, r.h, 9); ctx.fill();
  ctx.strokeStyle = 'rgba(232,196,106,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  label(ctx, `♪ ${game.audio.muted ? 'OFF' : 'ON'}`, r.x + r.w / 2, r.y + r.h / 2, 14, COLORS.cream, 'center');
  ctx.restore();
}

export function render(game, ctx) {
  const shot = activeShot();
  if (shot) composeShot(game, shot);
  const cam = game.cameraX;
  const time = game.time;
  const stage = stageForX(Math.max(0, game.turkey.x));

  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  drawBackground(ctx, stage, cam, time);
  game.world.decor.forEach((d) => drawDecor(ctx, d, cam, stage, time));
  game.world.cover.forEach((c) => drawCover(ctx, c, cam));
  game.world.obstacles.forEach((o) => drawObstacle(ctx, o, cam, time));
  drawExit(ctx, game);
  drawCorn(ctx, game, cam);

  drawSpotlight(ctx, game, cam, time);
  drawFarmer(ctx, game.farmer, cam, time, game);
  drawTurkey(ctx, game.turkey, cam, game);
  if (game.turkey.hidden && game.hideCover) drawCover(ctx, game.hideCover, cam);
  drawParticles(ctx, game, cam);
  drawForeground(ctx, stage, cam, time);

  drawHud(ctx, game);
  drawFeedback(ctx, game);
  if (game.state === 'title') drawTitle(ctx, game);
  if (game.state === 'caught' || game.state === 'escaped') drawEnd(ctx, game);
  drawMuteButton(ctx, game);
}
