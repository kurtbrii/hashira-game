/**
 * The fight: the move menu, her techniques (slow motion, slash paths, the full title in the banner), the demons'
 * blood arts, the final blow (head off, ash) and the boss climax. Also the timed cinematics and particles the story uses.
 *
 * Copied from the POC (school/game/index.html) so every world fights the same way. The POC's fixed sizes now come
 * from each demon (view, radius, headR), and the moves are the forms she has learned so far.
 *
 * Called from: worlds/<world>/index.html → runWorld → startStory → initFight; story.js fight → startFight;
 *              story.js steps → run, spawn, playTechnique; story.update → tickFight
 */
import * as THREE from "three";
import demons from "../../characters/demons/index.js";
import { fightMusic, technique, callOut, sfx } from "./sound.js";

// her swing's sound for each slash shape (sound.js SFX); the rest cut with "slash"
const SWING = { wheel: "spin", weave: "weave", spiral: "swirl", thrust: "stab", dragon: "roar", twin: "roar", ring: "calm", afterimage: "ghost" };

const $ = (id) => document.getElementById(id);
const CAM_DIR = new THREE.Vector3(0.522, 0.53, 0.668).normalize();  // play.js camera angle
const FWD = new THREE.Vector3(-CAM_DIR.x, 0, -CAM_DIR.z).normalize();
const RIGHT = new THREE.Vector3().crossVectors(FWD, new THREE.Vector3(0, 1, 0)).normalize();

/** Shared cinematic state, read by story.js and the frame loop: slow motion, shake, her lift and kneel, close-up. */
export const S = { ts: 1, shake: 0, lift: 0, kneel: false, cam: null };
/** The fight now: its foe, hits so far and needed, her guard, Crimson Mist, a turn in progress, the final form. */
export const F = { foe: null, round: 0, rounds: 0, guard: false, mist: false, busy: false, final: false, done: null };
/** The technique cinematic now; heads: the flying heads of a final blow. ex: { on: true, t: 1.2, foe, focus: Vector3, heads: [{ h, v }] } */
export const C = { on: false, t: -1, tubes: [], heads: [], focus: new THREE.Vector3() };

const GEO = { ball: new THREE.SphereGeometry(1, 20, 14), cone: new THREE.ConeGeometry(1, 1, 12), cyl: new THREE.CylinderGeometry(1, 1, 1, 14) };
const fxGeo = new THREE.SphereGeometry(0.12, 10, 8), sickleGeo = new THREE.TorusGeometry(0.35, 0.05, 6, 20, Math.PI);
const temp = [], fx = [];
let W = null, act = null, bubbleOn = null, bubbleT = 0, shown = -1;

// the demons' attacks: the phrases the banner reveals, one at a time (POC CONFIG.bloodArts, plus every demon's newArts)
const BLOOD = {
  lunge: [["爪撃", "Clawing Lunge"]],
  sickles: [["血鬼術", "Blood Demon Art"], ["血鎌", "Blood Sickles"]],
  thorns: [["血鬼術", "Blood Demon Art"], ["血棘", "Blood Thorns"]],
  mist: [["血鬼術", "Blood Demon Art"], ["紅霧", "Crimson Mist"]],
};

// her two styles and the final form's: the banner's first phrases, slash tube colours, particle colours
const STYLE = {
  water: { pre: [["全集中", "Total Concentration…"], ["水の呼吸", "Water Breathing"]], tube: ["#2f9fd8", "#8fdcff", "#ffffff"], fx: ["#7fd3f5", "#e9fbff"], g: [9, 9], light: "#59c3ff" },
  fire: { pre: [["ヒノカミ神楽", "Hinokami Kagura"]], tube: ["#e8431c", "#ffa53a", "#fff1c2"], fx: ["#ff8a3c", "#ffd27a"], g: [-3, -3], light: "#ff8a2a" },
  dual: { pre: [["全集中", "Total Concentration…"], ["紅潮の呼吸", "Crimson Tide Breathing"]],
    tubes: [["#2f9fd8", "#8fdcff", "#ffffff"], ["#e8431c", "#ffa53a", "#fff1c2"]], fx: ["#7fd3f5", "#ff8a3c"], g: [9, -3], light: "#ff6a9a" },
};
// g: the pull on each fx colour, in m/s²: water drops fall, fire embers rise
const ADD = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };  // light that adds up, so trails and bursts glow
const ringGeo = new THREE.RingGeometry(0.85, 1, 48).rotateX(-Math.PI / 2), arcGeo = new THREE.RingGeometry(0.9, 1.05, 40, 1, 0, Math.PI * 1.5).rotateX(-Math.PI / 2);
const headGeo = new THREE.ConeGeometry(0.32, 0.9, 6).rotateX(Math.PI / 2);  // a dragon's head, its nose on +z
let glow = null;  // the technique's light: on her while she breathes, on the blade, then on the demon

