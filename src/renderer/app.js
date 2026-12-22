import { beatNow, isTheme, mouthLevel, play, setLevels, speak, spectrum, startMusic, stopMusic, tempo } from './audio.js';
import { Brain, clamp, DRINKS } from './brain.js';
import { createCharacter, EYE_Y, VIEW } from './character.js';
import { LINES } from './lines.js';
import { poseFor } from './pose.js';

const desktop = window.desktop;
const stage = document.getElementById('stage');
const bubble = document.getElementById('bubble');
const character = createCharacter(stage);
const fx = character.el.fx;

let scale = 0.58;
let chatty = true;
let cursor = { x: 0, y: 0 };
let grip = null;
let swing = 0;
let swingSpeed = 0;
let blinkAt = 2;
let time = 0;
let started = false;

// Speech ---------------------------------------------------------------------

let bubbleTimer;
const lastLine = {};
function say(kind, { dark = false } = {}) {
  if (!chatty) return;
  const lines = LINES[kind];
  // Never the same line twice in a row.
  let index = Math.floor(Math.random() * lines.length);
  if (index === lastLine[kind]) index = (index + 1) % lines.length;
  lastLine[kind] = index;
  const [japanese, english] = lines[index];
  bubble.textContent = english;
  bubble.className = dark ? 'on dark' : 'on';
  const hideAfter = (ms) => {
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => { bubble.className = dark ? 'dark' : ''; }, ms);
  };
  hideAfter(1500 + english.length * 55);
  speak(`${kind}-${index}`, japanese).then((seconds) => {
    if (bubble.textContent === english) hideAfter(Math.max(1500 + english.length * 45, seconds * 1000 + 500));
  });
}

// Particles: hearts, sleepy z's, stars and the reflux -------------------------

const particles = [];
const SHAPES = {
  heart: '<path d="M0,6 C-14,-4 -7,-14 0,-7 C7,-14 14,-4 0,6Z" fill="#ff4f9e" stroke="#3a1430" stroke-width="2"/>',
  star: '<path d="M0,-9 L3,-3 L9,-2 L4,2 L6,9 L0,5 L-6,9 L-4,2 L-9,-2 L-3,-3Z" fill="#ffd84d" stroke="#3a1430" stroke-width="2"/>',
  z: '<path d="M-6,-7 H6 L-6,7 H6" fill="none" stroke="#a86bd6" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
  goo: '<ellipse rx="6" ry="8" fill="#c73a78" stroke="#1d0b1c" stroke-width="2"/><circle cx="-2" cy="-3" r="2" fill="#ffd0e2"/>',
  note: '<path d="M-3,8 V-10 L9,-13 V4" fill="none" stroke="#6b2440" stroke-width="3" stroke-linejoin="round"/><ellipse cx="-6" cy="8" rx="5" ry="4" fill="#ff4f94" stroke="#6b2440" stroke-width="2"/><ellipse cx="6" cy="5" rx="5" ry="4" fill="#ff4f94" stroke="#6b2440" stroke-width="2"/>',
  drop: '<path d="M0,-9 C5,-2 6,2 6,4 A6,6 0 0 1 -6,4 C-6,2 -5,-2 0,-9Z" fill="#a9dcff" stroke="#3b6f96" stroke-width="2"/>',
  soul: '<path d="M0,-22 C14,-22 19,-10 17,2 C16,12 8,14 9,24 C2,22 -2,16 -4,13 C-14,14 -19,4 -17,-6 C-16,-16 -9,-22 0,-22Z" fill="#fdf4ff" fill-opacity=".92" stroke="#b58ad0" stroke-width="2.500"/><circle cx="-6" cy="-6" r="2.500" fill="#4a2a5e"/><circle cx="6" cy="-6" r="2.500" fill="#4a2a5e"/><ellipse cy="1" rx="3" ry="4" fill="#4a2a5e"/>',
  sparkle: '<path d="M0,-10 Q1.500,-1.500 9,0 Q1.500,1.500 0,10 Q-1.500,1.500 -9,0 Q-1.500,-1.500 0,-10Z" fill="#fff" stroke="#ff7fb4" stroke-width="1.500"/>',
  bubble: '<circle r="5" fill="#ffc1dc" fill-opacity=".7" stroke="#ff4f9e" stroke-width="2"/>',
};
function spawn(shape, x, y, { vx = 0, vy = -40, gravity = 0, life = 1.4 } = {}) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  node.innerHTML = SHAPES[shape];
  node.style.pointerEvents = 'none';
  fx.append(node);
  particles.push({ node, x, y, vx, vy, gravity, life, age: 0 });
}
function stepParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.age += dt;
    p.vy += p.gravity * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.age > p.life || (p.gravity && p.y > -2)) {
      p.node.remove();
      particles.splice(i, 1);
      continue;
    }
    p.node.setAttribute('transform', `translate(${p.x.toFixed(1)},${p.y.toFixed(1)})`);
    p.node.setAttribute('opacity', Math.min(1, (p.life - p.age) * 3).toFixed(2));
  }
}
// Centre of a drawn part, in drawing coordinates.
function pointOf(node) {
  const r = node.getBoundingClientRect();
  return { x: (r.left + r.width / 2) / scale - VIEW.footX, y: (r.top + r.height / 2) / scale - VIEW.footY };
}
const headAt = () => pointOf(character.el.face);
const above = (width) => [headAt().x + spread(width), headAt().y - 70];
const spread = (size) => (Math.random() - 0.5) * size;

