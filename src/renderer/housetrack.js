// "Last Call at the Bottomless Bar": an original loop, played when no song has been added.

const BPM = 126;
const BARS = 16;
// Rendered in short pieces: every note costs time for the whole length of its piece.
const PIECE = 2;
const TAIL = 0.5;
const beat = 60 / BPM;
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

// Chord roots per bar (A minor), and a melody in eighth notes; 0 is a rest.
const ROOTS = [45, 45, 41, 43, 45, 45, 41, 40];
const CHORDS = { 45: [57, 60, 64], 41: [57, 60, 65], 43: [55, 59, 62], 40: [56, 59, 64] };
const MELODY = [
  76, 0, 76, 74, 72, 0, 69, 0, 72, 74, 0, 72, 69, 0, 67, 69,
  77, 0, 77, 76, 72, 0, 69, 72, 74, 0, 71, 0, 67, 71, 74, 0,
  76, 0, 76, 79, 81, 0, 76, 0, 74, 72, 0, 74, 76, 0, 72, 69,
  72, 0, 69, 72, 77, 76, 72, 0, 71, 0, 68, 71, 76, 0, 80, 83,
];

export async function renderHouseTrack(rate = 44100) {
  const length = Math.round(BARS * 4 * beat * rate);
  const starts = Array.from({ length: BARS / PIECE }, (_, i) => i * PIECE);
  const pieces = await Promise.all(starts.map((bar) => renderPiece(bar, rate)));
  const buffer = new AudioBuffer({ numberOfChannels: 2, length, sampleRate: rate });
  for (let c = 0; c < 2; c++) {
    const out = buffer.getChannelData(c);
    pieces.forEach((piece, i) => {
      const from = Math.round(starts[i] * 4 * beat * rate);
      const data = piece.getChannelData(c);
      // Echoes past the end wrap around, so the loop has no seam.
      for (let n = 0; n < data.length; n++) out[(from + n) % length] += data[n];
    });
  }
  return { buffer, bpm: BPM, offset: 0 };
}

async function renderPiece(first, rate) {
  const length = PIECE * 4 * beat + TAIL;
  const ctx = new OfflineAudioContext(2, Math.ceil(length * rate), rate);
  const out = ctx.createGain();
  out.gain.value = 0.7;
  out.connect(ctx.destination);

  const noise = ctx.createBuffer(1, rate, rate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < rate; i++) data[i] = Math.random() * 2 - 1;

  const note = (t, freq, long, type, gain, { cut = 8000, pan = 0, slide = freq } = {}) => {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const side = ctx.createStereoPanner();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(slide, t + long);
    filter.frequency.setValueAtTime(cut, t);
    filter.frequency.exponentialRampToValueAtTime(Math.max(120, cut * 0.25), t + long);
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(gain, t + 0.006);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + long);
    side.pan.value = pan;
    osc.connect(filter).connect(amp).connect(side).connect(out);
    osc.start(t);
    osc.stop(t + long);
  };
  const hiss = (t, long, gain, type, freq) => {
    const src = ctx.createBufferSource();
    const amp = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    src.buffer = noise;
    filter.type = type;
    filter.frequency.value = freq;
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + long);
    src.connect(filter).connect(amp).connect(out);
    src.start(t, Math.random() * 0.5, long);
  };

  for (let bar = first; bar < first + PIECE; bar++) {
    const barAt = (bar - first) * 4;
    const root = ROOTS[bar % 8];
    const full = bar >= 4;
    for (let b = 0; b < 4; b++) {
      const t = (barAt + b) * beat;
      note(t, 150, 0.22, 'sine', 0.9, { slide: 42 });
      if (b % 2) hiss(t, 0.16, 0.28, 'bandpass', 1800);
      hiss(t + beat / 2, 0.06, 0.16, 'highpass', 8000);
      if (full) hiss(t + beat / 4, 0.03, 0.06, 'highpass', 9000);
      // Offbeat bass with an octave jump at the end of the bar.
      note(t + beat / 2, hz(root - 12), beat * 0.45, 'sawtooth', 0.34, { cut: 900 });
      note(t + beat * 0.75, hz(root - (b === 3 ? 0 : 12)), beat * 0.22, 'sawtooth', 0.26, { cut: 1100 });
      if (full) for (const [i, n] of CHORDS[root].entries()) {
        note(t + beat / 2, hz(n), beat * 0.35, 'sawtooth', 0.075, { cut: 3200, pan: (i - 1) * 0.6 });
      }
    }
    for (let i = 0; i < 8; i++) {
      const n = MELODY[(bar % 8) * 8 + i];
      if (!n || bar < 2) continue;
      const t = (barAt + i / 2) * beat;
      note(t, hz(n), beat * 0.42, 'square', 0.11, { cut: 5200, pan: -0.15 });
      note(t + beat * 0.75, hz(n), beat * 0.3, 'square', 0.03, { cut: 3000, pan: 0.5 });
    }
  }
  return ctx.startRendering();
}
