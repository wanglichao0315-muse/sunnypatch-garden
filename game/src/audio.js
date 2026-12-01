// Sunnypatch Garden — small synthesized sounds, no audio files: a soft
// pluck for planting, a splash for watering, a chime for harvest, a coin
// clink for selling, and a low thud for the end of the day.
let ctx = null;

function audioCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, when) {
  const ac = audioCtx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t = ac.currentTime + (when || 0);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g);
  g.connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function playSound(name) {
  try {
    if (name === 'plant') tone(520, 0.12, 'sine', 0.12);
    else if (name === 'water') { tone(300, 0.1, 'sine', 0.08); tone(210, 0.16, 'sine', 0.08, 0.07); }
    else if (name === 'harvest') { tone(660, 0.1, 'triangle', 0.12); tone(880, 0.16, 'triangle', 0.12, 0.08); }
    else if (name === 'coin') { tone(990, 0.09, 'square', 0.05); tone(1320, 0.18, 'square', 0.05, 0.07); }
    else if (name === 'day') tone(196, 0.25, 'sine', 0.1);
    else if (name === 'weed') tone(180, 0.08, 'sawtooth', 0.05);
    else if (name === 'click') tone(700, 0.05, 'sine', 0.06);
  } catch {
    // Sound is garnish: a browser without audio still plays the game.
  }
}
