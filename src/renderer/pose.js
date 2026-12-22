// Turns the state of the brain into pose values for the character.
import { MOUTH, reach } from './character.js';
import { danceAt } from './dance.js';

const wave = (t, speed, size, phase = 0) => Math.sin(t * speed + phase) * size;

const HANDS = {
  behind: { armL: 24, foreL: -34, armR: -24, foreR: 34 },
  cheeks: { ...reach('L', -45, -424), ...reach('R', 45, -424) },
  mouth: { ...reach('L', -10, -330), ...reach('R', 14, -414) },
  belly: { ...reach('L', -8, -318), ...reach('R', 8, -322) },
  lap: { ...reach('L', -20, -272), ...reach('R', 20, -272) },
  chest: { ...reach('L', -10, -362), ...reach('R', 10, -360) },
  heart: { ...reach('L', -5, -366), ...reach('R', 5, -366) },
  begging: { ...reach('L', -60, -402), ...reach('R', 60, -402) },
};

export function poseFor(brain, { look, swing, time, beat = null, talk = 0, offered = false }) {
  const pose = basePose(brain, { look, swing, time, beat, offered });
  // Lip flaps while her voice plays.
  const speechless = ['reflux', 'drink', 'queasy'].includes(brain.state);
  if (talk > 0.12 && !speechless) pose.mouth = talk > 0.55 ? 'open' : 'small';
  return pose;
}

