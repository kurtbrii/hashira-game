/**
 * Gardens by the Bay's hand-made landmarks: the Supertrees, the OCBC Skyway, Marina Bay Sands far behind, and the
 * low garden pavilions.
 *
 * The engine's plain block can't show a glowing tree or a curved bridge. Modelled on the user's night photo
 * (story/photos/clues/by_the_bay.jpg): a planted trunk, a lit funnel, and thin rods like an upside-down umbrella.
 *
 * Called from: worlds/sg-gardens/index.html → runWorld({ builders }) → buildWorld → addSupertree, addSkyway, addSands, addPavilion
 */
import * as THREE from "three";
import { FLOOR, addSign } from "../engine/build.js";
import { GLOW, addGroundShape, addHider, hash, lightPools } from "../engine/details.js";

// the colours in layout.json `style.glow`; the same family as the Supertree Demon, so it can pass as one of the trees
const ROD = "#b44cf5", PINK = "#ff8fd8", WHITE = "#f3e9ff", LIME = "#8fe07a", SKY_BLUE = "#4a3dff", GLASS = "#e8b465";
const BARK = "#6a45a8", DARK = "#2c2a38", STONE = "#a396a3", LEAVES = ["#4f7d3a", "#5e8f44"];
const UP = new THREE.Vector3(0, 1, 0), TURN = Math.PI * 2;
const NECK = 0.62;  // where the trunk ends and the canopy starts, as a part of the tree's height
const TRUNK = [[1, 0], [0.72, 0.06], [0.58, 0.2], [0.52, 0.45], [0.62, NECK]];  // [part of the base radius, part of the height]

/**
 * One Supertree: the trunk with its plants, the canopy (which fades when it hides her), a round garden bed, a ring
 * path around it, and a pool of violet light on the ground. Only the trunk (w × d) blocks walking.
 * Args: kit: the engine's shape kit. b: ex: { x: 4, z: -5, w: 3.6, d: 3.6, height: 25, canopy: 17, bed: 4, ring: 18.4 }
 *       (canopy = width of the rods at the top; bed = radius of the planting; ring = radius of the path's middle line)
 */
export function addSupertree(kit, b) {
  addTrunk(kit, b);
  addCanopy(kit, b);
  addBed(kit, b);
  addGroundShape(kit, { points: circle(b.x, b.z, b.ring), w: 3, color: STONE, y: 0.06 });
  kit.extra.push(lightPools([{ x: b.x, z: b.z, r: b.canopy * 0.9, color: "#5a2a9a" }]));
}

/**
 * The trunk: dark bark that flares at the ground, eight lit rods up to the neck, and leaves with small pink, white and
 * green flowers all over it, thicker near the ground.
 * Args: kit: the engine's shape kit. b: ex: { x: 4, z: -5, w: 3.6, height: 25 }
 */
function addTrunk(kit, { x, z, w, height }) {
  const profile = TRUNK.map(([r, y]) => new THREE.Vector2(r * w / 2, y * height));
  kit.add(new THREE.LatheGeometry(profile, 12).translate(x, 0, z), BARK);
  const at = (a, y, out = 0) => onProfile(profile, y, out).applyAxisAngle(UP, a).add(new THREE.Vector3(x, 0, z));
  for (let i = 0; i < 8; i++) for (let j = 1; j < profile.length; j++)
    kit.add(tube(at(i / 8 * TURN, profile[j - 1].y, 0.05), at(i / 8 * TURN, profile[j].y, 0.05), 0.05), ROD);
  for (let i = 0; i < height * 7; i++) {
    const y = hash(i, x) ** 1.5 * NECK * height, pick = hash(i, x + z), size = 0.16 + hash(z, i) * 0.2;
    const color = pick < 0.6 ? LEAVES[i % 2] : pick < 0.75 ? PINK : pick < 0.88 ? WHITE : LIME;
    const p = at(hash(i, z) * TURN, y, 0.08);
    kit.add(new THREE.IcosahedronGeometry(pick < 0.6 ? size * 1.7 : size, 0).translate(p.x, p.y, p.z), color);
  }
}