// the Final Form's avatar state: seconds she gathers after the title, the slow strike, the time after the blow; her hover in m
const AVATAR = { gather: 3.2, strike: 2.6, after: 4, lift: 1.2 };
const AURA = ["#7fd3f5", "#ff8a3c", "#ff6a9a", "#ffd27a"];  // its colours: water, fire, love, gold
const haloGeo = new THREE.TorusGeometry(1, 0.03, 6, 72), spot = new THREE.Object3D();  // spot places one instanced mote
// the avatar sphere: a see-through ball of light, brightest at its rim (rim = how side-on the surface is to the camera)
const sphereMat = new THREE.ShaderMaterial({ uniforms: { tint: { value: new THREE.Color("#ff9ec4") }, power: { value: 0 } }, ...ADD,
  vertexShader: "varying float rim; void main() { rim = 1.0 - abs(normalize(normalMatrix * normal).z); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: "uniform vec3 tint; uniform float power; varying float rim; void main() { gl_FragColor = vec4(tint * (0.08 + 2.0 * rim * rim * rim) * power, 1.0); }" });

/**
 * Give the fight its world and register every demon's new blood arts.
 * Args: world: what the fight reads and calls. ex: { scene, camera, hero, pos, heightAt, walkable, foes, say, runSteps, blind,
 *       forms: () => [form], finalForm, brii }
 */
export function initFight(world) {
  W = world;
  W.hero.model.rotation.order = "YXZ";  // a flip turns around her own right axis, not the world's
  glow = new THREE.PointLight("#ffffff", 0, 10); W.scene.add(glow);  // added now, off: adding a light later recompiles every material mid-fight
  const g = { THREE, scene: W.scene, temp, GEO, F, S, pos: W.pos, spawn, hurt, bubble, say: W.say, ground, animLegs, blind: W.blind,
    hero: W.hero.model, foes: W.foes, flash };
  for (const d of Object.values(demons)) {
    for (const [id, a] of Object.entries(d.newArts ?? {})) { BLOOD[id] = a.say; ARTS[id] = { dur: a.dur, tick: (t, k) => a.tick(t, k, g) }; }
  }
}

/**
 * Run the fight's timed parts every frame: the cinematic now, particles, the speech bubble.
 * Args: rdt: real seconds. ex: 0.016. dt: slowed seconds. ex: 0.003
 */
export function tickFight(rdt, dt) {
  if (act) { act.t += rdt; act.tick(act.t, rdt); if (act && act.t >= act.dur) { const done = act.done; stopAct(); done(); } }
  tickFx(dt);
  if (bubbleT > 0) { bubbleT -= dt; placeBubble(); if (bubbleT <= 0) $("bubble").classList.add("hidden"); }
}

/**
 * Play one timed cinematic: tick(t, rdt) every frame for dur real seconds, then done(). One at a time.
 * Args: dur: seconds. ex: 1.6. tick: ex: (t) => {}. done: ex: () => go()
 */
export function run(dur, tick, done) { act = { t: 0, dur, tick, done }; }

function stopAct() {
  act = null; C.on = false; if (glow) glow.intensity = 0; temp.forEach((m) => W.scene.remove(m)); temp.length = 0;
  document.body.classList.remove("cine"); S.ts = 1; S.lift = 0; W.hero.model.rotation.x = 0; bannerOff();
  if (C.av) { shine(0); C.av = null; }  // the Final Form's glow off, the world's light back
}

/**
 * Open a fight: face each other, say the demon's hello (when the story has not said it already), then the move menu.
 * Args: foe: from story.js makeFoe. ex: { id: "chalk", name: "Chalk Demon", rounds: [5, 5], talk: {...}, pos, obj, head }
 *       done: runs after the win and the last words. ex: (foe) => {}
 *       first: the opening tap already picks her first form (a choice's attack button, as the POC boss fight did). ex: false
 */
export function startFight(foe, done, first = false) {
  fightMusic(foe.boss ? "boss" : "fight"); sfx("growl"); sfx("unsheathe", 0.5);
  Object.assign(F, { foe, done, round: 0, rounds: foe.rounds[1], guard: false, mist: false, busy: true, final: false });
  W.hero.model.rotation.y = Math.atan2(foe.pos.x - W.pos.x, foe.pos.z - W.pos.z);
  foe.obj.rotation.y = Math.atan2(W.pos.x - foe.pos.x, W.pos.z - foe.pos.z);
  ["hud", "tools"].forEach((id) => $(id).classList.add("hidden"));
  $("fight").classList.remove("hidden"); $("fname").textContent = foe.name;
  const open = first ? () => { menu(); pick(W.forms()[0]); } : menu;
  if (foe.hello) W.say(foe.id, foe.hello, open); else open();
}

const hits = () => { $("fround").textContent = `Hits ${F.round} / ${F.rounds}`; };

/** Show one button per move she knows (short name only); after the boss cutscene only the final form. */
function menu() {
  F.busy = false; hits(); $("moves").innerHTML = "";
  for (const t of F.final ? [W.finalForm] : W.forms()) {
    const b = document.createElement("button");
    b.className = "move " + t.el; b.textContent = t.name[1]; b.onclick = () => pick(t);
    $("moves").append(b);
  }
  $("moves").classList.remove("hidden");
}

/**
 * Play the picked move. Only a thrust (or the final form) pierces Crimson Mist; the hit that reaches the count kills,
 * except for a foe that flees.
 * Args: tech: a game.json form. ex: { id: "water-surface-slash", el: "water", form: [...], name: [...], shape: "arc" }
 */
function pick(tech) {
  if (F.busy) return; F.busy = true; $("moves").classList.add("hidden");
  const miss = F.mist && tech.shape !== "thrust" && !F.final;
  F.mist = false; F.guard = !!tech.guard;
  const final = !miss && F.round + 1 >= F.rounds && !F.foe.flees;
  playTechnique(tech, F.foe, { final, miss }, () => afterHit(miss, tech.el));
}

/**
 * After her move: count the hit, win at the count, the boss climax at one left, else the fixed talk for this hit
 * (never a random line) and the demon's turn. A hit's talk is a list of steps, or one list per element.
 * Args: miss: the mist hid the move. ex: false. el: the element of the move. ex: "fire"
 */
function afterHit(miss, el) {
  if (!miss) F.round++;
  if (!miss && F.foe.drops?.[F.round - 1]) W.shed(F.foe, F.round);  // each hit breaks a piece of its armor: a photo falls
  hits();
  if (F.round >= F.rounds) return winFight();
  if (F.foe.boss && F.round === F.rounds - 1) return climax();
  const next = () => demonTurn(menu), said = !miss && F.foe.talk?.[F.round], talk = said?.[el] ?? said;
  if (talk) W.runSteps(talk, next); else next();
}

/** The demon is dead (or fled): close the fight, then its last words, then the story goes on. */
function winFight() {
  const { foe, done } = F;
  fightMusic(null); sfx("win");
  if (!foe.flees) { foe.alive = false; W.scene.remove(foe.obj, ...foe.views.map((v) => v.head)); }
  stopAct(); ["fight", "moves"].forEach((id) => $(id).classList.add("hidden")); ["hud", "tools"].forEach((id) => $(id).classList.remove("hidden"));
  document.body.classList.remove("scene", "memory"); S.kneel = false; S.cam = null;
  Object.assign(F, { foe: null, busy: false, final: false });
  if (foe.bye) W.say(foe.id, foe.bye, () => done(foe)); else done(foe);
}

/** One hit left on the boss: it knocks her down, its cutscene plays, then only the final form can be picked. */
function climax() {
  F.busy = true; $("moves").classList.add("hidden");
  bloodArt("thorns", F.foe, () => { document.body.classList.add("scene"); W.runSteps(F.foe.cutscene ?? [], () => { document.body.classList.remove("scene"); F.final = true; fightMusic("final"); menu(); }); });  // the bars go, or they hide the final form's button
}

function demonTurn(done) {
  const arts = F.foe.arts;
  bloodArt(arts[Math.floor(Math.random() * arts.length)], F.foe, done);
}

/**
 * One blood art: the banner names it, its tick draws it and hurts her once.
 * Args: id: ex: "needles". foe: the fighting foe. done: ex: () => menu()
 */
function bloodArt(id, foe, done) {
  const dir = W.pos.clone().sub(foe.pos).setY(0).normalize();
  const k = { foe, dir, reach: Math.max(0, W.pos.distanceTo(foe.pos) - foe.radius), hit: false, made: false };
  foe.obj.rotation.y = Math.atan2(dir.x, dir.z); W.hero.model.rotation.y = Math.atan2(-dir.x, -dir.z);
  callOut(BLOOD[id][0][0] === "血鬼術" ? "demon-art" : "demon-attack");  // "Blood Demon Art!" or, for a plain blow, "Take this!"
  run(ARTS[id].dur, (t) => { bannerAt(t, BLOOD[id], 0.35, "blood"); ARTS[id].tick(t, k); }, () => { foe.off.set(0, 0, 0); F.guard = false; done(); });
}

function hurt(k) {
  const at = W.pos.clone().setY(W.pos.y + 0.9);
  if (F.guard) {
    step(W.pos, new THREE.Vector3(-k.dir.z, 0, k.dir.x), 0.9);
    for (let i = 0; i < 10; i++) spawn(at, "#bff0ff", 0.5, 1.5, rnd(2));
    sfx("dodge");
    return bubble("Dodged!", W.hero.model);
  }
  step(W.pos, k.dir, 0.7); S.shake = 0.3; sfx("hurt");
  for (let i = 0; i < 12; i++) spawn(at, i % 2 ? "#e0213a" : "#ffffff", 0.6, 1.5, rnd(3));
}

// each attack: dur in real seconds, tick(t, k) draws it and calls hurt() once when it lands (POC ARTS)
const ARTS = {
  lunge: { dur: 1.3, tick: (t, k) => {
    const g = t < 0.35 ? t / 0.35 : t < 0.6 ? 1 : Math.max(0, 1 - (t - 0.6) / 0.5);  // rush in, hold, walk back
    k.foe.off.copy(k.dir).multiplyScalar(g * k.reach); animLegs(k.foe.legs, t * 25, g > 0 && g < 1 ? 0.6 : 0);
    if (t >= 0.35 && !k.hit) { k.hit = true; hurt(k); }
  } },
  sickles: { dur: 1.3, tick: (t, k) => {
    if (!k.made) {
      k.made = true;
      k.objs = [-0.6, 0, 0.6].map((s) => { const m = new THREE.Mesh(sickleGeo, new THREE.MeshBasicMaterial({ color: "#e0213a" })); m.rotation.x = Math.PI / 2; W.scene.add(m); temp.push(m); return { m, s }; });
    }
    const u = Math.min(1, Math.max(0, (t - 0.15) / 0.6)), side = new THREE.Vector3(-k.dir.z, 0, k.dir.x);
    k.objs.forEach(({ m, s }) => { m.position.copy(k.foe.pos).lerp(W.pos, u).addScaledVector(side, s * Math.sin(Math.PI * u)).setY(W.pos.y + 1.2); m.rotation.z += 0.5; m.visible = u > 0 && u < 1; });
    if (u >= 1 && !k.hit) { k.hit = true; hurt(k); }
  } },
  thorns: { dur: 1.6, tick: (t, k) => {
    if (!k.made) {
      k.made = true; k.gy = W.pos.y;
      k.disc = new THREE.Mesh(new THREE.CircleGeometry(0.9, 28), new THREE.MeshBasicMaterial({ color: "#e0213a", transparent: true, depthWrite: false }));
      k.disc.rotation.x = -Math.PI / 2; k.disc.position.set(W.pos.x, k.gy + 0.03, W.pos.z); W.scene.add(k.disc); temp.push(k.disc);
      k.objs = [...Array(8)].map((_, i) => {
        const a = i / 8 * Math.PI * 2, r = i % 2 ? 0.55 : 0.3;
        const m = new THREE.Mesh(GEO.cone, new THREE.MeshStandardMaterial({ color: "#a3142a", emissive: "#e0213a", emissiveIntensity: 0.6 }));
        m.scale.set(0.12, 0.9 + (i % 3) * 0.2, 0.12); m.position.set(W.pos.x + Math.cos(a) * r, 0, W.pos.z + Math.sin(a) * r);
        m.rotation.set(Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3); W.scene.add(m); temp.push(m); return m;  // tips lean outward
      });
    }
    k.disc.material.opacity = t < 0.5 ? 0.25 + Math.sin(t * 40) * 0.15 : 0.15;
    const r = t < 0.5 ? 0 : t < 0.65 ? (t - 0.5) / 0.15 : t < 1.1 ? 1 : Math.max(0, 1 - (t - 1.1) / 0.4);  // hidden, burst, hold, sink
    k.objs.forEach((m) => { m.position.y = k.gy - 0.8 + r * 1.1; });
    if (t >= 0.55 && !k.hit) { k.hit = true; hurt(k); }
  } },
  mist: { dur: 1.4, tick: (t, k) => {
    if (Math.random() < 0.6) spawn(W.pos.clone().add(new THREE.Vector3((Math.random() - .5) * 2.4, Math.random() * 1.6, (Math.random() - .5) * 2.4)), Math.random() < .5 ? "#b8324a" : "#7a2238", 1.2, 4, new THREE.Vector3((Math.random() - .5) * 0.4, 0.2, (Math.random() - .5) * 0.4));
    if (t >= 1.0 && !k.hit) { k.hit = true; F.mist = true; bubble("I can't see… only a thrust can cut through this.", W.hero.model); }
  } },
};

// slash paths per shape: { curves: [[points…], …], end? }; k = { tech, p0 her, d demon, e landing, dir, side, gy floor, neck }
const at = (p, y) => p.clone().setY(y);
const toward = (k) => k.d.clone().sub(k.p0).setY(0).normalize();
const SHAPES = {
  arc: (k) => ({ curves: [[at(k.p0, k.gy + 0.9), at(k.p0.clone().lerp(k.d, 0.5).addScaledVector(k.side, 0.9), k.neck + 0.3), at(k.d, k.neck),
    at(k.d.clone().lerp(k.e, 0.5).addScaledVector(k.side, -0.9), k.neck + 0.2), at(k.e, k.gy + 1.0)]] }),
  weave: (k) => along(k, (u, c) => c.addScaledVector(k.side, Math.sin(u * Math.PI * 3) * 0.8).setY(c.y - 0.3)),
  spiral: (k) => along(k, (u, c) => { const a = u * Math.PI * 6; return c.addScaledVector(k.side, Math.cos(a) * 0.6).setY(c.y + Math.sin(a) * 0.6); }),
  afterimage: (k) => SHAPES.arc(k),
  wheel: (k) => {
    const to = toward(k), c = at(k.d, k.neck);
    const pts = [...Array(13)].map((_, i) => { const a = Math.PI - i / 12 * Math.PI * 2; return c.clone().addScaledVector(to, Math.cos(a)).setY(k.neck + Math.sin(a)); });
    return { curves: [pts], end: k.tech.flip ? k.d.clone().addScaledVector(to, 1.4) : undefined };
  },
  multi: (k) => ({ curves: [...Array(k.tech.n)].map((_, i) => {
    const s = i % 2 ? -1 : 1, h = 0.35 - i * 0.3;
    return [at(k.d.clone().addScaledVector(k.side, 1.2 * s), k.neck + h + 0.5), at(k.d, k.neck + h), at(k.d.clone().addScaledVector(k.side, -1.2 * s), k.neck + h - 0.5)];
  }) }),
  thrust: (k) => {
    const to = toward(k);
    return { curves: [[at(k.p0, k.gy + 1.0), at(k.d, k.neck - 0.15), at(k.d.clone().addScaledVector(to, 1.3), k.neck - 0.2)]], end: k.d.clone().addScaledVector(to, -0.9) };
  },
  ring: (k) => ({ end: k.p0.clone(), curves: [
    [...Array(25)].map((_, i) => at(k.p0.clone().add(new THREE.Vector3(Math.cos(i / 24 * Math.PI * 2) * 1.6, 0, Math.sin(i / 24 * Math.PI * 2) * 1.6)), k.gy + 0.15)),
    [at(k.p0, k.gy + 0.9), at(k.d, k.neck), at(k.d.clone().addScaledVector(toward(k), 0.6), k.neck + 0.2)],
  ] }),
  dragon: (k) => ({ curves: [coil(k, 0)] }),
  twin: (k) => ({ curves: [coil(k, 0, 2.2), coil(k, Math.PI, 2.2)], together: true }),  // the Final Form: huge water and fire dragons, half a turn apart
};

// a dragon: from her, two turns up around the demon (starting at angle ph), down through the neck, out to the landing; s: its size
function coil(k, ph, s = 1) {
  const pts = [at(k.p0, k.gy + 0.9 * s)];
  for (let i = 0; i <= 16; i++) { const a = ph + i / 16 * Math.PI * 4, r = (1.3 - i * 0.04) * s; pts.push(at(k.d.clone().add(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r)), k.gy + (0.3 + i * 0.1) * s)); }
  return [...pts, at(k.d, k.neck), at(k.e, k.gy + 1.0 * s)];
}

// 41 points along the arc's path, each one moved by fn(u, point)
function along(k, fn) {
  const c = new THREE.CatmullRomCurve3(SHAPES.arc(k).curves[0]);
  return { curves: [[...Array(41)].map((_, i) => fn(i / 40, c.getPoint(i / 40)))] };
}

/**
 * Reveal a list of [kanji, English] phrases one every `span` seconds: a new kanji column, and the English line swaps.
 * This is the only place a move's full title shows. Args: t: seconds. list: ex: [["水の呼吸", "Water Breathing"]]. span: ex: 0.85. cls: ex: "water"
 */
function bannerAt(t, list, span, cls) {
  const i = Math.min(list.length - 1, Math.floor(t / span)), en = $("bannerEn");
  if (shown < 0) { $("banner").innerHTML = ""; $("banner").className = en.className = cls + " on"; }
  if (i === shown) return;
  while (shown < i) { const col = document.createElement("div"); col.textContent = list[++shown][0]; $("banner").append(col); }
  en.textContent = list[i][1] + (i === list.length - 1 ? "!" : ""); sfx("brush");
  en.classList.remove("pop"); void en.offsetWidth; en.classList.add("pop");  // reflow restarts the ink-in
}
function bannerOff() { shown = -1; $("banner").classList.remove("on"); $("bannerEn").classList.remove("on"); }

// she lands past the demon, crossing the screen sideways so the camera sees the whole cut
function across(p0, d) {
  const sgn = Math.sign(p0.clone().sub(d).dot(RIGHT)) || 1;
  const e = d.clone().addScaledVector(RIGHT, -sgn * 2.4).addScaledVector(FWD, -0.6);
  return ground(e.x, e.z) === null ? d.clone().addScaledVector(RIGHT, -sgn * 1.2) : e;
}

/**
 * Her technique: breathe in slow motion while the full title is revealed, strike along the shape's paths, impact;
 * a final blow adds head-off and ash.
 * Args: tech: a form. foe: the fighting foe. opts: ex: { final: true, miss: false }. done: ex: () => afterHit(false)
 */
export function playTechnique(tech, foe, { final = false, miss = false }, done) {
  const p0 = W.pos.clone(), d = foe.pos.clone(), e = across(p0, d);
  const dir = e.clone().sub(p0).setY(0).normalize();
  const k = { tech, p0, d, e, dir, side: new THREE.Vector3(-dir.z, 0, dir.x), gy: ground(d.x, d.z) ?? d.y, neck: foe.head.getWorldPosition(new THREE.Vector3()).y };
  const shape = SHAPES[tech.shape](k);
  const end = shape.end && ground(shape.end.x, shape.end.z) !== null ? shape.end : shape.end ? p0 : e;
  const face = end.distanceTo(p0) > 0.3 ? end.clone().sub(p0) : d.clone().sub(p0);
  const st = STYLE[tech.el], fat = { dragon: 1.8, twin: 2.2 }[tech.shape] ?? 1;
  const curves = shape.curves.map((pts) => new THREE.CatmullRomCurve3(pts));
  const cols = (i) => st.tubes ? st.tubes[i % 2] : st.tube;
  C.tubes = curves.flatMap((curve, i) => [[0.5, 0.22, 0], [0.22, 0.6, 0], [0.1, 0.85, 1], [0.035, 1, 2]].map(([r, op, j], l) => {
    const g = new THREE.TubeGeometry(curve, 90, r * fat, 10); g.setDrawRange(0, 0);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: cols(i)[j], opacity: op, ...ADD, blending: l < 3 ? ADD.blending : THREE.NormalBlending }));
    m.renderOrder = i; W.scene.add(m); temp.push(m); return { m, i };  // later paths draw on top (twin: fire over water); the white core stays solid
  }));
  const heads = ["dragon", "twin"].includes(tech.shape) ? curves.map((_, i) => {
    const h = new THREE.Mesh(headGeo, new THREE.MeshBasicMaterial({ color: cols(i)[2] }));
    h.add(new THREE.Mesh(GEO.ball, new THREE.MeshBasicMaterial({ color: cols(i)[0], opacity: 0.5, ...ADD })).translateZ(0.1));
    h.children[0].scale.setScalar(0.55); h.scale.setScalar(fat); h.visible = false; W.scene.add(h); temp.push(h); return h;
  }) : [];
  const aura = [0, Math.PI].map(() => { const m = new THREE.Mesh(arcGeo, new THREE.MeshBasicMaterial({ color: st.light, opacity: 0, ...ADD })); W.scene.add(m); temp.push(m); return m; });
  glow.color.set(st.light);
  const say = [...st.pre, ...(tech.form ? [tech.form] : []), tech.name];  // the full title, phrase by phrase
  const avatar = tech === W.finalForm, span = final ? 1.1 : 0.85;  // 0.85 s a phrase (1.1 s on the final blow) so each can be read
  const B = say.length * span + (avatar ? AVATAR.gather : 0), L = avatar ? AVATAR.strike : 0.35;  // the strike starts at B and lasts L
  Object.assign(C, { on: true, t: 0, B, L, span, say, tech, st, foe, final, miss, p0, d, e: end, curves, together: !!shape.together, face: Math.atan2(face.x, face.z), dir, hit: false, ash: false, heads: [], dragons: heads, aura,
    av: avatar ? makeAvatar() : null });
  document.body.classList.add("cine"); sfx("breath");
  if (avatar) { sfx("rumble"); sfx("charge", B - 0.6); }  // the ground shakes as she rises; her light peaks just before the strike
  callOut(tech.id); technique(tech.el, avatar ? B + L : B);  // she calls the title aloud while its music plays (the Final Form's hits with the blow)
  curves.forEach((_, i) => sfx(SWING[tech.shape] ?? "slash", B + L * i / curves.length));  // the strike draws its paths in turn over L s
  run(avatar ? B + L + AVATAR.after : B + (final ? 3.5 : 1.4), tickTech, done);
}