function basePose(brain, { look, swing, time, beat, offered }) {
  const t = brain.time;
  const tipsy = brain.drunk / 100;
  // She is never quite still: a tipsy sway that grows with every glass.
  const groove = Math.sin(time * (2.6 + tipsy * 0.8));
  const bob = Math.abs(Math.cos(time * (2.6 + tipsy * 0.8)));
  const pose = {
    lean: groove * (0.5 + tipsy * 3),
    hipX: -groove * (2.5 + tipsy * 6),
    headTilt: groove * (2.5 + tipsy * 7),
    headY: bob * (1.2 + tipsy * 2),
    squash: bob * 0.008,
    hair: -groove * (2 + tipsy * 5),
    faceX: look.x * 5,
    faceY: look.y * 2.5,
    lookX: look.x * 3.5,
    lookY: look.y * 3,
    lid: tipsy * 0.42,
    brow: tipsy * 3,
    browTilt: 0,
    blush: 0.45 + tipsy * 0.55,
    ...HANDS.behind,
    legL: 2, legR: -2, shinL: -3, shinR: 3,
    mouth: tipsy > 0.6 ? 'open' : tipsy > 0.3 ? 'cat' : 'smile',
    drip: tipsy > 0.35,
    eyes: 'open',
  };
  const sitting = { kneel: true, lift: -186, tailUp: 1, pivotY: -200, hipX: 0, ...HANDS.lap };

  switch (brain.state) {
    case 'held':
      return {
        ...pose, lean: swing * 0.6, hipX: 0, pivotY: -480, shadow: 0, hair: -swing * 0.4,
        legL: 6 + wave(time, 7, 7), legR: -6 + wave(time, 7, 7),
        shinL: 8 + wave(time, 7, 13, 1), shinR: -8 + wave(time, 7, 13, 2),
        armL: 52 + wave(time, 6, 7), armR: -52 + wave(time, 6, 7), foreL: 22, foreR: -22,
        eyes: Math.abs(swing) > 14 ? 'squeeze' : 'open', mouth: Math.abs(swing) > 8 ? 'laugh' : 'small',
        brow: 4, faceY: -2, speed: 18,
      };
    case 'fall': {
      const fast = Math.min(1, Math.hypot(brain.vx, brain.vy) / 900);
      return {
        ...pose, shadow: 0, lean: brain.vx * 0.005, hipX: 0, pivotY: -300,
        armL: 40 + fast * 95 + wave(time, 22, 6), armR: -40 - fast * 95 + wave(time, 22, 6), foreL: 12, foreR: -12,
        legL: 12, legR: -9, shinL: -20 * fast, shinR: 26 * fast, eyes: fast > 0.7 ? 'squeeze' : 'open',
        mouth: fast > 0.4 ? 'wide' : 'open', brow: 5, squash: -0.05 * fast,
      };
    }
    case 'walk': {
      const pace = brain.target !== undefined ? 13 : 7.5;
      const step = Math.sin(t * pace);
      const running = brain.target !== undefined;
      return {
        ...pose,
        faceX: brain.dir * 7, lookX: brain.dir * 3.5, lift: Math.abs(step) * (running ? 9 : 5), hipX: step * 4,
        lean: brain.dir * (running ? 5 : 1.5) + groove * tipsy * 4, hair: -brain.dir * 7,
        legL: step * 5 + 2, legR: step * 5 - 2, shinL: -step * 3 - 3 * brain.dir, shinR: -step * 3 - 3 * brain.dir,
        legLY: Math.max(0, step) * 13, legRY: Math.max(0, -step) * 13,
        ...(running ? HANDS.begging : { armL: 14 + step * 16, armR: -14 + step * 16, foreL: -14, foreR: 14 }),
        ...(running && { eyes: 'happy', mouth: 'laugh' }),
      };
    }
    case 'dance':
      return { ...pose, ...danceAt(beat ?? time * 2, tipsy) };
    case 'sit':
      return { ...pose, ...sitting };
    case 'sleep':
      return {
        ...pose, ...sitting, lean: 0, headTilt: 12 + wave(time, 1.1, 2), headY: 3 + wave(time, 1.1, 1.5),
        faceX: 2, faceY: 3, eyes: 'shut', mouth: 'small', drip: true, speed: 5,
      };
    case 'drink': {
      const long = brain.duration;
      const up = t > long * 0.25 && t < long * 0.85;
      return {
        ...pose, glass: true, lean: 0, hipX: 0, ...(up ? reach('R', MOUTH.x + 16, MOUTH.y + 4) : reach('R', 62, -372)),
        headTilt: up ? -8 + wave(time, 15, 1.2) : 0, faceY: up ? -4 : 0, faceX: 0, brow: 4,
        eyes: up ? 'squeeze' : 'open', mouth: up ? 'small' : 'laugh', squash: up ? wave(time, 15, 0.008) : 0.02,
      };
    }
    case 'savour':
      return {
        ...pose, ...HANDS.cheeks, eyes: brain.drink === 'water' ? 'open' : 'happy', blush: 1, lift: Math.abs(wave(t, 9, 8)),
        mouth: brain.drink === 'water' ? 'pout' : 'laugh', headTilt: wave(time, 8, 6), hipX: wave(time, 8, 7),
      };
    case 'petted':
      return {
        ...pose, ...HANDS.cheeks, eyes: 'happy', mouth: 'cat', blush: 1, faceX: 0, lean: 0, brow: 3,
        headTilt: wave(time, 7, 5), hipX: wave(time, 7, 5), headY: 2, squash: 0.012 + wave(time, 14, 0.006),
      };
    case 'poked':
      return { ...pose, ...HANDS.chest, lift: Math.max(0, Math.sin(t * 9)) * 12, eyes: 'squeeze', mouth: 'wavy', blush: 1 };
    case 'giggle':
      return {
        ...pose, ...HANDS.mouth, eyes: 'happy', mouth: 'smile', blush: 0.9, lift: Math.abs(wave(t, 13, 3)),
        headTilt: 7 + wave(time, 13, 1.5), hipX: 5,
      };
    case 'beckon':
      return {
        ...pose, ...reach('L', -8, -330), armR: -128 + wave(t, 11, 6), foreR: -22 + wave(t, 11, 26),
        eyesL: 'happy', eyesR: 'open', mouth: 'laugh', headTilt: 8, hipX: wave(t, 5.5, 7),
      };
    case 'heart':
      return {
        ...pose, ...HANDS.heart, eyes: 'love', mouth: 'open', blush: 1, headTilt: wave(time, 5, 8), hipX: wave(time, 5, 8),
        lift: Math.abs(wave(time, 5, 4)),
      };
    case 'swirl':
      return {
        ...pose, ...reach('R', 66 + wave(t, 6, 5), -384 + wave(t, 6, 5, 1.6)), glass: true, lid: 0.35, mouth: 'smirk',
        faceX: 4, lookX: 4, lookY: 1, headTilt: 9, brow: 2, browTilt: -4,
      };
    case 'dizzy':
      return { ...pose, ...sitting, headTilt: wave(time, 5, 12), eyes: 'dizzy', mouth: 'wavy' };
    case 'jealous':
      return {
        ...pose, gloom: 0.5, lid: 0.22, mouth: 'smile', drip: true, blush: 0.1, hipX: 0, brow: -2, browTilt: 9,
        headTilt: 17, lean: 0, faceX: look.x * 2,
      };
    case 'queasy':
      return {
        ...pose, ...HANDS.belly, ...reach('R', 10, -414), green: 0.7, blush: 0, lid: 0.3, mouth: 'wavy', hipX: 0,
        headTilt: wave(time, 22, 1.8), lean: wave(time, 22, 0.8), brow: 3, browTilt: -10,
        squash: 0.03 + (t > 1.4 ? -0.05 : 0), pivotY: -240,
      };
    case 'reflux': {
      const flowing = t > 0.15 && t < 2.5;
      return {
        ...pose, ...HANDS.belly, green: 0.45, eyes: 'squeeze', mouth: 'wide', hipX: -6, lean: 5 + wave(time, 26, 0.8),
        headTilt: 10, faceX: 4, faceY: 2, puddle: t > 0.4 ? 1 : 0, brow: 3,
        stream: flowing ? Math.min(1, (t - 0.15) * 5, (2.5 - t) * 4) : 0,
      };
    }
    default:
      // A glass within reach has her full attention.
      return offered
        ? { ...pose, ...HANDS.begging, eyes: 'love', mouth: 'laugh', lift: Math.abs(wave(time, 9, 6)), hipX: wave(time, 9, 6) }
        : pose;
  }
}
