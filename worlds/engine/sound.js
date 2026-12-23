/**
 * Music, voices and sound effects for the whole game: the songs come from music.js, the effects from tones, noise
 * and a made-up throat (synth.js), J's voice from her recorded lines in sound/voice.
 *
 * Every stage has music and its own background sounds (waves, birds, crickets, a crowd), a fight cuts to battle music
 * that changes for each technique and for the final form, she calls her techniques aloud ("Hinokami
 * Kagura!") on every attack, the demons laugh, call their attacks and grunt, and every action has a sound. Nothing to download or pay for.
 * Chrome plays no sound before the first tap or key on a page: the opening's Begin button is that tap.
 *
 * Called from: worlds/engine/story.js (STEPS, say, footsteps, hearts, photos, foes); fight.js (fights, techniques, blood arts); reel.js
 */
import { tone, noise } from "./synth.js";
import { SONGS, playSong, playSting } from "./music.js";

const VOLUME = 0.5;  // music sits under the effects and the voices
const PLACE = location.pathname.match(/worlds\/([^/]+)/)?.[1] ?? "scihigh";  // this page's world: its country picks the walking song, its name seeds every melody
let base = "explore", over = null, now = null, ctx = null;  // the story's mood; a fight's mood on top of it; the song playing { mood, spec, gain, song }

for (const type of ["pointerdown", "keydown"]) addEventListener(type, () => audio().resume(), { once: true });  // the first tap or key starts the sound
addEventListener("click", (e) => { if (e.target.closest?.("button")) sfx("click"); });

/** The page's AudioContext, made once (suspended until the first tap); its background sounds start with it. */
function audio() {
  if (!ctx) { ctx = new AudioContext(); ambience(); }
  return ctx;
}

/**
 * Set the story's music; a fight's music plays over it and it comes back after.
 * Args: mood: ex: "memory" | "montage" | "explore" (this country's walking song) | "sad" | "ending"
 */
export function music(mood) { base = mood; play(over ?? base); }

/** A fight's battle music over the story's, cut in fast, or null to fade back to the story's. Args: mood: ex: "fight" | "boss" | "final" | null */
export function fightMusic(mood) { over = mood; play(over ?? base, mood ? 0.08 : 0.4); }

/**
 * Crossfade to a mood's song; the old one stops once silent.
 * Args: mood: ex: "fight". fade: the fade's time constant in s (about 3 of them to finish). ex: 0.4 (about 1.5 s); 0.08 cuts into a fight
 */
function play(mood, fade = 0.4) {
  if (now?.mood === mood) return;
  const c = audio(), t = c.currentTime;
  if (now) {
    const old = now;
    old.gain.gain.cancelScheduledValues(t);
    old.gain.gain.setTargetAtTime(0, t, fade);
    setTimeout(() => { old.song.stop(); old.gain.disconnect(); }, 2500);
  }
  const gain = c.createGain(), spec = SONGS[mood === "explore" ? `explore-${PLACE.split("-")[0]}` : mood];
  gain.gain.setValueAtTime(0, t); gain.gain.setTargetAtTime(VOLUME, t, fade);
  gain.connect(c.destination);
  now = { mood, spec, gain, song: playSong(c, gain, spec, hash(PLACE + mood)) };
}

/**
 * A technique's music: the song ducks while she calls the title, the technique's own music plays (music.js
 * playSting), and the song comes back as the blow lands.
 * Args: el: the form's element. ex: "water" | "fire" | "dual". seconds: until the blow. ex: 2.55
 */
export function technique(el, seconds) {
  if (ctx?.state !== "running" || !now) return;
  const t = ctx.currentTime, g = now.gain.gain;
  g.setTargetAtTime(VOLUME * 0.4, t, 0.15);  // the battle music stays under the technique's
  g.setTargetAtTime(VOLUME, t + seconds + 0.3, 0.3);
  const under = ctx.createGain();
  under.gain.value = 0.6;  // under her voice
  under.connect(ctx.destination);
  playSting(ctx, under, el, now.spec.key, seconds);
}

/** A string's number, for a seed (FNV-1a). Args: s: ex: "sg-merlionfight". Returns: ex: 2849170303 */
function hash(s) { return [...s].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619), 2166136261) >>> 0; }