/**
 * The Final Form's avatar state, made once at its start (every mesh in temp): three rings of light, the sphere, the
 * motes that spiral in, two ground pulses; and what shine() lights up and dims.
 * Returns: ex: { rings: [Mesh], orb: Mesh, motes: InstancedMesh, pulses: [Mesh], skin: [Material], lamps: [[HemisphereLight, 1.9]] }
 */
function makeAvatar() {
  const add = (m) => { W.scene.add(m); temp.push(m); return m; };
  const rings = AURA.slice(0, 3).map((color) => {
    const m = add(new THREE.Mesh(haloGeo, new THREE.MeshBasicMaterial({ color, ...ADD }))), bead = new THREE.Mesh(GEO.ball, m.material);
    bead.position.x = 1; bead.scale.setScalar(0.07); m.add(bead);  // an orb of her element rides each ring
    return m;
  });
  const motes = add(new THREE.InstancedMesh(fxGeo, new THREE.MeshBasicMaterial(ADD), 160));
  for (let i = 0; i < 160; i++) motes.setColorAt(i, new THREE.Color(i % 5 ? AURA[i % 2] : "#ffffff"));
  motes.frustumCulled = false;  // its bounds were measured before the motes moved
  const skin = new Set();
  W.hero.model.traverse((o) => { if (o.isMesh && o.material.emissive?.getHex() === 0) skin.add(o.material); });  // her blade's glow keeps its own; a material without emissive cannot glow
  return { rings, motes, orb: add(new THREE.Mesh(GEO.ball, sphereMat)), skin: [...skin],
    pulses: [0, 1].map(() => add(new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: AURA[2], ...ADD })))),
    lamps: W.scene.children.filter((o) => o.isLight && o !== glow).map((l) => [l, l.intensity]) };
}

