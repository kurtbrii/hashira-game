/**
 * The SciHigh canteen's furniture and walls: a typical Philippine public-school canteen, drawn as boxes.
 *
 * The engine only knows whole buildings, so an interior needs its own kinds for walls, the kitchen strip,
 * the serving counter, the long tables and the hand-wash sink. Each is solid by its layout rectangle.
 *
 * Called from: worlds/scihigh-canteen/index.html → runWorld({ builders }) → buildWorld → addWall, addKitchen, addCounter, addTable, addSink
 */
import * as THREE from "three";
import { addSign } from "../engine/build.js";

// Palette strings shared with the other worlds (world-add-details palette.md), so they merge into few meshes.
const WOOD = "#9a6a45", METAL = "#3b3f44", STEEL = "#cfd3cf", WHITE = "#f5f0e6", GLASS = "#3e5f7a", DARK = "#6b4a33";
const RED = "#c4433a", BLUE = "#2f5d8a", YELLOW = "#f2c84b", PINK = "#e48aa6", RICE = "#f7f1e3", BREAD = "#e0902a";
const VIANDS = [DARK, "#c97b4a", YELLOW, "#5e8f44", RICE, RED, BREAD, PINK];  // adobo, menudo, pancit, chopsuey, boiled eggs, afritada, fried chicken, hotdog
const TOP = 0.96;  // counter top height in metres

/**
 * A canteen wall to `h` metres with a cap in the outside roof red. The near walls (+z, +x) are cut low so the camera sees in.
 * Args: kit: the engine's shape kit. b: ex: { x: 0, z: -4.94, w: 14, d: 0.12, h: 2.4, wall: "#f1e6d2", trim: "#b54a3a" }
 */
export function addWall(kit, b) {
  kit.box(b.x, b.h / 2, b.z, b.w, b.h, b.d, b.wall);
  kit.box(b.x, b.h + 0.04, b.z, b.w, 0.08, b.d, b.trim);
}

/**
 * The kitchen strip behind the counter: a gas stove with an LPG tank, a sink, open shelves, a drinks ref, a prep table,
 * a chest freezer, a second shelf, the menu board with prices and a CLAYGO sign on the back wall.
 * Items sit at fixed metres from the left end, so the strip must be about 13.8 m long.
 * Its floor (the staff aisle) stays open to the eye but blocks walking.
 * Args: kit: the engine's shape kit.
 *       b: ex: { x: 0, z: -4.19, w: 13.76, d: 1.38, sign: "CANTEEN", sub: "RICE ₱15 · ULAM ₱40 · TINAPAY ₱10 · PINEAPPLE JUICE ₱15" }
 */
export function addKitchen(kit, b) {
  const back = b.z - b.d / 2, left = b.x - b.w / 2, z = back + 0.3;
  addStove(kit, left + 0.9, z);
  kit.add(new THREE.CylinderGeometry(0.17, 0.17, 0.6, 12).translate(left + 2.05, 0.3, back + 0.25), BLUE);  // LPG tank
  kit.box(left + 3.1, 0.43, z, 1.4, 0.86, 0.6, STEEL);  // sink counter
  kit.box(left + 3.1, 0.865, z, 1.0, 0.02, 0.4, METAL);  // basin
  kit.box(left + 3.1, 1.05, back + 0.08, 0.04, 0.35, 0.04, METAL);  // faucet
  addShelves(kit, left + 5.1, back + 0.2);
  kit.box(left + 7.2, 0.95, back + 0.35, 0.8, 1.9, 0.7, RED);  // drinks ref
  kit.box(left + 7.2, 1.1, back + 0.71, 0.66, 1.2, 0.02, GLASS);
  kit.box(left + 1.9, 1.95, back + 0.01, 3.1, 0.72, 0.02, WOOD);  // menu board frame
  addSign(kit, b.sign, left + 1.9, 1.95, back + 0.03, 3, { sub: b.sub, bg: "#4f7f6e", fg: "#fffbe8" });
  kit.box(left + 8.6, 0.43, z, 1.6, 0.86, 0.6, STEEL);  // prep table
  kit.box(left + 8.4, 0.88, z, 0.6, 0.04, 0.4, WOOD);  // chopping board
  kit.add(new THREE.CylinderGeometry(0.2, 0.14, 0.14, 12).translate(left + 9.1, 0.93, z), WHITE);  // mixing bowl
  kit.box(left + 10.5, 0.42, z, 1.4, 0.84, 0.6, WHITE);  // chest freezer
  kit.box(left + 10.5, 0.86, z, 1.44, 0.04, 0.64, METAL);  // its lid line
  addShelves(kit, left + 12.6, back + 0.2);
  addSign(kit, "CLAYGO", left + 9.5, 1.95, back + 0.03, 1.6, { sub: "CLEAN AS YOU GO" });
}

