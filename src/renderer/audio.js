// All sound: her voice, short effects and the music she dances to.
import { findBeat } from './beat.js';
import { renderHouseTrack } from './housetrack.js';
import { recognise } from './recognise.js';

let ctx;
let master;
let musicGain;
let musicMeter;
let voiceMeter;
const levels = { muted: false, volume: 0.6 };

function open() {
  if (ctx) return ctx;
  ctx = new AudioContext();
  master = ctx.createGain();
  master.connect(ctx.destination);
  musicGain = ctx.createGain();
  musicGain.connect(master);
  // Measured before the volume, so quiet music has the same effects.
  musicMeter = ctx.createAnalyser();
  musicMeter.fftSize = 2048;
  musicMeter.smoothingTimeConstant = 0.6;
  musicMeter.connect(musicGain);
  voiceMeter = ctx.createAnalyser();
  voiceMeter.fftSize = 512;
  voiceMeter.connect(master);
  setLevels(levels);
  return ctx;
}

export function setLevels({ muted, volume }) {
  Object.assign(levels, { muted, volume });
  if (!ctx) return;
  master.gain.value = muted ? 0 : 1;
  musicGain.gain.value = volume;
  if (muted) speechSynthesis.cancel();
}

// Effects -----------------------------------------------------------------------

function tone({ from, to = from, time = 0.12, type = 'sine', gain = 0.08, delay = 0 }) {
  open();
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + time);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + time);
  osc.connect(amp).connect(master);
  osc.start(t);
  osc.stop(t + time + 0.02);
}

export const play = {
  gulp: (delay = 0) => [0, 0.2, 0.4].forEach((d) => tone({ from: 260, to: 130, time: 0.12, delay: delay + d })),
  clink: () => [2100, 3150].forEach((from) => tone({ from, time: 0.35, gain: 0.05 })),
  pour: () => { for (let i = 0; i < 9; i++) tone({ from: 420 + i * 55, to: 520 + i * 60, time: 0.06, gain: 0.03, delay: i * 0.05 }); },
  pet: () => [660, 880].forEach((from, i) => tone({ from, time: 0.14, delay: i * 0.09, gain: 0.04 })),
  poke: () => tone({ from: 700, to: 500, time: 0.08, type: 'triangle' }),
  thud: () => tone({ from: 140, to: 50, time: 0.16, gain: 0.14 }),
  boing: () => [0, 0.16, 0.3].forEach((delay, i) => tone({ from: 260 + i * 60, to: 520 + i * 60, time: 0.14, type: 'triangle', gain: 0.05, delay })),
  whee: () => tone({ from: 500, to: 1300, time: 0.45, gain: 0.05 }),
  soul: () => tone({ from: 500, to: 1500, time: 0.9, gain: 0.04 }),
  reflux: () => { for (let i = 0; i < 9; i++) tone({ from: 190 - i * 8, to: 80, time: 0.26, type: 'sawtooth', gain: 0.025, delay: i * 0.22 }); },
};

// Voice --------------------------------------------------------------------------

const clips = new Map();
let speaking = null;
let flapUntil = 0;

async function clip(id) {
  if (!clips.has(id)) {
    const bytes = await window.desktop.voice(id);
    clips.set(id, bytes ? await open().decodeAudioData(bytes) : null);
  }
  return clips.get(id);
}

function systemVoice(text) {
  const voice = speechSynthesis.getVoices().find((v) => v.lang.replace('_', '-').startsWith('ja'));
  if (!voice) return 0;
  const speech = new SpeechSynthesisUtterance(text);
  Object.assign(speech, { voice, lang: 'ja-JP', pitch: 1.7, rate: 1.1, volume: 0.9 });
  speechSynthesis.cancel();
  speechSynthesis.speak(speech);
  return 0.6 + text.length * 0.13;
}

// Says one line; resolves to its length in seconds, 0 if it stays silent.
let request = 0;
export async function speak(id, japanese) {
  const mine = ++request;
  const buffer = await clip(id).catch(() => null);
  if (levels.muted || mine !== request) return 0;
  if (!buffer) {
    const seconds = systemVoice(japanese);
    flapUntil = performance.now() + seconds * 1000;
    return seconds;
  }
  speaking?.stop();
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(voiceMeter);
  source.onended = () => { if (speaking === source) speaking = null; };
  source.start();
  speaking = source;
  return buffer.duration;
}

const wave = new Float32Array(512);
// How far her mouth is open right now, 0 to 1.
export function mouthLevel() {
  if (performance.now() < flapUntil) return Math.abs(Math.sin(performance.now() / 70));
  if (!speaking) return 0;
  voiceMeter.getFloatTimeDomainData(wave);
  let sum = 0;
  for (const v of wave) sum += v * v;
  return Math.min(1, Math.sqrt(sum / wave.length) * 9);
}

// Music ----------------------------------------------------------------------------

let song = null;
let loading = 0;
let house;

function mono(buffer) {
  const mix = buffer.getChannelData(0).slice();
  for (let c = 1; c < buffer.numberOfChannels; c++) {
    const data = buffer.getChannelData(c);
    for (let i = 0; i < mix.length; i++) mix[i] += data[i];
  }
  return mix;
}

// bytes: an audio file, or null for the built-in track. Resolves to false if another song came first.
export async function startMusic(bytes, onEnd) {
  const mine = ++loading;
  open();
  let next;
  if (bytes) {
    const buffer = await ctx.decodeAudioData(bytes);
    const samples = mono(buffer);
    const theme = recognise(samples, buffer.sampleRate);
    next = { buffer, theme: Boolean(theme), ...(theme ?? findBeat(samples, buffer.sampleRate)) };
  } else next = await (house ??= renderHouseTrack());
  if (mine !== loading) return false;
  halt();
  const source = ctx.createBufferSource();
  source.buffer = next.buffer;
  source.loop = !bytes;
  source.connect(musicMeter);
  song = { ...next, source, start: ctx.currentTime + 0.05 };
  source.start(song.start);
  source.onended = () => {
    if (song?.source !== source) return;
    song = null;
    onEnd();
  };
  return true;
}

function halt() {
  const old = song;
  song = null;
  old?.source.stop();
}

export function stopMusic() {
  loading += 1;
  halt();
}

// The current beat as a running number, or null in silence. What is heard lags by the output latency.
export function beatNow() {
  if (!song) return null;
  const t = ctx.currentTime - song.start - (ctx.outputLatency || 0) - song.offset;
  return Math.max(0, (t * song.bpm) / 60);
}
export const tempo = () => song?.bpm ?? 0;
export const isTheme = () => Boolean(song?.theme);

const BARS = 28;
const bins = new Uint8Array(1024);
// Loudness from low to high notes, 0 to 1 each.
export function spectrum() {
  musicMeter.getByteFrequencyData(bins);
  const out = [];
  for (let i = 0; i < BARS; i++) {
    const from = Math.floor(2 * 300 ** (i / BARS));
    const to = Math.max(from + 1, Math.floor(2 * 300 ** ((i + 1) / BARS)));
    let peak = 0;
    for (let b = from; b < to; b++) peak = Math.max(peak, bins[b]);
    out.push(peak / 255);
  }
  return out;
}
