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
  crossed: { ...reach('L', 22, -346), ...reach('R', -22, -340) },
  peace: { ...reach('L', -30, -314), armR: -52, foreR: -104, handR: 'victory', handSize: 1.2 },
  begging: { ...reach('L', -60, -402), ...reach('R', 60, -402) },
};

// Head down on the floor, the hair everywhere.
const slumped = (t) => ({
  bowed: true, headY: 128 + wave(t, 1.6, 2), headTilt: wave(t, 1.6, 2), squash: 0.12, lift: -226, lean: 0,
  armL: 40, foreL: 12, armR: -40, foreR: -12, hands: 'spread', shadow: 1, speed: 10,
});

// Her face right in front of the screen, both hands reaching for it.
const closeup = (pose, t) => ({
  ...pose, armL: 62, foreL: 84 + wave(t, 9, 7), armR: -62, foreR: -84 + wave(t, 9, 7, 1.5), hands: 'spread', handSize: 1.9,
  zoom: 1.34, headY: 42, headTilt: wave(t, 6, 6), eyes: 'crazy', mouth: 'huge', blush: 1, drip: true, brow: 6, lean: 0, hipX: wave(t, 6, 5),
  lookX: wave(t, 5, 3), lookY: 0, speed: 17,
});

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
      // A weak drink gets a flat look, the strongest one a fit of joy.
      if (brain.drink === 'hellmouth') {
        return { ...pose, eyes: 'open', lid: 0.45, mouth: 'pout', headTilt: 10, brow: -1, browTilt: 4, blush: 0.2, hipX: 5 };
      }
      if (brain.drink === 'hellspirytus') {
        return closeup(pose, t);
      }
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
    case 'creepy': {
      // Sweet one moment, all teeth and pinprick pupils the next.
      const on = t > 0.9 && t < 2.6;
      return on
        ? {
          ...pose, iris: 0.42, eyes: 'open', lid: 0, mouth: 'grin', drip: true, gloom: 0.32, blush: 0, brow: 4, lean: 0, hipX: 0,
          headTilt: 24 + wave(t, 40, 0.8), headY: 5, faceX: look.x * 3, lookX: look.x * 6, lookY: look.y * 5, speed: 40,
        }
        : { ...pose, eyes: 'happy', mouth: 'smile', headTilt: 5 };
    }
    case 'jelly':
      return {
        ...pose, squash: wave(t, 9, 0.11) * Math.exp(-t * 0.5), hipX: wave(t, 4.5, 10), headTilt: wave(t, 4.5, 9, 0.6),
        armL: 34 + wave(t, 9, 16), armR: -34 + wave(t, 9, 16), foreL: 14, foreR: -14, hair: wave(t, 4.5, 10), mouth: 'cat',
      };
    case 'peace':
      return {
        ...pose, ...HANDS.peace, eyesL: 'open', eyesR: 'happy', mouth: 'laugh', headTilt: 11, hipX: 9, brow: 3,
        lift: Math.max(0, Math.sin(Math.min(t, 0.5) * 6.3)) * 12,
      };
    case 'dreamy':
      return {
        ...pose, ...HANDS.cheeks, eyes: 'open', lid: 0.4, mouth: 'open', drip: true, blush: 1, faceY: -2, lookY: -5,
        headTilt: wave(time, 2, 8), hipX: wave(time, 2, 7), brow: 4, browTilt: -6,
      };
    case 'puffed':
      return {
        ...pose, ...HANDS.crossed, eyes: t % 1.6 < 0.9 ? 'shut' : 'open', lid: 0.2, mouth: 'puff', blush: 1, faceX: -5,
        headTilt: -6, brow: -2, browTilt: 11, lift: t < 1.2 ? Math.abs(wave(t, 12, 5)) : 0, hipX: 0,
      };
    case 'tiptoe':
      return {
        ...pose, armL: 160 + wave(t, 3, 4), armR: -160 - wave(t, 3, 4), foreL: 22, foreR: -22, squash: -0.05, lift: 9,
        eyes: t < 2.3 ? 'squeeze' : 'open', mouth: t < 2.3 ? 'wide' : 'smile', headTilt: wave(t, 2, 5), hipX: wave(t, 2, 6),
      };
    case 'fingerguns': {
      const shot = Math.max(0, Math.sin(t * 7)) * 5;
      return {
        ...pose, armL: 38 + shot, foreL: 112, armR: -34, foreR: -62 - shot, hands: 'point', handSize: 1.25,
        eyesL: 'happy', eyesR: 'open', mouth: 'fang', headTilt: 14, faceX: 3, brow: 3, hipX: 10, lean: -3, blush: 0.8,
      };
    }
    case 'rally': {
      const pump = Math.abs(Math.sin(t * 6.3));
      return {
        ...pose, armL: 128, foreL: 32 + pump * 28, armR: -128, foreR: -32 - (1 - pump) * 28, hands: 'fist', handSize: 1.15,
        eyes: 'shut', mouth: 'fang', headTilt: wave(t, 6.3, 7), headY: pump * 4, faceY: -2, lift: pump * 9, hipX: wave(t, 6.3, 6),
        squash: 0.03 - pump * 0.05, brow: 4,
      };
    }
    case 'wheee':
      return {
        ...pose, armL: 100 + wave(t, 5, 9), foreL: 8, armR: -76 + wave(t, 5, 9), foreR: -8, hands: 'spread', handSize: 1.15,
        eyes: 'happy', mouth: 'huge', blush: 1, x: -10, lean: wave(t, 5, 4), headTilt: wave(t, 5, 7, 0.5), hipX: wave(t, 5, 9), hair: -wave(t, 5, 7),
        lift: Math.abs(wave(t, 5, 13)), brow: 5, ears: 16,
      };
    case 'ponder':
      return {
        ...pose, ...reach('L', 24, -338), ...reach('R', 6, -398), handR: 'fist', eyes: t > 2.7 ? 'open' : 'shut', mouth: t > 2.7 ? 'cat' : 'pout',
        headTilt: 13 + wave(t, 2.2, 2), faceX: -3, faceY: 2, hipX: -6, browTilt: -5, brow: t > 2.7 ? 5 : 1,
      };
    case 'smug':
      return {
        ...pose, ...HANDS.crossed, lid: 0.86, mouth: 'smirk', headTilt: -9 + wave(t, 2, 2), faceY: -3, faceX: look.x * 4, lookX: look.x * 6,
        lookY: 5, blush: 0.9, brow: 1, browTilt: -3, hipX: 8,
      };
    case 'shocked': {
      const jump = t < 0.45 ? Math.sin(t * 7) * 26 : 0;
      return {
        ...pose, armL: 42, foreL: 8, armR: -42, foreR: -8, hands: 'spread', eyes: 'blank', mouth: 'agape', blush: 0, gloom: 0.12, brow: 7,
        lift: jump, squash: -0.03, ears: 28, headTilt: wave(t, 45, 0.7), hipX: 0, lean: 0, x: wave(t, 45, 0.8), speed: 26,
      };
    }
    case 'flop':
      // Flat on her side; one arm refuses to give up.
      return {
        ...pose, kneel: true, lift: -128, lean: 84, squash: 0.13, pivotY: -240, x: -98, hipX: 0, tailUp: 0.4, shadow: 0, hair: 0,
        armL: 98 + wave(t, 2.4, 5), foreL: -14 + wave(t, 2.4, 12), handL: 'spread', armR: -20, foreR: 16,
        eyes: t < 3.5 ? 'dizzy' : 'shut', mouth: 'wavy', drip: true, headTilt: 5, headY: 0, blush: 1, speed: 9,
      };
    case 'slump':
      return {
        ...pose, ...sitting, ...slumped(t), armR: -168 + wave(t, 2.6, 6), foreR: 4 + wave(t, 2.6, 16), handR: 'spread',
      };
    case 'blob':
      return { ...pose, blob: true, squash: wave(t, 8, 0.09) * Math.exp(-t * 0.6) + wave(t, 3, 0.02), lean: wave(t, 3, 2.5), lift: 0 };
    case 'cackle':
      return {
        ...pose, armL: 74, foreL: 78 + wave(t, 9, 8), armR: -74, foreR: -78 + wave(t, 9, 8, 1), hands: 'spread', handSize: 1.2,
        eyes: 'open', lid: 0.5, iris: 0.8, mouth: 'crescent', blush: 0.9, faceY: -4, lookY: 4, headTilt: 9 + wave(t, 11, 3),
        headY: Math.abs(wave(t, 11, 3)), ears: 112 + wave(t, 7, 12), hair: wave(t, 5, 9), hipX: wave(t, 5.5, 5), squash: wave(t, 22, 0.008), brow: 4,
        browTilt: 6, gloom: 0.12,
      };
    case 'closeup':
      return closeup(pose, t);
    case 'dizzy':
      return { ...pose, ...sitting, headTilt: wave(time, 5, 12), eyes: 'dizzy', mouth: 'wavy' };
    case 'jealous':
      return {
        ...pose, gloom: 0.5, lid: 0.22, mouth: 'smile', drip: true, blush: 0.1, hipX: 0, brow: -2, browTilt: 9,
        headTilt: 17, lean: 0, faceX: look.x * 2,
      };
    case 'queasy':
      // First the trembling stare, then the hand on her mouth.
      if (t < 0.9) {
        return {
          ...pose, armL: 26, foreL: 4, armR: -26, foreR: -4, hands: 'spread', iris: 0.45, eyes: 'open', lid: 0, mouth: 'wavy', green: 0.35, blush: 0,
          brow: 6, browTilt: -10, lookX: wave(t, 60, 1.2), lookY: 0, faceX: wave(t, 50, 0.8), headTilt: 0, lean: 0, hipX: 0, squash: 0.03, speed: 30,
        };
      }
      return {
        ...pose, ...HANDS.belly, ...reach('R', 10, -414), green: 0.7, blush: 0, lid: 0.3, mouth: 'wavy', hipX: 0,
        headTilt: wave(time, 22, 1.8), lean: wave(time, 22, 0.8), brow: 3, browTilt: -10,
        squash: 0.03 + (t > 1.4 ? -0.05 : 0), pivotY: -240,
      };
    case 'reflux': {
      const flowing = t > 0.15 && t < 2.5;
      const stream = flowing ? Math.min(1, (t - 0.15) * 5, (2.5 - t) * 4) : 0;
      // The dignified way: a blank stare and a straight black column.
      if (brain.style === 'column') {
        return {
          ...pose, armL: 16, foreL: 0, armR: -16, foreR: 0, eyes: 'dot', mouth: flowing ? 'wide' : 'small', blush: 0.3, lean: 0, hipX: 0, headTilt: 0,
          headY: 0, faceX: 0, brow: 3, ears: 30 + wave(t, 4, 9), hair: wave(t, 4, 10), stream, column: true, puddle: t > 0.4 ? 1 : 0, puddleX: -36,
        };
      }
      // The other way: head down, and let it happen behind the hair.
      if (brain.style === 'slam') {
        return { ...pose, ...sitting, ...slumped(t), headY: 128 + wave(t, 24, 3), puddle: t > 0.4 ? 1 : 0, puddleX: -62, puddleSize: 1.75, speed: 20 };
      }
      return {
        ...pose, ...HANDS.belly, green: 0.45, eyes: 'squeeze', mouth: 'wide', hipX: -6, lean: 5 + wave(time, 26, 0.8),
        headTilt: 10, faceX: 4, faceY: 2, puddle: t > 0.4 ? 1 : 0, brow: 3,
        stream,
      };
    }
    default:
      // A glass within reach has her full attention.
      return offered
        ? { ...pose, ...HANDS.begging, eyes: 'love', mouth: 'laugh', lift: Math.abs(wave(time, 9, 6)), hipX: wave(time, 9, 6) }
        : pose;
  }
}
