/**
 * The Bangkok dinner cruise's hand-made landmarks: the ship with its two decks, and the lit river banks around it.
 *
 * The engine's plain block can't show a ship, a temple spire or a cable bridge. Modelled on the user's picture
 * (reference/thailand-cruise.png).
 *
 * Called from: worlds/th-cruise/index.html → runWorld({ builders }) → buildWorld → every exported builder
 */
import * as THREE from "three";
import { addSign } from "../engine/build.js";
import { hash, lightPools, slab } from "../engine/details.js";

const WARM = "#ffc873", PURPLE = "#b44cf5", PINK = "#ff5fc4", AQUA = "#9fd8e8";  // these glow (layout style.glow)
const HULL = "#e9e6f0", DARK = "#2c2a38", STEEL = "#8f949e", CLOTH = "#f4efe6", WOOD = "#75594a", GAP = "#5d4638";
const GOLD = "#c9974a", STONE = "#d9c49a", QUAY = "#4b4a5c", GLASS = "#34495e";

/**
 * Dark lines between the boards of a deck, running along the ship.
 * Args: kit: the engine's shape kit. x, w: the deck's centre and length. ex: -16, 32. y: the floor's height. ex: 3.2
 */
function addPlanks(kit, x, w, y) {
  for (let z = -8; z <= 8; z++) kit.box(x, y + 0.01, z, w, 0.02, 0.05, GAP);
}

/**
 * Soft coloured light on a deck.
 * Args: kit: the engine's shape kit. y: the floor's height. ex: 3.2. spots: as in lightPools. ex: [{ x: 5, z: -7, r: 5, color: "#5a1f7a" }]
 */
function addDeckLight(kit, y, spots) {
  const pools = lightPools(spots);
  pools.position.y = y;
  kit.extra.push(pools);
}

/**
 * The hull with its bow and neon lines, the open lower deck's boards and light strings, and the ship's colours on the
 * river. The strings hang on the far side only, so they never cover her.
 * Args: kit: the engine's shape kit. (the ship has one fixed size, shared with `land` in layout.json)
 */
export function addShip(kit) {
  const bow = [[27, 9.3], [31.5, 7.4], [36, 3.2], [38.5, 0], [36, -3.2], [31.5, -7.4], [27, -9.3]];
  kit.add(slab([[-31.5, -9.3], [-33, -7.5], [-33, 7.5], [-31.5, 9.3], ...bow], -2, -0.1), HULL);
  kit.add(slab(bow, -0.1, 1.2), HULL);
  kit.box(35.5, 2.6, 0, 0.12, 2.8, 0.12, STEEL);  // flagpole
  kit.box(34.9, 3.6, 0, 1.1, 0.7, 0.05, PINK);
  for (const s of [-1, 1]) {
    kit.box(-2.2, -0.35, s * 9.33, 58, 0.16, 0.08, PURPLE);
    kit.box(-2.2, -0.75, s * 9.33, 58, 0.08, 0.08, PINK);
  }
  addPlanks(kit, -16, 31, 0);
  for (let x = -31; x <= -7; x += 4) {
    kit.box(x, 1.7, -8.9, 0.1, 3.4, 0.1, STEEL);
    if (x < -7) for (let i = 0; i < 8; i++) {
      const t = i / 8, sag = 0.6 * 4 * t * (1 - t);
      kit.add(new THREE.IcosahedronGeometry(0.09, 0).translate(x + t * 4, 3.35 - sag, -8.9), i % 2 ? WARM : PINK);
    }
  }
  for (let i = 0; i < 46; i++) {  // the ship lights on the water, each 1 mm higher, so crossing ones don't flicker
    const far = hash(i, 3) * 9, x = -31 + hash(i, 4) * 58;
    kit.box(x, -1.07 + i * 0.001, 10.2 + far, 1.5 + hash(i, 5) * 3, 0.03, 0.14, i % 2 ? "#4c3a8a" : "#7a3a80");
  }
  addDeckLight(kit, 0, [
    ...[-27, -22, -17, -12].flatMap((x) => [-3, 1.5, 6].map((z) => ({ x, z, r: 3, color: "#6e4a24" }))),
    ...[-29, -20, -11].map((x) => ({ x, z: 8, r: 5, color: "#4a1f6a" })),
    { x: -15, z: -6, r: 7, color: "#6e4a24" }, { x: -7, z: 0, r: 4, color: "#6a1f55" },
  ]);
}

