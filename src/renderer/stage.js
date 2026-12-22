// The show around her: drawn on one canvas over the whole display, on the beat she dances to.
// Brightness never pulses faster than the beat, and the whole screen never flashes.
import { sceneAt } from './scenes.js';

const canvas = document.getElementById('stage');
const g = canvas.getContext('2d');
const TAU = Math.PI * 2;
const PINK = '#ff3d8b';
const ROSE = '#ff9cc4';
const PURPLE = '#8a3dff';
const INK = '#1d0b1c';
const WORDS = {
  party: ['CHEERS!', 'DARLING!', '乾杯！', 'ONE MORE!', 'DANCE!'],
  frenzy: ['HELL YEAH!', 'もう一杯！', 'BOTTOMS UP!', 'DARLING!', 'さいこう！'],
  drip: ['UH-OH...', 'うっ...'],
};

let W = 0;
let H = 0;
function resize() {
  const ratio = Math.min(devicePixelRatio, 1.5);
  W = innerWidth;
  H = innerHeight;
  canvas.width = W * ratio;
  canvas.height = H * ratio;
  g.setTransform(ratio, 0, 0, ratio, 0, 0);
}
addEventListener('resize', resize);
resize();

// Sprites, drawn once -----------------------------------------------------------------

function sprite(size, draw) {
  const c = document.createElement('canvas');
  c.width = c.height = size * 2;
  const p = c.getContext('2d');
  p.scale(2, 2);
  p.translate(size / 2, size / 2);
  p.lineJoin = p.lineCap = 'round';
  draw(p);
  return { image: c, size };
}
const shape = (p, d, fill, stroke = INK, width = 3) => {
  const path = new Path2D(d);
  p.fillStyle = fill;
  p.fill(path);
  p.strokeStyle = stroke;
  p.lineWidth = width;
  p.stroke(path);
};
const glass = (color) => sprite(64, (p) => {
  shape(p, 'M-18,-22 L-14,22 H14 L18,-22Z', 'rgba(255,255,255,.55)');
  shape(p, 'M-16,-9 L-13,18 H13 L16,-9 C8,-14 -8,-4 -16,-9Z', color, color, 1);
  shape(p, 'M-11,-15 L-9,10', 'transparent', '#fff', 3);
});
const heart = (color) => sprite(56, (p) => shape(p, 'M0,20 C-34,-4 -19,-27 0,-11 C19,-27 34,-4 0,20Z', color));
const SPRITES = {
  glasses: [glass(PINK), glass('#ff8a5c'), glass('#b06bff')],
  hearts: [heart(PINK), heart(ROSE)],
  cross: sprite(56, (p) => shape(p, 'M-5,-22 H5 V-9 H15 V1 H5 V22 H-5 V1 H-15 V-9 H-5Z', '#fff')),
  bell: sprite(56, (p) => {
    shape(p, 'M-4,-20 H4 V-13 C15,-8 14,4 19,13 H-19 C-14,4 -15,-8 -4,-13Z', '#d8ccd6');
    shape(p, 'M-4,15 A4,4 0 0 0 4,15Z', '#8b7d88');
  }),
  soul: sprite(64, (p) => {
    shape(p, 'M0,-25 C17,-25 23,-11 20,3 C19,15 10,17 11,28 C2,26 -3,19 -5,15 C-17,17 -23,5 -20,-7 C-19,-18 -10,-25 0,-25Z', '#fdf4ff', '#b58ad0');
    p.fillStyle = '#4a2a5e';
    for (const [x, y, r] of [[-7, -7, 3], [7, -7, 3], [0, 2, 4]]) {
      p.beginPath();
      p.arc(x, y, r, 0, TAU);
      p.fill();
    }
  }),
};
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const spread = (size) => (Math.random() - 0.5) * size;

// Things that live for a while ----------------------------------------------------------

let things = [];
const MAX_THINGS = 260;
const add = (thing) => { if (things.length < MAX_THINGS) things.push({ age: 0, life: 3, vx: 0, vy: 0, gravity: 0, turn: 0, angle: 0, size: 1, ...thing }); };

