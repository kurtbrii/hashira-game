/**
 * Shifen and Jiufen's hand-made landmarks: the railway through the old street, the lantern steps and the lookout,
 * its rails, strings of red lanterns, sky lanterns in the night sky, and the giant sky lantern Brii hangs from.
 *
 * The engine's plain block can't show stairs, rails or glowing paper lanterns. The look follows the satellite view of
 * Shifen Old Street (reference/satellite-shifen.png) and well-known views of Jiufen's lantern steps.
 *
 * Called from: worlds/tw-shifen/index.html → runWorld({ builders }) → buildWorld → every exported builder
 */
import * as THREE from "three";

const STONE = "#6f6a64", EDGE = "#55504b", RAIL = "#3a2a22", STEEL = "#9aa0a8", SLEEPER = "#4a3a2e";
const RED = "#e8463a", PAPER = "#ffcf7a", WIRE = "#1a1a1a";  // RED and PAPER glow (layout style.glow)

/** A round bar from point a to point b. Args: kit. a, b: ex: [0, 0, 0], [0, 1, 0]. r: ex: 0.06. color */
function bar(kit, a, b, r, color) {
  const from = new THREE.Vector3(...a), way = new THREE.Vector3(...b).sub(from), len = way.length();
  const turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.normalize());
  kit.add(new THREE.CylinderGeometry(r, r, len, 6).translate(0, len / 2, 0).applyQuaternion(turn).translate(...a), color);
}

/**
 * The Pingxi Line through the old street: two steel rails on sleepers, running along x.
 * Args: kit. b: ex: { from: [100, 25], to: [16, 25] }
 */
export function addTracks(kit, { from: [ax, z], to: [bx] }) {
  for (const s of [-0.75, 0.75]) kit.box((ax + bx) / 2, 0.12, z + s, Math.abs(ax - bx), 0.12, 0.1, STEEL);
  for (let x = Math.min(ax, bx); x <= Math.max(ax, bx); x += 0.8) kit.box(x, 0.05, z, 0.25, 0.08, 2.4, SLEEPER);
}

/**
 * One piece of the lantern steps: a flat landing (top is a number) or a flight of 0.2 m steps rising toward −z.
 * Both are solid stone from the ground up, with a darker edge on each step.
 * Args: kit. b: ex: { x: -45, z: 10, w: 9, d: 10, top: [0, 3.2] } or { x: -45, z: 1, w: 9, d: 8, top: 3.2 }
 */
export function addSteps(kit, b) {
  if (!Array.isArray(b.top)) return kit.box(b.x, b.top / 2, b.z, b.w, b.top, b.d, STONE);
  const [lo, hi] = b.top, n = Math.round((hi - lo) / 0.2), deep = b.d / n;
  for (let i = 0; i < n; i++) {
    const h = lo + (i + 1) * 0.2, z = b.z + b.d / 2 - (i + 0.5) * deep;
    kit.box(b.x, h / 2, z, b.w, h, deep, i % 2 ? STONE : EDGE);
  }
}

/** A wooden rail at the lookout's edge. Args: kit. b: ex: { x: -45, z: -54.8, w: 50, d: 0.4, y: 9.6 } (y: the floor under it) */
export function addRail(kit, b) {
  kit.box(b.x, b.y + 1.05, b.z, b.w, 0.12, b.d, RAIL);
  const long = Math.max(b.w, b.d), n = Math.ceil(long / 2);
  for (let i = 0; i <= n; i++) {
    const t = i / n - 0.5;
    kit.box(b.x + (b.w > b.d ? t * b.w : 0), b.y + 0.55, b.z + (b.w > b.d ? 0 : t * b.d), 0.12, 1.1, 0.12, RAIL);
  }
}

/** One red paper lantern: a glowing ball with dark caps. Args: kit. x, y, z: its middle. s: size. ex: 0.35 */
function lantern(kit, x, y, z, s) {
  kit.add(new THREE.SphereGeometry(s, 12, 8).scale(1, 1.2, 1).translate(x, y, z), RED);
  for (const d of [-1, 1]) kit.add(new THREE.CylinderGeometry(s * 0.5, s * 0.5, 0.06, 8).translate(x, y + d * s * 1.2, z), WIRE);
}

/**
 * Strings of red lanterns on a wire, one every 1.6 m.
 * Args: kit. b: { lines: [{ from, to, y }] } ex: { lines: [{ from: [92, 18.5], to: [92, 31.5], y: 5 }] }
 */
export function addLanterns(kit, b) {
  for (const { from: [ax, az], to: [bx, bz], y } of b.lines) {
    bar(kit, [ax, y + 0.5, az], [bx, y + 0.5, bz], 0.02, WIRE);
    const n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 1.6));
    for (let i = 0; i <= n; i++) lantern(kit, ax + (bx - ax) * i / n, y, az + (bz - az) * i / n, 0.3);
  }
}

/** One sky lantern: a paper box, wider at the top, glowing. Args: kit. x, y, z: its bottom middle. s: height. ex: 1.2 */
function skyLantern(kit, x, y, z, s) {
  kit.add(new THREE.CylinderGeometry(s * 0.45, s * 0.35, s, 4, 1, true).rotateY(Math.PI / 4).translate(x, y + s / 2, z), PAPER);
  kit.add(new THREE.BoxGeometry(s * 0.6, 0.02, s * 0.6).translate(x, y + s, z), PAPER);
}

/** Sky lanterns floating high over the town. Args: kit. b: { at: [[x, z, y], …] } ex: { at: [[70, 22, 14]] } */
export function addSkyLanterns(kit, b) {
  b.at.forEach(([x, z, y]) => skyLantern(kit, x, y, z, 1.2));
}

/**
 * The giant sky lantern over the Jiufen plaza, where Brii hangs. Its bottom is 7 m up, just above his rope's knot
 * (characters/brii.js ROPE_TOP 6.6), so the rope seems to hang from it.
 * Args: kit. b: ex: { x: -45, z: 40 }
 */
export function addGiantLantern(kit, b) {
  skyLantern(kit, b.x, 7, b.z, 3.4);
  bar(kit, [b.x, 6.6, b.z], [b.x, 7.05, b.z], 0.05, WIRE);
}
