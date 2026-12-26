/**
 * The game's music, written in code: each song is a few lines of data (tempo, key, chords, which instruments play
 * which rhythm), and a small sequencer plays it with tones and noise.
 *
 * Music on every stage with no files to find, pay for or download: each country has its own walking song, and each
 * world's name seeds its own melody, so no two stages sound the same. Fights get battle music (a galloping low riff,
 * string stabs, a hard lead, taiko and a crash) that sounds nothing like walking; a technique brings its own music (harp sweeps for water; Hinokami Kagura's drums, bells and flute for fire), and the
 * final form has its own song. A real recording could replace a song later.
 *
 * Called from: worlds/engine/sound.js play → playSong, technique → playSting
 */
import { tone, noise } from "./synth.js";

const Q = { M: [0, 4, 7], m: [0, 3, 7], M7: [0, 4, 7, 11], m7: [0, 3, 7, 10], sus: [0, 5, 7], add9: [0, 4, 7, 14] };
const ch = (root, q) => Q[q].map((n) => n + root);  // a chord: its root in semitones above the song's key, and its kind
const PENTA = [0, 2, 4, 7, 9], MINOR = [0, 3, 5, 7, 10], HIRAJOSHI = [0, 2, 3, 7, 8], IN = [0, 1, 5, 7, 8];  // melody scales; the last two are Japanese
const FORM = [0, 1, 0, 2, 3, 1, 0, 2];  // which of the 4 two-bar phrases plays at each two-bar step of the 16-bar loop

