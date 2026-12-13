/**
 * Play a world: the renderer and isometric camera, tap / drag / pinch input, tap targets, door hints and the frame loop.
 *
 * Shared by every world so they all look through the same camera and play the same way (click to walk; the only key is Space, a story tap in story.js).
 *
 * Called from: worlds/<world>/index.html → runWorld → makeStage, bindInput, pickTarget, startLoop
 */
import * as THREE from "three";
import { FLOOR } from "./build.js";

const $ = (id) => document.getElementById(id);
const CAM_DIR = new THREE.Vector3(0.522, 0.53, 0.668).normalize();  // same isometric angle as the POC
const SUN_OFF = new THREE.Vector3(-20, 44, 18);
const FWD = new THREE.Vector3(-CAM_DIR.x, 0, -CAM_DIR.z).normalize();  // "up" on screen, on the ground
const RIGHT = new THREE.Vector3().crossVectors(FWD, new THREE.Vector3(0, 1, 0)).normalize();

/**
 * Make the renderer, sky, lights and the isometric camera.
 * Args: layout: `view` = metres of world the screen shows top to bottom at the start (default 26; 22 on a phone), for a
 *       place with tall things to see. ex: { view: 38 }
 * Returns: the pieces the loop needs. ex: { renderer, scene, camera, sun, view: { user: 26, cur: 26, min: 8, max: 120 } }
 */
export function makeStage(layout) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  document.body.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#bcd9e6");
  scene.add(new THREE.HemisphereLight("#fff4e0", "#7f9a6a", 1.4));
  const sun = new THREE.DirectionalLight("#fff1dc", 2.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  // shortcut: shadows only cover 100 m around her; widen or use cascades if far buildings look flat
  Object.assign(sun.shadow.camera, { left: -50, right: 50, top: 50, bottom: -50, near: 1, far: 160 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.05;
  scene.add(sun, sun.target);

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 500);
  const view = { user: layout.view ?? (innerWidth < 600 ? 22 : 26), cur: 26, min: 8, max: 120 };
  addEventListener("resize", () => renderer.setSize(innerWidth, innerHeight));
  return { renderer, scene, camera, sun, view };
}

/**
 * Turn a tap into a destination. A tap on a building that has a door goes to that door: a roof tap would
 * otherwise land on the ground behind the building. A tap on a raised floor (`top`: a landing, stairs) goes to the
 * point tapped on it; without this it would land on the ground metres behind. Any other tap goes to the ground.
 * Args: ray: the tap's camera ray.
 *       layout: ex: { buildings: [{ x: 42, z: -10, w: 34, d: 16, floors: 2, door: [32, 3.8] }, { x: 1.5, z: -1.15, w: 4.8, d: 5.3, top: 3.2 }] }
 * Returns: the destination in metres. ex: { x: 32, z: 3.8 }
 */
export function pickTarget(ray, layout) {
  let best = null, bestDist = Infinity;
  const consider = (hit, target) => { if (hit && hit.distanceTo(ray.origin) < bestDist) { best = target; bestDist = hit.distanceTo(ray.origin); } };
  for (const b of layout.buildings.filter((b) => b.door)) {
    const box = new THREE.Box3(new THREE.Vector3(b.x - b.w / 2, 0, b.z - b.d / 2), new THREE.Vector3(b.x + b.w / 2, b.floors * FLOOR + 2, b.z + b.d / 2));
    consider(ray.intersectBox(box, new THREE.Vector3()), { x: b.door[0], z: b.door[1] });
  }
  for (const b of layout.buildings.filter((b) => b.top !== undefined)) {
    const y = Array.isArray(b.top) ? (b.top[0] + b.top[1]) / 2 : b.top;  // a ramp counts at its middle height
    const hit = ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -y), new THREE.Vector3());
    if (hit && Math.abs(hit.x - b.x) <= b.w / 2 && Math.abs(hit.z - b.z) <= b.d / 2) consider(hit, { x: hit.x, z: hit.z });
  }
  if (best) return best;
  const p = ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3());
  return { x: p.x, z: p.z };
}

/**
 * Tap to walk, drag to pan, wheel or pinch to zoom. Walking is click-only.
 * Args: stage: from makeStage. ex: { renderer, camera, scene, view }. onTap: gets the camera ray of a tap. ex: (ray) => {}
 * Returns: the live input state the loop reads. ex: { pan: Vector3, marker: Mesh }
 */
export function bindInput({ renderer, camera, scene, view }, onTap) {
  const input = { pan: new THREE.Vector3() };
  input.marker = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.4, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#fffaf0" }));
  input.marker.visible = false;
  scene.add(input.marker);
  const zoomBy = (f) => { view.user = Math.min(view.max, Math.max(view.min, view.user * f)); };
  $("zin").addEventListener("click", () => zoomBy(0.8));
  $("zout").addEventListener("click", () => zoomBy(1.25));

  const cv = renderer.domElement, ptrs = new Map(), ray = new THREE.Raycaster();
  let drag = null, pinch = null;
  cv.addEventListener("pointerdown", (e) => {
    cv.setPointerCapture(e.pointerId);
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), v: view.user }; drag = null; }
    else drag = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: false };
  });
  cv.addEventListener("pointermove", (e) => {
    if (!ptrs.has(e.pointerId)) return;
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && ptrs.size === 2) { const [a, b] = [...ptrs.values()]; view.user = Math.min(view.max, Math.max(view.min, pinch.v * pinch.d / Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)))); return; }
    if (!drag) return;
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 8) drag.moved = true;
    if (drag.moved) {
      const wpp = view.cur / innerHeight;
      input.pan.addScaledVector(RIGHT, -(e.clientX - drag.lx) * wpp).addScaledVector(FWD, (e.clientY - drag.ly) * wpp / 0.53);
      drag.lx = e.clientX; drag.ly = e.clientY;
    }
  });
  const endPtr = (e) => {
    ptrs.delete(e.pointerId);
    if (drag && !drag.moved && !pinch) {
      ray.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1), camera);
      onTap(ray.ray);
    }
    if (ptrs.size < 2) pinch = null;
    if (ptrs.size === 0) drag = null;
  };
  cv.addEventListener("pointerup", endPtr);
  cv.addEventListener("pointercancel", endPtr);
  cv.addEventListener("wheel", (e) => { e.preventDefault(); zoomBy(Math.exp(e.deltaY * 0.0012)); }, { passive: false });
  return input;
}