/** Play one effect, now or `delay` seconds from now; nothing before the first tap. Args: name: a key of SFX. ex: "slash". delay: ex: 0.35 */
export function sfx(name, delay = 0) {
  if (ctx?.state === "running") SFX[name](ctx.currentTime + delay);
}

const T = (o) => tone(ctx, ctx.destination, o), N = (o) => noise(ctx, ctx.destination, o);
const any = (n) => 1 + Math.floor(Math.random() * n);  // one of n recorded takes, ex: 2

// each effect at time t, made from tones (T) and filtered noise (N)
const SFX = {
  click: (t) => T({ type: "square", f: 1200, f1: 900, t, r: 0.04, v: 0.05 }),  // a button
  blipJ: (t) => T({ type: "triangle", f: 880 + Math.random() * 120, t, r: 0.05, v: 0.05 }),  // her voice while her line types
  blipBrii: (t) => T({ type: "triangle", f: 520 + Math.random() * 80, t, r: 0.05, v: 0.05 }),  // his
  blipDemon: (t) => T({ type: "triangle", f: 220 + Math.random() * 40, t, r: 0.07, v: 0.07 }),  // a demon's: low and soft
  step: (t) => N({ filter: "lowpass", f: 500 + Math.random() * 200, f1: 150, t, r: 0.08, v: 0.25 }),  // her footstep
  dash: (t) => { N({ f: 400, f1: 1600, t, r: 0.18, v: 0.25 }); N({ filter: "lowpass", f: 2500, f1: 500, t: t + 0.05, r: 0.2, v: 0.15 }); },  // a Water Breathing dash: air and a splash
  thump: (t) => T({ f: 80, f1: 45, t, r: 0.12, v: 0.15 }),  // a demon running at her
  unsheathe: (t) => { N({ filter: "highpass", f: 3000, f1: 8000, t, a: 0.1, r: 0.4, v: 0.2 }); T({ type: "triangle", f: 3200, f1: 3000, t: t + 0.1, r: 0.6, v: 0.05 }); },  // her sword comes out
  breath: (t) => N({ f: 300, f1: 1400, q: 2, t, a: 0.7, r: 0.4, v: 0.25 }),  // she breathes in before a technique; the aura
  brush: (t) => N({ f: 2600, f1: 900, t, r: 0.12, v: 0.12 }),  // a brush stroke: each phrase of a title in the banner
  // her swing, by the move's shape (fight.js SHAPES): one per slash path
  slash: (t) => N({ f: 600, f1: 5000, t, r: 0.25, v: 0.6 }),  // arc, multi: a blade through the air
  spin: (t) => { for (let i = 0; i < 4; i++) N({ f: 500 + i * 400, f1: 3000, t: t + i * 0.08, r: 0.12, v: 0.35 }); },  // wheel: she turns
  weave: (t) => { for (let i = 0; i < 3; i++) N({ f: 700, f1: 3500, t: t + i * 0.11, r: 0.15, v: 0.35 }); },  // weave: Flowing Dance
  swirl: (t) => { N({ f: 300, f1: 2500, q: 4, t, a: 0.05, h: 0.2, r: 0.3, v: 0.4 }); N({ filter: "lowpass", f: 600, f1: 200, t, a: 0.1, r: 0.6, v: 0.3 }); },  // spiral: Whirlpool
  stab: (t) => { N({ filter: "highpass", f: 2000, f1: 6000, t, r: 0.08, v: 0.5 }); T({ type: "triangle", f: 2400, t: t + 0.05, r: 0.4, v: 0.08 }); },  // thrust: a stab and a ring of steel
  roar: (t) => { N({ f: 200, f1: 1800, q: 1.5, t, a: 0.1, h: 0.3, r: 0.6, v: 0.45 }); T({ type: "sawtooth", f: 110, f1: 70, t, a: 0.1, h: 0.2, r: 0.6, v: 0.15, lp: 600 }); },  // dragon, twin: a dragon's sweep
  calm: (t) => { T({ f: 1568, t, r: 2, v: 0.12 }); T({ f: 2093, t: t + 0.02, r: 1.5, v: 0.05 }); N({ f: 3000, f1: 6000, t: t + 0.15, r: 0.1, v: 0.25 }); },  // ring: Dead Calm, a still bell and one quiet cut
  ghost: (t) => { for (let i = 0; i < 3; i++) N({ f: 600, f1: 5000, t: t + i * 0.07, r: 0.2, v: 0.4 / (i + 1) }); },  // afterimage: Fake Rainbow's echoes
  // the blow lands, by her element
  water: (t) => { N({ filter: "lowpass", f: 3000, f1: 300, t, r: 0.6, v: 0.4 }); T({ f: 700, f1: 200, t, r: 0.25, v: 0.12 }); },
  fire: (t) => { N({ filter: "lowpass", f: 900, f1: 150, t, a: 0.03, r: 0.8, v: 0.5 }); for (let i = 0; i < 6; i++) N({ filter: "highpass", f: 3000, t: t + Math.random() * 0.6, r: 0.03, v: 0.15 }); },  // a roar and crackles
  dual: (t) => { SFX.water(t); SFX.fire(t); },  // the final form: water and fire
  miss: (t) => T({ type: "triangle", f: 300, f1: 140, t, r: 0.35, v: 0.15 }),  // the mist hid her move
  grunt: () => callOut(`demon-hurt-${any(3)}`),  // the demon takes the hit (its recorded voice)
  boom: (t) => { T({ f: 90, f1: 30, t, r: 0.9, v: 0.8 }); N({ filter: "lowpass", f: 1200, f1: 80, t, r: 0.8, v: 0.5 }); },  // a shout, a final blow
  bonk: (t) => T({ f: 260, f1: 120, t, r: 0.12, v: 0.25 }),  // a demon's head bounces
  ash: (t) => N({ filter: "highpass", f: 3000, f1: 700, t, a: 0.2, r: 1.5, v: 0.15 }),  // a demon crumbles to ash
  win: (t) => [523, 659, 784, 1047].forEach((f, i) => T({ type: "triangle", f, t: t + i * 0.09, r: 0.5, v: 0.12 })),  // a fight won
  growl: () => callOut(`demon-laugh-${any(3)}`),  // a demon laughs as the fight opens
  hurt: (t) => { T({ f: 160, f1: 50, t, r: 0.25, v: 0.6 }); N({ filter: "lowpass", f: 2000, f1: 200, t, r: 0.15, v: 0.4 }); },  // a demon's hit on her
  dodge: (t) => N({ f: 2200, f1: 600, t, r: 0.15, v: 0.3 }),  // she dodges
  rumble: (t) => { N({ filter: "lowpass", f: 200, t, a: 0.3, h: 0.5, r: 1, v: 0.5 }); T({ f: 50, f1: 35, t, a: 0.3, h: 0.5, r: 1, v: 0.3 }); },  // a demon rises from the ground
  whoosh: (t) => N({ f: 300, f1: 2000, t, a: 0.1, r: 0.5, v: 0.3 }),  // a jump, a lantern lifting off, a cut in the film
  thud: (t) => { T({ f: 120, f1: 40, t, r: 0.3, v: 0.5 }); N({ filter: "lowpass", f: 500, t, r: 0.15, v: 0.3 }); },  // something heavy falls
  splash: (t) => N({ filter: "lowpass", f: 2500, f1: 400, t, r: 0.7, v: 0.45 }),  // into the water
  rope: (t) => { N({ filter: "highpass", f: 4000, t, r: 0.05, v: 0.4 }); T({ type: "triangle", f: 900, f1: 200, t, r: 0.15, v: 0.15 }); },  // the rope snaps
  charge: (t) => T({ f: 1500, f1: 6000, t, a: 0.4, r: 0.15, v: 0.06 }),  // the Shutter Demon's eye charges like a camera flash
  flash: (t) => { SFX.shutter(t); N({ filter: "highpass", f: 800, f1: 6000, t, r: 1.2, v: 0.35 }); T({ type: "triangle", f: 880, f1: 1760, t, r: 1.2, v: 0.2 }); },  // its flash
  shutter: (t) => { N({ filter: "highpass", f: 2500, t, r: 0.03, v: 0.4 }); N({ filter: "highpass", f: 2000, t: t + 0.08, r: 0.04, v: 0.3 }); },  // a camera's click: a photo
  paper: (t) => N({ f: 1500, f1: 3000, t, r: 0.1, v: 0.15 }),  // a polaroid turns over
  rewind: (t) => { N({ f: 4000, f1: 400, q: 3, t, a: 0.3, r: 0.5, v: 0.2 }); T({ type: "triangle", f: 1200, f1: 300, t, a: 0.3, r: 0.5, v: 0.05 }); },  // into a flashback
  chime: (t) => { T({ f: 1319, t, r: 0.6, v: 0.25 }); T({ f: 1976, t: t + 0.12, r: 0.8, v: 0.2 }); },  // a heart, a new skill, the end
  twinkle: (t) => { T({ f: 2637, t, r: 0.3, v: 0.03 }); T({ f: 3136, t: t + 0.08, r: 0.3, v: 0.02 }); },  // a heart is near; the red guide appears
  bell: (t) => { T({ f: 392, t, r: 2.5, v: 0.08 }); T({ f: 392 * 2.76, t, r: 1, v: 0.02 }); },  // a soft temple bell: each card
};

