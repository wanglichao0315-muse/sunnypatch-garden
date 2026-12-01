// Sunnypatch Garden — the state and the rules. A plot holds one crop (or
// nothing), a moisture level that carries between days, and maybe a weed.
// Days advance only when the player ends the day; growth happens then, and
// only on plots that still hold water.
import {
  BEDS, CROPS, CROP_KEYS, DAYS_PER_SEASON, GOAL_COINS, SEASONS,
  START_COINS, START_SEEDS, WEATHER, WEED_CHANCE,
} from './config.js';
import { makeRng, weightedPick } from './rng.js';

export const TOOLS = { seed: 'seed', water: 'water', harvest: 'harvest', weed: 'weed' };

export function seasonOf(day) {
  return SEASONS[Math.floor((day - 1) / DAYS_PER_SEASON) % 4];
}
export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}
export function yearDay(day) {
  return ((day - 1) % (DAYS_PER_SEASON * 4)) + 1;
}
export function isYearOver(day) {
  return day > DAYS_PER_SEASON * 4;
}

// A crop's growth time, with the season's reward or penalty applied.
export function growthDaysFor(cropKey, season) {
  const crop = CROPS[cropKey];
  return crop.seasons.includes(season) ? crop.growDays : crop.growDays + 2;
}

export function newGame(seed) {
  const rng = makeRng(seed);
  const plots = [];
  for (let i = 0; i < BEDS.rows * BEDS.cols; i += 1) {
    plots.push({ crop: null, age: 0, moisture: 55, weed: false });
  }
  return {
    rng,
    day: 1,
    coins: START_COINS,
    earned: 0, // coins earned in total: the score
    harvested: 0,
    planted: 0,
    watered: 0,
    seeds: { ...START_SEEDS },
    basket: {}, // cropKey -> count waiting to be sold
    plots,
    weather: 'sunny',
    tool: TOOLS.seed,
    seedKey: 'tomato',
    cursor: { row: 1, col: 2 },
    mouse: { x: -1, y: -1, inPlot: -1 },
    message: 'Welcome to Sunnypatch! Plant a seed, water it, harvest it.',
    messageAt: 0,
    over: false,
    won: false,
    prices: todaysPrices(rng),
  };
}

// The market moves a little every morning: each crop sells for 80–120% of
// its list price. Selling on a good day pays.
export function todaysPrices(rng) {
  const prices = {};
  for (const key of CROP_KEYS) {
    prices[key] = Math.max(1, Math.round(CROPS[key].sellPrice * (0.8 + rng() * 0.4)));
  }
  return prices;
}

export function plotAt(state, row, col) {
  if (row < 0 || row >= BEDS.rows || col < 0 || col >= BEDS.cols) return null;
  return state.plots[row * BEDS.cols + col];
}

export function plotIndex(row, col) {
  return row * BEDS.cols + col;
}

function say(state, text) {
  state.message = text;
  state.messageAt = Date.now();
}

export function selectTool(state, tool, seedKey) {
  state.tool = tool;
  if (seedKey) state.seedKey = seedKey;
}

// Plant the selected seed on a plot. Returns true when something happened.
export function plantSeed(state, index) {
  const plot = state.plots[index];
  if (!plot || plot.crop) return false;
  if (state.seeds[state.seedKey] <= 0) {
    say(state, `Out of ${CROPS[state.seedKey].name} seeds — buy more in the shop.`);
    return false;
  }
  state.seeds[state.seedKey] -= 1;
  plot.crop = state.seedKey;
  plot.age = 0;
  plot.moisture = Math.max(plot.moisture, 40);
  state.planted += 1;
  say(state, `Planted ${CROPS[state.seedKey].name}. Water it so it grows!`);
  return true;
}

// Water a plot: moisture to full. Returns true when something happened.
export function waterPlot(state, index) {
  const plot = state.plots[index];
  if (!plot) return false;
  if (plot.moisture >= 100) {
    say(state, 'That soil is already soaked.');
    return false;
  }
  plot.moisture = 100;
  state.watered += 1;
  return true;
}