let emitTimer = 0;
function ambientParticles(dt) {
  emitTimer -= dt;
  if (emitTimer > 0) return;
  switch (brain.state) {
    case 'petted':
      emitTimer = 0.3;
      spawn('heart', ...above(150), { vx: spread(30) });
      break;
    case 'sleep':
      emitTimer = 1.5;
      spawn('z', headAt().x + 70, headAt().y - 60, { vx: 14, vy: -26, life: 2.4 });
      break;
    case 'dizzy':
      emitTimer = 0.28;
      spawn('star', ...above(140), { vx: spread(60), vy: -22, life: 0.9 });
      break;
    case 'reflux':
      emitTimer = 0.05;
      if (brain.style !== 'arc' && Math.random() < 0.5) spawn('sparkle', ...above(230), { vx: spread(40), vy: -50 - Math.random() * 60, life: 1 });
      if (brain.time < 2.5) spawn('goo', (brain.style === 'arc' ? 70 : 0) + spread(brain.style === 'slam' ? 260 : 50), -8, { vx: spread(220), vy: -120 - Math.random() * 120, gravity: 700, life: 0.8 });
      break;
    case 'queasy':
      emitTimer = 0.35;
      spawn('drop', headAt().x + 62, headAt().y - 30, { vx: 10, vy: 30, life: 0.8 });
      break;
    case 'heart':
      emitTimer = 0.4;
      spawn('heart', spread(110), -380, { vx: spread(60), vy: -60 });
      break;
    case 'flop':
    case 'slump':
      emitTimer = 0.6;
      spawn('bubble', headAt().x + spread(60), headAt().y - 40, { vx: spread(20), vy: -35, life: 1.6 });
      break;
    case 'fingerguns':
      emitTimer = 0.45;
      spawn('heart', 150, -345, { vx: 40, vy: -30, life: 0.9 });
      break;
    case 'wheee':
    case 'rally':
      emitTimer = 0.2;
      spawn('sparkle', spread(320), -420 + spread(200), { vx: spread(30), vy: -45, life: 0.8 });
      break;
    case 'dance':
      emitTimer = tempo() ? 60 / tempo() : 0.5;
      spawn(Math.random() < 0.75 ? 'note' : 'star', (Math.random() < 0.5 ? -1 : 1) * 125 + spread(40), -300 + spread(160), { vx: spread(30), vy: -55 });
      break;
    default:
      emitTimer = 0.2;
      if (brain.drunk > 45 && Math.random() < 0.12) spawn('bubble', ...above(120), { vx: spread(20), life: 1.2 });
  }
}

// Events from the brain --------------------------------------------------------

