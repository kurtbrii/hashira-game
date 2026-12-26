/**
 * The story runtime: plays one world's script on top of the walking world. It runs the talk box, the beats and their
 * steps, the story circles, the demons, hearts, photos, Brii, the flash and the dark, and saves progress per chapter.
 *
 * Without it the worlds can only walk: the talks, fights and cutscenes lived only in the POC (school/game/index.html).
 * They are copied here (and into fight.js) so every world plays its chapter's script from story/chapters/.
 *
 * Called from: worlds/<world>/index.html → runWorld → startStory; play.js startLoop → story.update, story.camera;
 *              a tap → story.tap
 */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import demons from "../../characters/demons/index.js";
import { loadBrii, makeBriiFollower } from "../../characters/brii.js";
import { WALK } from "../../characters/hero.js";
import { dress } from "../../characters/outfit.js";
import { preloadReel, cutReel, closeReel } from "./reel.js";
import { music, sfx, callOut } from "./sound.js";
import { deriveKey, open as unseal, b64 } from "./lock.js";
import { initFight, startFight, tickFight, playTechnique, run, spawn, rnd, animLegs, S, F, C } from "./fight.js";

const $ = (id) => document.getElementById(id);
const ROOT = new URL("../../", import.meta.url);  // story paths are from the repo root
const START = Date.now();
let photoKey = null;  // opens the locked photos; set by unlock before the story starts
const shots = new Map();  // a photo's path → the promise of its unlocked image URL

/**
 * A real photo, unlocked: fetch its scrambled .enc file (fresh once a page), open it with the key, and hand back a URL
 * the page can show. Args: path: ex: "story/photos/ending/03.jpg". Returns: ex: Promise<"blob:…">
 */
function photo(path) {
  if (!shots.has(path)) shots.set(path, fetch(`${new URL(path, ROOT).href}.enc?${START}`).then((r) => r.arrayBuffer())
    .then((b) => unseal(photoKey, new Uint8Array(b))).then((jpg) => URL.createObjectURL(new Blob([jpg], { type: "image/jpeg" }))));
  return shots.get(path);
}

/**
 * Before the story starts, ask for the password once per device: the key it makes opens the photos. A remembered key
 * is tested first, so a new password asks again. Returns: the AES-GCM key.
 */
async function unlock() {
  const lock = await getJson(new URL("story/photos/lock.json", ROOT)), salt = b64.from(lock.salt), check = b64.from(lock.check);
  const works = (k) => unseal(k, check).then(() => true, () => false);
  const saved = localStorage.getItem("hashira-key");
  if (saved) { const k = await crypto.subtle.importKey("raw", b64.from(saved), "AES-GCM", true, ["decrypt"]); if (await works(k)) return k; }
  $("lock").classList.remove("hidden"); $("lockPass").focus();
  return new Promise((done) => { $("lockForm").onsubmit = async (e) => {
    e.preventDefault(); $("lockWrong").classList.add("hidden");
    const k = await deriveKey($("lockPass").value, salt);
    if (!(await works(k))) return $("lockWrong").classList.remove("hidden");
    localStorage.setItem("hashira-key", b64.to(new Uint8Array(await crypto.subtle.exportKey("raw", k))));  // this device only: no more asking
    $("lock").classList.add("hidden"); done(k);
  }; });
}
const COLORS = { j: "#8a5a3b", brii: "#3d6fa8" };  // the POC's hero and me name tags
// learned forms live outside the chapter's progress: nextChapter clears that, and sessionStorage ends with the tab
const FORMS = "hashira:forms";
const MODELS = {};  // demon slug → its loaded model, so 23 demons of two kinds load two files
// what a form does, by its POC shape, for the new-skills card (the card never shows the full title)
const SHAPE_TEXT = {
  arc: "One sweeping slash at the demon's neck.", wheel: "A full vertical wheel of a slash.", weave: "A flowing slash that weaves side to side.",
  multi: "Several slashes, one after another.", spiral: "A slash that twists in a spiral.", thrust: "A straight thrust. Only a thrust cuts through Crimson Mist.",
  ring: "A calm ring of water around her, then a slash.", dragon: "A dragon coils up around the demon.", afterimage: "A slash that leaves afterimages behind.",
};
const heartShape = new THREE.Shape();
heartShape.moveTo(0, -0.35); heartShape.bezierCurveTo(-0.55, 0.05, -0.35, 0.5, 0, 0.25); heartShape.bezierCurveTo(0.35, 0.5, 0.55, 0.05, 0, -0.35);
const heartGeo = new THREE.ExtrudeGeometry(heartShape, { depth: 0.12, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 }).center();
const heartMat = new THREE.MeshStandardMaterial({ color: "#e8576a", emissive: "#e8576a", emissiveIntensity: 0.6, roughness: 0.4 });

let W, pos, name, script, chapter, game, key, done, learned, foes, hearts, brii, briiState, lights;
let beams = [], shot = null;  // the bay's light show; the camera shot a `look` step holds
let dusk = null, sunk = 0;  // what the sunset colours; how far the sun is down, 0 to 1
let sepia = false;  // a `sepia` step keeps the whole world sepia (the opening's flashback), not only during cards
let arrow, spot;  // the red guide: an arrow beside her and a ring at the place it points to
const was = new THREE.Vector3();  // where she stood last frame, for her footsteps
let walked = 0, twinkle = 0;  // metres since her last footstep; seconds to a near heart's next twinkle
let beat = null, busy = false, pending = null, card = null, line = null, typing = null, white = null, memoT = 0, t = 0;

/**
 * Load the world's script and everything it needs, put the story on the page, and play it.
 * Args: url: the script. ex: URL(".../story/chapters/01-school/scihigh-canteen.json")
 *       world: the running world. ex: { stage, hero, mover, grid, findPath, layout, doors, walkable, heightAt }
 * Returns: the hooks the engine calls. ex: { timeScale: 1, shake: 0, tap(ray) → true when the story took the tap, update(rdt, dt), camera() → { focus, zoom } | null }
 */