const toss = (count) => {
  for (let i = 0; i < count; i++) {
    const kind = Math.random();
    add({
      sprite: kind < 0.42 ? pick(SPRITES.glasses) : kind < 0.75 ? pick(SPRITES.hearts) : kind < 0.9 ? SPRITES.cross : SPRITES.bell,
      x: Math.random() * W, y: -50, vx: spread(80), vy: 60 + Math.random() * 120, gravity: 260,
      turn: spread(5), angle: spread(2), size: 0.6 + Math.random() * 0.7, life: 5,
    });
  }
};
const burst = (x, y, count, power) => {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * TAU;
    const v = power * (0.4 + Math.random() * 0.6);
    add({
      sprite: Math.random() < 0.2 ? pick(SPRITES.hearts) : null, color: pick([PINK, ROSE, '#fff', '#b06bff', '#ffd84d']),
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - power * 0.35, gravity: 700, drag: 1.4,
      turn: spread(16), size: 0.5 + Math.random() * 0.4, life: 2.6,
    });
  }
};
const ring = (x, y, reach, width) => add({ ring: reach, width, x, y, life: 0.9 });
const WORD_FONT = '900 92px Impact, "Arial Black", "Hiragino Sans", "Yu Gothic UI", "Noto Sans CJK JP", sans-serif';
let wordSide = 1;
const slam = (scene) => {
  const words = WORDS[scene];
  if (!words) return;
  wordSide *= -1;
  const word = pick(words);
  g.font = WORD_FONT;
  // As large as fits between her and the edge, at the size it slams in with.
  const wide = g.measureText(word).width + 60;
  const size = Math.min(Math.min(W, H * 1.6) / 1500, (W * 0.36) / wide);
  const room = (wide * size) / 2 + 30;
  // On the free side of her, never over her.
  let x = wordSide > 0 ? W - room : room;
  if (Math.abs(x - show.x) < room + W * 0.06) x = W - x;
  // The previous word makes way.
  for (const t of things) if (t.word) t.life = Math.min(t.life, t.age + 0.15);
  add({ word, x, y: H * (0.2 + Math.random() * 0.4), angle: spread(0.3), life: 1.5, size });
};

// The show -------------------------------------------------------------------------------

let show = null;
let lastBeat = -1;
let lastScene = '';
let clock = 0;
const bars = new Array(28).fill(0);

window.desktop.onStage((frame) => {
  canvas.classList.toggle('on', Boolean(frame));
  if (frame) show = frame;
});

function onBeat(n, scene) {
  const { x, y } = show;
  const loud = scene.name === 'frenzy' ? 1.7 : 1;
  const inBar = n % 4;
  if (scene.name === 'intro') {
    ring(x, y, Math.max(W, H) * 0.25, 5);
    return;
  }
  if (scene.name === 'party' || scene.name === 'frenzy') {
    ring(x, y, Math.max(W, H) * (inBar ? 0.3 : 0.6), inBar ? 6 : 14);
    toss(Math.round(3 * loud));
    if (n % 4 === 0) slam(scene.name);
    if (scene.name === 'frenzy' && inBar === 2) burst(Math.random() < 0.5 ? W * 0.08 : W * 0.92, H * 0.95, 14, 1100);
  } else if (scene.name === 'break') {
    ring(x, y, Math.max(W, H) * 0.18, 4);
    for (let i = 0; i < 3; i++) add({ sprite: SPRITES.soul, x: Math.random() * W, y: H + 40, vx: spread(40), vy: -130 - Math.random() * 90, sway: 40, size: 0.6 + Math.random() * 0.6, life: 5 });
  } else if (scene.name === 'drip' && n % 2 === 0) slam('drip');
}
function onScene(scene) {
  const { x, y } = show;
  if (scene.name === 'party' || scene.name === 'frenzy') {
    burst(x, y, scene.name === 'frenzy' ? 90 : 60, 1000);
    for (const reach of [0.4, 0.7, 1]) ring(x, y, Math.max(W, H) * reach, 18);
    toss(14);
  }
  if (scene.name === 'outro') burst(x, y, 60, 800);
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - (frame.last ?? now)) / 1000);
  frame.last = now;
  clock += dt;
  g.clearRect(0, 0, W, H);
  if (!show) return;
  const scene = sceneAt(show.beat, show.theme);
  const n = Math.floor(show.beat);
  if (n < lastBeat) lastScene = '';
  const key = `${scene.name}${Math.floor(show.beat - scene.since)}`;
  if (key !== lastScene) onScene(scene);
  lastScene = key;
  if (n !== lastBeat) onBeat(n, scene);
  lastBeat = n;

  // 1 on the beat, fading until the next.
  const pulse = (1 - (show.beat % 1)) ** 2;
  const party = scene.name === 'party' || scene.name === 'frenzy';
  const wild = scene.name === 'frenzy' ? 1 : 0;
  // Fades the lights in during the intro and out at the end.
  const light = scene.name === 'intro' ? Math.min(1, scene.since / scene.length + 0.2)
    : scene.name === 'outro' ? Math.max(0, 1 - scene.since / scene.length) : 1;

  g.globalAlpha = light;
  backdrop(pulse, party);
  if (party || scene.name === 'intro') spotlights(wild);
  if (party) {
    halftone(pulse, wild);
    if (scene.since < 2) focusLines(1 - scene.since / 2);
  }
  equaliser(wild, light);
  if (scene.name === 'break') bigHeart(pulse);
  g.globalAlpha = 1;
  stepThings(dt);
  if (scene.name === 'drip') drips(Math.min(1, scene.since / scene.length));
  if (scene.name === 'outro' && show.theme) drips(1, scene.since / scene.length);
  g.globalAlpha = 1;
}