const REACTIONS = {
  drink: () => {
    character.el.pourLiquor.setAttribute('fill', DRINKS[brain.drink].color);
    play.clink();
    if (!brain.queue) say(brain.drink === 'water' ? 'water' : 'cheers');
    play.gulp(brain.duration * 0.3);
  },
  drank: (drink) => {
    if (drink !== 'water') say(DRINKS[drink].strength > 25 ? 'strong' : 'drank');
    pourAgain();
  },
  pet: () => { play.pet(); if (Math.random() < 0.5) say('pet'); },
  poke: () => { play.poke(); say('poke'); },
  grab: () => { if (Math.random() < 0.5) say('grab'); },
  thrown: () => { play.whee(); say('thrown'); },
  land: (impact) => { if (impact > 500) play.thud(); },
  bump: () => play.thud(),
  dizzy: () => say('dizzy'),
  queasy: () => { offer(null); say('queasy'); },
  reflux: () => {
    play.reflux();
    say('reflux');
    setTimeout(() => {
      play.soul();
      spawn('soul', headAt().x + 40, headAt().y + 10, { vx: 14, vy: -55, life: 3 });
    }, 1700);
  },
  relieved: () => say('relieved'),
  jealous: () => say('jealous', { dark: true }),
  hiccup: () => { hiccup = 0.18; if (Math.random() < 0.6) say('hiccup'); },
  chat: () => say(brain.state === 'dance' ? 'party' : brain.drunk > 45 ? 'tipsy' : 'chat'),
  giggle: () => say('giggle'),
  beckon: () => say('chat'),
  creepy: () => setTimeout(() => say('creepy', { dark: true }), 900),
  peace: () => say('peace'),
  puffed: () => say('puffed'),
  jelly: () => play.boing(),
  fingerguns: () => { play.poke(); say('fingerguns'); },
  rally: () => say('rally'),
  wheee: () => { play.whee(); say('wheee'); },
  ponder: () => say('ponder'),
  smug: () => say('smug'),
  shocked: () => { play.boing(); say('shocked'); },
  flop: () => { play.thud(); say('flop'); },
  slump: () => { play.thud(); say('slump'); },
  blob: () => play.boing(),
  cackle: () => say('cackle', { dark: true }),
  closeup: () => say('closeup'),
  dance: () => say('dance'),
  sit: () => say('sit'),
  sleep: () => say('sleep'),
  come: () => say('come'),
};
let hiccup = 0;
const brain = new Brain({ emit: (name, data) => REACTIONS[name]?.(data) });

// The glass on offer: it floats beside her until it is dragged to her mouth --------

const HOME = { x: -140, y: -330 };
const pour = { drink: null, x: HOME.x, y: HOME.y, held: false, until: 0 };

function offer(drink, seconds = 45) {
  pour.drink = drink;
  pour.held = false;
  Object.assign(pour, HOME);
  if (!drink) return;
  pour.until = time + seconds;
  character.el.pourLiquor.setAttribute('fill', DRINKS[drink].color);
  play.pour();
}
// After a drink from the hand the next one is poured by itself; left alone, it goes away.
let handFed = false;
function pourAgain() {
  if (handFed) offer(brain.drink, 12);
  handFed = false;
}
function stepPour(dt) {
  if (pour.drink && !pour.held) {
    if (time > pour.until) pour.drink = null;
    pour.x += (HOME.x - pour.x) * Math.min(1, dt * 9);
    pour.y += (HOME.y + Math.sin(time * 3) * 5 - pour.y) * Math.min(1, dt * 9);
  }
  character.el.pour.style.display = pour.drink ? '' : 'none';
  character.el.pour.setAttribute('transform', `translate(${pour.x.toFixed(1)},${pour.y.toFixed(1)}) rotate(${pour.held ? 12 : 0})`);
}
const local = (e) => ({ x: e.clientX / scale - VIEW.footX, y: e.clientY / scale - VIEW.footY });
function movePour(e) {
  Object.assign(pour, local(e));
  const head = headAt();
  if (Math.hypot(pour.x - head.x, pour.y - (head.y + 25)) > 58) return;
  if (brain.busy) return;
  const { drink } = pour;
  handFed = true;
  offer(null);
  brain.act('drink', drink);
}

// Mouse ------------------------------------------------------------------------

const partAt = (x, y) => document.elementFromPoint(x, y)?.closest?.('[data-part]')?.dataset.part;

stage.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || !partAt(e.clientX, e.clientY)) return;
  stage.setPointerCapture(e.pointerId);
  if (partAt(e.clientX, e.clientY) === 'glass') {
    pour.held = true;
    return;
  }
  grip = {
    part: partAt(e.clientX, e.clientY),
    startX: e.screenX, startY: e.screenY,
    offsetX: brain.x - e.screenX, offsetY: brain.y - e.screenY,
    dragging: false, trail: [],
  };
});

