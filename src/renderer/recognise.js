// Recognises the game's intro song in a file the user has added, so its own show can start.
// Only a coarse outline of its loudness in four bands is stored here, no audio.
import { OUTLINE } from './outline.js';

export const THEME_BPM = 126;
const STEP = 0.1;
const BANDS = 4;
const SPLITS = [150, 800, 3000];
const MATCH = 0.9;

// Loudness per tenth of a second in each band, in decibels.
export function outline(samples, rate, seconds) {
  const size = Math.round(rate * STEP);
  const count = Math.min(Math.floor(seconds / STEP), Math.floor(samples.length / size));
  const smooth = SPLITS.map((f) => 1 - Math.exp((-2 * Math.PI * f) / rate));
  const low = SPLITS.map(() => 0);
  const out = [];
  for (let i = 0; i < count; i++) {
    const sums = new Array(BANDS).fill(1e-7 * size);
    for (let j = i * size; j < (i + 1) * size; j++) {
      let below = 0;
      for (let b = 0; b < SPLITS.length; b++) {
        low[b] += (samples[j] - low[b]) * smooth[b];
        sums[b] += (low[b] - below) ** 2;
        below = low[b];
      }
      sums[BANDS - 1] += (samples[j] - below) ** 2;
    }
    out.push(sums.map((s) => 10 * Math.log10(s / size)));
  }
  return out;
}

// Similarity of two outlines, b starting `shift` steps later; the average level of each band is ignored.
export function similarity(a, b, shift) {
  let total = 0;
  for (let band = 0; band < BANDS; band++) {
    const pairs = [];
    for (let i = 0; i < a.length; i++) if (b[i + shift]) pairs.push([a[i][band], b[i + shift][band]]);
    if (pairs.length < a.length * 0.8) return 0;
    const ma = pairs.reduce((s, p) => s + p[0], 0) / pairs.length;
    const mb = pairs.reduce((s, p) => s + p[1], 0) / pairs.length;
    let ab = 0;
    let aa = 0;
    let bb = 0;
    for (const [x, y] of pairs) {
      ab += (x - ma) * (y - mb);
      aa += (x - ma) ** 2;
      bb += (y - mb) ** 2;
    }
    total += ab / Math.sqrt(aa * bb + 1e-9);
  }
  return total / BANDS;
}

// Returns { bpm, offset } counted from the first beat if this is the intro song, else null.
export function recognise(samples, rate) {
  const { firstBeat, steps } = OUTLINE;
  const heard = outline(samples, rate, steps.length * STEP + 3);
  let best = { score: 0, shift: 0 };
  for (let shift = -20; shift <= 30; shift++) {
    const score = similarity(steps, heard, shift);
    if (score > best.score) best = { score, shift };
  }
  if (best.score < MATCH) return null;
  // That places the song to a tenth of a second; sliding by hundredths does the rest.
  let fine = { score: 0, by: 0 };
  for (let by = -0.06; by <= 0.061; by += 0.01) {
    const start = best.shift * STEP + by;
    const from = Math.round(start * rate);
    // Audio missing at the front is skipped in both.
    const skip = from < 0 ? Math.ceil(-start / STEP) : 0;
    const part = samples.subarray(from + Math.round(skip * STEP * rate));
    const score = similarity(steps.slice(skip), outline(part, rate, (steps.length - skip) * STEP), 0);
    if (score > fine.score) fine = { score, by };
  }
  return { bpm: THEME_BPM, offset: firstBeat + best.shift * STEP + fine.by };
}
