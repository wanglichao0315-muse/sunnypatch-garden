// Sunnypatch Garden — the sky above the beds: what the weather does, and
// the year's calendar the top bar draws.
import { DAYS_PER_SEASON, SEASONS, WEATHER } from './config.js';
import { dayInSeason, seasonOf } from './state.js';

// One line for the top bar: "Summer · Day 4/10 · Sunny".
export function weatherLine(state) {
  const season = seasonOf(state.day);
  return `${season} · Day ${dayInSeason(state.day)}/${DAYS_PER_SEASON} · ${WEATHER[state.weather].label}`;
}

// The calendar strip: 40 cells, one per day of the year; the current day is
// marked, past days are shaded, and each season gets its own colour.
export function calendarCells(state) {
  const cells = [];
  for (let d = 1; d <= DAYS_PER_SEASON * 4; d += 1) {
    cells.push({
      day: d,
      season: SEASONS[Math.floor((d - 1) / DAYS_PER_SEASON)],
      past: d < state.day,
      current: d === state.day,
    });
  }
  return cells;
}

// A short weather tip for the message line, so the forecast feels useful.
export function weatherTip(state) {
  if (state.weather === 'rainy') return 'Rain waters every bed for free — a good day to plant.';
  if (state.weather === 'sunny') return 'Hot sun: beds dry fast, keep the can handy.';
  return 'Cloudy and mild: soil holds its water longer today.';
}
