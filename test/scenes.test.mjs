import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sceneAt } from '../src/renderer/scenes.js';
import { outline, similarity } from '../src/renderer/recognise.js';

test('the intro song follows its own script', () => {
  const at = (beat) => sceneAt(beat, true).name;
  assert.deepEqual([0, 5, 33, 36, 65, 70].map(at), ['intro', 'party', 'break', 'frenzy', 'drip', 'outro']);
  assert.equal(sceneAt(6, true).since, 1);
  assert.equal(at(500), sceneAt(500, false).name);
});

test('other songs alternate between party and break', () => {
  assert.deepEqual([0, 29, 33, 61].map((b) => sceneAt(b, false).name), ['party', 'break', 'frenzy', 'break']);
});

test('an outline matches itself at another volume and start, but not another sound', () => {
  const rate = 22050;
  const make = (seed) => Float32Array.from({ length: rate * 12 }, (_, i) => {
    const t = i / rate;
    return Math.sin(t * 700 + seed) * (0.3 + 0.25 * Math.sin(t * seed * 1.3) * Math.sin(t * seed * 0.37 + seed));
  });
  const song = make(3);
  const late = new Float32Array(rate * 13);
  late.set(song.map((v) => v * 0.3), rate / 2);
  const mine = outline(song, rate, 10);
  assert.ok(similarity(mine, outline(late, rate, 13), 5) > 0.95);
  assert.ok(similarity(mine, outline(make(5), rate, 13), 0) < 0.6);
});
