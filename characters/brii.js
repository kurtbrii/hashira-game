/**
 * Brii, J's partner: loading his model and making him follow her, step back in fights, vanish, stand tied at a
 * spot, walk to a spot by himself, hang from a rope, fall off it when untied, or flop on a deck like a fish.
 *
 * The player controls only her; without this he would stand where he spawned. He never opens doors or starts fights:
 * only her mover does that, and this module never touches doors except to keep off their rings.
 *
 * API:
 *   const brii = await loadBrii(scene);                                     // { model, legs }, model at scale 1
 *   const follower = makeBriiFollower(brii, { grid, findPath, heightAt, doors }, [x, z]);
 *   follower.update(dt, herPos, herFacing);  // every frame; herFacing is her model's rotation.y
 *   follower.follow();                       // default: 1.5 m behind her, routes when more than 2.5 m away; dashes with spray when his route is over 5 m
 *   follower.fightStance(foePos);            // 3 m behind her, away from the demon, facing it
 *   follower.gone();                         // hidden (the flash takes him)
 *   follower.tied([x, z]);                   // stands still at the spot (the model has no arm pivots)
 *   follower.hung([x, z]);                   // hangs there on a rope: he swings, kicks and panics (OUTLINE.md "Hanging Brii")
 *   follower.untie(done);                  // from hung: the rope snaps, he falls on his face, stands up with his normal face, then done()
 *   follower.walkTo([x, z], run, done);      // walks (run: runs) there by himself, then stands still and calls done()
 *   follower.flop([x, z]);                   // lies there tied up and flops like a fish, with the panicked face
 *   follower.pos;                           // his position, a Vector3
 *
 * Called from: worlds/engine (engine-core task, not wired yet) → loadBrii, makeBriiFollower; frame loop → follower.update
 *              testsrv/brii-test.html (test page)
 */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { WALK, DASH, BREATH, routeLength, makeSpray } from "./hero.js";  // her walk and Water-Breathing dash rule, so he keeps up

const NEAR = 1.5, FAR = 2.5, FIGHT = 3;  // metres from her: where he stands, when he starts walking, where he waits in a fight
const CATCH_UP = 5;                  // he dashes on routes over 5 m: her dash opens that gap at once, her walk never does
const DOOR = 1.2;                  // the radius at which a stop opens a door (play.js goThroughDoor); he keeps out of it
const REPLAN = 0.5;                  // seconds between routes while she moves; A* on the school grid takes a few ms
const ROPE_TOP = 6.6, FEET = 2.2;    // metres above the floor: the rope's knot under the palm's leaves, and his feet
const ROPE_Z = -0.33;                // the rope goes up 0.33 m behind him, clear of his hair

/**
 * Move him every frame by mode: follow her, hold his place in a fight, swing on a rope (hung), flop, or nothing (gone, tied).
 * Args: brii: from loadBrii. ex: { model, legs }
 *       world: grid: from makeGrid. findPath: from path.js. heightAt: floor height. ex: (x, z) => 0
 *              doors: rings to keep off, from buildWorld. ex: [{ x: 32, z: 3.8 }]
 *       spawn: start [x, z] in metres. ex: [-41, 50]
 * Returns: the follower. ex: { pos: Vector3, update(dt, herPos, herFacing), follow(), fightStance(foePos), gone(), tied([x, z]), hung([x, z]), flop([x, z]) }
 */
