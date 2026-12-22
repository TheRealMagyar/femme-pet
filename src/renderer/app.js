import { Brain, clamp } from './brain.js';
import { createCharacter, EYE_Y, VIEW } from './character.js';
import { LINES } from './lines.js';
import { poseFor } from './pose.js';
import { play, sound } from './sfx.js';

const desktop = window.desktop;
const stage = document.getElementById('stage');
const bubble = document.getElementById('bubble');
const character = createCharacter(stage);
const fx = character.el.fx;
const pick = (list) => list[Math.floor(Math.random() * list.length)];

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
function say(kind, { always = false, dark = false } = {}) {
  if (!chatty && !always) return;
  bubble.textContent = pick(LINES[kind]);
  bubble.className = dark ? 'on dark' : 'on';
  clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => { bubble.className = dark ? 'dark' : ''; }, 1600 + bubble.textContent.length * 55);
}

// Particles: hearts, sleepy z's, stars and the reflux -------------------------

const particles = [];
const SHAPES = {
  heart: '<path d="M0,6 C-14,-4 -7,-14 0,-7 C7,-14 14,-4 0,6Z" fill="#ff4f9e" stroke="#3a1430" stroke-width="2"/>',
  star: '<path d="M0,-9 L3,-3 L9,-2 L4,2 L6,9 L0,5 L-6,9 L-4,2 L-9,-2 L-3,-3Z" fill="#ffd84d" stroke="#3a1430" stroke-width="2"/>',
  z: '<path d="M-6,-7 H6 L-6,7 H6" fill="none" stroke="#a86bd6" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
  goo: '<ellipse rx="8" ry="11" fill="#1d0b1c"/><circle cx="-2" cy="-3" r="2.5" fill="#ff8fc0"/>',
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
      emitTimer = 0.03;
      if (brain.time < 1.9) {
        const mouth = pointOf(character.el['mouth-wide']);
        spawn('goo', mouth.x + spread(8), mouth.y + 4, { vx: 6 + spread(30), vy: 60, gravity: 1100 });
      }
      break;
    default:
      emitTimer = 0.2;
      if (brain.drunk > 45 && Math.random() < 0.12) spawn('bubble', ...above(120), { vx: spread(20), life: 1.2 });
  }
}

// Events from the brain --------------------------------------------------------

const REACTIONS = {
  shot: () => { say('shot'); setTimeout(play.gulp, 800); },
  water: () => { say('water'); setTimeout(play.gulp, 800); },
  drank: () => say('drank'),
  pet: () => { play.pet(); if (Math.random() < 0.4) say('pet'); },
  poke: () => { play.poke(); say('poke'); },
  grab: () => { if (Math.random() < 0.5) say('grab'); },
  thrown: () => { play.whee(); say('thrown'); },
  land: (impact) => { if (impact > 500) play.thud(); },
  bump: () => play.thud(),
  dizzy: () => say('dizzy'),
  queasy: () => say('queasy'),
  reflux: () => { bubble.className = ''; play.reflux(); },
  relieved: () => say('relieved'),
  jealous: () => say('jealous', { dark: true }),
  hiccup: () => { play.hiccup(); hiccup = 0.18; if (Math.random() < 0.5) say('hiccup'); },
  chat: () => say(brain.drunk > 45 ? 'tipsy' : 'chat'),
  sit: () => say('sit'),
  sleep: () => say('sleep'),
  come: () => say('come'),
};
let hiccup = 0;
const brain = new Brain({ emit: (name, data) => REACTIONS[name]?.(data) });

// Mouse ------------------------------------------------------------------------

const partAt = (x, y) => document.elementFromPoint(x, y)?.closest?.('[data-part]')?.dataset.part;

stage.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || !partAt(e.clientX, e.clientY)) return;
  stage.setPointerCapture(e.pointerId);
  grip = {
    part: partAt(e.clientX, e.clientY),
    startX: e.screenX, startY: e.screenY,
    offsetX: brain.x - e.screenX, offsetY: brain.y - e.screenY,
    dragging: false, trail: [],
  };
});

stage.addEventListener('pointermove', (e) => {
  cursor = { x: e.screenX, y: e.screenY };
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
});
let configured = false;
desktop.onConfig((config) => {
  scale = config.scale;
  brain.scale = scale;
  sound.muted = config.muted;
  chatty = config.chatty;
  if (!chatty) bubble.className = '';
  if (!configured) brain.drunk = config.drunk;
  configured = true;
  if (started && brain.state !== 'held') brain.settle();
});
desktop.onCursor((c) => { cursor = c; });
desktop.onAction((action) => brain.act(action, cursor.x));

let hitting = null;
function updateHit(origin) {
  const hit = Boolean(grip) || Boolean(partAt(cursor.x - origin.x, cursor.y - origin.y));
  if (hit !== hitting) desktop.hit(hitting = hit);
}

// Linux cannot pass clicks through by pixel, so there the window is cut to her outline boxes.
const SHAPED = ['head', 'torso', 'hairBackL', 'hairBackR', 'armL', 'armR', 'legL', 'legR', 'tailGroup', 'shadow'];
const GRID = 24;
let lastShape = '';
function updateShape() {
  const nodes = SHAPED.map((id) => character.el[id]);
  if (getComputedStyle(bubble).opacity > 0) nodes.push(bubble);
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
  const pose = poseFor(brain, { look: { x: dx / far, y: dy / far }, swing, time });
  blinkAt -= dt;
  if (blinkAt < -0.12) blinkAt = 1.5 + Math.random() * 4;
  pose.blink = blinkAt < 0;
  if (hiccup > 0) {
    hiccup -= dt;
    pose.lift = (pose.lift ?? 0) + 9;
    pose.mouth = 'small';
  }
  character.update(pose, dt);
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

window.femme = { brain, character, say };
desktop.ready();
requestAnimationFrame(frame);