// a song: tempo, key (the MIDI note of its root), 4 chords (one a bar, looped), the melody's scale and how busy it is
// (0 to 1), its lead instrument, an arpeggio and a pad or not, and 16-step rhythms ("x" plays) for the bass, the
// drums, and the battle parts: drive (a low riff on the chord's root and fifth) and stabs (short string chords).
// crash: a cymbal on the first beat of every 4 bars.
export const SONGS = {
  memory: { bpm: 70, key: 60, chords: [ch(0, "M7"), ch(9, "m7"), ch(5, "M7"), ch(7, "sus")], scale: PENTA, busy: 0.35, lead: "bell", pad: true,
    bass: "x..............." },
  montage: { bpm: 120, key: 62, chords: [ch(0, "m"), ch(8, "M"), ch(3, "M"), ch(10, "M")], scale: MINOR, busy: 0.55, lead: "flute", arp: true, pad: true,
    bass: "x.....x.x.......", kick: "x.......x.......", snare: "....x.......x...", hat: "x.x.x.x.x.x.x.x.", taiko: "x.....x...x.x..." },
  "explore-scihigh": { bpm: 96, key: 60, chords: [ch(0, "M"), ch(7, "M"), ch(9, "m"), ch(5, "M")], scale: PENTA, busy: 0.45, lead: "bell", arp: true,
    bass: "x.......x.......", kick: "x.......x.......", hat: "..x...x...x...x." },
  "explore-sg": { bpm: 86, key: 63, chords: [ch(0, "M7"), ch(5, "M7"), ch(4, "m7"), ch(9, "m7")], scale: PENTA, busy: 0.4, lead: "bell", pad: true,
    bass: "x.....x...x.....", kick: "x.....x...x.....", snare: "....x.......x...", hat: "x.x.x.x.x.x.x.x." },
  "explore-th": { bpm: 104, key: 67, chords: [ch(0, "M"), ch(5, "M"), ch(0, "M"), ch(7, "M")], scale: PENTA, busy: 0.6, lead: "pluck", arp: true,
    bass: "x...x...x...x...", taiko: "x..x..x.x..x..x.", hat: "..x...x...x...x." },
  "explore-vn": { bpm: 84, key: 57, chords: [ch(0, "m"), ch(10, "M"), ch(8, "M"), ch(10, "M")], scale: MINOR, busy: 0.4, lead: "flute", pad: true,
    bass: "x.......x.......", hat: "....x.......x..." },
  "explore-tw": { bpm: 90, key: 62, chords: [ch(0, "add9"), ch(7, "M"), ch(9, "m"), ch(5, "M7")], scale: PENTA, busy: 0.4, lead: "flute", arp: true, pad: true,
    bass: "x.......x...x...", kick: "x.......x.......", hat: "..x...x...x...x." },
  fight: { bpm: 156, key: 52, chords: [ch(0, "m"), ch(8, "M"), ch(5, "m"), ch(7, "M")], scale: HIRAJOSHI, busy: 0.65, lead: "shamisen", crash: true,
    drive: "x.xxx.xxx.xxx.xx", stabs: "x..x..x...x..x..", kick: "x...x...x...x...", snare: "....x.......x...", hat: "x.x.x.x.x.x.x.x.", taiko: "x..x..x.x.....x." },
  boss: { bpm: 168, key: 50, chords: [ch(0, "m"), ch(1, "M"), ch(0, "m"), ch(8, "M")], scale: IN, busy: 0.6, lead: "shamisen", pad: true, crash: true,
    drive: "xxxxxxxxxxxxxxxx", stabs: "x.....x.....x...", kick: "x..x..x.x..x..x.", snare: "....x.......x...", hat: "x.x.x.x.x.x.x.x.", taiko: "x.x.x...x.x.x..." },
  sad: { bpm: 64, key: 57, chords: [ch(0, "m"), ch(8, "M"), ch(3, "M"), ch(10, "M")], scale: MINOR, busy: 0.3, lead: "bell", pad: true,
    bass: "x..............." },
  final: { bpm: 140, key: 50, chords: [ch(0, "M"), ch(7, "sus"), ch(9, "m"), ch(5, "add9")], scale: PENTA, busy: 0.6, lead: "flute", pad: true, crash: true,
    drive: "x.xxx.xxx.xxx.xx", stabs: "x.....x.....x...", kick: "x...x...x...x...", snare: "....x.......x..x", hat: "x.x.x.x.x.x.x.x.", taiko: "x.....x.x...x..." },  // the final form: a hero's battle song, in a major key
  ending: { bpm: 76, key: 65, chords: [ch(0, "M7"), ch(9, "m7"), ch(5, "M7"), ch(7, "sus")], scale: PENTA, busy: 0.4, lead: "flute", arp: true, pad: true,
    bass: "x.......x......." },
};

const hz = (m) => 440 * 2 ** ((m - 69) / 12);  // a MIDI note's frequency