// each world's background sounds, and each sound's [seconds between, how it sounds]
const AMBIENCE = {
  scihigh: ["birds", "wind"], "scihigh-canteen": ["murmur"], "sg-gardens": ["crickets", "murmur"], "sg-merlion": ["waves", "murmur"],
  "sg-marina-bay": ["waves", "murmur"], "th-zoo": ["birds", "wind"], "th-cruise": ["waves", "hum"], "vn-cu-chi": ["crickets", "wind"],
  "vn-mekong": ["waves", "birds"], "tw-yehliu": ["waves", "wind", "birds"], "tw-shifen": ["murmur", "crickets"],
};
const LAYERS = {
  waves: [7, (t) => N({ filter: "lowpass", f: 700, f1: 250, t, a: 2.5, h: 0.5, r: 3, v: 0.1 })],
  wind: [8, (t) => N({ f: 400, f1: 700, q: 0.7, t, a: 3, h: 1, r: 3, v: 0.03 })],
  birds: [4, (t) => { const f = 2500 + Math.random() * 1500; for (let i = 0; i < 2 + Math.random() * 3; i++) T({ f, f1: f * 1.4, t: t + i * 0.12, r: 0.07, v: 0.03 }); }],
  crickets: [1, (t) => { for (let i = 0; i < 3; i++) T({ f: 4500, t: t + i * 0.05, r: 0.02, v: 0.012 }); }],
  murmur: [2.5, (t) => N({ f: 500 + Math.random() * 300, q: 1, t, a: 1.2, h: 0.8, r: 1.2, v: 0.03 })],
  hum: [3, (t) => T({ type: "sawtooth", f: 55, t, a: 1, h: 1.5, r: 1, v: 0.025, lp: 200 })],  // the cruise ship's engine
};

