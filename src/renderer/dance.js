// Her dance: one move every eight beats, all driven by the running beat number.
import { reach } from './character.js';

const TAU = Math.PI * 2;
const mix = (a, b, t) => Object.fromEntries(Object.keys(a).map((k) => [k, a[k] + ((b[k] ?? a[k]) - a[k]) * t]));
// Snappy change of side: rests on each beat, moves quickly in between.
const snap = (x) => Math.tanh(Math.sin(x) * 2.6) / Math.tanh(2.6);

const arms = {
  up: { ...reach('L', -52, -490), ...reach('R', 52, -490) },
  shot: { ...reach('L', -30, -314), ...reach('R', 44, -476) },
  shotLow: { ...reach('L', -30, -314), ...reach('R', 40, -400) },
  horns: { ...reach('L', -54, -478), ...reach('R', 54, -478) },
  cheeks: { ...reach('L', -40, -418), ...reach('R', 40, -418) },
  heart: { ...reach('L', -5, -362), ...reach('R', 5, -362) },
  leftOut: { ...reach('L', -112, -420), ...reach('R', -2, -360) },
  rightOut: { ...reach('L', 2, -360), ...reach('R', 112, -420) },
  leftLow: { ...reach('L', -66, -292), ...reach('R', -14, -300) },
  rightLow: { ...reach('L', 14, -300), ...reach('R', 66, -292) },
};

const MOVES = [
  // Two-step with swinging arms.
  (b, side) => ({
    ...mix(arms.leftLow, arms.rightLow, (side + 1) / 2), x: side * 12, hipX: side * 9, headTilt: -side * 7, mouth: 'cat',
  }),
  // Cheers: the glass goes up on every beat.
  (b, side) => ({
    ...mix(arms.shotLow, arms.shot, Math.abs(Math.cos(b * Math.PI))), glass: true, hipX: side * 11, headTilt: side * 6,
    eyesL: 'happy', eyesR: 'happy', mouth: 'laugh',
  }),
  // Little demon: hands at the horns, hips swinging.
  (b, side) => ({
    ...arms.horns, foreL: arms.horns.foreL + side * 9, foreR: arms.horns.foreR + side * 9, hipX: side * 14,
    headTilt: -side * 11, eyesL: 'open', eyesR: 'happy', mouth: 'smirk',
  }),
  // Pointing left and right.
  (b, side) => ({
    ...mix(arms.leftOut, arms.rightOut, (side + 1) / 2), x: side * 8, hipX: -side * 9, faceX: side * 6, headTilt: side * 5, mouth: 'open',
  }),
  // Heart hands, then a spin on the last two beats.
  (b, side) => {
    const turn = Math.max(0, (b % 8) - 6) / 2;
    return {
      ...(turn ? arms.up : arms.heart), hipX: side * 7, headTilt: side * 9, eyes: 'love', mouth: 'open',
      spin: turn ? 0.12 + 0.88 * Math.abs(Math.cos(turn * TAU)) : 1, hair: turn ? 14 : 0,
    };
  },
  // Hands in the air.
  (b, side) => ({
    ...arms.up, armL: arms.up.armL + side * 14, armR: arms.up.armR + side * 14, x: side * 6, hipX: side * 10,
    headTilt: side * 8, eyes: 'happy', mouth: 'laugh',
  }),
];

// beat: running beat number; wild: 0 to 1, how drunk she is.
export function danceAt(beat, wild) {
  const move = MOVES[Math.floor(beat / 8) % MOVES.length];
  const side = snap(beat * Math.PI + Math.PI / 2);
  const hop = Math.abs(Math.sin(beat * Math.PI));
  const size = 0.8 + wild * 0.45;
  const step = Math.max(0, side);
  const other = Math.max(0, -side);
  const pose = {
    lift: hop * (7 + wild * 9), squash: 0.035 * (1 - hop) * size, headY: (1 - hop) * 4,
    legLY: step * 11, legRY: other * 11, legL: 3, legR: -3, shinL: -4 - step * 9, shinR: 4 + other * 9,
    faceX: side * 3, faceY: 0, lean: side * 2 * size, hair: -side * 9 * size, brow: hop * 3, speed: 24,
    ...move(beat, side),
  };
  pose.hipX *= size;
  pose.headTilt *= size;
  return pose;
}