stage.addEventListener('pointermove', (e) => {
  cursor = { x: e.screenX, y: e.screenY };
  if (pour.held) {
    movePour(e);
    return;
  }
  if (!grip) {
    stroke(e);
    return;
  }
  if (!grip.dragging) {
    if (Math.hypot(e.screenX - grip.startX, e.screenY - grip.startY) < 5) return;
    grip.dragging = true;
    document.body.classList.add('held');
    brain.grab();
  }
  const now = performance.now();
  grip.trail.push({ x: e.screenX, y: e.screenY, t: now });
  while (grip.trail.length > 2 && now - grip.trail[0].t > 90) grip.trail.shift();
  brain.drag(e.screenX + grip.offsetX, e.screenY + grip.offsetY, ...trailSpeed(now));
});

// Speed over the last moments; a pause before letting go means a gentle drop, not a throw.
function trailSpeed(now) {
  const recent = grip.trail.filter((p) => now - p.t <= 90);
  if (recent.length < 2) return [0, 0];
  const first = recent[0];
  const last = recent[recent.length - 1];
  const dt = Math.max(0.016, (now - first.t) / 1000);
  return [(last.x - first.x) / dt, (last.y - first.y) / dt];
}

function letGo(e) {
  if (pour.held) {
    pour.held = false;
    pour.until = time + 20;
  }
  if (!grip) return;
  const { dragging, part } = grip;
  if (dragging) {
    brain.drag(brain.x, brain.y, ...trailSpeed(performance.now()));
    brain.release();
    document.body.classList.remove('held');
  } else if (e.type === 'pointerup') brain.act(part === 'head' ? 'pet' : 'poke');
  grip = null;
}
stage.addEventListener('pointerup', letGo);
stage.addEventListener('pointercancel', letGo);
stage.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  if (partAt(e.clientX, e.clientY)) desktop.menu();
});

// Double click: one more of the same.
stage.addEventListener('dblclick', (e) => {
  if (partAt(e.clientX, e.clientY) === 'body') brain.act('drink', brain.drink);
});

// Songs can be dropped straight onto her.
window.addEventListener('dragover', (e) => e.preventDefault());
window.addEventListener('drop', (e) => {
  e.preventDefault();
  for (const file of e.dataTransfer.files) desktop.addSong(file);
});

// Stroking: moving the mouse back and forth over her head without clicking.
let strokeLength = 0;
let strokeAt = 0;
function stroke(e) {
  const now = performance.now();
  if (now - strokeAt > 400) strokeLength = 0;
  strokeAt = now;
  if (partAt(e.clientX, e.clientY) !== 'head') return;
  strokeLength += Math.abs(e.movementX) / scale;
  if (strokeLength > 220) {
    strokeLength = 0;
    brain.act('pet');
  }
}

// Desktop ------------------------------------------------------------------------

desktop.onDisplays((displays) => {
  brain.setDisplays(displays);
  if (started) return;
  started = true;
  const d = brain.displays[0];
  brain.x = d.x + d.width * 0.75;
  brain.y = d.y + d.height * 0.45;
  brain.set('fall');
  setTimeout(() => say('hello'), 1500);
});
let configured = false;
desktop.onConfig((config) => {
  scale = config.scale;
  brain.scale = scale;
  setLevels(config);
  chatty = config.chatty;
  effects = config.effects;
  if (!chatty) bubble.className = '';
  if (!configured) brain.drunk = config.drunk;
  configured = true;
  if (started && brain.state !== 'held') brain.settle();
});
desktop.onCursor((c) => { cursor = c; });
desktop.onAction((action, value) => {
  if (action === 'offer') {
    offer(value);
    brain.act('attend');
    say('offer');
  } else brain.act(action, action === 'come' ? cursor.x : value);
});
desktop.onMusic(async (song) => {
  if (!song) {
    stopMusic();
    brain.setMusic(false);
    return;
  }
  try {
    const bytes = song.house ? null : await desktop.song(song.id);
    if (!song.house && !bytes) throw new Error('file not found');
    if (await startMusic(bytes, () => desktop.songEnded())) brain.setMusic(true);
  } catch (err) {
    console.error('Could not play the song:', err.message);
    stopMusic();
    brain.setMusic(false);
    desktop.songFailed(song.id);
  }
});

let hitting = null;
function updateHit(origin) {
  const hit = Boolean(grip) || pour.held || Boolean(partAt(cursor.x - origin.x, cursor.y - origin.y));
  if (hit !== hitting) desktop.hit(hitting = hit);
}