export async function startStory(url, world) {
  W = world; pos = world.mover.pos; name = url.pathname.split("/").pop().replace(".json", "");
  music("explore");  // every world walks to this until a `music` step changes it
  await addPage();
  photoKey = await unlock();
  [script, chapter, game] = await Promise.all([url, new URL("chapter.json", url), new URL("story/game.json", ROOT)].map(getJson));
  loadProgress(url);
  foes = await Promise.all((script.foes ?? []).map(makeFoe));
  hearts = makeHearts();
  const red = new THREE.MeshBasicMaterial({ color: "#ff2f45" });
  arrow = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.4, 4).rotateX(Math.PI / 2).scale(1, 0.3, 1), red);  // its tip points to +z
  spot = new THREE.Mesh(new THREE.RingGeometry(1.5, 2, 40).rotateX(-Math.PI / 2), red);
  W.stage.scene.add(arrow, spot);
  brii = makeBriiFollower(await loadBrii(W.stage.scene), W, [pos.x + 1.2, pos.z]);
  const past = script.beats.filter((b) => has(`${name}/${b.id}`)).flatMap((b) => b.steps);  // what the finished beats left behind, for a reload
  setBrii(past.findLast((s) => s.brii)?.brii ?? script.brii ?? "follow");
  const lit = past.find((s) => s.lights);
  if (lit) addBeams(lit.lights);  // the light show is still on after a reload
  lights = [W.stage.scene.children.find((o) => o.isHemisphereLight), W.stage.sun];
  lights.forEach((l) => { l.userData.base = l.intensity; });
  const low = past.findLast((s) => s.sunset);
  if (low) setDusk(low.sunset);
  initFight({ scene: W.stage.scene, camera: W.stage.camera, hero: W.hero, pos, heightAt: W.heightAt, walkable: W.walkable, foes,
    say, runSteps, blind, forms, finalForm: game.finalForm, shed });
  $("talk").onclick = () => tap();  // through tap(), so a movie eats it too
  $("photo").onclick = photoTap;
  addEventListener("keydown", spaceTap);
  refreshDoors();
  const reels = script.beats.filter((b) => !has(`${name}/${b.id}`)).flatMap((b) => b.steps).flatMap((s) => (s.reel ? [s.reel] : []));
  if (reels.length) preloadReel(reels);
  const story = { get timeScale() { return S.ts; }, get shake() { return S.shake; }, tap, update, camera };
  if (location.search.includes("test")) {
    window.__story = { ready: true, get state() { return state(); }, get busy() { return busy; }, progress: done,
      get forms() { return forms().map((f) => f.id); }, foes, k: brii, tap };
  }
  return story;
}

/** Add the story's fonts, style and DOM (talk box, banners, cards, the fight bar) to the page; waits for the style. */
async function addPage() {
  document.head.insertAdjacentHTML("beforeend", '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shojumaru&family=Yuji+Syuku&display=swap">');
  // ?<time>: always the current file, even from a server that lets the browser keep old copies (python3 -m http.server)
  const css = Object.assign(document.createElement("link"), { rel: "stylesheet", href: new URL(`./story.css?${Date.now()}`, import.meta.url).href });
  document.head.append(css);
  document.body.insertAdjacentHTML("beforeend", `<div id="story">
<div id="bubble" class="hidden"></div>
<div id="memo" class="hidden"><b>A memory</b><span id="memotext"></span></div>
<div id="talk" class="hidden"><span id="who"></span><div id="line"></div><div id="choices"></div><div id="next">Tap to continue ▸</div></div>
<div class="lb" id="lbT"></div><div class="lb" id="lbB"></div><div id="banner"></div><div id="bannerEn"></div>
<div id="memcard"></div><div id="shout"></div>
<div id="fight" class="hidden"><div id="fbar"><b id="fname"></b><span id="fround"></span></div><div id="moves" class="hidden"></div></div>
<div id="flash"></div><div id="blind"></div>
<div id="lock" class="hidden"><form id="lockForm"><p>Enter password</p><input id="lockPass" type="password" autocomplete="current-password"><button>Unlock</button><p id="lockWrong" class="hidden">Wrong password</p></form></div>
<div id="begin" class="hidden"><button id="beginGo">Begin</button><p>Sound on</p></div>
<div class="card hidden" id="learn"><h2>You learned new skills!</h2><div id="learnForms"></div><p id="learnInfo"></p><button id="learnClose">Close</button></div>
<div id="album" class="hidden"><button id="albumPrev" aria-label="Previous photo">◀</button><div id="albumCard"><img id="albumImg" alt="A photo"><p id="albumN"></p></div><button id="albumNext" aria-label="Next photo">▶</button><button id="albumDone">Finished Looking</button></div>
<div id="photo" class="hidden"><div id="polaroid"><div class="front"><img id="photoImg" alt="A photo"></div><div class="back"><p id="photoBack"></p></div></div></div>
<div class="card hidden" id="end"><h2 id="endTitle"></h2><p id="endmsg"></p><button id="again">Play again</button></div>
</div>`);
  await new Promise((ok, fail) => { css.onload = ok; css.onerror = () => fail(new Error("story.css did not load")); });
}

/** Fetch one JSON file. Args: url. ex: URL(".../chapter.json"). Raises: Error: not found. ex: "chapter.json 404" */
async function getJson(url) {
  const r = await fetch(url, { cache: "no-cache" });  // always ask the server: a stale script next to a new layout breaks the story
  if (!r.ok) throw new Error(url.pathname.split("/").pop() + " " + r.status);
  return r.json();
}

/**
 * Read this chapter's beats from sessionStorage (it lasts while the tab is open) and her learned forms from localStorage
 * (they stay across tabs and chapters). ?fresh clears both; ?done=a/b,c/d adds beats.
 * Args: url: the script, whose folder names the chapter. ex: URL(".../chapters/01-school/scihigh.json") → key "hashira:01-school"
 */
function loadProgress(url) {
  key = "hashira:" + url.pathname.split("/").at(-2);
  const q = new URLSearchParams(location.search);
  if (q.has("fresh")) { sessionStorage.removeItem(key); localStorage.removeItem(FORMS); }
  const saved = JSON.parse(sessionStorage.getItem(key) ?? '{ "done": [] }');
  done = new Set([...saved.done, ...(q.get("done")?.split(",").filter(Boolean) ?? [])]);
  learned = [...new Set([...JSON.parse(localStorage.getItem(FORMS) ?? "[]"), ...(saved.forms ?? [])])];
  save();
}
const has = (id) => done.has(id);
function save() { sessionStorage.setItem(key, JSON.stringify({ done: [...done] })); localStorage.setItem(FORMS, JSON.stringify(learned)); }

/** The forms she has now, in game.json order: the chapter's start forms plus every one learned. ex: [{ id: "water-surface-slash", ... }] */
function forms() { return game.forms.filter((f) => chapter.startForms.includes(f.id) || learned.includes(f.id)); }

/**
 * Place one script foe: its demon's model (loaded once per kind, then cloned), several bodies for a group, and where
 * the finished beats left it (spawned, jumped, won).
 * Args: spec: a script foe. ex: { id: "leftovers", demon: "leftover", at: [0, -0.9], count: 15, rush: true, hidden: true, rounds: [1, 1] }
 * Returns: the live foe: the demon's data with the script's keys on top. ex: { id, name, radius, view, pos: Vector3, obj, head, legs, alive, ... }
 */