/** Her white-hot glow and the world's dark at strength p; 0 puts both back as they were. Args: p: 0 to 1. ex: 0.7 */
function shine(p) {
  C.av.skin.forEach((m) => m.emissive.setRGB(1, 0.85, 0.9).multiplyScalar(0.7 * p));
  C.av.lamps.forEach(([l, i]) => { l.intensity = i * (1 - 0.8 * p); });
}

function impact() {
  const { foe, st, curves } = C; S.lift = 0; W.hero.model.rotation.x = 0;
  flash(C.tech.el); sfx(C.miss ? "miss" : C.tech.el); sfx(C.final ? "boom" : "grunt");
  if (C.miss) { S.ts = 0.4; return bubble("Missed! The mist hid it…", W.hero.model); }
  S.ts = C.final ? 0.06 : 0.15; S.shake = 0.4;
  burst(C.d.clone().setY(foe.head.getWorldPosition(new THREE.Vector3()).y), st, C.av ? 3 : C.final ? 2 : 1);
  if (C.av) {  // the Final Form: a long shake, the ground rumbles, six wide shock rings in its four colours
    S.shake = 1.8; sfx("rumble");
    for (let i = 0; i < 6; i++) fxMesh(ringGeo, AURA[i % 4], C.d.clone().setY((ground(C.d.x, C.d.z) ?? C.d.y) + 0.08 + i * 0.01), 0.7 + i * 0.2, 8 + i * 3, 0.5);
  }
  for (let i = 0; i < 14; i++) spawn(curves[i % curves.length].getPoint(Math.random()), i % 3 ? st.fx[0] : "#ffffff", 1.4, 3, rnd(3));
  if (C.final) C.heads = foe.views.map(({ head }) => {  // every body of a group: one splash beheads them all
    W.scene.attach(head);
    return { h: head, v: new THREE.Vector3(C.dir.x * 2.2 + rnd(1.6).x, 5.0 + Math.random(), C.dir.z * 2.2 + rnd(1.6).z) };
  });
  else foe.shake = 0.6;
}