// Linux cannot pass clicks through by pixel, so there the window is cut to her outline boxes.
const SHAPED = ['head', 'torso', 'hairBackL', 'hairBackR', 'armL', 'armR', 'legL', 'legR', 'tailGroup', 'shadow'];
const GRID = 24;
let lastShape = '';
function updateShape() {
  const nodes = SHAPED.map((id) => character.el[id]);
  if (getComputedStyle(bubble).opacity > 0) nodes.push(bubble);
  if (character.el.blob.style.display !== 'none') nodes.push(character.el.blob);
  if (pour.drink) nodes.push(character.el.pour);
  if (brain.state === 'reflux') nodes.push(character.el.stream);
  if (character.now.puddle > 0.02) nodes.push(character.el.puddle);
  nodes.push(...particles.map((p) => p.node));
  // Snapped to a grid, so the outline changes rarely: each change makes the window flicker a little.
  const snap = (v, round, max) => clamp(round(v / GRID) * GRID, 0, max);
  const rects = [];
  for (const node of nodes) {
    const r = node.getBoundingClientRect();
    const x = snap(r.left - 6, Math.floor, innerWidth);
    const y = snap(r.top - 6, Math.floor, innerHeight);
    const width = snap(r.right + 6, Math.ceil, innerWidth) - x;
    const height = snap(r.bottom + 6, Math.ceil, innerHeight) - y;
    if (width > 0 && height > 0) rects.push({ x, y, width, height });
  }
  const key = JSON.stringify(rects);
  if (key !== lastShape) desktop.shape(rects);
  lastShape = key;
}

// Main loop ------------------------------------------------------------------------

let last = performance.now();
let lastOrigin = {};
let shapeTimer = 0;
let saveTimer = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  time += dt;
  if (started) {
    // Small steps keep fast throws from skipping past a wall.
    for (let i = 0; i < 3; i++) brain.step(dt / 3);
  }

  const pull = brain.state === 'held' ? clamp(-brain.vx * 0.03, -24, 24) : 0;
  if (grip && performance.now() - (grip.trail.at(-1)?.t ?? 0) > 60) brain.vx *= 0.8;
  swingSpeed += ((pull - swing) * 90 - swingSpeed * 7) * dt;
  swing = clamp(swing + swingSpeed * dt, -26, 26);

  const eyeY = brain.y + EYE_Y * scale;
  const dx = cursor.x - brain.x;
  const dy = cursor.y - eyeY;
  const far = Math.max(140, Math.hypot(dx, dy));
  const pose = poseFor(brain, { look: { x: dx / far, y: dy / far }, swing, time, beat: beatNow(), talk: mouthLevel(), offered: Boolean(pour.drink) });
  blinkAt -= dt;
  if (blinkAt < -0.12) blinkAt = 1.5 + Math.random() * 4;
  pose.blink = blinkAt < 0;
  if (hiccup > 0) {
    hiccup -= dt;
    pose.lift = (pose.lift ?? 0) + 9;
    pose.mouth = 'small';
  }
  character.update(pose, dt);
  stepPour(dt);
  stepStage();
  ambientParticles(dt);
  stepParticles(dt);

  const origin = {
    x: Math.round(brain.x - VIEW.footX * scale),
    y: Math.round(brain.y - VIEW.footY * scale),
  };
  if (origin.x !== lastOrigin.x || origin.y !== lastOrigin.y) desktop.move(origin.x, origin.y);
  lastOrigin = origin;

  if (desktop.platform !== 'linux') updateHit(origin);
  else if ((shapeTimer -= dt) <= 0) {
    shapeTimer = 0.06;
    updateShape();
  }
  if ((saveTimer -= dt) <= 0) {
    saveTimer = 5;
    desktop.drunk(brain.drunk);
  }
  requestAnimationFrame(frame);
}

// The stage: tells the effects window what the music is doing --------------------
let effects = 'theme';
let staged = false;
function stepStage() {
  const beat = beatNow();
  const on = beat !== null && (effects === 'all' || (effects === 'theme' && isTheme()));
  if (!on) {
    if (staged) desktop.stage(null);
    staged = false;
    return;
  }
  staged = true;
  desktop.stage({
    beat, theme: isTheme(), spectrum: spectrum(), x: brain.x, y: brain.y - 330 * scale, scale, drunk: brain.drunk,
  });
}

window.femme = { brain, character, say, offer, beatNow, tempo };
desktop.ready();
requestAnimationFrame(frame);
