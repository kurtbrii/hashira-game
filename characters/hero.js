/**
 * Her: loading the model and moving her along a route, walking near the end and Water-Breathing dashes on long trips.
 *
 * Lives outside any world so every world (the school now, others later) moves her the same way.
 *
 * Called from: worlds/<world>/index.html → main → loadHero, makeHeroMover; startLoop → mover.update
 */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export const WALK = 5, DASH = 14;  // m/s; 14 is the POC's dash speed; Brii (brii.js) uses the same rule
// Water Breathing travel: only on routes longer than 15 m (about one screen at normal zoom), dash 0.5 s (~7 m), breathe 0.25 s
export const BREATH = { minRoute: 15, dash: 0.5, rest: 0.25 };

/**
 * Move her along a route: Water-Breathing dashes with spray while the route is long, then a calm walk for the last 15 m.
 * Args: hero: from loadHero. ex: { model, legs }. scene: the three.js scene. spawn: start [x, z] in metres. ex: [-40, 49]
 *       heightAt: the floor height under a point, so she climbs stairs. ex: (x, z) => 0 (flat ground, the default)
 * Returns: the mover. ex: { pos: Vector3, target: { x: 32, z: 3.8 } | null, goTo(points), update(dt, t) → moving }
 */
export function makeHeroMover(hero, scene, [x, z], heightAt = () => 0) {
  const pos = new THREE.Vector3(x, heightAt(x, z), z);
  const spray = makeSpray(scene);
  let route = [], phase = "walk", timer = 0;
  hero.model.rotation.y = Math.PI;
  return {
    pos,
    get target() { return route.at(-1) ?? null; },
    goTo(points) { route = points; phase = "walk"; timer = 0; },
    update(dt, t) {
      spray.update(dt);
      if (routeLength(pos, route) > BREATH.minRoute) {
        timer -= dt;
        if (timer <= 0) {
          phase = phase === "dash" ? "rest" : "dash";
          timer = BREATH[phase];
          if (phase === "dash") spray.splash(pos);
        }
      } else phase = "walk";
      const speed = { walk: WALK, dash: DASH, rest: 0 }[phase], moving = route.length > 0 && speed > 0;
      if (moving) {
        const dir = stepAlong(pos, route, speed * dt);
        const turn = Math.atan2(dir.x, dir.z) - hero.model.rotation.y;
        hero.model.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 14);
        if (phase === "dash") spray.trail(pos);
      }
      pos.y = heightAt(pos.x, pos.z);
      const swing = moving ? Math.sin(t * (phase === "dash" ? 22 : 12)) * 0.7 : 0;
      hero.model.position.set(pos.x, pos.y + (moving ? Math.abs(swing) * 0.08 : 0), pos.z);
      if (hero.legs[0]) { hero.legs[0].rotation.x = swing; hero.legs[1].rotation.x = -swing; }
      return moving;
    },
  };
}

/**
 * Water Breathing spray: drops that trail behind a dash, and a flat water ring at the feet when it starts. Brii's dash (brii.js) uses it too.
 * Every piece rises or spreads, then fades and is removed.
 * Args: scene: the three.js scene.
 * Returns: ex: { trail(pos), splash(pos), update(dt) }
 */
export function makeSpray(scene) {
  const bits = [], drop = new THREE.SphereGeometry(0.12, 8, 6), ring = new THREE.TorusGeometry(0.6, 0.07, 6, 32).rotateX(Math.PI / 2);
  const add = (geo, color, p, life, grow, vel) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85 }));
    m.position.copy(p);
    scene.add(m);
    bits.push({ m, life, max: life, grow, vel });
  };
  const colors = ["#7fd3f5", "#e9fbff", "#3fb4ea"];
  return {
    trail(pos) {
      for (let i = 0; i < 3; i++) {
        const p = new THREE.Vector3(pos.x + (Math.random() - 0.5) * 0.6, 0.3 + Math.random() * 0.8, pos.z + (Math.random() - 0.5) * 0.6);
        add(drop, colors[i], p, 0.6, 2, new THREE.Vector3((Math.random() - 0.5) * 0.8, 0.6, (Math.random() - 0.5) * 0.8));
      }
    },
    splash(pos) { add(ring, "#bfefff", new THREE.Vector3(pos.x, 0.1, pos.z), 0.5, 3, new THREE.Vector3()); },
    update(dt) {
      for (let i = bits.length - 1; i >= 0; i--) {
        const b = bits[i], k = Math.max(0, (b.life -= dt) / b.max);
        b.m.material.opacity = k * 0.85;
        b.m.scale.setScalar(1 + (1 - k) * b.grow);
        b.m.position.addScaledVector(b.vel, dt);
        if (b.life <= 0) { scene.remove(b.m); b.m.material.dispose(); bits.splice(i, 1); }
      }
    },
  };
}

/**
 * Metres left from her position through every remaining corner.
 * Args: pos: ex: Vector3(0, 0, 0). route: ex: [{ x: 3, z: 4 }, { x: 3, z: 10 }]
 * Returns: ex: 11
 */
export function routeLength(pos, route) {
  let len = 0, from = pos;
  for (const p of route) { len += Math.hypot(p.x - from.x, p.z - from.z); from = p; }
  return len;
}

/**
 * Move her `dist` metres along the route, dropping each corner she reaches (a fast dash can pass several in one frame).
 * The route's straight lines were checked against walls by findPath, so no wall test is needed here.
 * Args: pos: changed in place. route: corners, changed in place. ex: [{ x: 3, z: 4 }]. dist: metres this frame. ex: 0.23
 * Returns: her heading on the ground. ex: { x: 0.6, z: 0.8 }
 */
function stepAlong(pos, route, dist) {
  let dir = { x: 0, z: 0 };
  while (dist > 0 && route.length) {
    const p = route[0], dx = p.x - pos.x, dz = p.z - pos.z, seg = Math.hypot(dx, dz);
    if (seg > 1e-6) dir = { x: dx / seg, z: dz / seg };
    if (seg <= dist) { pos.set(p.x, 0, p.z); route.shift(); dist -= seg; }
    else { pos.x += dir.x * dist; pos.z += dir.z * dist; dist = 0; }
  }
  return dir;
}

/**
 * Load her model (read only, from the POC folder) and add it to the scene.
 * Args: scene: the three.js scene.
 * Returns: the model and its two legs, for the walk swing. ex: { model: Group, legs: [legL, legR] }
 */
export async function loadHero(scene) {
  const url = new URL("../school/game/hero.json", import.meta.url);
  const r = await fetch(url);
  if (!r.ok) throw new Error("hero.json " + r.status);
  const model = (await new GLTFLoader().parseAsync(await r.text(), "")).scene;
  model.scale.setScalar(0.85);
  model.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  scene.add(model);
  return { model, legs: ["legL", "legR"].map((n) => model.getObjectByName(n)) };
}