/**
 * Run the frame loop: move her along her route, keep the tap marker on the route's end, update the door hint,
 * go through a door when she stops at one, follow with the camera. Only a stop counts, so spawning on a door
 * (coming back out of a building) does not send her straight back in.
 * Args: stage: from makeStage. mover: from makeHeroMover. input: from bindInput. doors: from buildWorld.
 *       details: from addDetails; drifts clouds and fades outlines. ex: { update(dt, pos) {} }
 *       heightAt: floor height at a point, from makeHeight, so the tap marker sits on stairs and landings. ex: (x, z) => 0
 *       story: from startStory; slows time, plays beats and fights, and may take the camera. ex: { timeScale: 1, shake: 0, update(rdt, dt) {}, camera: () => null }
 */
export function startLoop(stage, mover, input, doors, details, heightAt, story) {
  const center = mover.pos.clone(), clock = new THREE.Clock();
  let wasMoving = false;
  $("hint").textContent = "Click where she should walk";
  stage.renderer.setAnimationLoop(() => {
    const rdt = Math.min(clock.getDelta(), 0.05), dt = rdt * story.timeScale, t = clock.elapsedTime;
    const moving = mover.update(dt, t), end = mover.target;
    if (wasMoving && !moving) goThroughDoor(doors, mover.pos);
    wasMoving = moving;
    input.marker.visible = !!end;
    if (end) input.marker.position.set(end.x, heightAt(end.x, end.z) + 0.13, end.z);  // above paving and door rings
    showDoorHint(doors, mover.pos, t);
    details.update(dt, mover.pos);
    story.update(rdt, dt);
    followCamera(stage, center, mover.pos, input, moving, rdt, story);
    stage.renderer.render(stage.scene, stage.camera);
  });
}

/**
 * Open the page behind a door when she stops on it: a building's interior, or the way back out.
 * Args: doors: from buildWorld. ex: [{ name: "Canteen", x: 32, z: 39.8, enter: "../scihigh-canteen/" }]. pos: her position. ex: Vector3(32, 0, 39.8)
 */
function goThroughDoor(doors, pos) {
  const door = doors.find((d) => d.ring.visible && Math.hypot(d.x - pos.x, d.z - pos.z) < 1.2);  // 1.2 m: the ring plus her stopping slack; the story hides closed rings
  if (door) location.href = door.enter;
}

/**
 * Pulse the door rings and, when she stands within 2.5 m of one, name that building in the HUD.
 * Args: doors: from buildWorld. ex: [{ name: "Canteen", x: 32, z: 39.8, ring }]. pos: her position. t: seconds. ex: 12.3
 */
function showDoorHint(doors, pos, t) {
  doors.forEach((d) => d.ring.scale.setScalar(1 + Math.sin(t * 4) * 0.1));
  const near = doors.find((d) => d.ring.visible && Math.hypot(d.x - pos.x, d.z - pos.z) < 2.5);
  const text = near ? near.name : "Click where she should walk";
  if ($("hint").textContent !== text) $("hint").textContent = text;
}

/**
 * Follow her with the isometric camera, add the player's drag pan (it eases back while she walks), zoom smoothly,
 * and keep the sun's shadow box centred on her. In fights and cutscenes the story aims the camera and may shake it.
 * Args: stage: from makeStage. center: the camera's look-at point, changed in place. pos: her position.
 *       input: from bindInput. moving: from mover.update. ex: true. dt: seconds. ex: 0.016
 *       story: from startStory. ex: { shake: 0, camera: () => ({ focus: Vector3, zoom: 7.5 }) }
 */
function followCamera({ camera, sun, view }, center, pos, input, moving, dt, story) {
  const aim = story.camera();
  if (moving || aim) input.pan.multiplyScalar(1 - Math.min(1, dt * 2.5));
  const focus = aim?.focus ?? pos;
  center.lerp(new THREE.Vector3().copy(focus).add(input.pan).setY(focus.y + 0.5), Math.min(1, dt * 4));  // follows her up stairs
  const jolt = story.shake > 0 ? view.cur * 0.027 : 0;  // grows with the view, so a shake also shows from the map view; 0.2 m at the 7.5 m fight zoom
  center.x += (Math.random() - 0.5) * jolt; center.z += (Math.random() - 0.5) * jolt;
  view.cur += ((aim?.zoom ?? view.user) - view.cur) * Math.min(1, dt * 6);
  const a = innerWidth / innerHeight;
  Object.assign(camera, { left: -view.cur * a / 2, right: view.cur * a / 2, top: view.cur / 2, bottom: -view.cur / 2 });
  camera.updateProjectionMatrix();
  camera.position.copy(center).addScaledVector(CAM_DIR, 150);
  camera.lookAt(center);
  sun.position.copy(center).add(SUN_OFF);
  sun.target.position.copy(center);
}
