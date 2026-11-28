// Hand-painted, state-driven character art for the turkey and the farmer.
// Every pose derives from entity state alone and is deterministic by design.
import { WIDTH, GROUND_Y } from './config.js';

function oval(ctx, x, y, rx, ry, fill, rot) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2);
  ctx.fill();
}

function strokePath(ctx, points, color, width, cap) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = cap || 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.stroke();
}

function tri(ctx, a, b, c, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(a[0], a[1]);
  ctx.lineTo(b[0], b[1]);
  ctx.lineTo(c[0], c[1]);
  ctx.closePath();
  ctx.fill();
}

function shadow(ctx, x, y, rx, ry, strength) {
  ctx.save();
  const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
  g.addColorStop(0, `rgba(32,16,8,${strength})`);
  g.addColorStop(0.6, `rgba(32,16,8,${strength * 0.55})`);
  g.addColorStop(1, 'rgba(32,16,8,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTail(ctx, t, run, open) {
  const colors = [
    '#5e2418', '#a32d1c', '#c4531d', '#e07b2a', '#f2b134',
    '#f7e8c8', '#e6a936', '#b8461f', '#7d2f1a',
  ];
  ctx.save();
  ctx.translate(-16, -46);
  const sway = Math.sin(t.runPhase * 0.7) * 0.045;
  for (let i = 0; i < 9; i++) {
    const a = 0.34 + i * 0.29 + sway;
    const len = (52 + (i % 3) * 7) * open;
    const fx = -Math.cos(a) * len;
    const fy = -Math.sin(a) * len;
    ctx.save();
    ctx.translate(fx * 0.52, fy * 0.52);
    ctx.rotate(Math.atan2(fy, fx) + Math.PI / 2);
    oval(ctx, 0, 0, 11, len * 0.58, '#3d1b12');
    oval(ctx, 0, -1, 9, len * 0.53, colors[i]);
    oval(ctx, -2, -3, 3.6, len * 0.36, 'rgba(255,255,255,0.16)');
    const ey = -len * 0.27;
    oval(ctx, 0, ey, 7.4, 8.6, '#f7e8c8');
    oval(ctx, 0, ey, 5.2, 6.2, '#e07b2a');
    oval(ctx, 0, ey, 2.6, 3.2, '#6b2a17');
    ctx.restore();
  }
  ctx.restore();
}

function drawWing(ctx, run, hidden) {
  ctx.save();
  ctx.translate(-8, -52);
  ctx.rotate((hidden ? 0.5 : 0.08) + run * 0.14);
  oval(ctx, 0, 0, 26, 17, '#4c2216');
  oval(ctx, -1, -1, 23, 14, '#7a3b20');
  const rows = [
    { y: 6, n: 5, w: 8, h: 8, c: '#a85728' },
    { y: 1, n: 4, w: 8, h: 7, c: '#c2793c' },
    { y: -4, n: 3, w: 7, h: 6, c: '#e0a24c' },
  ];
  rows.forEach((row) => {
    for (let i = 0; i < row.n; i++) {
      const px = -18 + i * (36 / Math.max(1, row.n - 1));
      oval(ctx, px, row.y, row.w, row.h, row.c);
      oval(ctx, px - 1.4, row.y - 1.4, row.w * 0.45, row.h * 0.42, 'rgba(255,232,186,0.2)');
    }
  });
  ctx.restore();
}

function drawTurkeyLegs(ctx, t, run, hidden) {
  const stride = hidden ? -3 : (t.onGround ? Math.sin(t.runPhase) * 15 : -9);
  const lift = hidden ? -8 : (t.onGround ? Math.abs(Math.sin(t.runPhase)) * 3 : -4);
  [[-10, 1], [10, -1]].forEach((leg, i) => {
    const ph = i === 0 ? stride : -stride;
    const hipX = leg[0];
    const footX = leg[0] + ph * leg[1];
    strokePath(ctx, [[hipX, -26], [hipX + ph * 0.3, -16 + lift], [footX, -2]], '#6b3418', 7);
    strokePath(ctx, [[hipX, -26], [hipX + ph * 0.3, -16 + lift], [footX, -2]], '#d98a2b', 4);
    strokePath(ctx, [[footX - 7, -2], [footX + 8, -2]], '#c47620', 4);
    strokePath(ctx, [[footX, -2], [footX - 6, -7]], '#c47620', 3);
    strokePath(ctx, [[footX + 3, -2], [footX + 9, -6]], '#c47620', 3);
  });
}

function drawTurkeyHead(ctx, t, run, hidden, alert, forward) {
  ctx.save();
  ctx.translate(forward || 0, 0);
  strokePath(ctx, [[10, -58], [16, -74], [24, -88]], '#7d3f22', 19);
  strokePath(ctx, [[10, -58], [16, -74], [24, -88]], '#9c5730', 14);
  oval(ctx, 27, -94, 18, 19, '#5e2d1a');
  oval(ctx, 27, -95, 16, 17, '#a55e31');
  oval(ctx, 31, -98, 10, 11, '#c2793c');
  tri(ctx, [19, -110], [21, -124], [26, -109], '#8a4a2b');
  tri(ctx, [25, -111], [31, -123], [32, -108], '#c2793c');
  tri(ctx, [31, -110], [38, -119], [37, -107], '#e07b2a');

  const beakY = -93;
  tri(ctx, [39, beakY - 5], [62, beakY + 1], [39, beakY + 6], '#e8a32a');
  tri(ctx, [40, beakY + 5], [57, beakY + 2], [40, beakY + 9], '#c47620');
  strokePath(ctx, [[41, beakY + 3], [56, beakY + 2]], '#8a4a1c', 1.6);

  oval(ctx, 38, beakY - 11, 6.6, 10, '#a32d1c');
  oval(ctx, 37, beakY - 13, 4, 5, '#c0392b');
  oval(ctx, 24, beakY + 10, 6, 8, '#a32d1c');

  const eyeX = 32, eyeY = -101;
  oval(ctx, eyeX, eyeY, alert ? 8.4 : 7.2, alert ? 9.4 : 8, '#fff8e6');
  oval(ctx, eyeX + 1.6, eyeY + 0.6, alert ? 4.1 : 3.5, alert ? 5 : 4.3, '#2a160e');
  oval(ctx, eyeX + 3, eyeY - 2, 1.7, 1.9, '#ffffff');
  if (hidden) {
    strokePath(ctx, [[eyeX - 7, eyeY - 1], [eyeX + 7, eyeY - 2]], '#5e2d1a', 3);
  } else {
    strokePath(ctx, [[eyeX - 7, alert ? eyeY - 12 : eyeY - 10], [eyeX + 6, alert ? eyeY - 14 : eyeY - 11]],
      '#5e2d1a', alert ? 4 : 3);
  }
  ctx.restore();
}

export function drawTurkey(ctx, t, cam, game) {
  const x = t.x - cam;
  if (x < -150 || x > WIDTH + 150) return;
  const y = t.y;
  const air = Math.max(0, GROUND_Y - y);
  const run = t.onGround && !t.hidden ? Math.sin(t.runPhase) : -0.4;
  const bob = t.onGround && !t.hidden ? Math.abs(Math.sin(t.runPhase * 2)) * 3.5 : 0;
  const alert = t.sprinting || (game && game.danger > 0.45);
  const duck = Boolean(t.ducking);
  // Ducking drops the body, folds the tail and pushes the head forward.
  const bodyDrop = duck ? 22 : 0;

  shadow(ctx, x, GROUND_Y + 5, Math.max(16, 40 - air * 0.045), 9,
    Math.max(0.06, 0.28 - air / 1700));

  ctx.save();
  if (t.invuln > 0 && Math.floor(t.invuln * 14) % 2 === 0) ctx.globalAlpha = 0.48;
  if (t.hidden) ctx.globalAlpha *= 0.8;
  ctx.translate(x, y - bob);
  if (t.hidden) ctx.rotate(-0.14);
  else if (!t.onGround) ctx.rotate(-0.12 + run * 0.035);
  else ctx.rotate(t.sprinting ? 0.1 : 0.02);
  if (t.stun > 0) ctx.rotate(Math.sin(t.runPhase * 5) * 0.08);

  const tailOpen = t.sprinting || !t.onGround ? (duck ? 0.45 : 1.14) : (duck ? 0.45 : 1);
  drawTail(ctx, t, run, tailOpen);
  drawTurkeyLegs(ctx, t, run, t.hidden);

  ctx.save();
  ctx.translate(0, bodyDrop);
  oval(ctx, 0, -44, 37, 35, '#3d1b12');
  oval(ctx, 0, -46, 34, 32, '#8a4a2b');
  oval(ctx, -4, -45, 27, 27, '#a55e31');
  oval(ctx, 9, -46, 17, 22, '#c2793c');
  oval(ctx, 10, -50, 9, 12, '#d99a55');
  strokePath(ctx, [[-24, -55], [-12, -68], [2, -71]], '#e2a65a', 2.2);
  strokePath(ctx, [[-20, -33], [-6, -27], [10, -30]], '#6e341f', 2);

  drawWing(ctx, run, t.hidden);
  drawTurkeyHead(ctx, t, run, t.hidden, alert, duck ? 10 : 0);
  ctx.restore();

  if (t.sprinting && t.onGround && !t.hidden) {
    for (let i = 0; i < 4; i++) {
      oval(ctx, -46 - i * 15, -10 - i * 3, 5 - i * 0.8, 3.4 - i * 0.5,
        `rgba(247,232,200,${0.5 - i * 0.1})`);
    }
  }
  ctx.restore();
}

function drawLantern(ctx, x, y, lit, swing) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(swing);
  strokePath(ctx, [[0, -16], [0, -7]], '#4a3a2c', 3);
  ctx.strokeStyle = '#3b3028'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, -5, 6, Math.PI, 0); ctx.stroke();
  oval(ctx, 0, 6, 10, 13, '#4a3a2c');
  const g = ctx.createRadialGradient(0, 5, 1, 0, 5, 9);
  g.addColorStop(0, '#fff6c8'); g.addColorStop(0.5, '#ffd36a'); g.addColorStop(1, '#e58b2c');
  oval(ctx, 0, 5, 7, 10, lit ? g : '#6b5a48');
  ctx.fillStyle = '#3b3028';
  ctx.fillRect(-11, 16, 22, 4);
  ctx.fillRect(-9, -6, 18, 3);
  ctx.restore();
}

