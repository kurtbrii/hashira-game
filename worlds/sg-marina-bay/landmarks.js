/**
 * Marina Bay's hand-made landmarks: Marina Bay Sands, the mall with its long escalator and high terrace, the Rain
 * Oculus, the timber plaza, and the two pavilions on the water.
 *
 * The engine's plain block can't show a glass mall, an escalator or a boat on three towers. Modelled on the user's
 * picture (story/refs/singapore-marina-bay.png) and on reference/ (satellite 2026, Street View 2012 and 2017).
 *
 * Called from: worlds/sg-marina-bay/index.html → runWorld({ builders }) → buildWorld → every exported builder
 */
import * as THREE from "three";
import { addSign } from "../engine/build.js";
import { addGroundShape, hash, landOutline, slab } from "../engine/details.js";
import { addSands as addTowers } from "../sg-gardens/landmarks.js";

const WARM = "#e8b465", STRIP = "#fff6e0", AQUA = "#9fd8e8";  // these glow (layout style.glow)
const CONCRETE = "#b5b1ac", DARK = "#2c2a38", GLASS = "#34495e", STEEL = "#8f949e", WHITE = "#e9e6e0";
const DECK = "#75655a", GAP = "#5a4f48", LEAVES = ["#4f7d3a", "#5e8f44"], BLOOM = "#d9822b";

/**
 * Marina Bay Sands as a backdrop: the same towers as in Gardens by the Bay, turned to face the bay (+z), plus the white
 * leaning leg on the side of each tower.
 * Args: kit: the engine's shape kit. b: ex: { x: -78, z: -38.5, w: 78, d: 14, height: 36 } (its long side runs along x)
 */
export function addSands(kit, { x, z, w, d, height: h }) {
  const add = (geo, color) => kit.add(geo.translate(-x, 0, -z).rotateY(-Math.PI / 2).translate(x, 0, z), color);
  addTowers({ add, box: (bx, y, bz, bw, bh, bd, color) => add(new THREE.BoxGeometry(bw, bh, bd).translate(bx, y, bz), color) }, { x, z, w: d, d: w, height: h });
  for (const t of [-0.33, 0, 0.33])  // 0.33 and 0.11: where addTowers puts the towers, and half of a tower's width
    kit.add(new THREE.BoxGeometry(0.8, h, 1.6).rotateX(-Math.atan(4 / h)).translate(x + (t + 0.11) * w + 0.5, h / 2, z + 1), WHITE);
}

/**
 * The timber deck of the Event Plaza: one flat shape up to the water, with a dark gap between its boards.
 * Args: kit: the engine's shape kit. b: ex: { back: -6, shore: [[-54, 15.2], [-38, 20.5], [54, 17.5]] }
 *       (back = the z where it meets the stone paving; shore = its water side, from left to right)
 */
export function addDeck(kit, { back, shore }) {
  const left = shore[0][0], right = shore.at(-1)[0];
  addGroundShape(kit, { points: [[left, back], ...shore, [right, back]], color: DECK, y: 0.05 });
  for (let x = left + 0.8; x < right; x += 0.8) {
    const i = shore.findIndex(([sx]) => sx >= x), [ax, az] = shore[i - 1], [bx, bz] = shore[i];
    const front = az + (bz - az) * (x - ax) / (bx - ax);
    kit.box(x, 0.06, (back + front) / 2, 0.06, 0.01, front - back, GAP);
  }
}

/**
 * One part of the mall: lit shops on the ground floor, a concrete band, dark glass with steel lines above, and the
 * steel-slat canopy that curves up and out over its front. Only the two sides the camera sees (+x, +z) have details.
 * Args: kit: the engine's shape kit. b: ex: { x: 88, z: -39, w: 84, d: 42, height: 13 }
 */
export function addMall(kit, { x, z, w, d, height: h }) {
  const front = z + d / 2, side = x + w / 2, SHOPS = 3.6, BAY = 4;
  kit.box(x, h / 2, z, w, h, d, GLASS);
  kit.box(x, SHOPS / 2, z, w + 0.1, SHOPS - 0.8, d + 0.1, WARM);
  kit.box(x, SHOPS + 0.4, z, w + 0.5, 0.8, d + 0.5, CONCRETE);
  kit.box(x, h + 0.2, z, w + 0.5, 0.5, d + 0.5, CONCRETE);
  for (let t = 0; t <= w; t += BAY) kit.box(x - w / 2 + t, h / 2, front + 0.1, 0.3, h, 0.3, t % (BAY * 3) ? STEEL : CONCRETE);
  for (let t = 0; t <= d; t += BAY) kit.box(side + 0.1, h / 2, front - t, 0.3, h, 0.3, STEEL);
  for (let y = SHOPS + 2.2; y < h; y += 1.8) kit.box(x, y, z, w + 0.15, 0.1, d + 0.15, STEEL);
  const curve = (t) => [h + 0.6 + 3 * t * t, front - 6 + 8.5 * t];  // [height, z]: 2.5 m past the front, so it never covers the walk
  for (let i = 0; i <= 14; i++) { const [y, cz] = curve(i / 14); kit.box(x, y, cz, w, 0.1, 0.25, WHITE); }
  for (let t = BAY; t < w; t += BAY * 3) for (let i = 0; i < 7; i++) {
    const [y, cz] = curve((i + 0.5) / 7);
    kit.box(x - w / 2 + t, y - 0.25, cz, 0.2, 0.4, 1.4, STEEL);
  }
}