/**
 * A steel stove table with two burners: a big rice pot (kaldero) on one, a wok (kawali) on the other.
 * Args: kit: the engine's shape kit. x, z: table centre in metres. ex: -5.98, -4.58
 */
function addStove(kit, x, z) {
  kit.box(x, 0.4, z, 1.8, 0.8, 0.6, STEEL);
  for (const dx of [-0.4, 0.4]) kit.box(x + dx, 0.83, z, 0.4, 0.06, 0.4, METAL);
  kit.add(new THREE.CylinderGeometry(0.25, 0.22, 0.4, 16).translate(x - 0.4, 1.06, z), STEEL);
  kit.add(new THREE.CylinderGeometry(0.28, 0.1, 0.12, 16).translate(x + 0.4, 0.92, z), METAL);
}

/**
 * Open steel shelves, 1.8 m tall, with stacked plates and jars on each board.
 * Args: kit: the engine's shape kit. x, z: shelf centre in metres. ex: -1.78, -4.68
 */
function addShelves(kit, x, z) {
  for (const dx of [-0.95, 0.95]) kit.box(x + dx, 0.9, z, 0.04, 1.8, 0.4, METAL);
  [0.4, 0.85, 1.3, 1.75].forEach((y, row) => {
    kit.box(x, y, z, 1.9, 0.03, 0.4, STEEL);
    for (let i = 0; i < 5; i++) kit.box(x - 0.7 + i * 0.35, y + 0.08, z, 0.22, 0.13, 0.22, [WHITE, YELLOW, RED][(i + row) % 3]);
  });
}

/**
 * The serving counter: a wooden body with a white top, a glass food display of viands in steel trays,
 * the rice pot, a basket of bread, strips of chips hanging from a rod, a jug of pineapple juice with cups,
 * and a tray of macaroons near the right end (where the heart memory floats). Taps on it go to its door ring.
 * Items sit at fixed metres from the left end, so the counter must be about 13.8 m long.
 * Args: kit: the engine's shape kit. b: ex: { x: 0, z: -3.2, w: 13.76, d: 0.6, floors: 1, door: [0, -2] }
 */
export function addCounter(kit, b) {
  const left = b.x - b.w / 2;
  kit.box(b.x, (TOP - 0.06) / 2, b.z, b.w, TOP - 0.06, b.d, WOOD);
  kit.box(b.x, TOP - 0.03, b.z + 0.05, b.w, 0.06, b.d + 0.1, WHITE);
  addDisplay(kit, left + 3.4, b.z, 6);
  kit.add(new THREE.CylinderGeometry(0.28, 0.26, 0.4, 16).translate(left + 7, TOP + 0.2, b.z), STEEL);  // rice pot
  kit.add(new THREE.SphereGeometry(0.26, 16, 8).scale(1, 0.3, 1).translate(left + 7, TOP + 0.4, b.z), RICE);
  kit.box(left + 7.75, TOP + 0.08, b.z, 0.6, 0.16, 0.4, WHITE);  // bread basket
  for (let i = 0; i < 6; i++) kit.add(new THREE.SphereGeometry(0.07, 8, 6).translate(left + 7.55 + (i % 3) * 0.2, TOP + 0.19, b.z + (i < 3 ? -0.08 : 0.08)), BREAD);
  addChips(kit, left + 9.2, b.z);
  kit.add(new THREE.CylinderGeometry(0.16, 0.16, 0.4, 16).translate(left + 10.6, TOP + 0.2, b.z), YELLOW);  // pineapple juice jug
  kit.add(new THREE.CylinderGeometry(0.17, 0.17, 0.04, 16).translate(left + 10.6, TOP + 0.42, b.z), STEEL);
  for (let i = 0; i < 3; i++) kit.add(new THREE.CylinderGeometry(0.045, 0.035, 0.1, 8).translate(left + 10.95, TOP + 0.05 + i * 0.06, b.z + 0.1), WHITE);  // stacked cups
  kit.box(left + 11.4, TOP + 0.015, b.z + 0.05, 0.5, 0.03, 0.36, WHITE);  // macaroon tray
  for (let i = 0; i < 9; i++) kit.add(new THREE.CylinderGeometry(0.045, 0.05, 0.06, 8).translate(left + 11.25 + (i % 3) * 0.15, TOP + 0.06, b.z - 0.07 + Math.floor(i / 3) * 0.12), BREAD);
}

