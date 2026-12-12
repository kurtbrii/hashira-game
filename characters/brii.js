/**
 * Brii, J's partner: loading his model and making him follow her, step back in fights, vanish, or stand tied at a spot.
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
 *   follower.pos;                            // his position, a Vector3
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

/**
 * Move him every frame by mode: follow her, hold his place in a fight, or nothing (gone, tied).
 * Args: brii: from loadBrii. ex: { model, legs }
 *       world: grid: from makeGrid. findPath: from path.js. heightAt: floor height. ex: (x, z) => 0
 *              doors: rings to keep off, from buildWorld. ex: [{ x: 32, z: 3.8 }]
 *       spawn: start [x, z] in metres. ex: [-41, 50]
 * Returns: the follower. ex: { pos: Vector3, update(dt, herPos, herFacing), follow(), fightStance(foePos), gone(), tied([x, z]) }
 */
export function makeBriiFollower(brii, { grid, findPath, heightAt = () => 0, doors = [] }, [x, z]) {
  const world = { grid, heightAt, doors };
  const pos = new THREE.Vector3(x, heightAt(x, z), z);
  const spray = makeSpray(brii.model.parent);  // the scene loadBrii put him in
  let mode = "follow", foe = null, route = [], timer = 0, t = 0, phase = "walk", breath = 0;
  const show = (on) => { brii.model.visible = on; route = []; timer = 0; };
  return {
    pos,
    follow() { mode = "follow"; show(true); },
    fightStance(foePos) { mode = "fight"; foe = { x: foePos.x, z: foePos.z }; show(true); },
    gone() { mode = "gone"; show(false); },
    tied([tx, tz]) { mode = "tied"; show(true); pos.set(tx, heightAt(tx, tz), tz); },
    update(dt, herPos, herFacing) {
      t += dt;
      timer -= dt;
      spray.update(dt);
      let look = foe;
      if (mode === "follow" || mode === "fight") {
        const goal = mode === "fight" ? fightGoal(pos, herPos, foe) : followGoal(pos, herPos, herFacing, world);
        if (goal && timer <= 0) { route = findPath(grid, pos, goal); timer = REPLAN; }
        if (mode === "follow") look = herPos;
      } else route = [];
      if (routeLength(pos, route) <= CATCH_UP) { phase = "walk"; breath = 0; }  // far behind: dash and breathe in turn, as she does
      else if ((breath -= dt) <= 0) { phase = phase === "dash" ? "rest" : "dash"; breath = BREATH[phase]; if (phase === "dash") spray.splash(pos); }
      const speed = { walk: WALK, dash: DASH, rest: 0 }[phase], moving = route.length > 0 && speed > 0;
      const dir = moving ? stepAlong(pos, route, speed * dt) : look ? { x: look.x - pos.x, z: look.z - pos.z } : null;
      if (dir && (dir.x || dir.z)) turnToward(brii.model, dir, dt);
      if (moving && phase === "dash") spray.trail(pos);
      pos.y = heightAt(pos.x, pos.z);
      const swing = moving ? Math.sin(t * (phase === "dash" ? 22 : 12)) * 0.7 : 0;  // her walk and dash swing (hero.js)
      brii.model.position.set(pos.x, pos.y + Math.abs(swing) * 0.08, pos.z);
      if (brii.legs[0]) { brii.legs[0].rotation.x = swing; brii.legs[1].rotation.x = -swing; }
    },
  };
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
