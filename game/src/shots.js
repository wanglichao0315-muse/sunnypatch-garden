// Sunnypatch Garden — the staged scenes behind ?shot=cover|spring|
// harvest|rain. Each one plays the real rules forward from a fresh game
// with a fixed seed and a fixed planting schedule, so the frame is what a
// real game looks like a few days in, and the same seed always gives the
// same frame.
import { BEDS } from './config.js';
import {
  TOOLS, dayInSeason, endDay, harvestPlot, isRipe, plantSeed, pullWeed,
  seasonOf, selectTool, waterPlot,
} from './state.js';

function plantAt(state, row, col, key) {
  state.seedKey = key;
  if (state.seeds[key] < 3) state.seeds[key] = 3; // top up, never inflate
  plantSeed(state, row * BEDS.cols + col);
}

function waterAll(state) {
  for (let i = 0; i < state.plots.length; i += 1) waterPlot(state, i);
}

function weedAll(state) {
  for (let i = 0; i < state.plots.length; i += 1) pullWeed(state, i);
}

// One scripted day: tend the garden (water, weed), then end it.
function playDay(state) {
  waterAll(state);
  weedAll(state);
  endDay(state);
}

function dayLine(state) {
  return `${seasonOf(state.day)} day ${dayInSeason(state.day)}`;
}

// Days 1–12: spring planting, summer arrival, several crops ripe at once.
function playToCover(state) {
  const rows = [
    ['carrot', 'carrot', 'carrot', 'carrot', 'carrot', 'carrot'],
    ['strawberry', 'strawberry', 'strawberry', 'strawberry', 'strawberry', 'strawberry'],
    ['tomato', 'tomato', 'tomato', 'sunflower', 'sunflower', 'sunflower'],
    ['corn', 'corn', 'corn', 'pumpkin', 'pumpkin', 'pumpkin'],
  ];
  for (let day = 1; day <= 12; day += 1) {
    if (day === 1) {
      for (let row = 0; row < 4; row += 1) {
        for (let col = 0; col < 6; col += 1) plantAt(state, row, col, rows[row][col]);
      }
    }
    if (day === 4) {
      // Replant the beds whose first crop is already ripe, for mixed stages.
      for (let col = 0; col < 3; col += 1) {
        const idx = col;
        if (isRipe(state, state.plots[idx])) harvestPlot(state, idx);
        plantAt(state, 0, col, 'carrot');
      }
    }
    playDay(state);
  }
  // Leave one ripe crop of each of three kinds in the basket, so the ripe
  // beds stay visible while the basket shows it works.
  const taken = new Set();
  for (let i = 0; i < state.plots.length; i += 1) {
    const plot = state.plots[i];
    if (isRipe(state, plot) && taken.size < 3 && !taken.has(plot.crop)) {
      taken.add(plot.crop);
      harvestPlot(state, i);
    }
  }
  state.weather = 'sunny'; // the cover deserves a sunny day
  state.plots[13].moisture = 20; // one thirsty bed for the can to point at
  state.cursor = { row: 2, col: 1 };
  state.mouse = { x: 250, y: 300, inPlot: 13 };
  selectTool(state, TOOLS.water);
  state.message = `${dayLine(state)} — carrots and tomatoes are READY. Water the thirsty bed!`;
}

// Day 3 of spring: fresh sprouts, seeds going in.
function playToSpring(state) {
  for (let day = 1; day <= 3; day += 1) {
    if (day === 1) {
      for (let col = 0; col < 6; col += 1) plantAt(state, 0, col, 'carrot');
      for (let col = 0; col < 6; col += 1) plantAt(state, 1, col, 'strawberry');
    }
    playDay(state);
  }
  state.cursor = { row: 2, col: 2 };
  state.mouse = { x: 300, y: 340, inPlot: 14 };
  selectTool(state, TOOLS.seed, 'tomato');
  state.message = `${dayLine(state)} — the first sprouts are up. Time for tomatoes!`;
}

// Autumn: pumpkins and corn ripe, basket full, harvest in hand.
function playToHarvest(state) {
  playToCover(state);
  for (let day = 13; day <= 26; day += 1) {
    if (day === 21) {
      for (let col = 3; col < 6; col += 1) {
        const idx = 3 * BEDS.cols + col;
        if (isRipe(state, state.plots[idx])) harvestPlot(state, idx);
        plantAt(state, 3, col, 'pumpkin');
      }
      for (let col = 0; col < 3; col += 1) {
        const idx = 3 * BEDS.cols + col;
        if (isRipe(state, state.plots[idx])) harvestPlot(state, idx);
        plantAt(state, 3, col, 'corn');
      }
    }
    playDay(state);
  }
  state.cursor = { row: 3, col: 4 };
  state.mouse = { x: 480, y: 480, inPlot: 22 };
  selectTool(state, TOOLS.harvest);
  state.message = `${dayLine(state)} — pumpkins are READY! Harvest them before winter.`;
}

// A rainy summer day: every bed soaked, the can resting.
function playToRain(state) {
  playToCover(state);
  state.weather = 'rainy';
  for (const plot of state.plots) plot.moisture = 100;
  state.cursor = { row: 1, col: 3 };
  state.mouse = { x: 420, y: 260, inPlot: 9 };
  selectTool(state, TOOLS.water);
  state.message = 'Rainy day — the sky waters every bed for free. A good day to plant.';
}

export function stageShot(name, state) {
  if (name === 'spring') playToSpring(state);
  else if (name === 'harvest') playToHarvest(state);
  else if (name === 'rain') playToRain(state);
  else playToCover(state);
  return { screen: 'play' };
}