/**
 * The closed dining room with its lit windows, and the open top deck on its roof with the lit dance floor in the middle.
 * Args: kit: the engine's shape kit. b: ex: { x: 13.5, z: 0, w: 27, d: 18, top: 3.2, sign: "BANGKOK CHAOPHRAYA CRUISE" }
 */
export function addTopDeck(kit, { x, z, w, d, top, sign }) {
  const front = z + d / 2, bow = x + w / 2;
  kit.box(x, (top - 0.1) / 2, z, w, top - 0.1, d, HULL);
  kit.box(x, top - 0.05, z, w, 0.1, d, WOOD);
  kit.box(x, 1.4, z, w - 1.4, 1.2, d + 0.12, WARM);
  kit.box(x, 1.75, z, w + 0.12, 0.9, d - 2, WARM);
  for (let t = 1.5; t < w; t += 2) kit.box(x - w / 2 + t, 1.4, front + 0.06, 0.14, 1.3, 0.12, DARK);
  for (let t = 2; t < d; t += 2) kit.box(bow + 0.06, 1.75, front - t, 0.12, 1, 0.14, DARK);
  kit.box(x, top - 0.12, z, w + 0.3, 0.12, d + 0.3, PURPLE);
  kit.box(x, 0.3, z, w + 0.14, 0.1, d + 0.14, PINK);
  addSign(kit, sign, x, 2.55, front + 0.16, 6.5, { bg: "#2a1a4a", fg: "#ffffff" });
  addPlanks(kit, x, w - 0.5, top);
  for (let i = -3; i < 3; i++) for (let j = -3; j < 3; j++)
    kit.box(x + 1.5 + i, top + 0.03, z + 0.5 + j, 0.94, 0.02, 0.94, (i + j) % 2 ? "#4c3a8a" : "#7a3a80");  // around [14.5, 0]
  addDeckLight(kit, top, [
    { x: 14.5, z: 0, r: 8, color: "#5a1f7a" }, { x: 3, z: 0, r: 4, color: "#6a1f55" },
    ...[5, 14, 23].flatMap((px) => [-7, 7].map((pz) => ({ x: px, z: pz, r: 5, color: px === 14 ? "#6a1f55" : "#4a1f6a" }))),
  ]);
}

/**
 * The stairs between the decks: solid steps with lit edges, a wall on each side, and a glowing arch at the top.
 * Args: kit: the engine's shape kit. b: ex: { x: -3.2, z: 0, w: 6.4, d: 4.1, top: [0, 3.2] } (rises toward +x)
 */
export function addStairs(kit, { x, z, w, d, top: [low, high] }) {
  const STEPS = 16, deep = w / STEPS, rise = high - low, slope = Math.atan(rise / w), long = Math.hypot(rise, w);
  for (let i = 0; i < STEPS; i++) {
    const y = low + (i + 0.5) / STEPS * rise, sx = x - w / 2 + (i + 0.5) * deep;
    kit.box(sx, y / 2, z, deep, y, d, WOOD);
    kit.box(sx - deep / 2 + 0.04, y, z, 0.06, 0.04, d - 0.3, i % 2 ? PURPLE : PINK);
  }
  for (const s of [-1, 1]) {
    const side = z + s * (d / 2 + 0.25);
    const sloped = (up, h, t, color) => kit.add(new THREE.BoxGeometry(long, h, t).rotateZ(slope).translate(x, low + rise / 2 + up, side), color);
    sloped(0, 0.7, 0.4, HULL);
    sloped(0.95, 0.1, 0.14, PURPLE);
    for (let t = 0.1; t < 1; t += 0.2) kit.box(x - w / 2 + t * w, low + t * rise + 0.6, side, 0.07, 0.8, 0.07, STEEL);
    kit.box(x + w / 2 + 0.2, high + 1.6, side, 0.25, 3.2, 0.25, PURPLE);
  }
  kit.box(x + w / 2 + 0.2, high + 3.2, z, 0.25, 0.25, d + 0.75, PURPLE);
}