export function makeBriiFollower(brii, { grid, findPath, heightAt = () => 0, doors = [] }, [x, z]) {
  const world = { grid, heightAt, doors };
  const pos = new THREE.Vector3(x, heightAt(x, z), z);
  const spray = makeSpray(brii.model.parent);  // the scene loadBrii put him in
  let mode = "follow", foe = null, route = [], timer = 0, t = 0, phase = "walk", breath = 0, untied = null, fast = false, arrive = null;
  const hanging = addHanging(brii.model);
  const show = (on) => {
    brii.model.visible = on; route = []; timer = 0; brii.model.rotation.x = brii.model.rotation.z = 0;
    const [rope, face] = hanging;
    rope.visible = face.visible = mode === "hung" || mode === "flop";
    rope.getObjectByName("line").visible = mode === "hung";  // flopping, he is tied up but hangs from nothing
  };
  return {
    pos,
    model: brii.model,  // for the story's `face` and `outfit` steps
    follow() { mode = "follow"; show(true); },
    fightStance(foePos) { mode = "fight"; foe = { x: foePos.x, z: foePos.z }; show(true); },
    gone() { mode = "gone"; show(false); },
    tied([tx, tz]) { mode = "tied"; show(true); pos.set(tx, heightAt(tx, tz), tz); },
    hung([hx, hz]) { mode = "hung"; show(true); pos.set(hx, heightAt(hx, hz), hz); brii.model.rotation.y = 0.66; },  // 0.66: he faces the camera
    untie(done) { mode = "untie"; hanging[0].visible = false; brii.model.rotation.z = 0; untied = { t: 0, done }; },
    walkTo([wx, wz], run, done) { mode = "walk"; show(true); route = findPath(grid, pos, { x: wx, z: wz }); fast = run; arrive = done; },
    flop([fx, fz]) { mode = "flop"; show(true); pos.set(fx, heightAt(fx, fz), fz); },
    update(dt, herPos, herFacing) {
      t += dt;
      timer -= dt;
      spray.update(dt);
      if (mode === "hung") return swingOnRope(brii, pos, t);
      if (mode === "flop") return flopOnDeck(brii, pos, t);
      if (mode === "untie") { if (fallOff(brii, pos, untied, dt, hanging[1])) { mode = "tied"; untied.done(); } return; }
      let look = foe;
      if (mode === "follow" || mode === "fight") {
        const goal = mode === "fight" ? fightGoal(pos, herPos, foe) : followGoal(pos, herPos, herFacing, world);
        if (goal && timer <= 0) { route = findPath(grid, pos, goal); timer = REPLAN; }
        if (mode === "follow") look = herPos;
      } else if (mode !== "walk") route = [];
      if (mode === "walk" || routeLength(pos, route) <= CATCH_UP) { phase = "walk"; breath = 0; }  // far behind: dash and breathe in turn, as she does
      else if ((breath -= dt) <= 0) { phase = phase === "dash" ? "rest" : "dash"; breath = BREATH[phase]; if (phase === "dash") spray.splash(pos); }
      const runs = mode === "walk" && fast;  // a story run: dash speed, no Water-Breathing spray
      const speed = runs ? DASH : { walk: WALK, dash: DASH, rest: 0 }[phase], moving = route.length > 0 && speed > 0;
      const dir = moving ? stepAlong(pos, route, speed * dt) : look ? { x: look.x - pos.x, z: look.z - pos.z } : null;
      if (dir && (dir.x || dir.z)) turnToward(brii.model, dir, dt);
      if (moving && phase === "dash") spray.trail(pos);
      pos.y = heightAt(pos.x, pos.z);
      const swing = moving ? Math.sin(t * (phase === "dash" || runs ? 22 : 12)) * 0.7 : 0;  // her walk and dash swing (hero.js)
      brii.model.position.set(pos.x, pos.y + Math.abs(swing) * 0.08, pos.z);
      if (brii.legs[0]) { brii.legs[0].rotation.x = swing; brii.legs[1].rotation.x = -swing; }
      if (mode === "walk" && !route.length) { mode = "tied"; arrive(); }
    },
  };
}

/**
 * Swing him on the rope and kick his legs. He turns around the rope's knot, not around his feet.
 * Args: brii: ex: { model, legs }. pos: the floor point under the knot. ex: Vector3(-37, 0, 15.3). t: seconds. ex: 12.3
 */
function swingOnRope({ model, legs }, pos, t) {
  model.rotation.z = Math.sin(t * 1.8) * 0.14;
  model.position.set(0, FEET - ROPE_TOP, -ROPE_Z).applyEuler(model.rotation).add(pos).y += ROPE_TOP;
  legs.forEach((l, i) => { l.rotation.x = Math.sin(t * 11 + i * Math.PI) * 0.8; });
}

/**
 * The rope has snapped: he drops 2.2 m, tips onto his face (0.5 s), lies there, then stands up (from 1.6 s) with his
 * normal face. Args: brii: ex: { model, legs }. pos: the floor under him. u: { t } seconds since the snap. dt: seconds. face: the panicked face.
 * Returns: true when he stands again (2.2 s). ex: false
 */
function fallOff({ model, legs }, pos, u, dt, face) {
  const t = (u.t += dt), drop = Math.min(1, t / 0.5), up = Math.min(1, Math.max(0, (t - 1.6) / 0.6));
  model.rotation.x = Math.PI / 2 * drop * (1 - up);  // he turns around his feet: flat on the ground at drop 1
  model.position.set(pos.x, pos.y + FEET * (1 - drop * drop) + 0.15 * drop * (1 - up), pos.z);
  legs.forEach((l, i) => { l.rotation.x = drop < 1 ? Math.sin(t * 11 + i * Math.PI) * 0.8 : 0; });
  face.visible = t < 1.6;
  return t >= 2.2;
}