/**
 * The canopy: a lit funnel, pink-white at the bottom and violet at the rim, inside 18 magenta ribs that fork twice as
 * they spread. One hider, so it fades when it stands between her and the camera.
 * Args: kit: the engine's shape kit. b: ex: { x: 4, z: -5, w: 3.6, height: 25, canopy: 17 }
 */
function addCanopy(kit, { x, z, w, height: h, canopy }) {
  const neck = w / 2 * 0.62, rim = canopy * 0.23, R = canopy / 2, RIBS = 18;
  const funnel = [[neck, NECK], [neck * 1.15, 0.7], [rim * 0.62, 0.8], [rim * 0.88, 0.87], [rim, 0.93]].map(([r, y]) => new THREE.Vector2(r, y * h));
  const at = (a, r, y) => new THREE.Vector3(x + Math.sin(a) * r, y * h, z + Math.cos(a) * r);
  const parts = [[new THREE.LatheGeometry(funnel, 24).translate(x, 0, z), "#ffd9fb", "#a455f0"]];
  const rod = (a, b, r, color) => parts.push([tube(a, b, r), color]);
  for (let i = 0; i < RIBS; i++) {
    const a = i / RIBS * TURN, far = 0.9 + hash(i, x) * 0.1, base = at(a, neck + 0.1, NECK), bend = at(a, rim * 0.66, 0.79), knee = at(a, rim * 1.12, 0.9);
    rod(base, bend, 0.08, "#c45af5");
    rod(bend, knee, 0.07, "#c45af5");
    for (const s of [-1, 1]) {
      const fork = at(a + s * 0.09, R * 0.74, 0.945 + hash(i, s) * 0.02);
      rod(knee, fork, 0.06, "#d94fe0");
      for (const s2 of [-1, 1]) rod(fork, at(a + s * 0.09 + s2 * 0.07, R * far, 0.97 + hash(i, s + s2) * 0.03), 0.05, "#ff4fd0");
      rod(fork, at(a + s * 0.2, R * 0.86, 0.93), 0.045, ROD);
    }
  }
  addHider(kit, parts);
}

/**
 * The round garden bed at the foot of a tree: a low stone edge and a double ring of bushes with a few lit flowers.
 * It does not block walking.
 * Args: kit: the engine's shape kit. b: ex: { x: 4, z: -5, w: 3.6, bed: 4 }
 */
function addBed(kit, { x, z, w, bed }) {
  addGroundShape(kit, { points: circle(x, z, bed + 0.3), color: STONE, y: 0.08 });
  addGroundShape(kit, { points: circle(x, z, bed), color: "#3f5a36", y: 0.09 });
  for (let r = w / 2 + 0.5; r < bed; r += 1.1) for (let i = 0, n = Math.round(r * 4); i < n; i++) {
    const a = (i + hash(i, r)) / n * TURN, size = 0.35 + hash(r, i) * 0.35, bx = x + Math.sin(a) * r, bz = z + Math.cos(a) * r;
    kit.add(new THREE.IcosahedronGeometry(size, 1).scale(1, 0.8, 1).translate(bx, size * 0.6, bz), LEAVES[i % 2]);
    if (i % 3 === 0) kit.add(new THREE.IcosahedronGeometry(0.13, 0).translate(bx, size * 1.4, bz), [PINK, WHITE, LIME][i / 3 % 3]);
  }
}

/**
 * The OCBC Skyway: a thin dark deck on a deep blue light band, with a light railing on both sides. Scenery only: she
 * walks under it. It is cut into pieces of a few metres, and each piece is a hider, so only the part over her fades.
 * Args: kit: the engine's shape kit.
 *       b: ex: { path: [[-26.9, 27.1], [-32.5, 17.9], ...], height: 11 } (path = its middle line, height = the deck, in metres)
 */
