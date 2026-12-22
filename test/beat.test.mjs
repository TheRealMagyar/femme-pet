import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findBeat } from '../src/renderer/beat.js';

const RATE = 22050;

// Kick on every beat, quieter hat between, over a steady pad.
function song(bpm, offset, { seconds = 60, bass = 0 } = {}) {
  const out = new Float32Array(RATE * seconds);
  for (let i = 0; i < out.length; i++) out[i] = 0.05 * Math.sin((i / RATE) * 2 * Math.PI * 330);
  const add = (t, freq, gain, decay) => {
    for (let i = Math.max(0, Math.floor(t * RATE)), n = 0; n < RATE * 0.2 && i < out.length; i++, n++) {
      out[i] += gain * Math.sin((n / RATE) * 2 * Math.PI * freq) * Math.exp(-n / RATE / decay);
    }
  };
  for (let t = offset; t < seconds; t += 60 / bpm) {
    add(t, 60, 0.8, 0.07);
    add(t + 30 / bpm, 6000, 0.12, 0.02);
    add(t + 30 / bpm, 70, bass, 0.05);
    add(t + 45 / bpm, 70, bass, 0.05);
  }
  return out;
}

for (const [bpm, offset, bass] of [[126, 0.1, 0], [98.5, 0.33, 0], [150, 0, 0], [126, 0.2, 0.35]]) {
  test(`finds ${bpm} BPM and where the beat falls${bass ? ' despite an offbeat bass' : ''}`, () => {
    const found = findBeat(song(bpm, offset, { bass }), RATE);
    assert.ok(Math.abs(found.bpm - bpm) < 0.15, `got ${found.bpm}`);
    const period = 60 / bpm;
    const off = Math.abs(((found.offset - offset + period * 1.5) % period) - period / 2);
    assert.ok(off < 0.045, `beat is off by ${off}s`);
  });
}

test('copes with silence and very short clips', () => {
  assert.ok(findBeat(new Float32Array(RATE * 20), RATE).bpm > 0);
  assert.deepEqual(findBeat(new Float32Array(100), RATE), { bpm: 120, offset: 0 });
});
