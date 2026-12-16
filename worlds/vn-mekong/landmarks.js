/**
 * The Mekong's hand-made landmarks: sampans, water coconut palms, bamboo bridge rails, the fruit table and the lambanog jar.
 *
 * The engine's plain block can't show a boat or a palm that grows out of a canal. The look follows public photos of
 * Thoi Son island (reference/image-search.jpg). The layout entries with w: 0 are only lists of spots to draw.
 *
 * Called from: worlds/vn-mekong/index.html → runWorld({ builders }) → buildWorld → every exported builder
 */
import * as THREE from "three";
import { addSign } from "../engine/build.js";
import { slab, hash } from "../engine/details.js";

const HULL = "#7a4f34", TRIM = "#b5483a", DECK = "#9a6a45", BAMBOO = "#c2a36a", THATCH = "#a58a5f";
const LEAVES = ["#4f7d3a", "#5e8f44"], STALK = "#7d9a45";

/** A round bar from point a to point b. Args: kit: the engine's shape kit. a, b: ex: [0, 0, 0], [0, 1, 0]. r: ex: 0.06. color: ex: "#c2a36a" */
function bar(kit, a, b, r, color) {
  const from = new THREE.Vector3(...a), way = new THREE.Vector3(...b).sub(from), len = way.length();
  const turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.normalize());
  kit.add(new THREE.CylinderGeometry(r, r, len, 6).translate(0, len / 2, 0).applyQuaternion(turn).translate(...a), color);
}

/** A sampan's outline, pointed at both ends, long along x. Args: l, w in metres. ex: 7, 2.2. Returns: its six corners */
const hull = (l, w) => [[-l / 2, 0], [-l / 4, -w / 2], [l / 4, -w / 2], [l / 2, 0], [l / 4, w / 2], [-l / 4, w / 2]];

/**
 * One sampan: a hull, a red rim and a deck.
 * Args: kit. x, z: its middle. ex: 28, 62. turn: radians, 0 = long along x. ex: 0.15. l, w: size. ex: 7, 2.2
 *       top: deck height. ex: -0.6 (afloat; the water is at -1.1), 0.35 (on land)
 */
function boat(kit, x, z, turn, l, w, top) {
  const place = (geo, color) => kit.add(geo.rotateY(turn).translate(x, 0, z), color);
  place(slab(hull(l * 0.92, w * 0.85), top - 0.7, top - 0.15), HULL);
  place(slab(hull(l, w), top - 0.15, top), TRIM);
  place(slab(hull(l * 0.86, w * 0.72), top, top + 0.02), DECK);
  for (const s of [-1, 1]) place(new THREE.BoxGeometry(0.35, 0.12, w * 0.7).translate(s * l * 0.22, top + 0.08, 0), HULL);  // benches
}

/** The boats afloat on the river. Args: kit. b: { at: [[x, z, turn], …] } ex: { at: [[28, 62, 0.15]] } */
export function addBoats(kit, b) {
  b.at.forEach(([x, z, turn]) => boat(kit, x, z, turn, 7, 2.2, -0.55));
}

/** The boat pulled up on the riverbank, where Brii lies later. Args: kit. b: ex: { x: -55, z: -30, w: 6.4, d: 2.6, top: 0.35 } */
export function addSampan(kit, b) {
  boat(kit, b.x, b.z, 0, b.w, b.d, b.top);
}

/** The moored boat she walks onto for a heart: a flat deck (the `land` under it) with a hull around it. Args: kit. b: ex: { x: -50, z: 45, w: 4, d: 12 } */
export function addHeartBoat(kit, b) {
  boat(kit, b.x, b.z + 0.5, Math.PI / 2, b.d + 3, b.w + 1.4, 0.04);
}

/**
 * Water coconut palms: fronds that rise from one root and arch over, with no trunk.
 * Args: kit. b: { at: [[x, z], …] } ex: { at: [[20, 23]] }
 */
export function addNipa(kit, b) {
  for (const [x, z] of b.at) for (let f = 0; f < 7; f++) {
    const a = f / 7 * Math.PI * 2 + hash(x, z) * 6, reach = 1.8 + hash(x, f) * 1.4, height = 2.2 + hash(z, f) * 1.4;
    const at = (t) => [x + Math.cos(a) * reach * t, -1.1 + (height + 1.1) * Math.sin(t * 2.2), z + Math.sin(a) * reach * t];
    for (let i = 0; i < 5; i++) {
      const from = at(i / 5), to = at((i + 1) / 5);
      bar(kit, from, to, 0.04, STALK);
      const leaf = new THREE.OctahedronGeometry(1).scale(0.45, 0.04, 0.3 - i * 0.035).rotateY(-a);
      kit.add(leaf.translate(...to), LEAVES[f % 2]);
    }
  }
}

/**
 * A low bamboo handrail on both sides of each wooden bridge. The edge of the `land` blocks walking, not the rail.
 * Args: kit. b: { lines: [{ w, from, to }] } ex: { lines: [{ w: 3, from: [42, 20], to: [42, 9.5] }] }
 */