/**
 * A deck rail: a steel top bar with a neon line, two thin bars and a post every 2 m, along its longer side.
 * Args: kit: the engine's shape kit. b: ex: { x: 13.5, z: -8.9, w: 27, d: 0.2, base: 3.2 } (base = the floor's height)
 */
export function addRail(kit, { x, z, w, d, base }) {
  const alongX = w > d, len = Math.max(w, d);
  const bar = (y, t, color) => kit.box(x, base + y, z, alongX ? w : t, t, alongX ? t : d, color);
  bar(1.1, 0.1, STEEL);
  bar(1.0, 0.06, PINK);
  for (const y of [0.35, 0.68]) bar(y, 0.04, STEEL);
  const n = Math.round(len / 2);
  for (let i = 0; i <= n; i++) {
    const t = (i / n - 0.5) * (len - 0.1);
    kit.box(x + (alongX ? t : 0), base + 0.55, z + (alongX ? 0 : t), 0.08, 1.1, 0.08, STEEL);
  }
}

/**
 * The buffet: a long clothed counter with steel food trays, plates at one end, and a warm lamp bar over it.
 * Args: kit: the engine's shape kit. b: ex: { x: -15, z: -7.9, w: 14, d: 1.6 } (its front faces +z)
 */
export function addBuffet(kit, { x, z, w, d }) {
  const FOOD = ["#d9822b", "#b8402e", "#5e8f44", "#f2c84b", "#e9d8b0"], left = x - w / 2;
  kit.box(x, 0.45, z, w, 0.9, d, CLOTH);
  kit.box(x, 0.92, z, w + 0.1, 0.06, d + 0.1, DARK);
  kit.box(x, 0.2, z + d / 2 + 0.03, w, 0.08, 0.05, PURPLE);
  for (let i = 0; i < 9; i++) {
    const tx = left + 2.2 + i * 1.35;
    kit.box(tx, 1.0, z, 1.1, 0.14, 0.9, STEEL);
    kit.box(tx, 1.08, z, 0.95, 0.06, 0.75, FOOD[i % FOOD.length]);
  }
  for (let i = 0; i < 3; i++) kit.add(new THREE.CylinderGeometry(0.2, 0.2, 0.25, 12).translate(left + 0.7, 1.07, z - 0.5 + i * 0.5), CLOTH);
  for (const t of [0.15, w / 2, w - 0.15]) kit.box(left + t, 1.5, z - d / 2 + 0.1, 0.08, 1.2, 0.08, STEEL);
  kit.box(x, 2.1, z - 0.4, w, 0.1, 0.5, DARK);
  kit.box(x, 2.03, z - 0.4, w - 0.4, 0.05, 0.3, WARM);
}

/**
 * A low bar counter beside the stairs, with bottles. It fills the corner that the top deck hides from the camera.
 * Args: kit: the engine's shape kit. b: ex: { x: -1.8, z: 5.8, w: 3.2, d: 6 }
 */
export function addBar(kit, { x, z, w, d }) {
  kit.box(x, 0.5, z, w, 1, d, "#3d2a4f");
  kit.box(x, 1.04, z, w + 0.15, 0.08, d + 0.1, DARK);
  kit.box(x, 0.9, z, w + 0.08, 0.08, d + 0.08, PINK);
  for (let i = 0; i < 7; i++) kit.add(new THREE.CylinderGeometry(0.07, 0.09, 0.4, 8).translate(x - w / 2 + 0.5, 1.28, z - d / 2 + 0.6 + i * 0.8), i % 2 ? AQUA : WARM);
}