/**
 * The hit: a sun-bright puff, shock rings on the ground and a spray of her element (water splashes up and falls, fire
 * embers fly and rise). Args: p: the demon's neck. st: her STYLE. big: 2 on a final blow. ex: (Vector3, STYLE.fire, 1)
 */
function burst(p, st, big) {
  const y = ground(p.x, p.z) ?? C.d.y;
  fxMesh(GEO.ball, st.light, p, 0.5, 5 * big, 0.6);
  for (let i = 0; i < 3; i++) fxMesh(ringGeo, st.fx[i % 2], new THREE.Vector3(p.x, y + 0.06, p.z), 0.6 + i * 0.25, 4 + i * 2.5 * big, 0.6);
  for (let i = 0; i < 40 * big; i++) {
    const a = Math.random() * Math.PI * 2, out = 2 + Math.random() * 4;
    mote(st, p.clone(), new THREE.Vector3(Math.cos(a) * out, 2 + Math.random() * 5, Math.sin(a) * out), 0.9 + Math.random() * 0.6);
  }
}

/** One fx mesh that glows: grows and fades like a particle. Args: geo. color. p: where. life: s. grow. size: start scale. ex: (ringGeo, "#7fd3f5", p, 0.6, 4, 0.6) */
function fxMesh(geo, color, p, life, grow, size) {
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, ...ADD }));
  m.position.copy(p); W.scene.add(m); fx.push({ m, life, max: life, grow, base: size, vel: new THREE.Vector3() });
}