/** Play this world's background sounds for as long as the page is open, each a little off its beat so it never ticks like a clock. */
function ambience() {
  const layers = (AMBIENCE[PLACE] ?? []).map((id) => ({ id, next: 0 }));
  setInterval(() => {
    if (ctx.state !== "running") return;
    for (const l of layers) {
      if (ctx.currentTime < l.next) continue;
      const [gap, play] = LAYERS[l.id];
      play(ctx.currentTime);
      l.next = ctx.currentTime + gap * (0.6 + Math.random() * 0.8);
    }
  }, 250);
}

const voices = new Map();  // a line's file name → the promise of its decoded sound, loaded on first use

/**
 * Play a recorded voice line (sound/voice, made by make.sh), louder than the music: J calls a technique's full title
 * or a shout; a demon laughs, calls its attack or grunts. Nothing before the first tap.
 * Args: name: the technique's id, a shout's words or a demon line. ex: "dance" | "NOW I'LL SHOW YOU!" | "demon-hurt-2"
 */
export function callOut(name) {
  if (ctx?.state !== "running") return;
  const file = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");  // ex: "now-i-ll-show-you"
  if (!voices.has(file)) voices.set(file, fetch(new URL(`../../sound/voice/${file}.m4a`, import.meta.url)).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)));
  voices.get(file).then((buffer) => {
    const src = ctx.createBufferSource(), gain = ctx.createGain();
    src.buffer = buffer; gain.gain.value = 1.6;
    src.connect(gain).connect(ctx.destination);
    src.start();
  }, (e) => console.error("no voice line", file, e));
}