function backdrop(pulse, party) {
  const edge = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.hypot(W, H) * 0.55);
  edge.addColorStop(0, 'rgba(29,11,28,0)');
  edge.addColorStop(1, 'rgba(29,11,28,.62)');
  g.fillStyle = edge;
  g.fillRect(0, 0, W, H);
  const glow = g.createLinearGradient(0, H, 0, H * 0.45);
  glow.addColorStop(0, `rgba(255,61,139,${party ? 0.26 + pulse * 0.12 : 0.16})`);
  glow.addColorStop(1, 'rgba(255,61,139,0)');
  g.fillStyle = glow;
  g.fillRect(0, H * 0.45, W, H * 0.55);
}

function spotlights(wild) {
  g.globalCompositeOperation = 'lighter';
  const count = wild ? 7 : 5;
  const turn = (show.beat / 4) * Math.PI;
  for (let i = 0; i < count; i++) {
    const fromX = (W * (i + 0.5)) / count;
    // The middle light follows her, the others sweep.
    const mine = i === Math.floor(count / 2);
    const toX = mine ? show.x : fromX + Math.sin(turn + i * 1.9) * W * 0.3;
    const wide = mine ? 170 * show.scale + 60 : W * 0.07;
    const beam = g.createLinearGradient(0, 0, 0, H);
    const color = mine ? '255,214,232' : i % 2 ? '138,61,255' : '255,61,139';
    beam.addColorStop(0, `rgba(${color},.42)`);
    beam.addColorStop(1, `rgba(${color},.03)`);
    g.fillStyle = beam;
    g.beginPath();
    g.moveTo(fromX - 6, -5);
    g.lineTo(fromX + 6, -5);
    g.lineTo(toX + wide, H);
    g.lineTo(toX - wide, H);
    g.fill();
  }
  g.globalCompositeOperation = 'source-over';
}

// Comic dots around her, swelling on the beat.
function halftone(pulse, wild) {
  const step = 26;
  const reach = Math.min(W, H) * (0.42 + 0.1 * wild);
  g.fillStyle = PINK;
  g.beginPath();
  for (let row = Math.floor(-reach / step); row * step < reach; row++) {
    for (let x = -reach + (row & 1 ? step / 2 : 0); x < reach; x += step) {
      const y = row * step;
      const far = Math.hypot(x, y) / reach;
      if (far > 1 || far < 0.3) continue;
      const r = step * 0.36 * (1 - far) * (0.55 + pulse * 0.75);
      if (r < 0.7) continue;
      g.moveTo(show.x + x + r, show.y + y);
      g.arc(show.x + x, show.y + y, r, 0, TAU);
    }
  }
  const alpha = g.globalAlpha;
  g.globalAlpha = alpha * 0.6;
  g.fill();
  g.globalAlpha = alpha;
}

// Speed lines from the edges towards her, as in a manga panel.
function focusLines(strength) {
  const far = Math.hypot(W, H);
  const seed = Math.floor(clock * 12);
  g.fillStyle = `rgba(255,255,255,${0.55 * strength})`;
  g.beginPath();
  for (let i = 0; i < 90; i++) {
    const a = ((i + Math.abs(Math.sin(i * 91.7 + seed))) / 90) * TAU;
    const near = Math.min(W, H) * (0.42 + 0.2 * Math.abs(Math.sin(i * 37.3 + seed)));
    const half = 0.004 + 0.008 * Math.abs(Math.sin(i * 13.1));
    g.moveTo(show.x + Math.cos(a) * near, show.y + Math.sin(a) * near);
    g.lineTo(show.x + Math.cos(a - half) * far, show.y + Math.sin(a - half) * far);
    g.lineTo(show.x + Math.cos(a + half) * far, show.y + Math.sin(a + half) * far);
  }
  g.fill();
}