async function makeFoe(spec) {
  const d = demons[spec.demon], src = await (MODELS[d.id] ??= loadModel(d.model));
  const n = spec.count ?? 1, cols = Math.round(Math.sqrt(n * 1.5)), rows = Math.ceil(n / cols);
  const bodies = [...Array(n)].map((_, j) => src.clone().translateX((j % cols - (cols - 1) / 2) * 1.2).translateZ((Math.floor(j / cols) - (rows - 1) / 2) * 1.2));
  const obj = n > 1 ? new THREE.Group().add(...bodies) : bodies[0];
  const steps = script.beats.filter((b) => has(`${name}/${b.id}`)).flatMap((b) => b.steps);
  const to = steps.findLast((s) => s.jump === spec.id)?.to ?? spec.at;
  const legs = [];
  obj.traverse((o) => { if (o.name === "legL" || o.name === "legR") legs.push(o); });
  const f = { ...d, ...spec, obj, legs, head: obj.getObjectByName("head"), pos: new THREE.Vector3(to[0], W.heightAt(...to), to[1]),
    off: new THREE.Vector3(), shake: 0, armed: true, route: [], replan: 0, rounds: spec.rounds ?? d.rounds,
    hello: saidBy(spec.id, d.hello) ? null : d.hello,
    alive: !has(`${name}/won:${spec.id}`) && (!spec.hidden || steps.some((s) => s.spawn === spec.id)) };
  f.views = n > 1 ? bodies.map((b) => ({ obj: b, head: b.getObjectByName("head"), pos: b.position })) : [f];  // one per body, for the idle animation
  obj.visible = f.alive;
  W.stage.scene.add(obj);
  return f;
}

/** Load a demon model once; the foes clone it. Args: url: ex: ".../chalk.json". Returns: its scene with shadows on. */
async function loadModel(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(url.split("/").pop() + " " + r.status);
  const model = (await new GLTFLoader().parseAsync(await r.text(), "")).scene;
  model.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return model;
}

/** True when a beat of this script already says this foe's line, so its fight does not say it again. ex: ("leftovers", "Fresh snacks...") → true */
function saidBy(id, text) { return script.beats.some((b) => b.steps.some((s) => s.who === id && s.text === text)); }

/** The script's hearts not picked up yet, each a floating red heart. Returns: ex: [{ at: [-3, 30], text, id: "scihigh/heart:0", m: Mesh }] */
function makeHearts() {
  return (script.hearts ?? []).map((h, i) => ({ ...h, id: `${name}/heart:${i}` })).filter((h) => !has(h.id)).map((h) => {
    const m = new THREE.Mesh(heartGeo, heartMat);
    m.castShadow = true; m.position.set(h.at[0], 0, h.at[1]); W.stage.scene.add(m);
    return { ...h, m, y: W.heightAt(...h.at) };
  });
}

/**
 * Show each story circle only while its place is open (after its beats, until its own end), and the Exit ring only
 * once every beat of this world is done. A hidden ring opens nothing (play.js skips it).
 */
function refreshDoors() {
  for (const c of script.circles ?? []) {
    const b = W.layout.buildings.find((b) => b.id === c.door);
    const door = W.doors.find((d) => d.x === b.door[0] && d.z === b.door[1]);
    if (door) door.ring.visible = (c.after ?? []).every(has) && !(c.until && has(c.until));
  }
  const exit = W.doors.find((d) => d.name === "Exit");
  if (exit) exit.ring.visible = script.beats.every((b) => has(`${name}/${b.id}`));
}

/**
 * A tap: moves a line on, turns or closes a photo, is eaten while a beat, fight or card runs, or sends her to the heart
 * under it. The heart floats 1 m up, so without the heart check the tap would land on the ground 1.6 m behind it.
 * Args: ray: the tap's camera ray; none for the space bar. ex: Ray { origin, direction }
 * Returns: true when the story took the tap, so the world does not pick a target. ex: false
 */
function tap(ray) {
  if (movie()) return true;  // a movie plays by itself
  if (talking()) { advance(); return true; }
  if (card) { photoTap(); return true; }
  if (busy) return true;
  const h = ray && hearts.find((h) => ray.distanceToPoint(h.m.position) < 0.8);  // the heart is about 0.7 m wide, plus room for a finger
  if (h) W.mover.goTo(W.findPath(W.grid, pos, { x: h.at[0], z: h.at[1] }));
  return !!h;
}

/**
 * The space bar is a tap (as in the POC), and it closes the new-skills card. It never clicks the focused button:
 * without this, Space only did the browser's default, clicking whatever button still had focus, or nothing.
 * Args: e: a keydown. ex: KeyboardEvent { code: "Space", repeat: false }
 */
function spaceTap(e) {
  if (e.code !== "Space") return;
  e.preventDefault();
  if (e.repeat) return;  // a held key does not skip lines
  if (!$("learn").classList.contains("hidden")) $("learnClose").click(); else tap();
}

/**
 * Every frame: timed cinematics and particles, the white, Brii, the demons, hearts, the photo on the ground, and the
 * next beat when she is free.
 * Args: rdt: real seconds. ex: 0.016. dt: slowed seconds (slow motion in fights). ex: 0.003
 */
function update(rdt, dt) {
  t += dt;
  tickFight(rdt, dt);
  tickBlind(rdt);
  brii.update(dt, pos, W.hero.model.rotation.y);
  foes.forEach((f, i) => tickFoe(f, i, dt));
  tickHearts(dt);
  tickLoose(dt);
  tickPhoto(dt);
  footsteps(rdt);
  beams.forEach((m, i) => { m.rotation.z = Math.sin(t * 0.7 + i * 1.3) * 0.5; });
  if (!beat && !busy && !pending) nextBeat();
  tickGuide();
  if (S.shake > 0) S.shake -= rdt;
  if ((memoT -= dt) <= 0) $("memo").classList.add("hidden");
  const m = W.hero.model;  // the fight moves her by pos; lift and kneel come on top of the mover's height
  m.position.x = pos.x; m.position.z = pos.z; m.position.y += S.lift - (S.kneel ? 0.22 : 0);
  if (S.kneel) m.rotation.x = 0.3;
}

/** Her footsteps while she walks a route: one every 0.6 m, or a dash's rush and splash every 2 m. Args: rdt: real seconds. ex: 0.016 */
function footsteps(rdt) {
  const moved = Math.hypot(pos.x - was.x, pos.z - was.z), dash = moved > WALK * 1.5 * rdt;
  was.copy(pos);
  if (W.mover.target && (walked += moved) > (dash ? 2 : 0.6)) { walked = 0; sfx(dash ? "dash" : "step"); }
}

/** Where the camera looks: the strike close-up, a `look` step's shot, her close-up, the fight, or null for the player's view. ex: { focus: Vector3, zoom: 7.5 } */
function camera() {
  if (C.on) return { focus: C.focus, zoom: 0.8 * C.foe.view };
  if (shot) return shot;
  if (S.cam === "hero") return { focus: pos, zoom: 4.5 };
  if (F.foe) return { focus: pos.clone().lerp(F.foe.pos, 0.5), zoom: F.foe.view };
  return null;
}

/** What is happening, for ?test. ex: "walk" | "talk" | "fight" | "scene" | "photo" | "end" */
function state() {
  if (!$("end").classList.contains("hidden")) return "end";
  return card ? "photo" : talking() ? "talk" : F.foe ? "fight" : busy ? "scene" : "walk";
}

/** Start the first beat not done yet whose `after` beats are done and whose trigger matches now. */
function nextBeat() {
  const b = script.beats.find((b) => !has(`${name}/${b.id}`) && (b.after ?? []).every(has) && triggered(b.on));
  if (b) playBeat(b);
}