export function addSkyway(kit, { path, height: y }) {
  const PER_PIECE = 3;
  for (let i = 0; i < path.length - 1; i += PER_PIECE)
    addHider(kit, path.slice(i, i + PER_PIECE).flatMap((a, j) => path[i + j + 1] ? skywaySpan(a, path[i + j + 1], y) : []));
  kit.extra.push(lightPools(path.map(([x, z]) => ({ x, z, r: 6, color: "#1c1c6a" }))));
}

/**
 * One straight span of the Skyway.
 * Args: a, b: its two ends. ex: [-32.5, 17.9], [-34.5, 13.5]. y: the deck's height in metres. ex: 11
 * Returns: parts for addHider. ex: [[BoxGeometry, "#2a1aff", "#6a4dff"], ...]
 */
function skywaySpan([ax, az], [bx, bz], y) {
  const len = Math.hypot(bx - ax, bz - az), yaw = Math.atan2(az - bz, bx - ax);
  const bar = (length, h, width, along, up, side) => new THREE.BoxGeometry(length, h, width).translate(along, up, side)
    .rotateY(yaw).translate((ax + bx) / 2, y, (az + bz) / 2);
  const rails = [-0.95, 0.95].flatMap((side) => [
    [bar(len, 0.06, 0.06, 0, 1.15, side), "#c79ad8"],
    ...Array.from({ length: Math.ceil(len / 2) }, (_, i) => [bar(0.05, 1.1, 0.05, -len / 2 + i * 2, 0.6, side), "#8a78b8"]),
  ]);
  return [[bar(len + 0.3, 0.55, 2, 0, -0.35, 0), "#2413d8", "#5a3dff"], [bar(len + 0.3, 0.08, 2.2, 0, -0.02, 0), "#3a3358"], ...rails];
}

/**
 * Marina Bay Sands as a backdrop, far smaller than real: three towers with warm lit windows, violet light on their
 * narrow ends, and the long boat-shaped roof with a blue edge and a garden on top. The trees at its feet fill the
 * rest of its footprint, so she never stands at its door.
 * Args: kit: the engine's shape kit. b: ex: { x: -92, z: -69, w: 14, d: 54, height: 30 } (its long side runs along z and faces +x)
 */
export function addSands(kit, { x, z, w, d, height: h }) {
  const cx = x - w / 4, deep = 5, long = d * 0.22, gap = d * 0.33;
  for (const t of [-gap, 0, gap]) {
    kit.box(cx, h / 2, z + t, deep, h, long, DARK);
    kit.box(cx, h / 2, z + t + long / 2 + 0.1, deep * 0.5, h, 0.2, SKY_BLUE);
    for (let y = 1; y < h - 0.6; y += 1.1) for (let i = 0; i < 13; i++)  // small storeys, so it reads as big and far away
      if (hash(y + t, i) < 0.6) kit.box(cx + deep / 2 + 0.05, y, z + t + (i - 6) * long / 13.4, 0.1, 0.6, long / 13.4 - 0.2, GLOW);
  }
  addBoatRoof(kit, cx, h, z, d, deep + 2);
  for (let i = 0; i < 44; i++) {
    const s = 1.1 + hash(i, 3) * 0.9, tx = x + w * (0.12 + hash(i, 1) * 0.34), tz = z + (hash(i, 2) - 0.5) * d;
    kit.add(new THREE.IcosahedronGeometry(1.6 * s, 1).translate(tx, 1.3 * s, tz), LEAVES[i % 2]);
  }
}

/**
 * The SkyPark: a long boat hull on the three towers, pointed at both ends, with the blue light band under its rim and
 * small trees and lights on top.
 * Args: kit: the engine's shape kit. x, y, z: the middle of its underside. ex: -95.5, 30, -69. len, width: in metres. ex: 54, 7
 */
