/**
 * Yehliu's hand-made landmarks: the Queen's Head with its fence and queue, mushroom rocks, honeycomb rock, the green
 * hill and the sign at the entrance.
 *
 * The engine's plain block can't show a rock on a thin neck. The look follows the user's clue photo
 * (story/photos/clues/yehliu.jpg) and the satellite view (reference/satellite.png).
 *
 * Called from: worlds/tw-yehliu/index.html → runWorld({ builders }) → buildWorld → every exported builder
 */
import * as THREE from "three";
import { addSign } from "../engine/build.js";
import { hash } from "../engine/details.js";

const STONE = "#c9a066", NECK = "#b8874e", CAP = "#8a6a4a", DARK = "#6e5236", POST = "#7a5a3a", ROPE = "#c23b3b";
const LEAVES = ["#4f7d3a", "#5e8f44"];

/** A squashed sphere. Args: kit. color. at: its middle [x, y, z]. size: radii [x, y, z]. ex: (kit, "#c9a066", [0, 1, 0], [1, 0.6, 1]) */
function blob(kit, color, at, size) {
  kit.add(new THREE.SphereGeometry(1, 16, 12).scale(...size).translate(...at), color);
}

/** A round bar from point a to point b. Args: kit. a, b: ex: [0, 0, 0], [0, 1, 0]. r: ex: 0.06. color */
function bar(kit, a, b, r, color) {
  const from = new THREE.Vector3(...a), way = new THREE.Vector3(...b).sub(from), len = way.length();
  const turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.normalize());
  kit.add(new THREE.CylinderGeometry(r, r, len, 6).translate(0, len / 2, 0).applyQuaternion(turn).translate(...a), color);
}

/** Rope posts along a line, with a red rope between them. Args: kit. points: [[x, z], …] ex: [[-5, 21], [-11, 21]] */
function ropeLine(kit, points) {
  points.forEach(([x, z]) => bar(kit, [x, 0, z], [x, 0.9, z], 0.06, POST));
  for (let i = 1; i < points.length; i++) {
    const [ax, az] = points[i - 1], [bx, bz] = points[i];
    bar(kit, [ax, 0.8, az], [bx, 0.8, bz], 0.03, ROPE);
  }
}

/**
 * The Queen's Head: a rock base, a long thin neck and a head with a bun at the back, seen in profile from the camera.
 * A low rope fence goes around it, and a short queue line of rope posts stands beside it.
 * Args: kit. b: ex: { x: -14, z: 26, w: 6, d: 6, queue: [[-5, 21], [-11, 21], [-11, 17], [-5, 17]] }
 */
export function addQueen(kit, b) {
  const { x, z } = b;
  blob(kit, STONE, [x, 0.3, z], [1.3, 0.7, 1.1]);
  kit.add(new THREE.CylinderGeometry(0.28, 0.6, 2, 10).translate(x, 1.5, z), NECK);  // the neck narrows as it rises
  blob(kit, NECK, [x + 0.15, 2.7, z], [0.55, 0.45, 0.5]);  // the chin and jaw
  blob(kit, CAP, [x - 0.1, 3.1, z], [0.85, 0.5, 0.55]);  // the head, long from face to back
  blob(kit, CAP, [x - 0.85, 3.35, z], [0.4, 0.38, 0.38]);  // the bun at the back
  blob(kit, CAP, [x + 0.55, 3.0, z], [0.3, 0.22, 0.3]);  // the nose
  for (let i = 0; i < 4; i++) kit.add(new THREE.TorusGeometry(0.3 + i * 0.04, 0.03, 6, 16).rotateX(Math.PI / 2).translate(x, 0.9 + i * 0.4, z), DARK);  // rock layers
  const r = Math.min(b.w, b.d) / 2 - 0.2, ring = Array.from({ length: 13 }, (_, i) => {
    const a = i / 12 * Math.PI * 2;
    return [x + Math.cos(a) * r, z + Math.sin(a) * r];
  });
  ropeLine(kit, ring);
  ropeLine(kit, b.queue);
}

/**
 * A mushroom rock: a narrow stalk with a round, flat-bottomed cap. Sizes vary by position.
 * Args: kit. b: ex: { x: 70, z: 22, w: 1.6, tall: 2.4 } (tall: optional height in metres)
 */
export function addMushroom(kit, b) {
  const tall = b.tall ?? 1.4 + hash(b.x, b.z) * 1.2, cap = b.w * (0.75 + hash(b.z, b.x) * 0.3);
  kit.add(new THREE.CylinderGeometry(b.w * 0.22, b.w * 0.38, tall, 9).translate(b.x, tall / 2, b.z), NECK);
  blob(kit, CAP, [b.x, tall + cap * 0.25, b.z], [cap, cap * 0.55, cap]);
  blob(kit, STONE, [b.x, tall * 0.1, b.z], [b.w * 0.5, tall * 0.15, b.w * 0.5]);  // the worn foot
}

/**
 * Honeycomb rock: patches of small dark pits on the flat rock.
 * Args: kit. b: { at: [[x, z, radius], …] } ex: { at: [[66, 18, 5]] }
 */
export function addHoneycomb(kit, b) {
  for (const [cx, cz, r] of b.at) for (let i = 0; i < r * 6; i++) {
    const a = hash(cx + i, cz) * Math.PI * 2, d = Math.sqrt(hash(cz, cx + i)) * r, s = 0.15 + hash(i, cx) * 0.25;
    kit.add(new THREE.CylinderGeometry(s, s, 0.02, 7).translate(cx + Math.cos(a) * d, 0.07, cz + Math.sin(a) * d), DARK);
  }
}

/**
 * The green hill in the middle of the Queen's Head shelf: a low grass dome with bushes. The paths go around it.
 * Args: kit. b: ex: { x: 4, z: -2, w: 18, d: 14 }
 */
export function addMound(kit, b) {
  blob(kit, "#8aa65a", [b.x, 0, b.z], [b.w / 2, 2.4, b.d / 2]);
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2, out = 0.55 + hash(i, b.x) * 0.3;
    const x = b.x + Math.cos(a) * b.w / 2 * out, z = b.z + Math.sin(a) * b.d / 2 * out;
    blob(kit, LEAVES[i % 2], [x, 1.6 - out, z], [1.2, 0.9, 1.2]);
  }
}

/** The sign at the entrance. Args: kit. b: ex: { x: 84, z: 12, sign: "YEHLIU GEOPARK", sub: "野柳地質公園" } */
export function addSignpost(kit, b) {
  for (const s of [-1.6, 1.6]) bar(kit, [b.x + s, 0, b.z], [b.x + s, 2.6, b.z], 0.1, POST);
  addSign(kit, b.sign, b.x, 2.2, b.z + 0.12, 3.6, { sub: b.sub });
}