/** While she is free and a `guide` beat waits for her, a red arrow beside her points to its place, where a red ring pulses. */
function tickGuide() {
  const b = !busy && !pending && script.beats.find((b) => b.guide && !has(`${name}/${b.id}`) && (b.after ?? []).every(has));
  if (b && !arrow.visible) sfx("twinkle");  // the red guide appears
  arrow.visible = spot.visible = !!b;
  if (!b) return;
  const [x, z] = b.on.near, a = Math.atan2(x - pos.x, z - pos.z), out = 2 + Math.sin(t * 5) * 0.25;
  arrow.position.set(pos.x + Math.sin(a) * out, W.heightAt(pos.x, pos.z) + 0.5, pos.z + Math.cos(a) * out);
  arrow.rotation.y = a;
  spot.position.set(x, W.heightAt(x, z) + 0.12, z);
  spot.scale.setScalar(1 + Math.sin(t * 4) * 0.12);
}

/** Args: on: a beat's trigger. ex: "start" | { near: [0, 3], r: 3 } | { win: "chalk" }. Returns: true when it fires now. */
function triggered(on) {
  return on === "start" || (on.near && Math.hypot(pos.x - on.near[0], pos.z - on.near[1]) < (on.r ?? 3)) || (on.win && has(`${name}/won:${on.win}`));
}

/** Play one beat: she stops, its steps run, then it is saved as done and the circles update. Args: b: ex: { id: "gate", steps: [...] } */
function playBeat(b) {
  beat = b; busy = true; W.mover.goTo([]);
  runSteps(b.steps, () => { done.add(`${name}/${b.id}`); save(); beat = null; busy = false; shot = null; document.body.classList.remove("movie"); refreshDoors(); });
}

/**
 * Run steps in order; each STEPS handler calls go() when it is finished.
 * Args: steps: ex: [{ who: "j", text: "Shall we?" }, { spawn: "leftovers" }]. then: after the last step. ex: () => {}
 */
function runSteps(steps, then, i = 0) {
  if (i === steps.length) { document.body.classList.remove("memory"); return then(); }
  const s = steps[i], type = Object.keys(s).find((k) => STEPS[k]);
  document.body.classList.toggle("memory", type === "card" || sepia);  // flashback cards turn the world sepia
  STEPS[type](s, () => runSteps(steps, then, i + 1));
}

// one handler per step type (script-schema.md "Steps"): (step, go) => { ...; go() }
const STEPS = {
  who: (s, go) => say(s.who, s.text, go),
  choices: (s, go) => choose(s.choices, go),
  pose: (s, go) => { S.kneel = s.pose === "kneel"; S.cam = s.pose === "stand" ? "hero" : null; W.hero.model.rotation.x = 0; go(); },
  card: (s, go) => {  // a movie holds its cards longer, with slower fades (story.css)
    const [dur, off] = movie() ? [4.5, 3.4] : [2.6, 2.0];
    $("memcard").textContent = s.card; $("memcard").classList.add("on"); sfx("bell"); run(dur, (t) => { if (t > off) $("memcard").classList.remove("on"); }, go);
  },
  shout: (s, go) => { const el = $("shout"); el.textContent = s.shout; el.classList.remove("on"); void el.offsetWidth; el.classList.add("on"); S.shake = 0.5; sfx("boom"); callOut(s.shout); run(1.6, () => {}, go); },
  aura: (s, go) => { sfx("breath"); run(2.2, (t) => {  // water and fire spirals twist up around her
    for (const [ph, col] of [[0, ["#7fd3f5", "#e9fbff"]], [Math.PI, ["#ff8a3c", "#ffd27a"]]]) {
      const a = t * 9 + ph, r = 0.8 - t * 0.2;
      spawn(pos.clone().add(new THREE.Vector3(Math.cos(a) * r, 0.2 + (t * 1.4) % 2, Math.sin(a) * r)), col[Math.random() < .5 ? 0 : 1], 0.7, 0.8, new THREE.Vector3(0, 1.6, 0));
    }
  }, go); },
  spawn: (s, go) => emerge(foe(s.spawn), go),
  jump: (s, go) => jump(foe(s.jump), s.to, go),
  brii: (s, go) => { setBrii(s.brii); go(); },
  unlock: (s, go) => learn(s.unlock, go),
  photo: (s, go) => s.at ? dropPhoto(s, go) : showPhoto(s, go),
  collect: (s, go) => collect(s.collect, go),
  untie: (s, go) => { sfx("rope"); sfx("thud", 0.7); brii.untie(go); },  // he lands about 0.7 s after the snap
  lantern: (s, go) => skyLantern(s.lantern, s.at, go),
  sepia: (s, go) => { sepia = s.sepia; if (sepia) sfx("rewind"); go(); },
  movie: (s, go) => { document.body.classList.toggle("movie", s.movie); go(); },
  music: (s, go) => { music(s.music); go(); },
  begin: (s, go) => { $("begin").classList.remove("hidden"); $("beginGo").onclick = () => { $("begin").classList.add("hidden"); go(); }; },  // its click is the tap Chrome needs before any sound
  outfit: (s, go) => { dress(W.hero.model, "j", s.outfit); dress(brii.model, "brii", s.outfit); go(); },
  face: (s, go) => face(s.face, go),
  reel: (s, go) => (s.reel ? cutReel(s.reel) : closeReel()).then(go, (e) => { console.error("reel", e); go(); }),  // a shot that fails to load is skipped, never a stuck story
  walk: (s, go) => walkTo(s, go),
  world: (s, go) => { go(); busy = true; location.href = new URL(`worlds/${s.world}/`, ROOT).href; },  // go() first: the beat is saved as done before the page changes
  flash: (s, go) => flash(s, go),
  dark: (s, go) => dark(s.dark, go),
  sunset: (s, go) => { const from = sunk; run(4, (t) => setDusk(from + (s.sunset - from) * Math.min(1, t / 4)), go); },
  wait: (s, go) => run(s.wait, () => {}, go),
  fall: (s, go) => fall(foe(s.from), s.fall, go),
  sink: (s, go) => sink(foe(s.sink), s.to, go),
  technique: (s, go) => playTechnique(game.forms.find((f) => f.id === s.technique), foe(s.on), {}, go),
  lights: (s, go) => { addBeams(s.lights); go(); },
  look: (s, go) => { const [x, z] = s.look; shot = { focus: new THREE.Vector3(x, W.heightAt(x, z), z), zoom: s.zoom }; go(); },
  next: () => nextChapter(),
  end: (s) => endCard("Happy anniversary.", s.end),
};

const foe = (id) => foes.find((f) => f.id === id);

/**
 * J or Brii walks (or runs) to a spot by themselves; the step ends when they arrive. Her mover keeps running during
 * a beat, so she only needs a route. Args: s: ex: { walk: "brii", to: [-2, 2], run: true }. go: next step.
 */
