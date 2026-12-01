// Sunnypatch Garden — the conductor: boots the canvas, wires mouse and
// keyboard to the input module, runs the frame loop, and stages a
// screenshot scene when the page opens with ?shot=.
import { VIEW } from './config.js';
import { handleClick, handleKey, handleMouseMove } from './input.js';
import { draw } from './render.js';
import { newGame } from './state.js';
import { stageShot } from './shots.js';
import { playSound } from './audio.js';

const canvas = document.getElementById('garden');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 20261202);
const state = newGame(seed);

if (params.get('shot')) {
  stageShot(params.get('shot'), state);
}

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (VIEW.width / rect.width),
    y: (event.clientY - rect.top) * (VIEW.height / rect.height),
  };
}

canvas.addEventListener('click', (event) => {
  const { x, y } = toGameCoords(event);
  const sound = handleClick(state, x, y);
  if (sound === 'restart') restart();
  else if (sound) playSound(sound);
});

canvas.addEventListener('mousemove', (event) => {
  const { x, y } = toGameCoords(event);
  handleMouseMove(state, x, y);
});

window.addEventListener('keydown', (event) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
    event.preventDefault();
  }
  const sound = handleKey(state, event.key);
  if (sound === 'restart') restart();
  else if (sound) playSound(sound);
});

function restart() {
  const fresh = newGame((seed + 1) % 100000);
  Object.assign(state, fresh);
}

function frame() {
  draw(ctx, state);
  requestAnimationFrame(frame);
}
frame();

// The screenshot scripts wait for this flag before they shoot.
window.__ready = true;
// Exposed for playtests: read-only inspection of the live game state.
window.__state = state;