/** One particle of her element: a water drop that falls or a fire ember that rises (a fifth are white sparks). Args: st. p. vel. life: s. */
function mote(st, p, vel, life = 0.8) { const i = Math.random() < 0.5 ? 0 : 1; spawn(p, Math.random() < 0.2 ? "#ffffff" : st.fx[i], life, 0.3, vel).g = st.g[i]; }

// the final blow, t from the blow: each head arcs and bounces, the body (every body of a group) turns to ash
function tickFinal(t, rdt) {
  const { foe } = C, heads = C.heads.map(({ h }) => h);
  if (C.hit && !C.miss) {
    const dt = rdt * S.ts;
    for (const { h, v } of C.heads) {
      const fl = (ground(h.position.x, h.position.z) ?? C.d.y) + foe.headR;
      v.y -= 9.8 * dt; h.position.addScaledVector(v, dt); h.rotation.x += 6 * dt; h.rotation.z += 3 * dt;
      if (h.position.y < fl) { if (v.y < -1) sfx("bonk"); h.position.y = fl; v.y *= -0.35; v.x *= 0.6; v.z *= 0.6; }
    }
  }
  if (t > 1.45 && !C.ash) {
    C.ash = true; sfx("ash");
    [foe.obj, ...heads].forEach((o) => o.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.transparent = true; } }));
  }
  if (C.ash) {
    const k = Math.min(1, (t - 1.45) / 1.5);
    [foe.obj, ...heads].forEach((o) => o.traverse((m) => { if (m.isMesh) m.material.opacity = 1 - k; }));
    if (k < 1 && Math.random() < 0.5) {
      const src = Math.random() < 0.7 ? foe.obj.position : heads[Math.floor(Math.random() * heads.length)].position;
      spawn(src.clone().add(new THREE.Vector3((Math.random() - .5) * 1.2, Math.random() * 1.8, (Math.random() - .5) * 1.2)), foe.boss ? (Math.random() < .5 ? "#ffb7c5" : "#fff0f4") : Math.random() < .3 ? "#ff8a4c" : "#3a3040", 1.6, 0.5, new THREE.Vector3((Math.random() - .5) * 0.8, 1 + Math.random(), (Math.random() - .5) * 0.8));
    }
  }
}

// a see-through copy of her that fades in 0.12 s, lit in one colour. Args: tint: ex: new Color().setHSL(0.6, 1, 0.4)
function ghost(tint) {
  const g = W.hero.model.clone();
  g.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); Object.assign(o.material, { transparent: true, opacity: 0.35, depthWrite: false }); o.material.emissive = tint; } });
  W.scene.add(g); fx.push({ m: g, life: 0.12, max: 0.12, grow: 0, base: W.hero.model.scale.x, vel: new THREE.Vector3() });
}