function walkTo({ walk, to: [x, z], run = false }, go) {
  if (walk === "brii") return brii.walkTo([x, z], run, go);
  W.mover.goTo(W.findPath(W.grid, pos, { x, z }));
  const wait = () => (W.mover.target ? requestAnimationFrame(wait) : go());
  wait();
}
const talking = () => !$("talk").classList.contains("hidden");
const movie = () => document.body.classList.contains("movie");  // a `movie` step is on: no taps, lines go on by themselves

/**
 * J or Brii turns slowly, over 0.8 s, to face the other. Brii keeps the turn while he stands still (tied or after a walk);
 * she keeps it until she moves. Args: who: ex: "j" | "brii". go: next step.
 */
function face(who, go) {
  const [m, from, to] = who === "j" ? [W.hero.model, pos, brii.pos] : [brii.model, brii.pos, pos];
  const a = m.rotation.y, d = Math.atan2(to.x - from.x, to.z - from.z) - a, turn = Math.atan2(Math.sin(d), Math.cos(d));
  run(0.8, (t) => { const k = Math.min(1, t / 0.8); m.rotation.y = a + turn * k * k * (3 - 2 * k); }, go);
}

/**
 * One line in the talk box, typed out; the next tap shows it all, the one after goes on. In a movie it types slower
 * and goes on by itself after a hold that grows with the line (1.4 s + 30 ms a letter: about 3 s for a long line).
 * Args: who: a names key or a foe id. ex: "brii". text: ex: "IKR!". then: after the line. ex: () => go()
 */
function say(who, text, then) {
  const f = foe(who);
  $("who").textContent = f?.name ?? game.names[who]; $("who").style.background = f?.tag ?? COLORS[who] ?? "";
  $("choices").innerHTML = ""; $("next").classList.remove("hidden"); $("talk").classList.remove("hidden");
  line = { text, then };
  let n = 0; clearInterval(typing);
  const film = movie();
  typing = setInterval(() => {
    $("line").textContent = text.slice(0, ++n);
    if (n % 2) sfx(f ? "blipDemon" : who === "brii" ? "blipBrii" : "blipJ");
    if (n < text.length) return;
    clearInterval(typing); typing = null;
    if (film) setTimeout(advance, 1400 + text.length * 30);
  }, film ? 45 : 22);
}

function advance() {
  if (!line) return;  // choices wait for a button
  if (typing) { clearInterval(typing); typing = null; $("line").textContent = line.text; return; }
  const { then } = line; line = null; $("talk").classList.add("hidden"); then();
}

/**
 * Choice buttons: one plays another beat's steps, `attack` fights the beat's foe with her first form, `next` opens the next chapter.
 * Args: choices: ex: [{ label: "…", go: "talk" }, { attack: true }]. go: after the choice's steps or the won fight.
 */
function choose(choices, go) {
  line = null; clearInterval(typing); $("line").textContent = ""; $("next").classList.add("hidden");
  $("who").textContent = game.names.j; $("who").style.background = COLORS.j; $("choices").innerHTML = "";
  for (const c of choices) {
    const b = document.createElement("button");
    if (c.attack) { b.className = "atk"; b.textContent = forms()[0].name[1]; b.onclick = () => { $("talk").classList.add("hidden"); fight(foe(beat.foe), true, go); }; }
    else if (c.next) { b.textContent = c.label; b.onclick = () => { $("talk").classList.add("hidden"); nextChapter(); }; }
    else { b.textContent = c.label; b.onclick = () => { $("talk").classList.add("hidden"); runSteps(script.beats.find((x) => x.id === c.go).steps, go); }; }  // hidden: a beat that does not start with a line (collect, untie) must not leave the choice up to click again
    $("choices").append(b);
  }
  $("talk").classList.remove("hidden");
}

/**
 * One demon every frame: stand and bob (a crowd bounces), its idle animation, and, while she is free, face her, run at
 * her and open the fight when she is within its radius + 1.2 m (plus 1.2 m for a group, whose bodies stand around it).
 * Args: f: a live foe. i: its index, so the bobs are out of step. ex: 3. dt: seconds. ex: 0.016
 */
function tickFoe(f, i, dt) {
  if (!f.alive) return;
  if (!f.jumping) f.pos.y = W.heightAt(f.pos.x, f.pos.z);
  const crowd = f.fight === false && !f.hidden;  // the crowd bounces in place; a hidden one (the Shutter Demon) steps out and stands
  f.obj.position.copy(f.pos).add(f.off).y += crowd ? Math.abs(Math.sin(t * 6 + i)) * 0.25 : Math.abs(Math.sin(t * 2 + i)) * 0.04;
  if (f.shake > 0) { f.shake -= dt; f.obj.position.x += Math.sin(t * 70) * 0.08; }
  f.views.forEach((v) => f.animate?.(v, t, dt, { THREE, spawn }));
  if (beat || busy || pending) return;
  const d = Math.hypot(pos.x - f.pos.x, pos.z - f.pos.z), reach = f.radius + 1.2 + (f.count > 1 ? 1.2 : 0);
  if (d < 12) f.obj.rotation.y = Math.atan2(pos.x - f.pos.x, pos.z - f.pos.z);
  if (f.rush) rush(f, d, dt);
  if (d > reach + 1.3) f.armed = true;
  if (f.fight !== false && f.armed && d < reach && !has(`${name}/won:${f.id}`)) fight(f);  // a foe that fled still stands there
}

/**
 * Run at her along a route (re-planned every 0.5 s) at the demon's speed. A crowd stops 3 m from her.
 * Args: f: the foe. d: metres to her. ex: 6.2. dt: seconds. ex: 0.016
 */
function rush(f, d, dt) {
  if (f.fight === false && d < 3) return;
  if ((f.replan -= dt) <= 0) { f.route = W.findPath(W.grid, f.pos, pos); f.replan = 0.5; }
  const p = f.route[0];
  if (!p) return;
  const dx = p.x - f.pos.x, dz = p.z - f.pos.z, len = Math.hypot(dx, dz), go = Math.min(len, f.speed * dt);
  if (len > 1e-6) { f.pos.x += dx / len * go; f.pos.z += dz / len * go; }
  if (len <= f.speed * dt) f.route.shift();
  animLegs(f.legs, t * 10, 0.6);
  if ((f.stomp = (f.stomp ?? 0) - dt) <= 0) { f.stomp = 0.35; sfx("thump"); }
}

/**
 * Fight one foe: she stops, Brii steps back, the fight plays; after the win the story goes on.
 * Args: f: the foe. first: the opening tap picks her first form. ex: false. then: continues a beat (a choice's attack). ex: () => go()
 */
function fight(f, first = false, then = null) {
  busy = true; shot = null; W.mover.goTo([]); animLegs(f.legs, 0, 0);  // a fight from a choice must not keep the beat's `look` shot
  if (briiState === "follow") brii.fightStance(f.pos);  // a kidnapped, tied or hanging Brii stays as he is
  startFight(f, () => {
    done.add(`${name}/won:${f.id}`); save(); setBrii(briiState);
    if (then) then(); else busy = false;
  }, first);
}

/** A puff of particles, as when a demon lands from a jump. Args: p: ex: Vector3. color: ex: "#3a3040" */
function puff(p, color) { for (let i = 0; i < 16; i++) spawn(p.clone().add(rnd(1.4)).setY(p.y + 0.3 + Math.random()), color, 0.8, 2.5, rnd(2)); }

