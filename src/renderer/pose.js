// Turns the state of the brain into pose values for the character.

const wave = (t, speed, size, phase = 0) => Math.sin(t * speed + phase) * size;

export function poseFor(brain, { look, swing, time }) {
  const t = brain.time;
  const tipsy = brain.drunk / 100;
  const sway = wave(time, 1.6, 1 + tipsy * 7);
  const pose = {
    lean: sway * 0.5,
    headTilt: wave(time, 1.3, 1.5 + tipsy * 7, 1),
    headY: wave(time, 2.4, 1.2),
    hair: wave(time, 1.6, tipsy * 5),
    faceX: look.x * 6,
    faceY: look.y * 3,
    lookX: look.x * 4,
    lookY: look.y * 4,
    lid: tipsy * 0.45,
    blush: 0.45 + tipsy * 0.5,
    armL: 14 + wave(time, 2.4, 2),
    armR: -14 - wave(time, 2.4, 2),
    mouth: tipsy > 0.5 ? 'open' : 'smile',
    drip: tipsy > 0.35,
    eyes: 'open',
  };
  const sitting = {
    legsFront: true, lift: -16, legL: 26, legR: -26, legScale: 0.55, legLY: -8, legRY: -8,
    armL: 26, armR: -26, foreL: -34, foreR: 34,
  };

  switch (brain.state) {
    case 'held':
      return {
        ...pose, lean: swing, pivotY: -240, shadow: 0, hair: -swing * 0.5,
        legL: 10 + wave(time, 9, 13), legR: -10 + wave(time, 9, 13),
        armL: 62 + wave(time, 8, 9), armR: -62 + wave(time, 8, 9), foreL: 20, foreR: -20,
        mouth: Math.abs(swing) > 12 ? 'open' : 'small', faceY: -2, speed: 18,
      };
    case 'fall': {
      const fast = Math.min(1, Math.hypot(brain.vx, brain.vy) / 900);
      return {
        ...pose, shadow: 0, lean: brain.vx * 0.008, pivotY: -120,
        armL: 40 + fast * 105 + wave(time, 22, 8), armR: -40 - fast * 105 + wave(time, 22, 8),
        legL: 20, legR: -20, mouth: fast > 0.4 ? 'wide' : 'open', squash: -0.06 * fast,
      };
    }
    case 'walk': {
      const pace = brain.target !== undefined ? 14 : 8;
      const step = Math.sin(t * pace);
      return {
        ...pose,
        faceX: brain.dir * 9, lookX: brain.dir * 4, lift: Math.abs(step) * 4,
        lean: brain.dir * 3 + sway, hair: -brain.dir * 7,
        legL: step * 17, legR: -step * 17, legLY: Math.max(0, step) * 6, legRY: Math.max(0, -step) * 6,
        armL: 16 + step * 18, armR: -16 + step * 18,
      };
    }
    case 'sit':
      return { ...pose, ...sitting };
    case 'sleep':
      return {
        ...pose, ...sitting, lean: 0, headTilt: 13 + wave(time, 1.1, 2), headY: 4 + wave(time, 1.1, 2),
        faceX: 2, faceY: 4, eyes: 'shut', mouth: 'small', drip: true, speed: 4,
      };
    case 'drink':
    case 'water': {
      const up = t > 0.7 && t < 2.1;
      return {
        ...pose, glass: true, liquor: brain.state === 'water' ? '#8fd8ff' : '#ff5fa8',
        armR: up ? -112 : -58, foreR: up ? -118 : -70,
        headTilt: up ? -9 : 0, faceY: up ? -6 : 0, eyes: up ? 'happy' : 'open', mouth: up ? 'small' : 'open',
      };
    }
    case 'petted':
      return {
        ...pose, eyes: 'happy', mouth: 'open', blush: 1, headTilt: wave(time, 7, 6), headY: 4,
        squash: 0.03 + wave(time, 14, 0.012), armL: 40, armR: -40, foreL: -80, foreR: 80,
      };
    case 'poked':
      return { ...pose, lift: Math.max(0, Math.sin(t * 9)) * 9, mouth: 'small', armL: 55, armR: -55, blush: 0.9 };
    case 'dizzy':
      return { ...pose, ...sitting, headTilt: wave(time, 5, 13), eyes: 'dizzy', mouth: 'wavy' };
    case 'jealous':
      return {
        ...pose, gloom: 0.38, lid: 0.3, mouth: 'smile', drip: true, blush: 0.2,
        headTilt: 15, lean: 0, faceX: look.x * 3, armL: 10, armR: -10,
      };
    case 'queasy':
      return {
        ...pose, green: 0.75, blush: 0, lid: 0.35, mouth: 'wavy', headTilt: wave(time, 18, 2), lean: 4,
        squash: 0.05, armL: 50, foreL: -125, armR: -50, foreR: 125,
      };
    case 'reflux':
      return {
        ...pose, green: 0.5, eyes: 'shut', mouth: 'wide', lean: 10 + wave(time, 26, 1.2), headTilt: 9, faceX: 6,
        faceY: 6, armL: 30, armR: -30, foreL: -40, foreR: 40, puddle: t > 0.5 ? 1 : 0,
      };
    default:
      return pose;
  }
}