// the instruments: (ctx, out, MIDI note, start time, length in s); the drums: (ctx, out, start time)
const PLAY = {
  bell: (c, o, m, t) => { tone(c, o, { f: hz(m), t, r: 1.2, v: 0.14 }); tone(c, o, { f: hz(m) * 3, t, r: 0.3, v: 0.03 }); },  // a music box
  pluck: (c, o, m, t) => tone(c, o, { type: "sawtooth", f: hz(m), t, r: 0.35, v: 0.07, lp: 2000 }),  // a koto or shamisen
  flute: (c, o, m, t, d) => tone(c, o, { type: "triangle", f: hz(m), t, a: 0.05, h: d * 0.7, r: 0.25, v: 0.13 }),  // a bamboo flute
  arp: (c, o, m, t) => tone(c, o, { type: "triangle", f: hz(m), t, r: 0.25, v: 0.05 }),
  shamisen: (c, o, m, t) => tone(c, o, { type: "square", f: hz(m), t, r: 0.2, v: 0.06, lp: 3000 }),  // a hard, bright battle lead
  drive: (c, o, m, t) => tone(c, o, { type: "sawtooth", f: hz(m), t, r: 0.1, v: 0.09, lp: 1400 }),  // the low galloping riff
  stab: (c, o, m, t) => [-6, 6].forEach((detune) => tone(c, o, { type: "sawtooth", f: hz(m), t, r: 0.22, v: 0.035, lp: 2600, detune })),  // a short string chord
  crash: (c, o, t) => noise(c, o, { filter: "highpass", f: 5000, f1: 3000, t, r: 1.4, v: 0.18 }),
  harp: (c, o, m, t) => tone(c, o, { type: "triangle", f: hz(m), t, r: 0.7, v: 0.07 }),
  suzu: (c, o, t) => { for (let i = 0; i < 5; i++) tone(c, o, { f: 3000 + Math.random() * 3000, t: t + Math.random() * 0.06, r: 0.15, v: 0.03 }); },  // kagura bells, shaken
  pad: (c, o, m, t, d) => [-7, 7].forEach((detune) => tone(c, o, { type: "sawtooth", f: hz(m), t, a: 0.6, h: Math.max(0, d - 0.6), r: 1, v: 0.025, lp: 900, detune })),  // soft strings
  bass: (c, o, m, t, d) => tone(c, o, { type: "triangle", f: hz(m), t, h: d * 0.5, r: 0.2, v: 0.2 }),
  kick: (c, o, t) => tone(c, o, { f: 150, f1: 45, t, r: 0.25, v: 0.45 }),
  snare: (c, o, t) => { noise(c, o, { f: 1800, t, r: 0.15, v: 0.2 }); tone(c, o, { type: "triangle", f: 200, f1: 150, t, r: 0.1, v: 0.08 }); },
  hat: (c, o, t) => noise(c, o, { filter: "highpass", f: 7000, t, r: 0.04, v: 0.06 }),
  taiko: (c, o, t) => { tone(c, o, { f: 90, f1: 55, t, r: 0.5, v: 0.5 }); noise(c, o, { filter: "lowpass", f: 400, t, r: 0.2, v: 0.25 }); },  // a Japanese drum
};

/**
 * Play a song in a loop until stop(): every 50 ms it schedules the notes of the next 0.3 s, so the timing holds even
 * when a frame is late.
 * Args: ctx: the AudioContext. out: a GainNode (sound.js fades it). song: a SONGS entry. seed: makes this stage's melody. ex: 1234567
 * Returns: ex: { stop() }
 */
export function playSong(ctx, out, song, seed) {
  const rand = random(seed), phrases = [0, 1, 2, 3].map(() => phrase(rand, song.busy));
  const step = 60 / song.bpm / 4;  // one 16th note, in seconds
  let n = 0, next = ctx.currentTime + 0.05;
  const timer = setInterval(() => {
    next = Math.max(next, ctx.currentTime);  // a hidden tab runs this once a second: skip what was missed, never play it in a heap
    for (; next < ctx.currentTime + 0.3; next += step) beat(ctx, out, song, phrases, n++, next, step);
  }, 50);
  return { stop: () => clearInterval(timer) };
}

/**
 * One 16th step: the pad and bass on their beats, the battle riff, stabs and crash, the drums by their rhythms, the
 * arpeggio and the melody on 8ths.
 * Args: n: the step count since the song began. ex: 37. t: its start time. step: a 16th in seconds. ex: 0.156
 */
function beat(ctx, out, song, phrases, n, t, step) {
  const s = n % 16, bar = Math.floor(n / 16), chord = song.chords[bar % 4], k = song.key;
  const on = (rhythm) => rhythm?.[s] === "x";
  if (song.pad && s === 0) chord.forEach((c) => PLAY.pad(ctx, out, k + c, t, step * 16));
  if (on(song.bass)) PLAY.bass(ctx, out, k - 24 + chord[0], t, step * 2);
  if (on(song.drive)) PLAY.drive(ctx, out, k - 12 + chord[0] + (s % 4 === 2 ? 7 : 0), t);  // root, and the fifth on the off-beat
  if (on(song.stabs)) chord.forEach((c) => PLAY.stab(ctx, out, k + c, t));
  if (song.crash && s === 0 && bar % 4 === 0) PLAY.crash(ctx, out, t);
  for (const d of ["kick", "snare", "hat", "taiko"]) if (on(song[d])) PLAY[d](ctx, out, t);
  if (s % 2) return;
  if (song.arp) PLAY.arp(ctx, out, k + 12 + chord[(s / 2) % chord.length], t);
  const note = phrases[FORM[Math.floor(bar / 2) % 8]][(bar % 2) * 8 + s / 2];
  if (note) PLAY[song.lead](ctx, out, pitch(song, chord, note.deg, s % 8 === 0), t, step * 2 * note.len);
}