/**
 * A dinner table for two: a white cloth, two plates, a candle and a chair on each side.
 * Args: kit: the engine's shape kit. b: ex: { x: -17, z: 1.5 } (the chairs stand along x)
 */
export function addTable(kit, { x, z }) {
  kit.box(x, 0.38, z, 1.2, 0.76, 1.2, CLOTH);
  kit.add(new THREE.CylinderGeometry(0.05, 0.05, 0.22, 8).translate(x, 0.87, z), WARM);
  for (const s of [-1, 1]) {
    kit.add(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 16).translate(x + s * 0.36, 0.78, z), STEEL);
    kit.box(x + s * 0.95, 0.24, z, 0.48, 0.48, 0.5, "#5b2f66");
    kit.box(x + s * 1.17, 0.7, z, 0.08, 0.5, 0.5, "#5b2f66");
  }
}

/**
 * The music stand at the bow end of the top deck: a desk between two speakers.
 * Args: kit: the engine's shape kit. b: ex: { x: 25.4, z: 0, w: 1.6, d: 5, base: 3.2 }
 */
export function addStage(kit, { x, z, w, d, base }) {
  kit.box(x, base + 0.5, z, w * 0.6, 1, d - 2.4, DARK);
  kit.box(x - w * 0.3 - 0.02, base + 0.6, z, 0.06, 0.12, d - 2.6, PINK);
  for (const s of [-1, 1]) {
    kit.box(x, base + 0.9, z + s * (d / 2 - 0.5), 0.9, 1.8, 0.9, DARK);
    kit.box(x, base + 1.84, z + s * (d / 2 - 0.5), 0.92, 0.06, 0.92, PURPLE);
  }
}

/**
 * A river bank: a stone quay down into the water.
 * Args: kit: the engine's shape kit. b: ex: { x: 0, z: -74, w: 320, d: 100 }
 */
export function addBank(kit, { x, z, w, d }) {
  kit.box(x, -1, z, w, 2, d, QUAY);
}

/**
 * A city building at night: some of its windows are lit. Only the two sides the camera sees (+x, +z) have windows.
 * Args: kit: the engine's shape kit. b: ex: { x: 42, z: -42, w: 13, d: 13, height: 48, wall: "#4a3f4c" }
 */
export function addTower(kit, { x, z, w, d, height: h, wall }) {
  kit.box(x, h / 2, z, w, h, d, wall);
  kit.box(x, h + 0.15, z, w + 0.4, 0.3, d + 0.4, h > 40 ? PURPLE : WARM);
  for (let y = 2; y < h - 1; y += 3.2) {
    for (let t = 1.5; t < w - 1; t += 2.4) if (hash(x + t, y) < 0.5) kit.box(x - w / 2 + t, y, z + d / 2, 1.3, 1.5, 0.12, WARM);
    for (let t = 1.5; t < d - 1; t += 2.4) if (hash(z + t, y) < 0.5) kit.box(x + w / 2, y, z + d / 2 - t, 0.12, 1.5, 1.3, WARM);
  }
}

/**
 * ICONSIAM, the mall behind the ship in the picture: glass terraces that step back to the right, under a wide roof
 * of slanted gold beams.
 * Args: kit: the engine's shape kit. b: ex: { x: 8, z: -41, w: 46, d: 22, height: 24 }
 */