/**
 * The glass food display: a steel-framed case (the glass itself is left out so the food shows) over a row of trays,
 * each with a different viand.
 * Args: kit: the engine's shape kit. x, z: case centre in metres. ex: -3.48, -3.2. w: case length. ex: 6
 */
function addDisplay(kit, x, z, w) {
  const h = 0.45, d = 0.5, bar = (bx, by, bz, bw, bh, bd) => kit.box(bx, by, bz, bw, bh, bd, METAL);
  for (const sz of [-1, 1]) bar(x, TOP + h, z + sz * d / 2, w, 0.03, 0.03);
  for (const sx of [-1, 1]) {
    bar(x + sx * w / 2, TOP + h, z, 0.03, 0.03, d);
    for (const sz of [-1, 1]) bar(x + sx * w / 2, TOP + h / 2, z + sz * d / 2, 0.03, h, 0.03);
  }
  kit.box(x, TOP + 0.08, z + d / 2, w, 0.16, 0.02, GLASS);  // low glass lip, short enough to see the trays over
  const n = VIANDS.length, tw = w / n;
  VIANDS.forEach((food, i) => {
    const tx = x - w / 2 + (i + 0.5) * tw;
    kit.box(tx, TOP + 0.04, z, tw - 0.1, 0.08, 0.36, STEEL);
    kit.box(tx, TOP + 0.09, z, tw - 0.2, 0.04, 0.28, food);
  });
}

/**
 * Chips and snacks in strips, hanging from a metal rod on two posts at the end of the counter.
 * Args: kit: the engine's shape kit. x, z: rod centre in metres. ex: 2.32, -3.2
 */
function addChips(kit, x, z) {
  for (const dx of [-0.75, 0.75]) kit.box(x + dx, TOP + 0.5, z, 0.04, 1.0, 0.04, METAL);
  kit.box(x, TOP + 1.0, z, 1.54, 0.03, 0.03, METAL);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) {
    kit.box(x - 0.55 + i * 0.22, TOP + 0.88 - j * 0.2, z, 0.15, 0.18, 0.03, [YELLOW, RED, BLUE, PINK][(i + j) % 4]);
  }
}

/**
 * A long canteen table (0.2 m shorter than `w`) with a bench along each long side, on metal leg frames.
 * Args: kit: the engine's shape kit. b: ex: { x: -5.2, z: 0, w: 3, d: 1.5 }
 */
export function addTable(kit, b) {
  const lx = b.w / 2 - 0.4;
  kit.box(b.x, 0.74, b.z, b.w - 0.2, 0.05, 0.75, WOOD);
  for (const sx of [-1, 1]) kit.box(b.x + sx * lx, 0.36, b.z, 0.06, 0.72, 0.6, METAL);
  for (const sz of [-1, 1]) {
    const bz = b.z + sz * (b.d / 2 - 0.17);
    kit.box(b.x, 0.44, bz, b.w - 0.2, 0.05, 0.3, WOOD);
    for (const sx of [-1, 1]) kit.box(b.x + sx * lx, 0.21, bz, 0.05, 0.42, 0.05, METAL);
  }
}

/**
 * A hand-wash sink against the wall: a white stand, a basin, a faucet, and a small mirror above it.
 * Built for the left (−x) wall, facing +x.
 * Args: kit: the engine's shape kit. b: ex: { x: -6.63, z: -1.8, w: 0.5, d: 1.0 }
 */
export function addSink(kit, b) {
  const wall = b.x - b.w / 2;
  kit.box(b.x, 0.4, b.z, b.w, 0.8, b.d, WHITE);
  kit.box(b.x + 0.03, 0.81, b.z, b.w - 0.16, 0.02, b.d - 0.3, METAL);
  kit.box(wall + 0.08, 0.98, b.z, 0.04, 0.3, 0.04, METAL);
  kit.box(wall + 0.01, 1.5, b.z, 0.02, 0.5, 0.6, GLASS);
}
