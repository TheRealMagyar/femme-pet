// Generates her Japanese voice clips from lines.js with a running VOICEVOX engine:
//   docker run --rm -p 50021:50021 voicevox/voicevox_engine:cpu-latest
//   node tools/voices.mjs
// Voice: "VOICEVOX:四国めたん" (this credit is required wherever the clips are used).
import { mkdir, writeFile } from 'node:fs/promises';
import { LINES } from '../src/renderer/lines.js';

const ENGINE = process.env.VOICEVOX_URL ?? 'http://127.0.0.1:50021';
const OUT = new URL('../src/renderer/voice/', import.meta.url);
const SPEAKER = '四国めたん';
const SWEET = { style: 'あまあま', speed: 1.08, pitch: 0.03, intonation: 1.35 };
// Lines that are not in her usual sweet tone.
const MOODS = {
  creepy: { style: 'ささやき', speed: 0.85, pitch: -0.02, intonation: 0.8 },
  puffed: { ...SWEET, style: 'ツンツン' },
  rally: { ...SWEET, speed: 1.12, pitch: 0.05, intonation: 1.6 },
  wheee: { ...SWEET, speed: 1.15, pitch: 0.07, intonation: 1.7 },
  shocked: { ...SWEET, speed: 1.2, pitch: 0.07, intonation: 1.8 },
  cackle: { ...SWEET, speed: 1.1, pitch: 0.05, intonation: 1.8 },
  closeup: { ...SWEET, speed: 1.05, pitch: 0.04, intonation: 1.7 },
  smug: { ...SWEET, speed: 0.95, pitch: 0, intonation: 1.2 },
  flop: { ...SWEET, speed: 0.8, pitch: -0.02, intonation: 1.4 },
  slump: { ...SWEET, speed: 0.8, pitch: -0.02, intonation: 1.4 },
  jealous: { style: 'ささやき', speed: 0.92, pitch: 0, intonation: 0.9 },
  tipsy: { ...SWEET, speed: 0.9, intonation: 1.6 },
  hiccup: { ...SWEET, speed: 1.3, pitch: 0.08 },
  thrown: { ...SWEET, speed: 1.25, pitch: 0.09, intonation: 1.7 },
  party: { ...SWEET, speed: 1.15, pitch: 0.06, intonation: 1.6 },
  sleep: { style: 'ささやき', speed: 0.85, pitch: 0, intonation: 1 },
  queasy: { ...SWEET, speed: 0.85, pitch: -0.03, intonation: 0.9 },
  reflux: { ...SWEET, speed: 0.8, pitch: -0.08, intonation: 0.6 },
};

async function call(path, options) {
  const res = await fetch(ENGINE + path, options);
  if (!res.ok) throw new Error(`${path}: ${res.status} ${await res.text()}`);
  return res;
}

const speakers = await (await call('/speakers')).json();
const styles = speakers.find((s) => s.name === SPEAKER)?.styles ?? [];
const styleId = (name) => {
  const found = styles.find((s) => s.name === name);
  if (!found) throw new Error(`${SPEAKER} has no style ${name}`);
  return found.id;
};

await mkdir(OUT, { recursive: true });
let made = 0;
for (const [kind, lines] of Object.entries(LINES)) {
  const mood = MOODS[kind] ?? SWEET;
  const speaker = styleId(mood.style);
  for (const [i, [japanese]] of lines.entries()) {
    const query = await (await call(
      `/audio_query?speaker=${speaker}&text=${encodeURIComponent(japanese)}`, { method: 'POST' },
    )).json();
    Object.assign(query, {
      speedScale: mood.speed, pitchScale: mood.pitch, intonationScale: mood.intonation,
      prePhonemeLength: 0.02, postPhonemeLength: 0.08,
    });
    const wav = await (await call(`/synthesis?speaker=${speaker}`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(query),
    })).arrayBuffer();
    if (wav.byteLength < 4000) throw new Error(`${kind}-${i}: suspiciously short clip`);
    await writeFile(new URL(`${kind}-${i}.wav`, OUT), Buffer.from(wav));
    made += 1;
  }
}
console.log(`${made} clips written`);
