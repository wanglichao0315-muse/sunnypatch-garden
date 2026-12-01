// Sunnypatch Garden — the numbers that define the game: the canvas, the
// garden beds, the six crops and their seasons, and the year's calendar.
// Nothing here draws or moves; it only says what things are.

// The playfield the render code lays out.
export const VIEW = { width: 1280, height: 800 };
export const BEDS = { rows: 4, cols: 6, x: 36, y: 118, plot: 96, gap: 10 };
export const DAYS_PER_SEASON = 10;
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const GOAL_COINS = 300; // earn this much by the end of the year to win
export const START_COINS = 40;
export const START_SEEDS = { tomato: 3, carrot: 4, pumpkin: 2, sunflower: 3, strawberry: 2, corn: 2 };

// One crop: what it costs, how long it takes, what it sells for, and which
// seasons reward it. Planting out of season is allowed, but growth takes
// two days longer — the choice between planting now and waiting for the
// season is the game's central decision.
export const CROPS = {
  carrot: {
    name: 'Carrot', seedPrice: 2, sellPrice: 6, growDays: 2,
    seasons: ['Spring', 'Autumn'], leaf: '#4da34d', fruit: '#e8821e',
    blurb: 'Quick and hardy. Loves cool soil.',
  },
  sunflower: {
    name: 'Sunflower', seedPrice: 3, sellPrice: 9, growDays: 2,
    seasons: ['Summer'], leaf: '#3f8f3a', fruit: '#f2c230',
    blurb: 'Tall, sunny, and fast in summer.',
  },
  tomato: {
    name: 'Tomato', seedPrice: 4, sellPrice: 12, growDays: 3,
    seasons: ['Summer'], leaf: '#2f7d32', fruit: '#d9392b',
    blurb: 'The garden classic. Thirsty, worth it.',
  },
  strawberry: {
    name: 'Strawberry', seedPrice: 5, sellPrice: 16, growDays: 4,
    seasons: ['Spring', 'Summer'], leaf: '#3c8a3c', fruit: '#e83a5f',
    blurb: 'Sweet and slow. Two seasons to shine.',
  },
  corn: {
    name: 'Corn', seedPrice: 5, sellPrice: 17, growDays: 4,
    seasons: ['Summer', 'Autumn'], leaf: '#5a9e3f', fruit: '#f0d24a',
    blurb: 'Tall stalks, big ears, big payout.',
  },
  pumpkin: {
    name: 'Pumpkin', seedPrice: 6, sellPrice: 22, growDays: 5,
    seasons: ['Autumn'], leaf: '#2e6b2e', fruit: '#e8761e',
    blurb: 'The autumn prize. Slow, heavy, rich.',
  },
};
export const CROP_KEYS = Object.keys(CROPS);

// Weather: rolled each morning. Rain waters every bed for free.
export const WEATHER = {
  sunny: { label: 'Sunny', dry: 34, chance: 0.55, sky: ['#bfe6f7', '#e8f7e3'] },
  cloudy: { label: 'Cloudy', dry: 16, chance: 0.25, sky: ['#cfd8dc', '#e8ecef'] },
  rainy: { label: 'Rainy', dry: 0, chance: 0.20, sky: ['#a8bfcc', '#d7e2e8'] },
};
export const WEED_CHANCE = 0.08; // per plot, per morning

// Season tint for the sky and ground, so the year reads at a glance.
export const SEASON_TINT = {
  Spring: { sky: ['#bfe6f7', '#e8f7e3'], grass: '#7cc46a', soil: '#6b4a2f' },
  Summer: { sky: ['#a5ddf5', '#fdf3c4'], grass: '#5fb84e', soil: '#7a5233' },
  Autumn: { sky: ['#f2d3a0', '#f7e8c8'], grass: '#c9a44e', soil: '#6e4527' },
  Winter: { sky: ['#c9d6e2', '#eef2f5'], grass: '#a8b8a0', soil: '#5d4030' },
};