/**
 * A hidden foe comes: the ground shakes and black smoke as big as the foe rises 1.2 m behind its spot (1.6 s), then it
 * steps out of the smoke toward her (0.8 s) and stands at its `at`. Args: f: the foe. go: next step.
 */
function emerge(f, go) {
  const to = f.pos.clone(), back = to.clone().sub(pos).setY(0).normalize().multiplyScalar(1.2);
  f.obj.rotation.y = Math.atan2(pos.x - to.x, pos.z - to.z); S.shake = 2.4; sfx("rumble");
  const size = new THREE.Box3().setFromObject(f.obj).getSize(new THREE.Vector3());  // all bodies of a group
  run(2.4, (t) => {
    if (t < 1.9) for (let i = 0; i < 4; i++) {  // a puff lives 1.4 s, so the smoke is thickest when the foe shows at 1.6 s
      const p = new THREE.Vector3((Math.random() - 0.5) * size.x, Math.random() * size.y * 0.8, (Math.random() - 0.5) * size.z);
      spawn(p.add(to).add(back), Math.random() < 0.5 ? "#141016" : "#3a3040", 1.4, 3 + size.y * 1.5, new THREE.Vector3(0, 1.4, 0));
    }
    if (t < 1.6) return;
    const u = Math.min(1, (t - 1.6) / 0.8);
    f.alive = f.obj.visible = true; f.pos.copy(to).addScaledVector(back, 1 - u); animLegs(f.legs, t * 10, 0.6 * (1 - u));
  }, () => { f.alive = f.obj.visible = true; f.pos.copy(to); animLegs(f.legs, 0, 0); go(); });
}

/**
 * The foe leaps in an arc (0.8 s) to a new spot, and the ground shakes when it lands. Its `at` becomes `to`.
 * Args: f: the foe. to: [x, z]. ex: [-4, 6.2]. go: next step.
 */
function jump(f, [x, z], go) {
  const a = f.pos.clone(), b = new THREE.Vector3(x, W.heightAt(x, z), z);
  f.jumping = true; f.obj.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); sfx("whoosh");
  run(0.8, (t) => { const u = Math.min(1, t / 0.8); f.pos.lerpVectors(a, b, u).y += Math.sin(Math.PI * u) * 2.5; },
    () => { f.pos.copy(b); f.jumping = false; S.shake = 0.6; puff(b, "#d9d4c7"); go(); });
}

/**
 * Parts come off a foe: each one named `prefix…` drops, bounces (1.4 s) and breaks into sparks.
 * Args: f: the foe. prefix: ex: "bulb" → bulb1, bulb2, … go: next step.
 */
function fall(f, prefix, go) {
  const parts = []; sfx("thud");
  f.obj.traverse((o) => { if (o.name.startsWith(prefix)) parts.push({ o, v: rnd(3) }); });
  parts.forEach(({ o }) => W.stage.scene.attach(o));
  run(1.4, (_, rdt) => parts.forEach(({ o, v }) => {
    const floor = W.heightAt(o.position.x, o.position.z) + 0.07;  // 0.07: a bulb's radius
    v.y -= 9.8 * rdt; o.position.addScaledVector(v, rdt);
    if (o.position.y < floor) { o.position.y = floor; v.y *= -0.45; }
  }), () => {
    for (const { o } of parts) { for (let i = 0; i < 8; i++) spawn(o.position, "#ff4fd8", 0.6, 1, rnd(3)); W.stage.scene.remove(o); }
    go();
  });
}

/**
 * The foe topples over the ship's side in an arc (1.6 s), hits the river with a splash and is gone.
 * Args: f: the foe; its `flees` kept it whole. to: where it lands, [x, z] on the water. ex: [18.5, 14]. go: next step.
 */
function sink(f, [x, z], go) {
  const a = f.pos.clone(), sea = -1.1;  // details.js addSky puts the water at -1.1
  f.jumping = true; f.obj.rotation.y = Math.atan2(x - a.x, z - a.z); sfx("splash");
  run(1.6, (t) => {
    const u = Math.min(1, t / 1.6);
    f.lean = 1.2 * u;  // the demon's animate bends its neck by this
    f.pos.lerpVectors(a, new THREE.Vector3(x, a.y, z), u).y += Math.sin(Math.PI * u) * 2.5 - (a.y - sea + 4.5) * u ** 4;  // clears the rail, ends 4.5 m under water
  }, () => {
    f.alive = f.obj.visible = false; S.shake = 0.8;
    for (let i = 0; i < 40; i++) spawn(new THREE.Vector3(x, sea, z).add(rnd(3)), i % 2 ? "#bff0ff" : "#4aa8e8", 1.2, 3, rnd(8));
    go();
  });
}

/** The bay's light show: eight coloured beams that sweep the sky from a building's roof. Args: id: a layout building. ex: "sands" */
function addBeams(id) {
  const b = W.layout.buildings.find((b) => b.id === id), geo = new THREE.ConeGeometry(2.2, 48, 16, 1, true).rotateX(Math.PI).translate(0, 24, 0);  // the tip is on the roof
  beams = [...Array(8)].map((_, i) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: ["#b44cf5", "#2fa8ff", "#ff4fd8", "#8fe07a"][i % 4], transparent: true, opacity: 0.35,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    m.position.set(b.x + ((i + 0.5) / 8 - 0.5) * b.w, b.height, b.z);
    W.stage.scene.add(m);
    return m;
  });
}

/** Brii's state from a script value. Args: v: ex: "follow" | "gone" | { tied: [x, z] } | { hung: [x, z] } | { flop: [x, z] } */
function setBrii(v) {
  briiState = v;
  if (v === "follow") brii.follow(); else if (v === "gone") brii.gone(); else if (v.hung) brii.hung(v.hung); else if (v.flop) brii.flop(v.flop); else brii.tied(v.tied);
}

/**
 * Add forms and show the "You learned new skills!" card: one card per form (short name only); a click shows what it
 * does; Close goes on. Args: ids: ex: ["water-wheel", "flowing-dance"]. go: next step.
 */
function learn(ids, go) {
  learned.push(...ids.filter((id) => !learned.includes(id))); save(); sfx("chime");
  $("learnForms").innerHTML = ""; $("learnInfo").textContent = "Tap a skill to see it.";
  for (const id of ids) {
    const f = game.forms.find((x) => x.id === id), b = document.createElement("button");
    b.className = "move " + f.el; b.textContent = f.name[1];
    b.onclick = () => { $("learnInfo").textContent = `${f.name[1]}: a ${f.el} form. ${SHAPE_TEXT[f.shape]}${f.guard ? " It also dodges the demon's next attack." : ""}`; };
    $("learnForms").append(b);
  }
  $("learnClose").onclick = () => { $("learn").classList.add("hidden"); go(); };
  $("learn").classList.remove("hidden");
}