export function addMall(kit, { x, z, w, d, height: h }) {
  const TIERS = 5, rise = h * 0.75 / TIERS, right = x + w / 2, back = z - d / 2;
  for (let i = 0; i < TIERS; i++) {
    const tw = w * (1 - i * 0.13), td = d * (1 - i * 0.12), tx = right - tw / 2, tz = back + td / 2, y = i * rise;
    kit.box(tx, y + rise / 2, tz, tw, rise, td, GLASS);
    kit.box(tx, y + rise * 0.45, tz, tw + 0.1, rise * 0.45, td + 0.1, WARM);
    kit.box(tx, y + rise - 0.1, tz, tw + 1, 0.4, td + 1, STONE);  // ends 0.1 m above the glass: equal heights flicker
    for (let t = 2; t < tw; t += 2.5) kit.box(tx - tw / 2 + t, y + rise / 2, tz + td / 2 + 0.1, 0.2, rise, 0.2, DARK);
  }
  const base = h * 0.75, tall = h * 0.45, top = w * 0.48;
  for (let i = 0; i <= 12; i++) {  // beams that lean out to the left, more at the left end
    const lean = -(1 - i / 12) * 0.6;
    kit.add(new THREE.BoxGeometry(0.35, tall, d * 0.5).translate(0, tall / 2, 0).rotateZ(-lean).translate(right - top + i / 12 * top, base, back + d * 0.26), GOLD);
  }
  kit.box(right - top / 2 - 2, base + tall * 0.92, back + d * 0.26, top + 5, 0.5, d * 0.55, WARM);
}

/**
 * Wat Arun: one tall stepped spire (a prang) with four small ones around it, on a terrace with lit edges.
 * Args: kit: the engine's shape kit. b: ex: { x: -36, z: -39, w: 18, height: 25 }
 */
export function addTemple(kit, { x, z, w, height: h }) {
  const spire = (sx, sz, r, tall) => {
    const side = [[1, 0], [0.9, 0.12], [0.72, 0.14], [0.66, 0.28], [0.5, 0.3], [0.45, 0.42], [0.28, 0.45], [0.26, 0.7], [0.16, 0.86], [0.04, 0.93], [0.02, 1]];
    kit.add(new THREE.LatheGeometry(side.map(([a, y]) => new THREE.Vector2(a * r, y * tall)), 12).translate(sx, 0.8, sz), STONE);
    for (const [a, y] of [[0.9, 0.12], [0.66, 0.28], [0.45, 0.42]]) kit.add(new THREE.TorusGeometry(a * r, 0.12, 6, 24).rotateX(Math.PI / 2).translate(sx, 0.8 + y * tall, sz), WARM);
  };
  kit.box(x, 0.4, z, w, 0.8, w, STONE);
  kit.box(x, 0.6, z, w + 0.2, 0.12, w + 0.2, WARM);
  spire(x, z, w * 0.33, h);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) spire(x + sx * w * 0.38, z + sz * w * 0.38, w * 0.11, h * 0.42);
}

/**
 * Rama VIII Bridge: a road over the river that hangs on gold cables from one tall pylon on the far bank.
 * Args: kit: the engine's shape kit. b: ex: { x: -66, z: 18, w: 6, d: 100, height: 38 } (the road runs along z)
 */
export function addBridge(kit, { x, z, w, d, height: h }) {
  const ROAD = 7, far = z - d / 2, foot = far + 4;
  kit.box(x, ROAD, z, w, 0.8, d, QUAY);
  for (const s of [-1, 1]) {
    kit.box(x + s * w / 2, ROAD + 0.6, z, 0.12, 0.2, d, WARM);
    const leg = Math.hypot(w / 2 + 1, h * 0.7);
    kit.add(new THREE.BoxGeometry(1.1, leg, 1.4).rotateZ(s * Math.atan((w / 2 + 1) / (h * 0.7))).translate(x + s * (w / 2 + 1) / 2, h * 0.35, foot), STONE);
  }
  kit.box(x, h * 0.85, foot, 1.3, h * 0.32, 1.4, STONE);
  for (let end = foot + 12; end < z + d / 2 - 8; end += 6) {
    const top = h * 0.97 - (d - (end - foot)) * 0.06, run = end - foot;  // the longest cable starts highest
    kit.add(new THREE.BoxGeometry(0.1, 0.1, Math.hypot(run, top - ROAD)).rotateX(Math.atan2(top - ROAD, run)).translate(x, (top + ROAD) / 2, foot + run / 2), WARM);
  }
}
