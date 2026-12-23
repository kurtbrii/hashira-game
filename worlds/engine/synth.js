/**
 * The two sound makers every effect and every instrument is built from: a tone, and a burst of filtered noise.
 *
 * The game has no sound files: sound.js (the effects) and music.js (the songs) make every sound with the browser's
 * Web Audio API, from these two.
 *
 * Called from: worlds/engine/sound.js SFX; worlds/engine/music.js PLAY
 */

let noiseBuf = null;  // one second of white noise, made once, looped

/**
 * One tone: it rises over `a` s, holds `h` s and fades over `r` s, while its pitch glides from f to f1.
 * Args: ctx: the AudioContext. out: where it plays. ex: ctx.destination
 *       o: ex: { type: "sine", f: 440, f1: 220, t: ctx.currentTime, a: 0.005, h: 0, r: 0.3, v: 0.2, lp: 1800, detune: 0 }
 *          (lp: a low-pass filter's cutoff in Hz, 0 = none; detune: cents)
 */
export function tone(ctx, out, { type = "sine", f, f1 = f, t, a = 0.005, h = 0, r = 0.3, v = 0.2, lp = 0, detune = 0 }) {
  const o = ctx.createOscillator(), g = ctx.createGain(), end = t + a + h + r;
  o.type = type; o.detune.value = detune;
  o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f1, end);
  envelope(g.gain, t, a, h, r, v);
  let src = o;
  if (lp) { const fl = ctx.createBiquadFilter(); fl.type = "lowpass"; fl.frequency.value = lp; src = o.connect(fl); }
  src.connect(g).connect(out);
  o.start(t); o.stop(end + 0.05);
}

/**
 * White noise through a filter whose frequency glides from f to f1, with the same rise, hold and fade as tone().
 * Args: ctx. out. o: ex: { filter: "bandpass", f: 600, f1: 5000, q: 1, t, a: 0.002, h: 0, r: 0.25, v: 0.6 }
 */
export function noise(ctx, out, { filter = "bandpass", f, f1 = f, q = 1, t, a = 0.002, h = 0, r = 0.2, v = 0.3 }) {
  const n = noiseSource(ctx), fl = ctx.createBiquadFilter(), g = ctx.createGain(), end = t + a + h + r;
  fl.type = filter; fl.Q.value = q;
  fl.frequency.setValueAtTime(f, t); fl.frequency.exponentialRampToValueAtTime(f1, end);
  envelope(g.gain, t, a, h, r, v);
  n.connect(fl).connect(g).connect(out);
  n.start(t); n.stop(end + 0.05);
}

/** A looping source of white noise (one second, made once). Args: ctx. Returns: an AudioBufferSourceNode, not started. */
function noiseSource(ctx) {
  if (!noiseBuf) {
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return Object.assign(ctx.createBufferSource(), { buffer: noiseBuf, loop: true });
}

/** Shape a volume: up to v over a, hold h, down to silence over r. Args: p: a gain AudioParam. t: start time. */
function envelope(p, t, a, h, r, v) {
  p.setValueAtTime(0.0001, t);
  p.exponentialRampToValueAtTime(v, t + a);
  p.setValueAtTime(v, t + a + h);
  p.exponentialRampToValueAtTime(0.0001, t + a + h + r);
}