/**
 * Flop him like a fish: he lies along x, hops, seesaws from head to feet, rolls face up and back, and kicks.
 * Args: brii: ex: { model, legs }. pos: the deck point under his middle. ex: Vector3(0, 0, -27.5). t: seconds. ex: 12.3
 */
function flopOnDeck({ model, legs }, pos, t) {
  const hop = Math.abs(Math.sin(t * 5));
  model.rotation.set(Math.sin(t * 2.5) * 0.9 - 0.6, 0, Math.PI / 2 + Math.sin(t * 10) * 0.3 * hop);
  model.position.set(0, -0.75, 0).applyEuler(model.rotation).add(pos).y += 0.35 + hop * 0.45;  // he turns around his middle, 0.75 m up
  legs.forEach((l, i) => { l.rotation.x = Math.sin(t * 11 + i * Math.PI) * 0.8; });
}

/**
 * Build what shows only while he hangs or flops: the rope around his chest and arms (never his neck), its line up to
 * the knot (only while he hangs), and the panicked face:
 * big round eyes with tiny pupils, a small open mouth and sweat drops. The user found the outline's red veins and teeth
 * ugly, so they are left out. The big shapes cover his normal face.
 * Args: model: his Group, whose `head` turns at the neck (1.02 m up).
 * Returns: the two groups, hidden. ex: [rope, face]
 */
function addHanging(model) {
  const rope = new THREE.Group(), face = new THREE.Group();
  const add = (group, geo, color, at) => {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.6 }));
    m.position.set(...at); group.add(m);
    return m;
  };
  const ball = (color, at, size) => add(face, new THREE.SphereGeometry(1, 24, 16).scale(...size), color, at);

  const long = ROPE_TOP - FEET - 0.8;  // from his chest (0.8 m up the model) to the knot
  for (const y of [0.72, 0.775, 0.83]) add(rope, new THREE.TorusGeometry(0.33, 0.028, 8, 28).rotateX(Math.PI / 2).scale(1, 1, 0.74), "#c9a36a", [0, y, 0]);
  add(rope, new THREE.CylinderGeometry(0.03, 0.03, long, 8), "#c9a36a", [0, 0.8 + long / 2, ROPE_Z]).name = "line";

  for (const side of [-1, 1]) {
    ball("#2a1e2a", [side * 0.1, 0.265, 0.247], [0.08, 0.09, 0.03]);  // the dark rim of the eye
    ball("#ffffff", [side * 0.1, 0.265, 0.252], [0.07, 0.08, 0.035]);
    ball("#2a1e2a", [side * 0.09, 0.265, 0.285], [0.018, 0.022, 0.008]);
    ball("#8fd0f5", [side * 0.235, 0.33, 0.17], [0.022, 0.036, 0.022]);  // sweat
  }
  ball("#9b4a45", [0, 0.152, 0.265], [0.058, 0.052, 0.04]);  // the open mouth, then its tongue
  ball("#f2a39a", [0, 0.128, 0.29], [0.034, 0.02, 0.016]);

  model.add(rope); model.getObjectByName("head").add(face);
  rope.visible = face.visible = false;
  return [rope, face];
}

/**
 * Where he should walk in follow mode, or null to stay. Out of her way first; then, when more than 2.5 m away,
 * to a free spot 1.5 m behind her.
 * Args: pos: his position. her: her position. facing: her rotation.y. ex: 0 (she faces +z)
 *       world: { grid, doors }
 * Returns: ex: { x: -40, z: 47.5 } or null
 */
function followGoal(pos, her, facing, world) {
  const f = { x: Math.sin(facing), z: Math.cos(facing) };
  const side = stepAside(pos, her, f, world);
  if (side) return side;
  return Math.hypot(her.x - pos.x, her.z - pos.z) > FAR ? spotNear(her, f, world) : null;
}

/**
 * A spot beside his current place when he stands in front of her on her line of walk (within 4 m ahead, 1 m to the side).
 * Args: pos: his position. her: her position. f: her facing as a unit vector. ex: { x: 0, z: 1 }. world: { grid, doors }
 * Returns: 1.5 m sideways, on the side he already leans to. ex: { x: -38.5, z: 52 } or null when he is not in the way
 */