/**
 * The mall entrance at the top of the escalator: a tall lit glass wall in a concrete frame, its doors, and its sign.
 * Args: kit: the engine's shape kit. b: ex: { x: 34, z: -57.5, w: 24, d: 5, height: 16, sign: "THE SHOPPES" }
 */
export function addEntrance(kit, { x, z, w, d, height: h, sign }) {
  const front = z + d / 2, FLOOR_Y = 9.6;  // the terrace she stands on
  kit.box(x, h / 2, z, w, h, d, CONCRETE);
  kit.box(x, FLOOR_Y + 2, front, w - 3, 4, 0.2, WARM);
  for (let t = 1.5; t <= w - 1.5; t += 3) kit.box(x - w / 2 + t, FLOOR_Y + 2, front + 0.1, 0.2, 4, 0.2, DARK);
  for (const s of [-1, 1]) kit.box(x + s * 0.8, FLOOR_Y + 1.2, front + 0.12, 1.4, 2.4, 0.1, AQUA);
  kit.box(x, FLOOR_Y + 4.2, front + 0.8, w - 2, 0.25, 2, STRIP);
  addSign(kit, sign, x, h - 0.9, front + 0.1, 10, { bg: DARK, fg: "#ffe2a8" });
}

/**
 * The long escalator: two moving stairs side by side, rising from the plaza to the terrace, with glass sides and lit
 * handrails. Its walkable ramp and its solid sides are separate layout entries.
 * Args: kit: the engine's shape kit. b: ex: { x: 32, w: 6, from: -18, run: 24, height: 9.6 }
 *       (from = the z of its foot; run = its length on the ground; it rises toward −z)
 */
export function addEscalator(kit, { x, w, from, run, height: h }) {
  const STEPS = 48, deep = run / STEPS, slope = Math.atan(h / run), long = Math.hypot(h, run);
  for (let i = 0; i < STEPS; i++) {
    const top = (i + 0.5) / STEPS * h, z = from - (i + 0.5) * deep;
    kit.box(x, top / 2, z, w, top, deep, DARK);
    kit.box(x, top, z + deep / 2 - 0.04, w - 0.2, 0.04, 0.08, WARM);  // the yellow edge of each step
  }
  const sloped = (bx, up, bw, bh, color) => kit.add(new THREE.BoxGeometry(bw, bh, long).rotateX(slope).translate(bx, h / 2 + up, from - run / 2), color);
  for (const [bx, bw] of [[x - w / 2 - 0.3, 0.6], [x, 0.8], [x + w / 2 + 0.3, 0.6]]) {
    sloped(bx, 0.15, bw, 0.5, STEEL);
    sloped(bx, 0.7, 0.1, 0.8, GLASS);
    sloped(bx, 1.15, 0.3, 0.12, STRIP);
  }
}

/**
 * The high terrace in front of the entrance: a concrete block with a paved top and lit windows in its front wall.
 * Args: kit: the engine's shape kit. b: ex: { x: 34, z: -48.5, w: 24, d: 13, top: 9.6 }
 */
export function addTerrace(kit, { x, z, w, d, top }) {
  kit.box(x, top / 2 - 0.02, z, w, top, d, CONCRETE);
  for (let t = 2; t < w - 1; t += 3) for (const y of [2, 5.5]) kit.box(x - w / 2 + t, y, z + d / 2, 2, 2.2, 0.16, WARM);
}

/**
 * A glass rail with a steel top, on a raised floor.
 * Args: kit: the engine's shape kit. b: ex: { x: 25.5, z: -42.2, w: 7, base: 9.6 } (base = the floor's height; it runs along x)
 */
export function addRail(kit, { x, z, w, base }) {
  kit.box(x, base + 0.5, z, w, 1, 0.06, AQUA);
  kit.box(x, base + 1.05, z, w, 0.1, 0.16, STEEL);
}