function addBoatRoof(kit, x, y, z, len, width) {
  const hull = (grow, height, up, color) => {
    const L = len / 2 + grow, W = width / 2 + grow, shape = new THREE.Shape([[0, -L], [W * 0.8, -L * 0.7], [W, 0], [W * 0.8, L * 0.7], [0, L], [-W * 0.8, L * 0.7], [-W, 0], [-W * 0.8, -L * 0.7]].map(([a, b]) => new THREE.Vector2(a, b)));
    kit.add(new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(x, y + up, z), color);
  };
  hull(-0.6, 0.8, 0, "#6a6590");
  hull(0, 1, 0.8, SKY_BLUE);
  hull(0.15, 0.3, 1.8, "#8d88a8");
  for (let i = 0; i < 16; i++) {
    const tz = z + (i - 7.5) * len / 19;
    if (i % 3) kit.add(new THREE.IcosahedronGeometry(0.7, 1).translate(x + (hash(i, 4) - 0.5) * 3, y + 2.6, tz), LEAVES[i % 2]);
    else kit.box(x + 1.5, y + 2.4, tz, 0.8, 0.6, 1.4, GLOW);
  }
}

/**
 * A low garden pavilion at night (the food hall, the toilets, the ticket booth): lit glass walls between dark posts
 * under a flat roof with a violet edge, and an optional sign on the +z side.
 * Args: kit: the engine's shape kit. b: ex: { x: 62, z: 40, w: 12, d: 8, floors: 1, sign: "SUPERTREE DINING" }
 */
export function addPavilion(kit, { x, z, w, d, sign }) {
  kit.box(x, FLOOR / 2, z, w - 0.4, FLOOR, d - 0.4, GLASS);
  kit.box(x, 0.35, z, w, 0.7, d, DARK);
  for (const s of [-1, 1]) {
    for (let t = -w / 2; t <= w / 2 + 0.01; t += w / Math.round(w / 2)) kit.box(x + t, FLOOR / 2, z + s * d / 2, 0.2, FLOOR, 0.2, DARK);
    for (let t = -d / 2; t <= d / 2 + 0.01; t += d / Math.round(d / 2)) kit.box(x + s * w / 2, FLOOR / 2, z + t, 0.2, FLOOR, 0.2, DARK);
  }
  kit.box(x, FLOOR + 0.1, z, w + 1.4, 0.2, d + 1.4, ROD);
  kit.box(x, FLOOR + 0.35, z, w + 1.6, 0.3, d + 1.6, "#3f5a36");
  if (sign) addSign(kit, sign, x, FLOOR + 1.1, z + d / 2 + 0.6, Math.min(w, 9), { bg: "#2c2a38", fg: "#ffe2a8" });
}

/**
 * A closed circle of ground points.
 * Args: x, z: its centre. ex: 4, -5. r: its radius in metres. ex: 18.4
 * Returns: 33 points; the last one is the first one again. ex: [[4, 13.4], ..., [4, 13.4]]
 */
function circle(x, z, r) {
  return Array.from({ length: 33 }, (_, i) => [x + Math.sin(i / 32 * TURN) * r, z + Math.cos(i / 32 * TURN) * r]);
}

/**
 * The point on a trunk's side at a height, on its +z side, before it is turned around the trunk.
 * Args: profile: [radius, height] from bottom to top. ex: [Vector2(1.8, 0), Vector2(1.1, 15.5)]. y: ex: 5. out: metres off the surface. ex: 0.05
 * Returns: ex: Vector3(0, 5, 1.6)
 */
function onProfile(profile, y, out) {
  const i = Math.max(1, profile.findIndex((p) => p.y >= y - 1e-6)), a = profile[i - 1], b = profile[i];
  return new THREE.Vector3(0, y, a.x + (b.x - a.x) * (y - a.y) / (b.y - a.y) + out);
}

/**
 * A thin straight rod between two points: four sides and no caps, because there are hundreds.
 * Args: a, b: its ends. ex: Vector3(4, 15, -4), Vector3(4, 20, -2). r: its radius in metres. ex: 0.06
 * Returns: ex: CylinderGeometry
 */
function tube(a, b, r) {
  const dir = b.clone().sub(a), mid = a.clone().add(b).multiplyScalar(0.5);
  return new THREE.CylinderGeometry(r, r, dir.length(), 4, 1, true)
    .applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize())).translate(mid.x, mid.y, mid.z);
}