// Pull a weed off a plot. Returns true when something happened.
export function pullWeed(state, index) {
  const plot = state.plots[index];
  if (!plot || !plot.weed) return false;
  plot.weed = false;
  say(state, 'Weed pulled. The crop can breathe again.');
  return true;
}

export function isRipe(state, plot) {
  if (!plot.crop) return false;
  return plot.age >= growthDaysFor(plot.crop, seasonOf(state.day));
}

// Harvest a ripe crop into the basket. Returns true when something happened.
export function harvestPlot(state, index) {
  const plot = state.plots[index];
  if (!plot || !plot.crop || !isRipe(state, plot)) return false;
  const key = plot.crop;
  state.basket[key] = (state.basket[key] || 0) + 1;
  state.harvested += 1;
  plot.crop = null;
  plot.age = 0;
  say(state, `Harvested a ${CROPS[key].name}! Sell it from the basket.`);
  return true;
}

// Sell everything in the basket at today's prices.
export function sellBasket(state) {
  let total = 0;
  let count = 0;
  for (const key of Object.keys(state.basket)) {
    const n = state.basket[key];
    total += n * state.prices[key];
    count += n;
  }
  if (count === 0) {
    say(state, 'The basket is empty — harvest something first.');
    return 0;
  }
  state.basket = {};
  state.coins += total;
  state.earned += total;
  say(state, `Sold ${count} crops for ${total} coins!`);
  return total;
}

export function buySeeds(state, key, n) {
  const cost = CROPS[key].seedPrice * n;
  if (state.coins < cost) {
    say(state, `Not enough coins for ${n} ${CROPS[key].name} seeds (${cost}).`);
    return false;
  }
  state.coins -= cost;
  state.seeds[key] += n;
  say(state, `Bought ${n} ${CROPS[key].name} seeds for ${cost} coins.`);
  return true;
}

// Use the current tool on a plot: the one action every click funnels into.
export function useToolOn(state, index) {
  if (state.over) return false;
  const plot = state.plots[index];
  if (!plot) return false;
  if (plot.weed && state.tool !== TOOLS.weed) {
    // A weedy plot must be cleared first, whatever the player meant to do.
    return pullWeed(state, index);
  }
  if (state.tool === TOOLS.seed) return plantSeed(state, index);
  if (state.tool === TOOLS.water) return waterPlot(state, index);
  if (state.tool === TOOLS.harvest) return harvestPlot(state, index);
  if (state.tool === TOOLS.weed) return pullWeed(state, index);
  return false;
}

// End the day: weather rolls, crops grow on watered plots, soil dries,
// weeds sprout, the market moves. The year ends after day 40.
export function endDay(state) {
  if (state.over) return;
  state.weather = weightedPick(state.rng, WEATHER);
  const season = seasonOf(state.day);
  for (const plot of state.plots) {
    if (state.weather === 'rainy') plot.moisture = 100;
    if (plot.crop) {
      if (plot.moisture > 0 && !plot.weed) plot.age += 1;
      if (plot.moisture <= 0) say(state, 'Some crops went thirsty today — water them!');
    }
    if (state.weather !== 'rainy') {
      plot.moisture = Math.max(0, plot.moisture - WEATHER[state.weather].dry);
    }
    if (!plot.weed && state.rng() < WEED_CHANCE) plot.weed = true;
  }
  state.day += 1;
  state.prices = todaysPrices(state.rng);
  if (isYearOver(state.day)) {
    state.over = true;
    state.won = state.earned >= GOAL_COINS;
    say(state, state.won
      ? `Year complete — ${state.earned} coins earned. Sunnypatch thrives!`
      : `Year complete — ${state.earned} of ${GOAL_COINS} coins. Try again!`);
    return;
  }
  const nextSeason = seasonOf(state.day);
  say(state, nextSeason !== season
    ? `Day ${state.day} — ${nextSeason} begins! ${WEATHER[state.weather].label} today.`
    : `Day ${state.day} — ${WEATHER[state.weather].label}. ${season} day ${dayInSeason(state.day)} of ${DAYS_PER_SEASON}.`);
}