export function addRails(kit, b) {
  for (const { w, from: [ax, az], to: [bx, bz] } of b.lines) for (const s of [-1, 1]) {
    const len = Math.hypot(bx - ax, bz - az), ox = -(bz - az) / len * w / 2 * s, oz = (bx - ax) / len * w / 2 * s;
    bar(kit, [ax + ox, 0.8, az + oz], [bx + ox, 0.8, bz + oz], 0.06, BAMBOO);
    for (let i = 0, n = Math.ceil(len / 2.5); i <= n; i++) {
      const x = ax + (bx - ax) * i / n + ox, z = az + (bz - az) * i / n + oz;
      bar(kit, [x, -1.5, z], [x, 0.85, z], 0.07, BAMBOO);
    }
  }
}

/**
 * The monkey bridge: crossed bamboo poles under the walkway and one hand pole on the far side, so it never hides her.
 * Args: kit. b: ex: { x: -0.5, z: -30, w: 19, d: 2.8 }
 */
export function addMonkeyBridge(kit, b) {
  const far = b.z - b.d / 2;
  for (let x = b.x - b.w / 2 + 1; x <= b.x + b.w / 2; x += 3.4) {
    bar(kit, [x, -1.6, b.z + b.d / 2 + 0.4], [x, 1.5, far - 0.2], 0.09, BAMBOO);
    bar(kit, [x, -1.6, far - 0.4], [x, 0.7, b.z + b.d / 2 + 0.1], 0.09, BAMBOO);
  }
  bar(kit, [b.x - b.w / 2, 1.25, far - 0.1], [b.x + b.w / 2, 1.25, far - 0.1], 0.08, BAMBOO);
}

/** The sign at the landing. Args: kit. b: ex: { x: 40, z: 50, sign: "THOI SON", sub: "Mekong River" } */
export function addSignpost(kit, b) {
  for (const s of [-1.6, 1.6]) bar(kit, [b.x + s, 0, b.z], [b.x + s, 2.6, b.z], 0.1, BAMBOO);
  addSign(kit, b.sign, b.x, 2.2, b.z + 0.12, 3.6, { sub: b.sub });
}

/** A wooden table. Args: kit. b: ex: { x: -6, z: 19, w: 3.2, d: 1.4 } */
function table(kit, b) {
  kit.box(b.x, 0.85, b.z, b.w, 0.1, b.d, DECK);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) kit.box(b.x + sx * (b.w / 2 - 0.15), 0.4, b.z + sz * (b.d / 2 - 0.15), 0.12, 0.8, 0.12, HULL);
}

/** The fruit table with plates of fruit and a thatch roof behind it. Args: kit. b: ex: { x: -6, z: 19, w: 3.2, d: 1.4 } */
export function addFruitStall(kit, b) {
  table(kit, b);
  ["#d9622b", "#f2c84b", "#c4395a", "#8fb840"].forEach((color, i) => {
    const x = b.x - b.w / 2 + 0.45 + i * 0.77;
    kit.add(new THREE.CylinderGeometry(0.34, 0.26, 0.08, 10).translate(x, 0.94, b.z), "#f3ead8");
    for (const [dx, dz, dy] of [[-0.14, 0, 0], [0.14, 0.06, 0], [0, -0.14, 0], [0, 0, 0.17]]) {
      kit.add(new THREE.IcosahedronGeometry(0.13, 1).translate(x + dx, 1.08 + dy, b.z + dz), color);
    }
  });
  for (const s of [-1, 1]) bar(kit, [b.x + s * 2, 0, b.z - 1.2], [b.x + s * 2, 2.4, b.z - 1.2], 0.09, BAMBOO);
  kit.add(new THREE.BoxGeometry(4.6, 0.14, 1.4).rotateX(0.35).translate(b.x, 2.5, b.z - 1.1), THATCH);
}

/**
 * The lambanog jar with a snake coiled inside, and two small cups. The jar is much bigger than real, so the snake shows.
 * Args: kit. b: ex: { x: 30, z: -19, w: 2, d: 1.2 }
 */
export function addJarStall(kit, b) {
  table(kit, b);
  const snake = new THREE.CatmullRomCurve3(Array.from({ length: 26 }, (_, i) => new THREE.Vector3(
    b.x + Math.cos(i * 0.9) * 0.24, 0.98 + i * 0.028, b.z + Math.sin(i * 0.9) * 0.24)));
  kit.add(new THREE.TubeGeometry(snake, 80, 0.06, 6), "#4d5a2a");
  kit.add(new THREE.IcosahedronGeometry(0.1, 1).scale(1.4, 0.8, 1).translate(...snake.getPoint(1).toArray()), "#4d5a2a");
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.95, 16),
    new THREE.MeshStandardMaterial({ color: "#e6c46a", transparent: true, opacity: 0.35, roughness: 0.1 }));
  glass.position.set(b.x, 1.38, b.z);
  kit.extra.push(glass);
  kit.add(new THREE.CylinderGeometry(0.3, 0.3, 0.14, 16).translate(b.x, 1.92, b.z), TRIM);
  for (const s of [-1, 1]) kit.add(new THREE.CylinderGeometry(0.09, 0.07, 0.14, 8).translate(b.x + s * 0.7, 0.97, b.z + 0.3), "#f3ead8");
}