/**
 * A photo falls at `at`, rocking like a leaf (1.4 s), then floats and glows; she may walk again, and the step waits
 * until she walks into it. Args: s: ex: { photo: "story/photos/clues/by_the_bay.jpg", at: [2.6, -0.6], back: "Catch me, Hashira." }. go: next step.
 */
function dropPhoto(s, go) {
  const obj = polaroid(s.photo), [x, z] = s.at, y = W.heightAt(x, z);
  W.stage.scene.add(obj);
  run(1.4, (t) => leaf(obj, x, y, z, t), () => { busy = false; pending = { obj, x, z, y, go: () => { W.stage.scene.remove(obj); busy = true; showPhoto(s, go); } }; });
}

/** One step of a photo falling like a leaf: from 3.5 m to 0.8 m above the ground over 1.4 s. Args: obj: the polaroid. x, y, z: the ground spot. t: seconds. */
function leaf(obj, x, y, z, t) {
  const u = Math.min(1, t / 1.4);
  obj.position.set(x + Math.sin(t * 4) * 0.4 * (1 - u), y + 3.5 - 2.7 * u, z); obj.rotation.z = Math.sin(t * 6) * 0.5 * (1 - u);
}

let loose = [];  // the photos the fight knocked off the Shutter Demon's cloak: { obj, a, b, t, dur, arc, collect }
const CARDS = ["#fffdf6", "#c0392b", "#2e86c1", "#d4a017", "#5d8a3a"];  // the cloak's paper and card colours

/**
 * A hit breaks a piece of the Shutter Demon's armor: paper cards burst from its cloak, the cloak shrinks a step, and
 * one real photo flies out and lands near it, where it stays until the `collect` step.
 * Args: f: the foe, with `drops`. n: the hit, 1 for the first photo. ex: 3
 */
function shed(f, n) {
  const from = f.pos.clone().setY(f.pos.y + 3), obj = polaroid(f.drops[n - 1]);
  const spots = [...Array(8)].map(() => { const a = Math.random() * Math.PI * 2, r = 2.5 + Math.random() * 2; return [f.pos.x + Math.cos(a) * r, f.pos.z + Math.sin(a) * r]; });
  const [x, z] = spots.find((p) => W.walkable(...p)) ?? [f.pos.x, f.pos.z];
  obj.rotation.order = "YXZ"; obj.rotation.y = Math.PI / 4;  // its photo side to the camera
  W.stage.scene.add(obj);
  loose.push({ obj, a: from, b: new THREE.Vector3(x, W.heightAt(x, z) + 0.25, z), t: 0, dur: 1.2, arc: 1.5 });
  f.obj.getObjectByName("cloak")?.scale.setScalar(1 - 0.5 * n / f.drops.length);  // half its size once all are off
  for (let i = 0; i < 16; i++) spawn(from.clone().add(rnd(0.8)), CARDS[i % CARDS.length], 0.9, 1, rnd(4));
  sfx("paper"); sfx("shutter");
}

/** Fly each loose photo from a to b in an arc (waiting while t < 0): flying out it tips back onto the ground; flying to her it shrinks away. Args: dt: seconds. */
function tickLoose(dt) {
  for (const p of loose) {
    p.t += dt;
    const u = Math.min(1, Math.max(0, p.t / p.dur));
    p.obj.position.lerpVectors(p.a, p.b, u).y += Math.sin(Math.PI * u) * p.arc;
    if (p.collect) p.obj.scale.setScalar(1 - u); else p.obj.rotation.x = -1.1 * u;
  }
}

/**
 * She collects the photos the fight knocked off: they fly into her one after another, then the album shows them.
 * Args: id: the foe that dropped them. ex: "shutter". go: next step.
 */
function collect(id, go) {
  loose.forEach((p, i) => Object.assign(p, { a: p.obj.position.clone(), b: pos.clone().setY(pos.y + 1), t: -i * 0.12, dur: 0.6, arc: 0.6, collect: true }));
  sfx("whoosh");
  setTimeout(() => { loose.forEach((p) => W.stage.scene.remove(p.obj)); loose = []; album(foe(id).drops, go); }, (loose.length * 0.12 + 0.7) * 1000);
}

/**
 * The album: one polaroid at a time with "3 / 10" on its strip. ◀ ▶, the arrow keys or a swipe turn it, round from the
 * last photo to the first; only "Finished Looking" closes it. It covers the world, and the beat keeps the story busy, so
 * other taps do nothing. Args: paths: ex: ["story/photos/ending/01.jpg", …]. go: next step.
 */
function album(paths, go) {
  let i = 0, x0 = NaN;  // NaN: a press that started before the album opened is no swipe
  const turn = (d) => {
    const at = i = (i + d + paths.length) % paths.length;
    $("albumN").textContent = `${i + 1} / ${paths.length}`; $("albumImg").removeAttribute("src");
    photo(paths[i]).then((u) => { if (i === at) $("albumImg").src = u; });  // a fast turn must not show an older, slower photo
    $("albumCard").animate({ opacity: [0, 1], translate: [`${d * 40}px`, "0"] }, { duration: 300, easing: "ease-out" });
    if (d) sfx("paper");
  };
  const keys = (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && !e.repeat) turn(d); };
  $("albumPrev").onclick = () => turn(-1); $("albumNext").onclick = () => turn(1);
  $("album").onpointerdown = (e) => { x0 = e.clientX; };
  $("album").onpointerup = (e) => { if (Math.abs(e.clientX - x0) > 50) turn(e.clientX < x0 ? 1 : -1); };  // swipe left: the next photo
  $("albumDone").onclick = () => { $("album").classList.add("hidden"); removeEventListener("keydown", keys); go(); };
  addEventListener("keydown", keys);
  $("album").classList.remove("hidden"); turn(0); sfx("chime");
}

/**
 * A paper sky lantern with words on both sides rises from `at` into the night (7 s); the camera follows it. It stays in the sky.
 * Args: text: ex: "9 years. Many more.". at: [x, z]. ex: [-44, -50]. go: next step.
 */
function skyLantern(text, [x, z], go) {
  sfx("whoosh");
  const c = Object.assign(document.createElement("canvas"), { width: 1024, height: 512 }), g = c.getContext("2d");
  g.fillStyle = "#f6d28a"; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = "#a8322a"; g.font = '78px "Yuji Syuku", serif'; g.textAlign = "center";
  text.split(/(?<=\.) /).forEach((line, i) => [256, 768].forEach((cx) => g.fillText(line, cx, 220 + i * 110)));  // twice: half the way round each, so a side always faces the camera
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const paper = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.45, 1.4, 32, 1, true), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
  const lamp = new THREE.Group().add(paper, new THREE.PointLight("#ffb45a", 6, 8));
  const y = W.heightAt(x, z) + 1.2;
  lamp.position.set(x, y, z); W.stage.scene.add(lamp);
  shot = { focus: lamp.position, zoom: 14 };  // the shot holds the lantern's own position, so the camera follows it up
  run(7, (t) => { lamp.position.y = y + t * t * 0.35; lamp.position.x = x + Math.sin(t * 0.8) * 0.4; lamp.rotation.y = t * 0.3; }, go);
}

