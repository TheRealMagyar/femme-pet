// Finds the tempo and the first beat of a song, so she can dance on time. Pure maths, no DOM.

const HOP = 256;
const MAX_SECONDS = 90;

// samples: mono audio. Returns { bpm, offset }, offset being the time of a beat in seconds.
export function findBeat(samples, rate) {
  const skip = samples.length > rate * 40 ? rate * 10 : 0;
  const count = Math.floor(Math.min(samples.length - skip, rate * MAX_SECONDS) / HOP);
  if (count < 64) return { bpm: 120, offset: 0 };

  // Loudness jumps, in the bass (kick drum) and over the whole range.
  const onset = new Float32Array(count);
  const level = new Float32Array(count);
  const smooth = 1 - Math.exp((-2 * Math.PI * 150) / rate);
  let low = 0;
  let lastLow = 0;
  let lastAll = 0;
  for (let i = 0; i < count; i++) {
    let bass = 0;
    let all = 0;
    for (let j = skip + i * HOP, end = j + HOP; j < end; j++) {
      low += (samples[j] - low) * smooth;
      bass += low * low;
      all += samples[j] * samples[j];
    }
    const lowLevel = Math.log(1e-4 + bass / HOP);
    const allLevel = Math.log(1e-4 + all / HOP);
    onset[i] = Math.min(3, Math.max(0, lowLevel - lastLow)) + 0.5 * Math.min(3, Math.max(0, allLevel - lastAll));
    level[i] = Math.sqrt(bass / HOP);
    lastLow = lowLevel;
    lastAll = allLevel;
  }
  onset[0] = 0;
  const mean = onset.reduce((a, b) => a + b, 0) / count;
  for (let i = 0; i < count; i++) onset[i] -= mean;

  // How strongly the jumps repeat at a given tempo.
  const frame = HOP / rate;
  const pulse = (bpm) => {
    const step = 2 * Math.PI * (bpm / 60) * frame;
    const c = Math.cos(step);
    const s = Math.sin(step);
    let re = 0;
    let im = 0;
    let x = 1;
    let y = 0;
    for (let i = 0; i < count; i++) {
      re += onset[i] * x;
      im += onset[i] * y;
      [x, y] = [x * c - y * s, x * s + y * c];
    }
    return Math.hypot(re, im);
  };
  // Dance tempos are likelier than half or double of them.
  const taste = (bpm) => Math.exp(-0.5 * (Math.log2(bpm / 122) / 0.55) ** 2);
  let best = { score: -1, bpm: 120 };
  const consider = (bpm) => {
    const score = pulse(bpm) * taste(bpm);
    if (score > best.score) best = { score, bpm };
  };
  for (let bpm = 75; bpm <= 185; bpm += 0.25) consider(bpm);
  const rough = best.bpm;
  for (let bpm = rough - 0.3; bpm <= rough + 0.3; bpm += 0.02) consider(bpm);

  // The beat falls where the bass hits hardest, which tells it from an offbeat bass line.
  const period = 60 / best.bpm;
  // A bass wave itself rises and falls every 10 to 20 ms, so the rise is measured across 30 ms.
  const span = Math.max(1, Math.round(0.03 / frame));
  const kick = new Float32Array(count);
  for (let i = span; i < count - span; i++) {
    let rise = 0;
    for (let j = 0; j < span; j++) rise += level[i + j] - level[i - 1 - j];
    kick[i] = Math.max(0, rise / span) ** 2;
  }
  const BINS = 48;
  const hits = new Float32Array(BINS);
  const wrap = (v, n) => ((v % n) + n) % n;
  for (let i = 1; i < count; i++) {
    const at = (((skip / rate + i * frame) / period) % 1) * BINS;
    const bin = Math.floor(at);
    hits[bin] += kick[i] * (1 - (at - bin));
    hits[wrap(bin + 1, BINS)] += kick[i] * (at - bin);
  }
  let peak = 0;
  let most = -1;
  for (let b = 0; b < BINS; b++) {
    const around = hits[wrap(b - 1, BINS)] * 0.6 + hits[b] + hits[wrap(b + 1, BINS)] * 0.6;
    if (around > most) [most, peak] = [around, b];
  }
  return { bpm: best.bpm, offset: (peak / BINS) * period };
}
