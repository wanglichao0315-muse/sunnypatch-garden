// Sunnypatch Garden — everything the player sees, drawn on one canvas:
// the sky and grass, the top bar with coins and the season calendar, the
// beds with crops at every stage of growth, the sidebar with tools, shop,
// basket and goal, and the watering can in the player's hand.
import {
  BEDS, CROPS, CROP_KEYS, DAYS_PER_SEASON, GOAL_COINS, SEASON_TINT, VIEW,
} from './config.js';
import {
  BASKET, END_DAY, GOAL, MESSAGE, SHOP, SIDEBAR, TOOLS_ROW,
  buyButtonRect, endDayButtonRect, plotRect, sellButtonRect,
  shopRowRect, toolButtonRect,
} from './input.js';
import {
  TOOLS, dayInSeason, growthDaysFor, isRipe, seasonOf,
} from './state.js';
import { calendarCells, weatherLine } from './weather.js';

const FONT = 'system-ui, sans-serif';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight, align) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 600} ${size}px ${FONT}`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---- crops: one drawing per crop at full growth, scaled by stage ----

function drawCarrot(ctx, cx, cy, s, ripe) {
  ctx.fillStyle = '#3f8f3a';
  leaf(ctx, cx - 4, cy - 6, 16 * s, -0.9, '#4da34d');
  leaf(ctx, cx + 4, cy - 6, 16 * s, -2.2, '#57b357');
  leaf(ctx, cx, cy - 8, 18 * s, -1.57, '#3f8f3a');
  ctx.fillStyle = '#e8821e';
  ctx.beginPath();
  ctx.moveTo(cx - 7 * s, cy - 2);
  ctx.lineTo(cx + 7 * s, cy - 2);
  ctx.lineTo(cx, cy + 14 * s);
  ctx.closePath();
  ctx.fill();
  if (ripe) { ctx.fillStyle = '#f6a83c'; ctx.fillRect(cx - 6 * s, cy - 2, 12 * s, 3); }
}

function drawSunflower(ctx, cx, cy, s, ripe) {
  ctx.strokeStyle = '#3f8f3a';
  ctx.lineWidth = 4 * s;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 12);
  ctx.lineTo(cx, cy - 16 * s);
  ctx.stroke();
  leaf(ctx, cx, cy + 2, 14 * s, 0.4, '#4da34d');
  leaf(ctx, cx, cy - 4, 14 * s, Math.PI - 0.4, '#57b357');
  const hy = cy - 22 * s;
  ctx.fillStyle = ripe ? '#f2c230' : '#d9a92c';
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(cx + Math.cos(a) * 11 * s, hy + Math.sin(a) * 11 * s, 6 * s, 3.5 * s, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.arc(cx, hy, 7 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawTomato(ctx, cx, cy, s, ripe) {
  ctx.fillStyle = '#2f7d32';
  ctx.beginPath();
  ctx.arc(cx, cy - 2, 15 * s, 0, Math.PI * 2);
  ctx.fill();
  leaf(ctx, cx - 8, cy - 10, 12 * s, -0.6, '#3f9e3f');
  leaf(ctx, cx + 8, cy - 10, 12 * s, -2.5, '#3f9e3f');
  const fruit = ripe ? '#d9392b' : '#7fb069';
  ctx.fillStyle = fruit;
  for (const [dx, dy] of [[-7, 2], [6, 4], [0, 8]]) {
    ctx.beginPath();
    ctx.arc(cx + dx * s, cy + dy * s, 5 * s, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawStrawberry(ctx, cx, cy, s, ripe) {
  ctx.fillStyle = '#3c8a3c';
  for (const [dx, dy] of [[-9, 0], [9, 0], [0, -4]]) {
    ctx.beginPath();
    ctx.arc(cx + dx * s, cy + dy * s, 8 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  const fruit = ripe ? '#e83a5f' : '#c9d6a0';
  ctx.fillStyle = fruit;
  for (const [dx, dy] of [[-7, 6], [7, 7], [0, 10]]) {
    ctx.beginPath();
    ctx.arc(cx + dx * s, cy + dy * s, 4 * s, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCorn(ctx, cx, cy, s, ripe) {
  ctx.strokeStyle = '#5a9e3f';
  ctx.lineWidth = 4 * s;
  for (const dx of [-8, 0, 8]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx * s, cy + 12);
    ctx.lineTo(cx + dx * s, cy - 14 * s);
    ctx.stroke();
  }
  leaf(ctx, cx - 6, cy - 2, 16 * s, 0.5, '#6db34a');
  leaf(ctx, cx + 6, cy - 6, 16 * s, Math.PI - 0.5, '#5a9e3f');
  ctx.fillStyle = ripe ? '#f0d24a' : '#c9d67a';
  for (const dx of [-8, 8]) {
    ctx.beginPath();
    ctx.ellipse(cx + dx * s, cy - 4 * s, 4.5 * s, 9 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPumpkin(ctx, cx, cy, s, ripe) {
  ctx.strokeStyle = '#2e6b2e';
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(cx - 16 * s, cy + 8);
  ctx.quadraticCurveTo(cx, cy - 2, cx + 16 * s, cy + 8);
  ctx.stroke();
  leaf(ctx, cx - 12, cy - 2, 12 * s, -0.7, '#3f8f3a');
  leaf(ctx, cx + 12, cy - 2, 12 * s, -2.4, '#3f8f3a');
  ctx.fillStyle = ripe ? '#e8761e' : '#d9a05a';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 6, 15 * s, 10 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c85f14';
  ctx.lineWidth = 1.5;
  for (const dx of [-6, 0, 6]) {
    ctx.beginPath();
    ctx.ellipse(cx + dx * s, cy + 6, 3 * s, 9 * s, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

const CROP_DRAW = {
  carrot: drawCarrot, sunflower: drawSunflower, tomato: drawTomato,
  strawberry: drawStrawberry, corn: drawCorn, pumpkin: drawPumpkin,
};

// A crop at a growth stage 0..1: seeds, sprout, growing plant, full plant.
function drawCrop(ctx, key, cx, cy, progress, ripe) {
  const crop = CROPS[key];
  if (progress < 0.12) {
    ctx.fillStyle = '#5d4030';
    for (const [dx, dy] of [[-5, 2], [4, 4], [0, 0]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, cy + dy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  if (progress < 0.35) {
    leaf(ctx, cx - 2, cy, 12, -0.8, crop.leaf);
    leaf(ctx, cx + 2, cy, 12, -2.3, crop.leaf);
    ctx.fillStyle = '#2f7d32';
    ctx.fillRect(cx - 1, cy, 2, 6);
    return;
  }
  const s = progress < 0.7 ? 0.65 : 1;
  CROP_DRAW[key](ctx, cx, cy, s, ripe && progress >= 0.7);
}

function drawWeed(ctx, cx, cy) {
  ctx.strokeStyle = '#7a8c5a';
  ctx.lineWidth = 2.5;
  for (const [dx, tilt] of [[-8, -0.4], [0, 0], [8, 0.4]]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, cy + 10);
    ctx.quadraticCurveTo(cx + dx + tilt * 14, cy - 2, cx + dx + tilt * 22, cy - 10);
    ctx.stroke();
  }
}

// The watering can the player holds: drawn at the mouse when the can is
// the selected tool, and small in the tool belt.
export function drawWateringCan(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#3f88c5';
  roundRect(ctx, -12, -8, 24, 16, 4);
  ctx.fill();
  ctx.fillStyle = '#2f6da3';
  ctx.beginPath();
  ctx.moveTo(12, -4);
  ctx.lineTo(26, -12);
  ctx.lineTo(28, -6);
  ctx.lineTo(13, 3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7fb8dd';
  ctx.fillRect(24, -16, 6, 5);
  ctx.strokeStyle = '#2f6da3';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-12, 0, 7, Math.PI / 2, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();
}

// ---- the frame ----

function drawTopBar(ctx, state) {
  const tint = SEASON_TINT[seasonOf(state.day)];
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  roundRect(ctx, 24, 10, VIEW.width - 48, 48, 12);
  ctx.fill();
  text(ctx, '🌻 Sunnypatch Garden', 40, 35, 22, '#3d6b2f', 800);
  text(ctx, `🪙 ${state.coins} coins`, 330, 35, 18, '#8a6d1d', 700);
  text(ctx, weatherLine(state), 520, 35, 17, '#4a6b7a', 600);
  const goalW = 210;
  const gx = VIEW.width - 40 - goalW;
  text(ctx, `Goal ${GOAL_COINS}`, gx - 8, 35, 14, '#6b4a2f', 700, 'right');
  ctx.fillStyle = '#e8e0d0';
  roundRect(ctx, gx, 26, goalW, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#f2b234';
  const gw = Math.min(1, state.earned / GOAL_COINS) * goalW;
  if (gw > 0) { roundRect(ctx, gx, 26, gw, 16, 8); ctx.fill(); }
  text(ctx, `${state.earned}/${GOAL_COINS}`, gx + goalW / 2, 34, 11, '#5d4030', 800, 'center');
}

function drawCalendar(ctx, state) {
  const cells = calendarCells(state);
  const x0 = 36;
  const cw = 28;
  const gap = 2.4;
  const y = 68;
  const seasonColors = { Spring: '#8fce7d', Summer: '#f2c230', Autumn: '#e8761e', Winter: '#9db8cc' };
  text(ctx, 'Year calendar', x0, y + 8, 12, '#5d4030', 700);
  cells.forEach((cell, i) => {
    const x = x0 + 108 + i * (cw + gap);
    ctx.fillStyle = cell.current ? '#ffffff' : seasonColors[cell.season];
    ctx.globalAlpha = cell.past && !cell.current ? 0.45 : 1;
    roundRect(ctx, x, y, cw, 16, 4);
    ctx.fill();
    ctx.globalAlpha = 1;
    if (cell.current) {
      ctx.strokeStyle = '#d9392b';
      ctx.lineWidth = 2;
      roundRect(ctx, x, y, cw, 16, 4);
      ctx.stroke();
    }
  });
  text(ctx, `${seasonOf(state.day)} · day ${dayInSeason(state.day)} of ${DAYS_PER_SEASON}`, x0 + 108 + 40 * (cw + gap) + 8, y + 8, 12, '#5d4030', 600);
}

function drawBeds(ctx, state) {
  for (let row = 0; row < BEDS.rows; row += 1) {
    for (let col = 0; col < BEDS.cols; col += 1) {
      const index = row * BEDS.cols + col;
      const plot = state.plots[index];
      const r = plotRect(row, col);
      const ripe = isRipe(state, plot);
      ctx.fillStyle = ripe ? '#8a6d3b' : '#6b4a2f';
      roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 10);
      ctx.fill();
      // Soil: darker when dry, rich when wet.
      const wet = plot.moisture / 100;
      ctx.fillStyle = `rgb(${Math.round(122 - wet * 40)},${Math.round(84 - wet * 18)},${Math.round(52 - wet * 8)})`;
      roundRect(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.fill();
      if (plot.moisture < 25) {
        ctx.strokeStyle = 'rgba(60,35,15,0.55)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(r.x + 14, r.y + 20);
        ctx.lineTo(r.x + 30, r.y + 34);
        ctx.lineTo(r.x + 26, r.y + 52);
        ctx.moveTo(r.x + 60, r.y + 16);
        ctx.lineTo(r.x + 52, r.y + 40);
        ctx.stroke();
      }
      if (plot.crop) {
        const need = growthDaysFor(plot.crop, seasonOf(state.day));
        const progress = Math.min(1, plot.age / need);
        drawCrop(ctx, plot.crop, r.x + r.w / 2, r.y + r.h / 2 + 8, progress, ripe);
        if (ripe) {
          ctx.strokeStyle = '#f2c230';
          ctx.lineWidth = 3;
          ctx.setLineDash([6, 4]);
          roundRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 8);
          ctx.stroke();
          ctx.setLineDash([]);
          text(ctx, 'READY!', r.x + r.w / 2, r.y + 14, 11, '#ffe9a8', 800, 'center');
        }
      }
      if (plot.weed) drawWeed(ctx, r.x + r.w / 2, r.y + r.h / 2 + 6);
      // Moisture bar along the bottom of the plot.
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(r.x + 8, r.y + r.h - 9, r.w - 16, 4);
      ctx.fillStyle = '#4da3e8';
      ctx.fillRect(r.x + 8, r.y + r.h - 9, (r.w - 16) * (plot.moisture / 100), 4);
    }
  }
  // Cursor highlight (keyboard) and hover highlight (mouse).
  const cur = plotRect(state.cursor.row, state.cursor.col);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  roundRect(ctx, cur.x - 3, cur.y - 3, cur.w + 6, cur.h + 6, 10);
  ctx.stroke();
  if (state.mouse.inPlot >= 0 && state.mouse.inPlot !== state.cursor.row * BEDS.cols + state.cursor.col) {
    const row = Math.floor(state.mouse.inPlot / BEDS.cols);
    const col = state.mouse.inPlot % BEDS.cols;
    const hr = plotRect(row, col);
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 2;
    roundRect(ctx, hr.x - 3, hr.y - 3, hr.w + 6, hr.h + 6, 10);
    ctx.stroke();
  }
}

function drawTools(ctx, state) {
  text(ctx, 'Tools', SIDEBAR.x, TOOLS_ROW.y - 12, 14, '#3d6b2f', 800);
  const labels = [
    ['🌱 Seed', TOOLS.seed], ['💧 Water', TOOLS.water],
    ['🧺 Harvest', TOOLS.harvest], ['🌿 Weed', TOOLS.weed],
  ];
  labels.forEach(([label, tool], i) => {
    const r = toolButtonRect(i);
    const active = state.tool === tool;
    ctx.fillStyle = active ? '#3d6b2f' : '#ffffff';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = active ? '#2c4f22' : '#d8cbb2';
    ctx.lineWidth = active ? 3 : 1.5;
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.stroke();
    if (tool === TOOLS.water) drawWateringCan(ctx, r.x + r.w / 2, r.y + 20, 0.9);
    text(ctx, label, r.x + r.w / 2, r.y + r.h - 14, 14, active ? '#ffffff' : '#3d6b2f', 700, 'center');
  });
  text(ctx, state.tool === TOOLS.seed
    ? `Planting: ${CROPS[state.seedKey].name} (click a plot)`
    : state.tool === TOOLS.water ? 'Watering can in hand — click a dry plot'
      : state.tool === TOOLS.harvest ? 'Click a READY crop to harvest it'
        : 'Click a weedy plot to pull the weed',
  SIDEBAR.x, TOOLS_ROW.y + TOOLS_ROW.height + 14, 13, '#6b4a2f', 600);
}

function drawShop(ctx, state) {
  text(ctx, 'Seed shop — click a row to plant it, or buy more', SIDEBAR.x, SHOP.y - 12, 14, '#3d6b2f', 800);
  CROP_KEYS.forEach((key, i) => {
    const crop = CROPS[key];
    const r = shopRowRect(i);
    const selected = state.tool === TOOLS.seed && state.seedKey === key;
    ctx.fillStyle = selected ? '#e8f3dd' : '#ffffff';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#3d6b2f' : '#e8e0d0';
    ctx.lineWidth = selected ? 2 : 1;
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.stroke();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(r.x + 22, r.y + r.h / 2, 9, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, r.x + 40, r.y + 13, 15, '#3d2b1f', 700);
    const inSeason = crop.seasons.includes(seasonOf(state.day));
    text(ctx, inSeason ? `★ in season · ${crop.growDays}d` : `${crop.growDays + 2}d out of season`,
      r.x + 40, r.y + 30, 11, inSeason ? '#2f7d32' : '#a08c6d', 600);
    text(ctx, `own ${state.seeds[key]}`, r.x + 250, r.y + r.h / 2, 13, '#6b4a2f', 600);
    text(ctx, `sell ${state.prices[key]}`, r.x + 320, r.y + r.h / 2, 13, '#8a6d1d', 600);
    for (const five of [false, true]) {
      const b = buyButtonRect(i, five);
      ctx.fillStyle = '#f2b234';
      roundRect(ctx, b.x, b.y, b.w, b.h, 6);
      ctx.fill();
      text(ctx, five ? `+5 ${crop.seedPrice * 5}` : `+1 ${crop.seedPrice}`,
        b.x + b.w / 2, b.y + b.h / 2, 11, '#5d4030', 800, 'center');
    }
  });
}

function drawBasket(ctx, state) {
  text(ctx, 'Harvest basket', SIDEBAR.x, BASKET.y - 12, 14, '#3d6b2f', 800);
  ctx.fillStyle = '#ffffff';
  roundRect(ctx, SIDEBAR.x, BASKET.y, SIDEBAR.width, BASKET.height, 10);
  ctx.fill();
  ctx.strokeStyle = '#e8e0d0';
  roundRect(ctx, SIDEBAR.x, BASKET.y, SIDEBAR.width, BASKET.height, 10);
  ctx.stroke();
  const keys = Object.keys(state.basket);
  if (keys.length === 0) {
    text(ctx, 'Nothing harvested yet — ripe crops go here.', SIDEBAR.x + 16, BASKET.y + 24, 13, '#a08c6d', 600);
  } else {
    let total = 0;
    keys.slice(0, 4).forEach((key, i) => {
      const n = state.basket[key];
      total += n * state.prices[key];
      text(ctx, `${CROPS[key].name} × ${n}`, SIDEBAR.x + 16, BASKET.y + 20 + i * 16, 13, '#3d2b1f', 600);
      text(ctx, `${n * state.prices[key]} coins`, SIDEBAR.x + SIDEBAR.width - 16, BASKET.y + 20 + i * 16, 13, '#8a6d1d', 700, 'right');
    });
    for (const key of keys.slice(4)) total += state.basket[key] * state.prices[key];
    text(ctx, `Worth ${total} coins today (${keys.length} kinds)`, SIDEBAR.x + 16, BASKET.y + BASKET.height - 52, 13, '#3d6b2f', 700);
  }
  const b = sellButtonRect();
  ctx.fillStyle = '#3d6b2f';
  roundRect(ctx, b.x, b.y, b.w, b.h, 8);
  ctx.fill();
  text(ctx, 'Sell basket  (B)', b.x + b.w / 2, b.y + b.h / 2, 15, '#ffffff', 800, 'center');
}

function drawGoal(ctx, state) {
  text(ctx, `Season goal — earn ${GOAL_COINS} coins before winter ends`, SIDEBAR.x, GOAL.y - 12, 14, '#3d6b2f', 800);
  ctx.fillStyle = '#ffffff';
  roundRect(ctx, SIDEBAR.x, GOAL.y, SIDEBAR.width, GOAL.height, 10);
  ctx.fill();
  const barX = SIDEBAR.x + 16;
  const barW = SIDEBAR.width - 120;
  ctx.fillStyle = '#e8e0d0';
  roundRect(ctx, barX, GOAL.y + 13, barW, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#f2b234';
  const gw = Math.min(1, state.earned / GOAL_COINS) * barW;
  if (gw > 0) { roundRect(ctx, barX, GOAL.y + 13, gw, 14, 7); ctx.fill(); }
  text(ctx, `${state.earned} / ${GOAL_COINS}`, SIDEBAR.x + SIDEBAR.width - 16, GOAL.y + 20, 14, '#5d4030', 800, 'right');
}

function drawEndDay(ctx, state) {
  const b = endDayButtonRect();
  ctx.fillStyle = state.over ? '#8a6d1d' : '#2f7d32';
  roundRect(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  text(ctx, state.over ? 'Play again  (R)' : '☀  End day  (Enter)', b.x + b.w / 2, b.y + b.h / 2, 18, '#ffffff', 800, 'center');
}

function drawOver(ctx, state) {
  ctx.fillStyle = 'rgba(40,50,35,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const w = 560;
  const h = 300;
  const x = (VIEW.width - w) / 2;
  const y = (VIEW.height - h) / 2;
  ctx.fillStyle = '#fffdf5';
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = '#d8cbb2';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 16);
  ctx.stroke();
  text(ctx, state.won ? '🌻 A bountiful year!' : '🌱 The year is over', x + w / 2, y + 52, 30, '#3d6b2f', 800, 'center');
  text(ctx, state.won
    ? `You earned ${state.earned} coins — past the ${GOAL_COINS} goal!`
    : `You earned ${state.earned} of ${GOAL_COINS} coins. The soil remembers.`,
  x + w / 2, y + 102, 17, '#5d4030', 600, 'center');
  text(ctx, `Harvested ${state.harvested} crops · planted ${state.planted} · watered ${state.watered} times`,
    x + w / 2, y + 142, 15, '#6b4a2f', 600, 'center');
  text(ctx, 'Press R or click the button to plant a new year.',
    x + w / 2, y + 196, 15, '#8a6d1d', 700, 'center');
}

// ---- the whole frame ----

export function draw(ctx, state) {
  const tint = SEASON_TINT[seasonOf(state.day)];
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, tint.sky[0]);
  sky.addColorStop(1, tint.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = tint.grass;
  ctx.globalAlpha = 0.35;
  ctx.fillRect(0, 100, VIEW.width, VIEW.height - 100);
  ctx.globalAlpha = 1;
  drawTopBar(ctx, state);
  drawCalendar(ctx, state);
  drawBeds(ctx, state);
  drawTools(ctx, state);
  drawShop(ctx, state);
  drawBasket(ctx, state);
  drawGoal(ctx, state);
  drawEndDay(ctx, state);
  // The message line under the beds.
  text(ctx, state.message, 36, MESSAGE.y + 12, 14, '#3d2b1f', 600);
  text(ctx, '1–6 seeds · Q water · E harvest · X weed · Space use · Enter end day · B sell',
    36, VIEW.height - 18, 12, '#5d4030', 600);
  // Rain streaks on a rainy day, at fixed spots so a screenshot is steady.
  if (state.weather === 'rainy') {
    ctx.strokeStyle = 'rgba(120,150,180,0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 48; i += 1) {
      const x = (i * 173 + 41) % VIEW.width;
      const y = (i * 97 + 23) % (VIEW.height - 60);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 5, y + 16);
      ctx.stroke();
    }
  }
  // The watering can in the player's hand follows the mouse.
  if (state.tool === TOOLS.water && state.mouse.x >= 0) {
    drawWateringCan(ctx, state.mouse.x + 18, state.mouse.y - 6, 1);
  }
  if (state.over) drawOver(ctx, state);
}