export function drawFarmer(ctx, f, cam, time, game) {
  const x = f.x - cam;
  if (x < -160 || x > WIDTH + 160) return;
  const stride = Math.sin(f.step) * (f.alerted ? 16 : 10);
  const reach = f.lunge > 0 ? 1 : 0;
  const searching = f.search > 0 && !f.alerted;

  shadow(ctx, x, GROUND_Y + 5, 38, 10, 0.3);
  ctx.save();
  ctx.translate(x, GROUND_Y);
  if (reach) ctx.rotate(0.14);
  ctx.translate(reach ? 10 : 0, 0);
  if (reach) ctx.scale(1.06, 1.06);

  strokePath(ctx, [[-8, -36], [-12 + stride, -14], [-14 + stride, -5]], '#33465e', 13);
  strokePath(ctx, [[9, -36], [12 - stride, -14], [14 - stride, -5]], '#33465e', 13);
  oval(ctx, -15 + stride, -5, 14, 6, '#2c1a10');
  oval(ctx, 15 - stride, -5, 14, 6, '#2c1a10');
  oval(ctx, -15 + stride, -6, 11, 3.5, '#4a2c16');
  oval(ctx, 15 - stride, -6, 11, 3.5, '#4a2c16');

  oval(ctx, 0, -60, 28, 33, '#3a2114');
  oval(ctx, 0, -59, 25, 30, '#b8461f');
  const plaid = ['rgba(255,214,150,0.16)', 'rgba(90,26,12,0.3)'];
  for (let i = -2; i <= 2; i++) {
    ctx.strokeStyle = plaid[(i + 2) % 2]; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(i * 10 - 22, -84); ctx.lineTo(i * 10 + 22, -36); ctx.stroke();
  }
  tri(ctx, [-22, -84], [-8, -84], [-14, -40], '#3d5a82');
  tri(ctx, [22, -84], [8, -84], [14, -40], '#3d5a82');
  oval(ctx, -14, -70, 3, 3, '#e8c46a');
  oval(ctx, 14, -70, 3, 3, '#e8c46a');
  oval(ctx, 0, -74, 5, 4, '#e8c46a');
  strokePath(ctx, [[-24, -50], [24, -50]], '#2c1a10', 5);
  oval(ctx, 2, -50, 4, 4, '#d9a24e');

  strokePath(ctx, [[-22, -80], [-34 - stride * 0.4, -64]], '#b8461f', 12);
  oval(ctx, -35 - stride * 0.4, -62, 7, 7, '#e9b98a');
  strokePath(ctx, [[22, -80], [34, -68]], '#b8461f', 12);
  const lanternX = 38 + (reach ? 22 : 0);
  oval(ctx, lanternX, -66, 7, 7, '#e9b98a');
  drawLantern(ctx, lanternX + 4, -55 + Math.sin(f.step * 0.5) * 3, true, Math.sin(f.step) * 0.16);

  oval(ctx, 0, -98, 20, 22, '#4a2c16');
  oval(ctx, 0, -97, 18, 20, '#e9b98a');
  oval(ctx, 0, -84, 16, 10, '#7a4a2a');
  oval(ctx, -8, -90, 5, 3, '#e9b98a');
  oval(ctx, 8, -90, 5, 3, '#e9b98a');
  oval(ctx, 0, -92, 5, 7, '#d99b6e');
  strokePath(ctx, [[-9, -104], [-2, -101]], f.alerted ? '#5c1c12' : '#7a4a2a', f.alerted ? 5 : 3);
  strokePath(ctx, [[9, -104], [2, -101]], f.alerted ? '#5c1c12' : '#7a4a2a', f.alerted ? 5 : 3);
  oval(ctx, -7, -99, 2.8, 3, '#2a160e');
  oval(ctx, 7, -99, 2.8, 3, '#2a160e');
  if (f.alerted) {
    oval(ctx, -7, -99.6, 1.2, 1.3, '#fff1c8');
    oval(ctx, 7, -99.6, 1.2, 1.3, '#fff1c8');
    strokePath(ctx, [[-12, -88], [0, -83], [12, -88]], '#6b3d20', 2.5);
  }

  tri(ctx, [-26, -112], [26, -112], [18, -118], '#5a3218');
  oval(ctx, 0, -118, 31, 6, '#7a4a2a');
  oval(ctx, 0, -122, 22, 10, '#8a5230');
  ctx.fillStyle = '#4a2c16'; ctx.fillRect(-22, -116, 44, 5);

  if (searching) {
    strokePath(ctx, [[20, -80], [30, -100], [16, -106]], '#e9b98a', 8);
  }
  ctx.restore();

  const halo = ctx.createRadialGradient(x + 42, GROUND_Y - 55, 4, x + 42, GROUND_Y - 55, 46);
  halo.addColorStop(0, 'rgba(255,214,120,0.28)');
  halo.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(x - 6, GROUND_Y - 102, 100, 96);

  // Telegraph, stretched lunge and stunned stars are drawn on the real farmer.
  if (f.telegraph > 0) {
    ctx.save();
    ctx.font = 'bold 34px "Trebuchet MS", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 5;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#5c1c12';
    ctx.strokeText('!', x, GROUND_Y - 166);
    ctx.fillStyle = '#e05a3c';
    ctx.fillText('!', x, GROUND_Y - 166);
    for (let i = 0; i < 6; i++) {
      oval(ctx, x - 26 + i * 10, GROUND_Y - 5 - (i % 2) * 5, 7, 3, 'rgba(217,169,74,0.55)');
    }
    ctx.restore();
  }
  if (f.stunned > 0) {
    for (let i = 0; i < 3; i++) {
      const a = f.step * 0.4 + i * 2.1;
      const sx = x + Math.cos(a) * 16;
      const sy = GROUND_Y - 140 + Math.sin(a) * 6;
      tri(ctx, [sx, sy - 5], [sx + 4, sy + 2], [sx - 4, sy + 2], '#ffe6a0');
    }
  }
}
