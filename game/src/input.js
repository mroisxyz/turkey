// Input module for keyboard and pointer events.
import { WIDTH, HEIGHT } from './config.js';

const CODES = new Set([
  'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
  'KeyA', 'KeyD', 'KeyW', 'KeyS',
  'Space', 'KeyH', 'KeyR', 'KeyM', 'Enter',
]);

export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  const clicks = [];

  window.addEventListener('keydown', (e) => {
    if (!CODES.has(e.code)) return;
    e.preventDefault();
    if (!held.has(e.code)) pressed.add(e.code);
    held.add(e.code);
  });

  window.addEventListener('keyup', (e) => {
    if (!CODES.has(e.code)) return;
    e.preventDefault();
    held.delete(e.code);
  });

  window.addEventListener('blur', () => {
    held.clear();
  });

  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (WIDTH / rect.width);
    const y = (e.clientY - rect.top) * (HEIGHT / rect.height);
    clicks.push({ x, y });
  });

  return {
    held,
    pressed,
    isDown(code) { return held.has(code); },
    wasPressed(code) { return pressed.has(code); },
    takeClicks() {
      const out = clicks.slice();
      clicks.length = 0;
      return out;
    },
    endFrame() { pressed.clear(); },
    inside(point, rect) {
      return point.x >= rect.x && point.x <= rect.x + rect.w &&
             point.y >= rect.y && point.y <= rect.y + rect.h;
    },
  };
}
