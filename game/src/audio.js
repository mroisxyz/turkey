// WebAudio-based oscillator sound effects.
export function createAudio() {
  let ctx = null;
  let muted = false;
  let stepTick = 0;

  function ensure() {
    if (muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, endFreq, delay) {
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + (delay || 0);
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.07, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  return {
    jump() { tone(360, 0.16, 'square', 0.07, 720); },
    hide() { tone(180, 0.18, 'triangle', 0.08, 90); },
    unhide() { tone(240, 0.12, 'triangle', 0.06, 420); },
    spotted() {
      tone(660, 0.12, 'square', 0.08, 660);
      tone(880, 0.16, 'square', 0.08, 880, 0.13);
    },
    lost() { tone(540, 0.22, 'sine', 0.06, 260); },
    hit() {
      tone(150, 0.22, 'sawtooth', 0.1, 60);
      tone(90, 0.18, 'square', 0.06, 45, 0.03);
    },
    caught() {
      tone(420, 0.24, 'sawtooth', 0.1, 180);
      tone(300, 0.3, 'sawtooth', 0.09, 90, 0.16);
      tone(180, 0.4, 'square', 0.08, 60, 0.34);
    },
    escape() {
      const notes = [523, 659, 784, 1046];
      notes.forEach((n, i) => tone(n, 0.2, 'triangle', 0.09, n, i * 0.12));
    },
    step() {
      stepTick++;
      if (stepTick % 2 === 0) tone(120, 0.05, 'sine', 0.025, 80);
    },
    select() { tone(520, 0.1, 'triangle', 0.06, 760); },
    toggleMute() {
      muted = !muted;
      if (!muted) { ensure(); tone(600, 0.08, 'triangle', 0.05, 800); }
      return muted;
    },
    get muted() { return muted; },
  };
}
