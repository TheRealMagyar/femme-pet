// Short synthesised sounds, so the app ships no audio files.
let ctx;
export const sound = { muted: false };

function tone({ from, to = from, time = 0.12, type = 'sine', gain = 0.08, delay = 0 }) {
  if (sound.muted) return;
  ctx ??= new AudioContext();
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + time);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + time);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + time + 0.02);
}

export const play = {
  hiccup: () => tone({ from: 420, to: 900, time: 0.09, type: 'triangle' }),
  gulp: () => [0, 0.22, 0.44].forEach((delay) => tone({ from: 260, to: 130, time: 0.12, delay })),
  pet: () => [660, 880].forEach((from, i) => tone({ from, time: 0.14, delay: i * 0.09, gain: 0.04 })),
  poke: () => tone({ from: 700, to: 500, time: 0.08, type: 'triangle' }),
  thud: () => tone({ from: 140, to: 50, time: 0.16, gain: 0.14 }),
  whee: () => tone({ from: 500, to: 1300, time: 0.45, gain: 0.05 }),
  reflux: () => [0, 0.25, 0.5, 0.8, 1.1].forEach((delay, i) => tone({
    from: 170 - i * 12, to: 70, time: 0.28, type: 'sawtooth', gain: 0.035, delay,
  })),
};