/**
 * A technique's music, while she calls its title (the fight's song is ducked meanwhile), then a big drum and a crash
 * as the blow lands. water: harp sweeps up the scale under a long flute note. fire (Hinokami Kagura): taiko drums that
 * speed up, shaken kagura bells and a high flute. dual (the final form): both, over a swelling chord.
 * Args: el: ex: "fire". key: the fight song's key. ex: 64. seconds: until the blow. ex: 2.55
 */
export function playSting(ctx, out, el, key, seconds) {
  const t0 = ctx.currentTime, end = t0 + seconds;
  if (el !== "fire") {
    for (let s = t0; s < end - 0.3; s += 0.85) [...PENTA, ...PENTA.map((n) => n + 12)].forEach((n, i) => PLAY.harp(ctx, out, key + 12 + n, s + i * 0.05));
    PLAY.flute(ctx, out, key + 24, t0, seconds);
  }
  if (el !== "water") {
    const faster = el === "dual" ? 1 - 0.33 / seconds : 0.85;  // the final form's drums speed up all the way to its later blow
    for (let s = t0, gap = 0.4; s < end; s += gap, gap = Math.max(0.07, gap * faster)) PLAY.taiko(ctx, out, s);
    for (let s = t0; s < end; s += 0.4) PLAY.suzu(ctx, out, s);
    IN.forEach((n, i) => PLAY.flute(ctx, out, key + 24 + n, t0 + i * seconds / 5, seconds / 5));
  }
  if (el === "dual") Q.M.forEach((n) => PLAY.pad(ctx, out, key + n, t0, seconds));
  PLAY.taiko(ctx, out, end);
  PLAY.crash(ctx, out, end);
}

/**
 * One two-bar melody phrase: 16 eighth notes, each a rest or a note that walks up and down the scale. Beats 1 and 3
 * almost always have a note.
 * Args: rand: the seeded random. busy: how many other 8ths have a note. ex: 0.45
 * Returns: ex: [{ deg: 3, len: 1 }, null, { deg: 4, len: 2 }, ...]
 */
function phrase(rand, busy) {
  let deg = 3;
  return [...Array(16)].map((_, i) => {
    if (rand() > (i % 4 ? busy : 0.85)) return null;
    deg = Math.min(7, Math.max(0, deg + Math.round((rand() - 0.5) * 4)));
    return { deg, len: rand() < 0.3 ? 2 : 1 };
  });
}

/**
 * A melody note's MIDI pitch: its scale step an octave above the key; on beats 1 and 3 it moves to the nearest note
 * of the bar's chord, so the tune always fits the chords.
 * Args: deg: the scale step. ex: 4. strong: beat 1 or 3. ex: true. Returns: ex: 76
 */
function pitch(song, chord, deg, strong) {
  const L = song.scale.length, m = song.key + 12 + Math.floor(deg / L) * 12 + song.scale[deg % L];
  const inChord = (x) => chord.some((c) => (((x - song.key - c) % 12) + 12) % 12 === 0);
  return strong ? m + ([0, -1, 1, -2, 2, -3, 3].find((d) => inChord(m + d)) ?? 0) : m;
}

/** A seeded random number maker (mulberry32): the same seed gives the same melody. Args: seed: ex: 1234567. Returns: () → 0 to 1 */
function random(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
