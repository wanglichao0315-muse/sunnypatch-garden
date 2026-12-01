// Sunnypatch Garden — keyboard and mouse. Every clickable thing on the
// screen has its rectangle here, and render.js draws the buttons where these
// rectangles say, so a click never lands somewhere the drawing did not show.
import { BEDS, CROP_KEYS, CROPS } from './config.js';
import {
  TOOLS, buySeeds, endDay, harvestPlot, isRipe, plantSeed, plotAt,
  pullWeed, sellBasket, selectTool, useToolOn, waterPlot,
} from './state.js';

export const SIDEBAR = { x: 724, width: 520 };
export const TOOLS_ROW = { y: 118, height: 56 };
export const SHOP = { y: 218, rowHeight: 42, gap: 4 };
export const BASKET = { y: 512, height: 132 };
export const GOAL = { y: 664, height: 40 };
export const END_DAY = { y: 714, height: 54 };
export const MESSAGE = { y: 546, height: 26 };

export function plotRect(row, col) {
  return {
    x: BEDS.x + col * (BEDS.plot + BEDS.gap),
    y: BEDS.y + row * (BEDS.plot + BEDS.gap),
    w: BEDS.plot,
    h: BEDS.plot,
  };
}

export function plotAtPoint(x, y) {
  for (let row = 0; row < BEDS.rows; row += 1) {
    for (let col = 0; col < BEDS.cols; col += 1) {
      const r = plotRect(row, col);
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) {
        return row * BEDS.cols + col;
      }
    }
  }
  return -1;
}

export function toolButtonRect(i) {
  const w = (SIDEBAR.width - 3 * 8) / 4;
  return { x: SIDEBAR.x + i * (w + 8), y: TOOLS_ROW.y, w, h: TOOLS_ROW.height };
}

export function shopRowRect(i) {
  return {
    x: SIDEBAR.x, y: SHOP.y + i * (SHOP.rowHeight + SHOP.gap),
    w: SIDEBAR.width, h: SHOP.rowHeight,
  };
}

export function buyButtonRect(i, five) {
  const row = shopRowRect(i);
  const w = 46;
  const x = five ? SIDEBAR.x + SIDEBAR.width - w : SIDEBAR.x + SIDEBAR.width - 2 * w - 6;
  return { x, y: row.y + 6, w, h: row.h - 12 };
}

export function sellButtonRect() {
  return { x: SIDEBAR.x, y: BASKET.y + BASKET.height - 44, w: SIDEBAR.width, h: 38 };
}

export function endDayButtonRect() {
  return { x: SIDEBAR.x, y: END_DAY.y, w: SIDEBAR.width, h: END_DAY.height };
}

function inRect(x, y, r) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

// A click anywhere: tools, shop, basket, end-day, or a garden plot.
// Returns the sound the action should make, or null.
export function handleClick(state, x, y) {
  if (state.over) {
    if (inRect(x, y, endDayButtonRect())) return 'restart';
    return null;
  }
  for (let i = 0; i < 4; i += 1) {
    if (inRect(x, y, toolButtonRect(i))) {
      const tools = [TOOLS.seed, TOOLS.water, TOOLS.harvest, TOOLS.weed];
      selectTool(state, tools[i]);
      return 'click';
    }
  }
  for (let i = 0; i < CROP_KEYS.length; i += 1) {
    if (inRect(x, y, buyButtonRect(i, false)) && buySeeds(state, CROP_KEYS[i], 1)) return 'coin';
    if (inRect(x, y, buyButtonRect(i, true)) && buySeeds(state, CROP_KEYS[i], 5)) return 'coin';
    if (inRect(x, y, shopRowRect(i))) {
      selectTool(state, TOOLS.seed, CROP_KEYS[i]);
      return 'click';
    }
  }
  if (inRect(x, y, sellButtonRect())) return sellBasket(state) > 0 ? 'coin' : null;
  if (inRect(x, y, endDayButtonRect())) {
    endDay(state);
    return 'day';
  }
  const index = plotAtPoint(x, y);
  if (index >= 0) {
    const before = state.plots[index];
    const hadWeed = before.weed;
    const wasRipe = isRipe(state, before);
    if (!useToolOn(state, index)) return null;
    if (hadWeed) return 'weed';
    if (state.tool === TOOLS.water) return 'water';
    if (state.tool === TOOLS.harvest && wasRipe) return 'harvest';
    if (state.tool === TOOLS.seed) return 'plant';
  }
  return null;
}

// Keyboard: 1–6 pick a seed, Q water can, E harvest, X weeding, arrows move
// the cursor, Space uses the tool on the cursor's plot, Enter ends the day,
// B sells the basket, R restarts after the year ends.
export function handleKey(state, key) {
  if (state.over) {
    if (key === 'r' || key === 'R' || key === 'Enter') return 'restart';
    return null;
  }
  const k = key.toLowerCase();
  if (k >= '1' && k <= '6') {
    selectTool(state, TOOLS.seed, CROP_KEYS[Number(k) - 1]);
    return 'click';
  }
  if (k === 'q') { selectTool(state, TOOLS.water); return 'click'; }
  if (k === 'e') { selectTool(state, TOOLS.harvest); return 'click'; }
  if (k === 'x') { selectTool(state, TOOLS.weed); return 'click'; }
  if (k === 'b') return sellBasket(state) > 0 ? 'coin' : null;
  if (key === 'Enter') { endDay(state); return 'day'; }
  const cur = state.cursor;
  if (key === 'ArrowUp' || k === 'w') cur.row = Math.max(0, cur.row - 1);
  else if (key === 'ArrowDown' || k === 's') cur.row = Math.min(BEDS.rows - 1, cur.row + 1);
  else if (key === 'ArrowLeft' || k === 'a') cur.col = Math.max(0, cur.col - 1);
  else if (key === 'ArrowRight' || k === 'd') cur.col = Math.min(BEDS.cols - 1, cur.col + 1);
  else if (key === ' ') {
    const index = cur.row * BEDS.cols + cur.col;
    const plot = state.plots[index];
    const hadWeed = plot.weed;
    const wasRipe = isRipe(state, plot);
    if (!useToolOn(state, index)) return null;
    if (hadWeed) return 'weed';
    if (state.tool === TOOLS.water) return 'water';
    if (state.tool === TOOLS.harvest && wasRipe) return 'harvest';
    if (state.tool === TOOLS.seed) return 'plant';
    return 'click';
  } else return null;
  return 'click';
}

export function handleMouseMove(state, x, y) {
  state.mouse.x = x;
  state.mouse.y = y;
  state.mouse.inPlot = plotAtPoint(x, y);
}
