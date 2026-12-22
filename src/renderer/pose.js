// Turns the state of the brain into pose values for the character.
import { MOUTH, reach } from './character.js';

const wave = (t, speed, size, phase = 0) => Math.sin(t * speed + phase) * size;

const HANDS = {
  behind: { armL: 24, foreL: -34, armR: -24, foreR: 34 },
  cheeks: { ...reach('L', -43, -428), ...reach('R', 43, -428) },
  belly: { ...reach('L', -8, -318), ...reach('R', 8, -322) },
  lap: { ...reach('L', -20, -272), ...reach('R', 20, -272) },
  chest: { ...reach('L', -10, -362), ...reach('R', 10, -360) },
};

export function poseFor(brain, { look, swing, time }) {
  const t = brain.time;
  const tipsy = brain.drunk / 100;
  const sway = wave(time, 1.6, 0.6 + tipsy * 5);
  const pose = {
    lean: sway * 0.5,
    headTilt: wave(time, 1.3, 1.5 + tipsy * 7, 1),
    headY: wave(time, 2.4, 0.9),
    hair: wave(time, 1.6, tipsy * 5),
    faceX: look.x * 5,
    faceY: look.y * 2.5,
    lookX: look.x * 3.5,
    lookY: look.y * 3,
    lid: tipsy * 0.45,
    blush: 0.4 + tipsy * 0.55,
    ...HANDS.behind,
    legL: 2, legR: -2, shinL: -3, shinR: 3,
    mouth: tipsy > 0.5 ? 'open' : 'smile',
    drip: tipsy > 0.35,
    eyes: 'open',
  };
  const sitting = { kneel: true, lift: -186, tailUp: 1, pivotY: -200, ...HANDS.lap };

  switch (brain.state) {
    case 'held':
      return {
        ...pose, lean: swing * 0.6, pivotY: -480, shadow: 0, hair: -swing * 0.4,
        legL: 6 + wave(time, 7, 7), legR: -6 + wave(time, 7, 7),
        shinL: 8 + wave(time, 7, 13, 1), shinR: -8 + wave(time, 7, 13, 2),
        armL: 52 + wave(time, 6, 7), armR: -52 + wave(time, 6, 7), foreL: 22, foreR: -22,
        mouth: Math.abs(swing) > 12 ? 'open' : 'small', faceY: -2, speed: 18,
      };
    case 'fall': {
      const fast = Math.min(1, Math.hypot(brain.vx, brain.vy) / 900);
      return {
        ...pose, shadow: 0, lean: brain.vx * 0.005, pivotY: -300,
        armL: 40 + fast * 95 + wave(time, 22, 6), armR: -40 - fast * 95 + wave(time, 22, 6), foreL: 12, foreR: -12,
        legL: 12, legR: -9, shinL: -20 * fast, shinR: 26 * fast, mouth: fast > 0.4 ? 'wide' : 'open', squash: -0.03 * fast,
      };
    }
    case 'walk': {
      const pace = brain.target !== undefined ? 13 : 7.5;
      const step = Math.sin(t * pace);
      return {
        ...pose,
        faceX: brain.dir * 7, lookX: brain.dir * 3.5, lift: Math.abs(step) * 3,
        lean: brain.dir * 1.5 + sway, hair: -brain.dir * 5,
        legL: step * 5 + 2, legR: step * 5 - 2, shinL: -step * 3 - 3 * brain.dir, shinR: -step * 3 - 3 * brain.dir,
        legLY: Math.max(0, step) * 13, legRY: Math.max(0, -step) * 13,
        armL: 14 + step * 13, armR: -14 + step * 13, foreL: -10, foreR: 10,
      };
    }
    case 'sit':
      return { ...pose, ...sitting };
    case 'sleep':
      return {
        ...pose, ...sitting, lean: 0, headTilt: 12 + wave(time, 1.1, 2), headY: 3 + wave(time, 1.1, 1.5),
        faceX: 2, faceY: 3, eyes: 'shut', mouth: 'small', drip: true, speed: 5,
      };
    case 'drink':
    case 'water': {
      const up = t > 0.7 && t < 2.1;
      return {
        ...pose, glass: true, liquor: brain.state === 'water' ? '#8fd8ff' : '#ff5f94', lean: 0,
        ...(up ? reach('R', MOUTH.x + 15, MOUTH.y + 6) : reach('R', 62, -372)),
        headTilt: up ? -6 : 0, faceY: up ? -3 : 0, faceX: 0, eyes: up ? 'happy' : 'open', mouth: up ? 'small' : 'open',
      };
    }
    case 'petted':
      return {
        ...pose, ...HANDS.cheeks, eyes: 'happy', mouth: 'open', blush: 1, faceX: 0, lean: 0,
        headTilt: wave(time, 7, 4), headY: 2, squash: 0.012 + wave(time, 14, 0.006),
      };
    case 'poked':
      return { ...pose, ...HANDS.chest, lift: Math.max(0, Math.sin(t * 9)) * 9, mouth: 'small', blush: 0.9 };
    case 'dizzy':
      return { ...pose, ...sitting, headTilt: wave(time, 5, 10), eyes: 'dizzy', mouth: 'wavy' };
    case 'jealous':
      return {
        ...pose, gloom: 0.4, lid: 0.3, mouth: 'smile', drip: true, blush: 0.15,
        headTilt: 14, lean: 0, faceX: look.x * 2,
      };
    case 'queasy':
      return {
        ...pose, ...HANDS.belly, green: 0.7, blush: 0, lid: 0.35, mouth: 'wavy', headTilt: wave(time, 18, 1.5),
        lean: 3, pivotY: -240,
      };
    case 'reflux':
      return {
        ...pose, ...HANDS.belly, green: 0.5, eyes: 'shut', mouth: 'wide', lean: 5 + wave(time, 26, 0.8), headTilt: 12,
        faceX: 4, faceY: 3, puddle: t > 0.5 ? 1 : 0,
      };
    default:
      return pose;
  }
}