function tickTech(t, rdt) {
  const { B, L, tech, st, curves } = C, n = curves.length; C.t = t;
  C.focus.copy(C.d).lerp(C.e, t > B + L - 0.15 ? 0.5 : 0);
  if (t < B + L + 0.55) bannerAt(t, C.say, C.span, tech.el); else bannerOff();
  if (t < B) {  // breathing: time slows, her element gathers around her, two arcs of light turn at her feet, the light grows
    S.ts = 0.2;
    const a = t * 9, grow = Math.min(1, t / B);
    if (Math.random() < 0.5) mote(st, W.pos.clone().add(new THREE.Vector3(Math.cos(a) * 1.1, 0.2, Math.sin(a) * 1.1)), new THREE.Vector3(-Math.sin(a) * 3, 2, Math.cos(a) * 3), 0.6);
    C.aura.forEach((m, i) => { m.position.copy(W.pos).setY(W.pos.y + 0.05); m.rotation.y = i * Math.PI + t * (3 + 4 * grow); m.scale.setScalar(1.6 - 0.5 * grow); m.material.opacity = 0.8 * grow; });
    glow.position.copy(W.pos).setY(W.pos.y + 1.2); glow.intensity = 30 * grow * (0.85 + 0.15 * Math.sin(t * 20));
    if (Math.random() < 0.22) { const a = Math.random() * 6.28; spawn(W.pos.clone().add(new THREE.Vector3(Math.cos(a) * 0.9, 0.3 + Math.random(), Math.sin(a) * 0.9)), st.fx[Math.random() < .5 ? 0 : 1], 0.5, 0.6, new THREE.Vector3(-Math.sin(a) * 2, 1.2, Math.cos(a) * 2)); }
    animLegs(W.hero.legs, 0, 0.5);
  } else if (t < B + L) {  // the strike: she moves, each path draws in turn
    const k = (t - B) / L, e = k * k * (3 - 2 * k);
    W.pos.lerpVectors(C.p0, C.e, e); W.hero.model.rotation.y = C.face;
    if (tech.shape === "wheel") { S.lift = Math.sin(Math.PI * e) * 1.2; if (tech.flip) W.hero.model.rotation.x = e * Math.PI * 2; }
    C.tubes.forEach(({ m, i }) => { const q = C.together ? e : Math.min(1, Math.max(0, e * n - i)); m.geometry.setDrawRange(0, Math.floor(m.geometry.index.count * q / 6) * 6); });
    const ci = Math.min(n - 1, Math.floor(e * n)), tip = curves[ci].getPoint(Math.min(1, e * n - ci));
    if (Math.random() < 0.35 / L) { spawn(tip, st.fx[1], 0.4, 1.5, rnd(2)); for (let i = 0; i < 3; i++) mote(st, tip.clone(), rnd(4).setY(1 + Math.random() * 2), 0.7); }  // as many sparks however long the strike
    C.dragons.forEach((h, i) => {  // each dragon's head rides the front of its path (the tube is drawn by length, so ...At)
      const q = C.together ? e : Math.min(1, Math.max(0.001, e * n - i));
      h.visible = q < 1; h.position.copy(curves[i].getPointAt(q)); h.lookAt(h.position.clone().add(curves[i].getTangentAt(q)));
    });
    glow.position.copy(tip); glow.intensity = 45; C.aura.forEach((m) => { m.material.opacity = 0; });
    const rainbow = tech.shape === "afterimage";  // Fake Rainbow and Solar Heat Haze leave more copies, in every colour
    if (Math.random() < (rainbow ? 0.4 : 0.2)) ghost(rainbow ? new THREE.Color().setHSL(Math.random(), 1, 0.4) : new THREE.Color(st.fx[Math.floor(Math.random() * 2)]).multiplyScalar(0.6));
    animLegs(W.hero.legs, 0, 1.0);
  } else if (!C.hit) { C.hit = true; impact(); C.dragons.forEach((h) => { h.visible = false; }); glow.position.copy(C.d).setY(C.d.y + 1.5); glow.intensity = C.miss ? 10 : 70; }
  if (C.hit) glow.intensity = Math.max(0, glow.intensity - rdt * 70);
  if (t > B + L + 0.35) S.ts = Math.min(1, S.ts + rdt * 2.2);
  if (C.final) tickFinal(t - B - L, rdt);
  if (t > B + L + 0.55) C.tubes.forEach(({ m }) => { m.material.opacity = Math.max(0, m.material.opacity - rdt * 0.6); });
  if (C.av) avatar(t, rdt);
}

/**
 * The Final Form's avatar state, on top of tickTech: she rises white-hot as the world goes dark, rings of water, fire
 * and love turn around her, motes spiral in and a sphere of light grows; at the strike it all bursts, she climbs while
 * the dragons coil, then dives through; after the blow time holds, petals fall, she floats down and the light comes back.
 * Args: t: seconds since she began. ex: 5.2. rdt: real seconds. ex: 0.016
 */
