import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Brain } from '../src/renderer/brain.js';

const LEFT = { x: 0, y: 0, width: 1000, height: 800 };
const RIGHT = { x: 1000, y: 0, width: 1000, height: 600 };

function make(displays = [LEFT]) {
  const events = [];
  const brain = new Brain({ random: () => 0.5, emit: (name) => events.push(name) });
  brain.setDisplays(displays);
  brain.x = 500;
  return { brain, events };
}
function run(brain, seconds, until = () => false) {
  for (let t = 0; t < seconds && !until(); t += 1 / 120) brain.step(1 / 120);
}

test('falls and comes to rest on the floor', () => {
  const { brain, events } = make();
  run(brain, 5, () => brain.state !== 'fall');
  assert.equal(brain.y, 800);
  assert.ok(events.includes('land'));
});

test('a hard throw bounces off the wall and stays on screen', () => {
  const { brain, events } = make();
  brain.grab();
  brain.drag(500, 400, 9000, -500);
  brain.release();
  assert.equal(brain.vx, 2200);
  run(brain, 8, () => {
    assert.ok(brain.x <= 940 && brain.x >= 60);
    return brain.state !== 'fall';
  });
  assert.ok(events.includes('thrown') && events.includes('bump'));
});

test('can be thrown onto a neighbouring display and lands on its own floor', () => {
  const { brain } = make([LEFT, RIGHT]);
  brain.grab();
  brain.drag(900, 200, 900, -200);
  brain.release();
  run(brain, 8, () => brain.state !== 'fall');
  assert.ok(brain.x > 1000);
  assert.equal(brain.y, 600);
});

test('walking never leaves the display', () => {
  const { brain } = make();
  brain.y = 800;
  brain.set('walk', 200);
  run(brain, 60, () => {
    assert.ok(brain.x >= 60 && brain.x <= 940);
    return false;
  });
});

test('enough shots end in reflux, and it sobers her up', () => {
  const { brain, events } = make();
  brain.y = 800;
  for (let i = 0; i < 12 && !events.includes('reflux'); i++) {
    brain.set('idle');
    brain.act('shot');
    run(brain, 10, () => brain.state !== 'drink');
    if (brain.state === 'queasy') run(brain, 3, () => brain.state === 'reflux');
  }
  assert.equal(brain.state, 'reflux');
  assert.equal(brain.act('shot'), false);
  run(brain, 5, () => brain.state !== 'reflux');
  assert.ok(events.includes('relieved'));
  assert.ok(brain.drunk < 50);
});

test('gets jealous when ignored, then falls asleep; touching her resets it', () => {
  const { brain, events } = make();
  brain.y = 800;
  brain.set('idle', 5);
  run(brain, 500, () => brain.state === 'sleep');
  assert.ok(events.includes('jealous'));
  assert.equal(brain.state, 'sleep');
  brain.act('pet');
  assert.equal(brain.ignored, 0);
  assert.equal(brain.state, 'petted');
});

test('comes back inside when its display disappears', () => {
  const { brain } = make([LEFT, RIGHT]);
  brain.x = 1700;
  brain.y = 600;
  brain.set('idle');
  brain.setDisplays([LEFT]);
  run(brain, 5, () => brain.state !== 'fall');
  assert.ok(brain.x <= 940);
  assert.equal(brain.y, 800);
});