function equaliser(wild, light) {
  const count = bars.length * 2;
  const wide = W / count;
  const tall = H * (0.2 + 0.08 * wild);
  const fill = g.createLinearGradient(0, H, 0, H - tall);
  fill.addColorStop(0, PURPLE);
  fill.addColorStop(0.5, PINK);
  fill.addColorStop(1, '#ffd0e2');
  for (let i = 0; i < bars.length; i++) {
    const value = show.spectrum[i] ?? 0;
    bars[i] = value > bars[i] ? value : bars[i] * 0.9 + value * 0.1;
  }
  g.fillStyle = fill;
  g.globalAlpha = 0.72 * light;
  g.beginPath();
  for (let i = 0; i < count; i++) {
    // Low notes in the middle, high ones outside.
    const band = i < bars.length ? bars.length - 1 - i : i - bars.length;
    const height = 4 + tall * bars[band] ** 1.8;
    g.roundRect(i * wide + 2, H - height, wide - 4, height + 8, 5);
  }
  g.fill();
  g.globalAlpha = light;
}

function bigHeart(pulse) {
  const size = (Math.min(W, H) / 60) * (1 + pulse * 0.14);
  g.save();
  g.translate(show.x, show.y);
  g.scale(size, size);
  const path = new Path2D('M0,20 C-34,-4 -19,-27 0,-11 C19,-27 34,-4 0,20Z');
  g.fillStyle = 'rgba(255,61,139,.22)';
  g.fill(path);
  g.strokeStyle = ROSE;
  g.lineWidth = 0.6;
  g.stroke(path);
  g.restore();
}

// The reflux arrives: goo runs down from the top edge, then slides off below. out: 0 to 1.
function drips(amount, out = 0) {
  const count = Math.ceil(W / 70);
  const wide = W / count;
  const drop = out ** 2 * H * 1.5;
  const length = (i) => H * (0.12 + 0.36 * Math.abs(Math.sin(i * 12.9 + 1))) * amount ** 1.3;
  for (const [shift, color] of [[0, INK], [-12, '#c73a78']]) {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(-10, drop - H * 1.2 + shift);
    g.lineTo(-10, drop + shift);
    for (let i = 0; i < count; i++) {
      const x = i * wide;
      const y = drop + shift + length(i) + Math.sin(clock * 2 + i) * 4;
      const top = drop + shift + 14 * amount;
      g.lineTo(x, top);
      g.bezierCurveTo(x + wide * 0.16, top, x + wide * 0.14, y, x + wide * 0.16, y);
      g.arc(x + wide * 0.45, y, wide * 0.29, Math.PI, 0, true);
      g.bezierCurveTo(x + wide * 0.76, y, x + wide * 0.74, top, x + wide, top);
    }
    g.lineTo(W + 10, drop - H * 1.2 + shift);
    g.fill();
  }
}

function stepThings(dt) {
  things = things.filter((t) => t.age < t.life && t.y < H + 140);
  for (const t of things) {
    t.age += dt;
    t.vy += t.gravity * dt;
    if (t.drag) t.vx *= Math.exp(-t.drag * dt);
    t.x += t.vx * dt + (t.sway ? Math.sin(t.age * 3 + t.size * 9) * t.sway * dt : 0);
    t.y += t.vy * dt;
    t.angle += t.turn * dt;
    const left = Math.min(1, (t.life - t.age) * 2.5);
    g.save();
    g.globalAlpha = Math.max(0, left);
    g.translate(t.x, t.y);
    if (t.ring) {
      const done = 1 - (1 - t.age / t.life) ** 3;
      g.globalAlpha = Math.max(0, 1 - t.age / t.life) * 0.8;
      g.strokeStyle = ROSE;
      g.lineWidth = Math.max(0.5, t.width * (1 - done));
      g.beginPath();
      g.arc(0, 0, Math.max(0.1, t.ring * done), 0, TAU);
      g.stroke();
    } else if (t.word) {
      // Slams in big, then settles.
      const zoom = t.size * (1 + 0.8 * Math.max(0, 1 - t.age / 0.13) ** 2) * (1 + Math.sin(t.age * 40) * 0.05 * Math.exp(-t.age * 9));
      g.rotate(t.angle);
      g.scale(zoom, zoom);
      g.transform(1, 0, -0.16, 1, 0, 0);
      g.font = WORD_FONT;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.lineJoin = 'round';
      g.strokeStyle = INK;
      g.lineWidth = 26;
      g.strokeText(t.word, 6, 8);
      g.strokeStyle = '#fff';
      g.lineWidth = 14;
      g.strokeText(t.word, 0, 0);
      g.fillStyle = PINK;
      g.fillText(t.word, 0, 0);
    } else {
      g.rotate(t.angle);
      g.scale(t.size, t.size);
      if (t.sprite) g.drawImage(t.sprite.image, -t.sprite.size / 2, -t.sprite.size / 2, t.sprite.size, t.sprite.size);
      else {
        g.fillStyle = t.color;
        // Confetti flutters by turning edge-on.
        g.scale(1, Math.cos(t.age * 9 + t.size * 20));
        g.fillRect(-9, -6, 18, 12);
      }
    }
    g.restore();
  }
}
requestAnimationFrame(frame);