/**
 * The Rain Oculus: a wide clear bowl on a dark ring, with water that spins down to the hole in its middle.
 * Args: kit: the engine's shape kit. b: ex: { x: 9, z: -30, w: 15 } (w = its width)
 */
export function addOculus(kit, { x, z, w }) {
  const R = w / 2, bowl = [[0.7, 0.2], [R * 0.45, 0.45], [R * 0.8, 1], [R - 0.3, 1.7]].map(([r, y]) => new THREE.Vector2(r, y));
  kit.add(new THREE.CylinderGeometry(R, R - 0.5, 1.6, 40, 1, true).translate(x, 0.8, z), DARK);
  kit.add(new THREE.LatheGeometry(bowl.reverse(), 40).translate(x, 0, z), "#3f7fa8");
  kit.add(new THREE.TorusGeometry(R - 0.15, 0.2, 8, 48).rotateX(Math.PI / 2).translate(x, 1.7, z), AQUA);
  for (let arm = 0; arm < 5; arm++) for (let i = 0; i < 16; i++) {  // foam streaks along five spirals
    const r = 1 + i / 16 * (R - 2), a = arm / 5 * Math.PI * 2 + i * 0.16;
    kit.add(new THREE.IcosahedronGeometry(0.22, 0).scale(1.4, 0.4, 1.4).translate(x + Math.cos(a) * r, 0.35 + 1.4 * (r / R) ** 1.8, z + Math.sin(a) * r), WHITE);
  }
}

/**
 * A raised garden bed: a pale stone edge full of bushes, with orange flowers like the ones beside the real mall.
 * Args: kit: the engine's shape kit. b: ex: { x: 22.7, z: -30, w: 11.4, d: 24 }
 */
export function addGarden(kit, { x, z, w, d }) {
  kit.box(x, 0.35, z, w, 0.7, d, CONCRETE);
  for (let i = 0; i < w * d / 1.6; i++) {
    const s = 0.6 + hash(i, x) * 0.4, bx = x + (hash(i, 1) - 0.5) * (w - 2), bz = z + (hash(i, 2) - 0.5) * (d - 2);
    kit.add(new THREE.IcosahedronGeometry(s, 1).translate(bx, 0.7 + s * 0.4, bz), LEAVES[i % 2]);
    if (i % 4 === 0) kit.add(new THREE.ConeGeometry(0.12, 0.6, 5).translate(bx, 1 + s * 1.4, bz), BLOOM);
  }
}

/**
 * The Louis Vuitton pavilion: two sharp glass crystals on a low deck in the water. She can't reach it.
 * Args: kit: the engine's shape kit. b: ex: { x: -97, z: 52, w: 46, d: 30, height: 14 }
 */
export function addCrystal(kit, { x, z, w, d, height: h }) {
  kit.box(x, -0.6, z, w, 1.6, d, CONCRETE);
  for (const [at, size, color] of [[-0.2, 1, AQUA], [0.24, 0.75, GLASS]]) {
    const geo = new THREE.CylinderGeometry(w * 0.12 * size, w * 0.27 * size, h * size, 5).toNonIndexed();  // sharp flat faces
    geo.computeVertexNormals();
    kit.add(geo.scale(1, 1, d / w * 1.3).translate(x + at * w, 0.2 + h * size / 2, z), color);
  }
}

/**
 * The Apple store: a lit glass ball that floats on the bay, with dark ribs and a walkway to the land. She can't reach it.
 * Args: kit: the engine's shape kit. b: ex: { x: 129, z: 47, w: 30, walk: [[125, 14], [129, 34]] } (walk = the middle line of its walkway)
 */
export function addDome(kit, { x, z, w, walk }) {
  const R = w / 2;
  kit.add(new THREE.CylinderGeometry(R + 1.5, R + 1.5, 1.6, 40).translate(x, -0.6, z), CONCRETE);
  kit.add(new THREE.SphereGeometry(R, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2).translate(x, 0.2, z), AQUA);
  for (let i = 0; i < 8; i++) kit.add(new THREE.TorusGeometry(R + 0.05, 0.12, 6, 32, Math.PI).rotateY(i / 8 * Math.PI).translate(x, 0.2, z), DARK);
  for (const a of [0.25, 0.5, 0.75]) kit.add(new THREE.TorusGeometry(R * Math.cos(a * Math.PI / 2) + 0.05, 0.1, 6, 40).rotateX(Math.PI / 2).translate(x, 0.2 + R * Math.sin(a * Math.PI / 2), z), DARK);
  kit.add(slab(landOutline({ points: walk, w: 4 }), -1.4, -0.05), CONCRETE);
}