function stepAside(pos, her, f, world) {
  const dx = pos.x - her.x, dz = pos.z - her.z;
  const ahead = dx * f.x + dz * f.z, across = dx * f.z - dz * f.x;
  if (ahead <= 0 || ahead > 4 || Math.abs(across) > 1) return null;
  const s = across >= 0 ? 1 : -1;
  for (const k of [s, -s]) {
    const p = { x: pos.x + f.z * k * NEAR, z: pos.z - f.x * k * NEAR };
    if (free(p, world)) return p;
  }
  return null;
}

/**
 * The first free spot around her at 1.5 m: behind, then behind-left/right, then beside her.
 * Free means walkable and off every door ring.
 * Args: her: her position. ex: { x: -40, z: 49 }. f: her facing as a unit vector. ex: { x: 0, z: 1 }. world: { grid, doors }
 * Returns: ex: { x: -40, z: 47.5 }; her own spot when nothing around her is free (findPath then picks the nearest free square)
 */
function spotNear(her, f, world) {
  for (const a of [Math.PI, Math.PI * 0.75, -Math.PI * 0.75, Math.PI / 2, -Math.PI / 2]) {
    const c = Math.cos(a), s = Math.sin(a);
    const p = { x: her.x + (f.x * c - f.z * s) * NEAR, z: her.z + (f.x * s + f.z * c) * NEAR };
    if (free(p, world)) return p;
  }
  return { x: her.x, z: her.z };
}

/**
 * True when he may stand at a point: on a walkable square and outside every door's 1.2 m ring.
 * Args: p: ex: { x: 32, z: 5.5 }. world: { grid, doors }
 * Returns: ex: true
 */
function free(p, { grid, doors }) {
  return grid.walkable(p.x, p.z) && !doors.some((d) => Math.hypot(d.x - p.x, d.z - p.z) < DOOR);
}

/**
 * Where he waits in a fight: 3 m behind her, on the far side from the demon; null once he is there.
 * Args: pos: his position. her: her position. ex: { x: 0, z: 0 }. foe: the demon's position. ex: { x: 0, z: 4 }
 * Returns: ex: { x: 0, z: -3 } or null
 */
function fightGoal(pos, her, foe) {
  const dx = her.x - foe.x, dz = her.z - foe.z, len = Math.hypot(dx, dz) || 1;
  const goal = { x: her.x + dx / len * FIGHT, z: her.z + dz / len * FIGHT };
  return Math.hypot(goal.x - pos.x, goal.z - pos.z) > 0.5 ? goal : null;
}

/**
 * Turn the model smoothly toward a ground direction, the way her mover turns (14 per second, shortest way round).
 * Args: model: his Group. dir: ex: { x: 0.6, z: 0.8 }. dt: seconds. ex: 0.016
 */
function turnToward(model, dir, dt) {
  const turn = Math.atan2(dir.x, dir.z) - model.rotation.y;
  model.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 14);
}

/**
 * Move him `dist` metres along the route, dropping each corner he reaches (same as hero.js stepAlong, which is private).
 * Args: pos: changed in place. route: corners, changed in place. ex: [{ x: 3, z: 4 }]. dist: metres this frame. ex: 0.08
 * Returns: his heading on the ground. ex: { x: 0.6, z: 0.8 }
 */
function stepAlong(pos, route, dist) {
  let dir = { x: 0, z: 0 };
  while (dist > 0 && route.length) {
    const p = route[0], dx = p.x - pos.x, dz = p.z - pos.z, seg = Math.hypot(dx, dz);
    if (seg > 1e-6) dir = { x: dx / seg, z: dz / seg };
    if (seg <= dist) { pos.x = p.x; pos.z = p.z; route.shift(); dist -= seg; }
    else { pos.x += dir.x * dist; pos.z += dir.z * dist; dist = 0; }
  }
  return dir;
}

/**
 * Load his model (characters/brii/brii.json, already in metres) and add it to the scene at scale 1.
 * Args: scene: the three.js scene.
 * Returns: the model and its two legs, for the walk swing. ex: { model: Group, legs: [legL, legR] }
 * Raises: Error: the file did not load. ex: "brii.json 404"
 */
export async function loadBrii(scene) {
  const r = await fetch(new URL("./brii/brii.json", import.meta.url));
  if (!r.ok) throw new Error("brii.json " + r.status);
  const model = (await new GLTFLoader().parseAsync(await r.text(), "")).scene;
  model.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  scene.add(model);
  return { model, legs: ["legL", "legR"].map((n) => model.getObjectByName(n)) };
}