function avatar(t, rdt) {
  const { B, L, av } = C, H = B + L, sm = THREE.MathUtils.smoothstep;
  const p = Math.min(sm(t, 0, 3), 1 - sm(t, H + 1, H + 3.4));  // her power: up as she rises, down after the blow
  const charge = sm(t, 1.5, B), out = sm(t, B, B + 0.6);  // the gathering, then its burst as the strike starts
  shine(p);
  S.lift = AVATAR.lift * p + Math.sin(t * 2) * 0.05 * p;  // she hovers, bobbing
  if (t < B) C.focus.lerpVectors(C.d, W.pos, 0.5);  // both of them in the shot while she rises
  else if (!C.hit) {  // the strike: she climbs while the dragons coil, then dives past the demon with them
    const dive = sm(t, H - 0.5, H);
    W.pos.lerpVectors(C.p0, C.e, dive); S.lift += 1.8 * (sm(t, B, H - 0.5) - dive);
    if (t - rdt < B) S.shake = 0.5;
    if (Math.random() < 0.15) ghost(new THREE.Color(AURA[Math.floor(Math.random() * 4)]).multiplyScalar(0.6));  // more afterimages, pink and gold too
    C.dragons.forEach((h) => { if (Math.random() < 0.3) mote(C.st, h.position.clone(), rnd(3), 0.7); });
  } else {  // after the blow: time holds, then comes back; the light fades; petals and sparks drift down
    S.ts = 0.06 + 0.94 * sm(t, H + 0.9, H + 2.2);
    glow.intensity = 150 * (1 - sm(t, H, H + 1.6));
    if (t > H + 1 && t < H + 3.2 && Math.random() < 0.3) spawn(C.d.clone().add(new THREE.Vector3((Math.random() - .5) * 8, 3 + Math.random() * 3, (Math.random() - .5) * 8)), AURA[2 + Math.floor(Math.random() * 2)], 3, 0.3, new THREE.Vector3(0.4, -0.7, 0.2));
  }
  const chest = W.pos.clone().setY(W.pos.y + S.lift + 0.9);
  if (!C.hit) { glow.position.copy(chest); glow.intensity = (25 + 60 * charge) * (0.85 + 0.15 * Math.sin(t * 20)); }  // she is the light
  av.rings.forEach((m, i) => {  // gyroscope rings, tilted apart, faster as she gathers; they fly out at the strike
    m.position.copy(chest); m.scale.setScalar((1.1 + 0.35 * i) * (0.4 + 0.6 * p) * (1 + 3 * out));
    m.rotation.set(0.9 + i * 0.7, i * 2.1, t * (1.5 + 2.5 * charge) * (i % 2 ? -1 : 1)); m.material.opacity = 0.9 * p * (1 - out);
  });
  av.orb.position.copy(chest); av.orb.scale.setScalar((0.4 + 1.4 * charge) * (1 + 0.04 * Math.sin(t * 9)) * (1 + 3 * out));
  sphereMat.uniforms.power.value = charge * (1 - out);
  av.pulses.forEach((m, i) => {  // rings of light run out over the ground under her
    const u = (t * 0.7 + i / 2) % 1;
    m.position.copy(W.pos).setY(W.pos.y + 0.07); m.scale.setScalar(0.5 + 3.5 * u); m.material.opacity = (1 - u) * p * (1 - out);
  });
  if (out < 1) {  // motes spiral in from 3.4 m, water one way and fire the other, and vanish into her
    for (let i = 0; i < 160; i++) {
      const u = (t * 0.35 + i * 0.618) % 1, a = i * 2.4 + u * 8 * (i % 2 ? 1 : -1), r = 0.2 + 3.2 * (1 - u) ** 2;
      spot.position.set(chest.x + Math.cos(a) * r, chest.y + ((i % 9) - 4) * 0.3 * (1 - u), chest.z + Math.sin(a) * r);
      spot.scale.setScalar(0.8 * charge * (1 - out) * Math.sin(Math.PI * u)); spot.updateMatrix(); av.motes.setMatrixAt(i, spot.matrix);
    }
    av.motes.instanceMatrix.needsUpdate = true;
  } else av.motes.visible = false;
}

/** The short flash of a hit (POC #flash): white, or her element's colour. Args: el: ex: "water" */
function flash(el = "") { const f = $("flash"); f.className = el; void f.offsetWidth; f.classList.add("go"); }

/** A line in a small bubble over her or a demon, for 2.2 s. Args: text: ex: "Dodged!". on: the Object3D it floats over. */
function bubble(text, on) { bubbleOn = on; $("bubble").textContent = text; $("bubble").classList.remove("hidden"); bubbleT = 2.2; }
function placeBubble() {
  const p = bubbleOn.getWorldPosition(new THREE.Vector3()).setY(bubbleOn.position.y + 2.6).project(W.camera);
  $("bubble").style.left = ((p.x + 1) / 2 * innerWidth) + "px"; $("bubble").style.top = ((1 - p.y) / 2 * innerHeight) + "px";
}

/**
 * One particle: a fading sphere that grows and drifts.
 * Args: p: where. ex: Vector3. color: ex: "#7fd3f5". life: seconds. ex: 0.6. grow: extra scale at the end. ex: 2. vel: metres per second.
 * Returns: the particle; set its g (m/s², down) to make it fall. ex: { m, life, vel, g: 9 }
 */
export function spawn(p, color, life, grow, vel = null) {
  const m = new THREE.Mesh(fxGeo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85 }));
  const f = { m, life, max: life, grow, vel: vel || new THREE.Vector3() };
  m.position.copy(p); W.scene.add(m); fx.push(f); return f;
}
function tickFx(dt) {
  for (let i = fx.length - 1; i >= 0; i--) {
    const f = fx[i]; f.life -= dt; const k = Math.max(0, f.life / f.max);
    if (f.m.material?.transparent) f.m.material.opacity = k * 0.85;
    if (f.g) f.vel.y -= f.g * dt;
    f.m.scale.setScalar((f.base || 1) * (1 + (1 - k) * f.grow)); f.m.position.addScaledVector(f.vel, dt);
    if (f.life <= 0) { W.scene.remove(f.m); fx.splice(i, 1); }
  }
}

export const rnd = (s) => new THREE.Vector3((Math.random() - .5) * s, Math.random() * s, (Math.random() - .5) * s);

/**
 * Swing legs: even entries one way, odd the other, so a group's bodies all walk. Args: legs: ex: [legL, legR]. t: phase. amt: radians.
 */
export function animLegs(legs, t, amt) { legs.forEach((l, i) => { if (l) l.rotation.x = (i % 2 ? -1 : 1) * Math.sin(t) * amt; }); }

/** The floor height at a point, or null off the walkable map (the POC's ground). Args: x, z in metres. ex: (0, 3) → 0 */
function ground(x, z) { return W.walkable(x, z) ? W.heightAt(x, z) : null; }

// push her a short way, sliding along walls (POC step)
function step(from, dir, dist) {
  const nx = from.x + dir.x * dist, nz = from.z + dir.z * dist;
  if (ground(nx, nz) !== null) { from.x = nx; from.z = nz; } else if (ground(nx, from.z) !== null) from.x = nx; else if (ground(from.x, nz) !== null) from.z = nz;
}