/** A polaroid in the world, big enough to see from the map view (0.8 × 0.96 m): white frame, the image on its front. Args: path: from the repo root. Returns: ex: Group */
function polaroid(path) {
  const frame = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.96), new THREE.MeshBasicMaterial({ color: "#fffdf6", side: THREE.DoubleSide }));
  const img = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.68), new THREE.MeshBasicMaterial({ color: "#2e211b" }));  // dark until the photo is unlocked
  photo(path).then((url) => new THREE.TextureLoader().load(url, (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    Object.assign(img.material, { map: tex, needsUpdate: true }).color.set("#ffffff");
  }));
  img.position.set(0, 0.08, 0.003);
  return new THREE.Group().add(frame, img);
}

/** The photo on the ground: it spins and glows pink like a heart; when she walks into it, it shows. */
function tickPhoto(dt) {
  if (!pending) return;
  const p = pending;
  p.obj.rotation.y += dt * 1.6; p.obj.position.y = p.y + 0.8 + Math.sin(t * 2) * 0.1;
  if (Math.random() < dt * 8) spawn(p.obj.position.clone().add(rnd(0.6)).setY(p.obj.position.y - 0.3 + Math.random() * 0.6), "#ff9fb0", 0.8, 1.5, new THREE.Vector3(0, 0.4, 0));
  if (!busy && Math.hypot(pos.x - p.x, pos.z - p.z) < 1.3) { pending = null; p.go(); }
}

/** Show a photo full size in its polaroid frame; a tap turns it to its back (when it has one), the next tap closes it. */
function showPhoto(s, go) {
  $("photoImg").removeAttribute("src"); photo(s.photo).then((u) => { $("photoImg").src = u; }); $("photoBack").textContent = s.back ?? ""; sfx("shutter");
  $("polaroid").classList.remove("flip"); $("photo").classList.remove("hidden");
  card = { back: !!s.back, go };
}

function photoTap() {
  if (!card) return;
  if (card.back && !$("polaroid").classList.contains("flip")) { sfx("paper"); return $("polaroid").classList.add("flip"); }
  const { go } = card; card = null; $("photo").classList.add("hidden"); go();
}

/**
 * The demon flash: the foe's third eye glows white (0.5 s), then the screen goes white for `flash` seconds and the
 * step goes on at once, so the next line shows on the white. The flash takes every demon in the world with it.
 * Args: s: ex: { flash: 2, from: "shutter" }. go: next step.
 */
function flash(s, go) {
  const whiteOut = () => { blind(s.flash); sfx("flash"); foes.forEach((f) => { f.alive = f.obj.visible = false; }); go(); };
  const eye = s.from && foe(s.from).obj.getObjectByName("eye3");
  if (!eye) return whiteOut();
  const lit = new THREE.MeshBasicMaterial({ color: "#ffffff" }), own = []; sfx("charge");
  eye.traverse((m) => { if (m.isMesh) { own.push([m, m.material]); m.material = lit; } });
  run(0.5, (t) => eye.scale.setScalar(1 + 0.8 * Math.min(1, t / 0.5)), () => { own.forEach(([m, mat]) => { m.material = mat; }); eye.scale.setScalar(1); whiteOut(); });
}

/**
 * Hold the screen white for `seconds`, and longer while a line is showing, then fade over 0.6 s. Demon arts call it
 * too (Chalk Dust). Args: seconds: ex: 2. done: after the fade. ex: () => {}
 */
function blind(seconds, done) {
  const el = $("blind"); el.style.transition = "none"; el.style.opacity = 1;
  white = { t: seconds, done };
}

function tickBlind(rdt) {
  if (!white || (white.t -= rdt) > 0 || talking()) return;
  const { done } = white; white = null;
  $("blind").style.transition = "opacity .6s"; $("blind").style.opacity = 0;
  setTimeout(() => done?.(), 600);
}

/** Lower the light to 30 % over 0.8 s, or bring it back. Args: on: ex: true. go: next step. */
function dark(on, go) {
  const from = lights.map((l) => l.intensity);
  run(0.8, (t) => lights.forEach((l, i) => { l.intensity = from[i] + (l.userData.base * (on ? 0.3 : 1) - from[i]) * Math.min(1, t / 0.8); }), go);
}

/**
 * Colour the day's light, sky and sea for a sunset. Shadows keep their direction.
 * Args: u: how far the sun is down, 0 = day, 1 = deep orange. ex: 0.5
 */
function setDusk(u) {
  const { scene, sun } = W.stage, sky = lights[0];
  dusk ??= [[sun.color, "#ff8a45"], [sky.color, "#ffb48a"], [sky.groundColor, "#7a5a78"], [scene.background, "#d9825a"], [scene.getObjectByName("sea").material.color, "#c9744f"]]
    .map(([color, low]) => ({ color, day: color.clone(), low: new THREE.Color(low) }));
  dusk.forEach(({ color, day, low }) => color.lerpColors(day, low, u));
  sunk = u;
}

/**
 * Hand over to the next chapter: clear this chapter's progress, then open its first world, or show "To be continued".
 */
function nextChapter() {
  sessionStorage.removeItem(key);
  if (chapter.next) location.href = new URL(`worlds/${chapter.next}/`, ROOT).href;
  else endCard("To be continued", "");
}

/** The ending card (POC #end). Args: title: ex: "To be continued". text: ex: "". "Play again" shows only with text. */
function endCard(title, text) {
  $("endTitle").textContent = title; $("endmsg").textContent = text; sfx("chime");
  $("again").classList.toggle("hidden", !text); $("again").onclick = () => { sessionStorage.removeItem(key); location.href = new URL(`worlds/${game.start}/?fresh`, ROOT).href; };  // the whole game again, from the opening
  $("end").classList.remove("hidden");
}

/** Hearts spin and bob; walking into one saves it as picked up and shows its photo until a tap, or the "A memory" card with its text for 5 s. */
function tickHearts(dt) {
  hearts.forEach((h, i) => { h.m.rotation.y += dt * 1.6; h.m.position.y = h.y + 1 + Math.sin(t * 2 + i) * 0.15; });
  if ((twinkle -= dt) <= 0 && hearts.some((h) => Math.hypot(h.at[0] - pos.x, h.at[1] - pos.z) < 8)) { twinkle = 1.8; sfx("twinkle"); }  // a heart close by calls her
  if (busy) return;
  const h = hearts.find((h) => Math.hypot(h.at[0] - pos.x, h.at[1] - pos.z) < 1.3);
  if (!h) return;
  hearts.splice(hearts.indexOf(h), 1); W.stage.scene.remove(h.m); done.add(h.id); save(); sfx("chime");
  for (let i = 0; i < 10; i++) spawn(h.m.position.clone(), "#ff9fb0", 0.8, 2, new THREE.Vector3(0, 1.5, 0));
  if (h.photo) { busy = true; W.mover.goTo([]); return showPhoto(h, () => { busy = false; }); }
  $("memotext").textContent = h.text; $("memo").classList.remove("hidden"); memoT = 5;
}
