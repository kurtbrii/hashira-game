/**
 * Builders for the inside of the SciHigh Classroom Wing: walls with jalousie windows, the corridor parapet,
 * student armchairs, the teacher's table, the green board, the stairs and the comfort room.
 *
 * The engine only knows whole buildings (block, court). An interior needs walls and furniture she walks around,
 * so each is a solid layout building with its own kind, drawn here. Sizes follow a typical PH public-school room.
 *
 * Called from: worlds/scihigh-classrooms/index.html → runWorld({ builders }) → buildWorld → addWall, addParapet,
 *              addDesks, addTable, addBoard, addStairs, addComfortRoom, addLanding, addRailing
 */
import * as THREE from "three";
import { FLOOR, addSign } from "../engine/build.js";
import { hash } from "../engine/details.js";

const WALL_H = 2.4;      // lower than a real 3 m wall, so the walls never hide her (she is 1.5 m)
const PARAPET_H = 1.0;   // the low corridor wall on the courtyard side
const WALL = "#efe2b8", WAINSCOT = "#557f50", FRAME = "#fbf6ec", GLASS = "#3e5f7a";  // wall cream and roof green from the outside
const WOOD = "#9a6a45", DARK_WOOD = "#6b4a33", METAL = "#3b3f44", STONE = "#d9c7a8", BOARD = "#3d6b52", SLAB = "#cfd3cf";

/**
 * A straight cream wall, 2.4 m high, with a green wainscot band and framed jalousie windows.
 * Args: kit: the engine's shape kit. b: one layout building; the long side is the wall's direction.
 *       ex: { x: 0, z: -3.9, w: 55.6, d: 0.2, windows: [-26.5, -24] } (windows: centres along the wall, optional)
 */
export function addWall(kit, b) {
  const alongX = b.w > b.d, thick = Math.min(b.w, b.d);
  kit.box(b.x, WALL_H / 2, b.z, b.w, WALL_H, b.d, WALL);
  kit.box(b.x, 0.45, b.z, alongX ? b.w : thick + 0.04, 0.9, alongX ? thick + 0.04 : b.d, WAINSCOT);
  for (const t of b.windows ?? []) addWindow(kit, alongX ? t : b.x, alongX ? b.z : t, alongX, thick);
}

/**
 * One framed jalousie window through a wall: a white frame, glass, and three white slats. Seen from both sides.
 * Args: kit: the engine's shape kit. x, z: window centre. ex: -24, -3.9. alongX: the wall runs along x. ex: true
 *       thick: wall thickness in metres. ex: 0.2
 */
function addWindow(kit, x, z, alongX, thick) {
  const box = (y, len, h, out, color) => kit.box(x, y, z, alongX ? len : thick + out, h, alongX ? thick + out : len, color);
  box(1.5, 1.84, 1.24, 0.04, FRAME);
  box(1.5, 1.6, 1.0, 0.08, GLASS);
  for (const y of [1.25, 1.5, 1.75]) box(y, 1.6, 0.04, 0.1, FRAME);
}

/**
 * The corridor's low wall on the courtyard side: a 1 m cream wall with a white cap, and square columns about
 * every 4 m that would hold up the floor above. Runs along x.
 * Args: kit: the engine's shape kit. b: ex: { x: -14.9, z: 3.925, w: 25.8, d: 0.15 }
 */
export function addParapet(kit, b) {
  kit.box(b.x, PARAPET_H / 2, b.z, b.w, PARAPET_H, b.d, WALL);
  kit.box(b.x, PARAPET_H + 0.03, b.z, b.w, 0.06, b.d + 0.06, FRAME);
  const n = Math.max(1, Math.round(b.w / 4));
  for (let i = 0; i <= n; i++) kit.box(b.x - b.w / 2 + 0.15 + i * (b.w - 0.3) / n, WALL_H / 2, b.z, 0.3, WALL_H, 0.3, WALL);
}

/**
 * A block of student armchairs facing −x (the board), about 0.8 m apart in x and 0.7 m in z, filling the block.
 * The block is one solid rectangle, so she walks the aisles around it, not between chairs.
 * Args: kit: the engine's shape kit. b: ex: { x: -23.4, z: -2.3, w: 4.8, d: 2.8, floors: 0, door: [-21.7, 0.4] }
 *       (floors: 0 keeps the engine's tap box 2 m tall, so taps in the aisles still walk to the aisle)
 */
export function addDesks(kit, b) {
  const nx = Math.round(b.w / 0.8), nz = Math.round(b.d / 0.7);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    addArmchair(kit, b.x - b.w / 2 + (i + 0.5) * b.w / nx, b.z - b.d / 2 + (j + 0.5) * b.d / nz);
  }
}

/**
 * One school armchair facing −x: a wooden seat, a backrest on its +x side, a writing tablet on its right (−z),
 * and two metal side frames.
 * Args: kit: the engine's shape kit. x, z: chair centre. ex: -25.4, -3.35
 */
function addArmchair(kit, x, z) {
  kit.box(x, 0.43, z, 0.45, 0.05, 0.45, WOOD);
  kit.box(x + 0.21, 0.7, z, 0.04, 0.45, 0.42, WOOD);
  kit.box(x - 0.1, 0.68, z - 0.18, 0.5, 0.03, 0.25, WOOD);
  for (const s of [-1, 1]) kit.box(x, 0.2, z + s * 0.2, 0.42, 0.4, 0.03, METAL);
}

/**
 * The teacher's wooden table with four legs, a stack of papers, and her chair on the board side (−x), facing +x.
 * Args: kit: the engine's shape kit. b: ex: { x: -26.75, z: -2.0, w: 0.8, d: 1.4 }
 */
export function addTable(kit, b) {
  kit.box(b.x, 0.74, b.z, b.w, 0.05, b.d, DARK_WOOD);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) kit.box(b.x + sx * (b.w / 2 - 0.06), 0.36, b.z + sz * (b.d / 2 - 0.06), 0.06, 0.72, 0.06, DARK_WOOD);
  kit.box(b.x, 0.775, b.z - b.d / 4, 0.3, 0.02, 0.4, FRAME);
  const cx = b.x - b.w / 2 - 0.35;
  kit.box(cx, 0.45, b.z, 0.42, 0.05, 0.42, WOOD);
  kit.box(cx - 0.19, 0.72, b.z, 0.04, 0.5, 0.4, WOOD);
  for (const s of [-1, 1]) kit.box(cx, 0.21, b.z + s * 0.18, 0.4, 0.42, 0.03, METAL);
}

/**
 * The green chalkboard on a room's −x wall, facing +x: a wooden frame, the board, a chalk ledge, and a few
 * lines of chalk writing (lengths from the position hash, so each room differs but reloads match).
 * Args: kit: the engine's shape kit. b: the board's thin footprint against the wall. ex: { x: -19.85, z: -1.25, w: 0.1, d: 3.6 }
 */
export function addBoard(kit, b) {
  const face = b.x + b.w / 2;
  kit.box(b.x, 1.45, b.z, b.w, 1.3, b.d, WOOD);
  kit.box(b.x + 0.02, 1.45, b.z, b.w, 1.16, b.d - 0.14, BOARD);
  kit.box(face + 0.05, 0.84, b.z, 0.1, 0.04, b.d - 0.1, WOOD);
  for (let i = 0; i < 3; i++) {
    const len = 1 + hash(b.x, i) * 1.6;
    kit.box(face + 0.03, 1.8 - i * 0.22, b.z - b.d / 2 + 0.3 + len / 2, 0.01, 0.04, len, FRAME);
  }
}

/**
 * The stairs to the second floor: 16 stone steps rising toward −z from the corridor to one storey up, with a
 * metal handrail on the +x side. She climbs them: the layout's `top: [0, 3.2]` and `up: "n"` give her height.
 * Args: kit: the engine's shape kit. b: ex: { x: -2.4, z: -0.25, w: 3.0, d: 3.5, top: [0, 3.2], up: "n" }
 */
export function addStairs(kit, b) {
  const STEPS = 16, rise = FLOOR / STEPS, tread = b.d / STEPS, front = b.z + b.d / 2, rail = b.x + b.w / 2 - 0.1;
  for (let i = 0; i < STEPS; i++) kit.box(b.x, (i + 1) * rise / 2, front - (i + 0.5) * tread, b.w, (i + 1) * rise, tread, STONE);
  for (let i = 0; i < STEPS; i += 5) kit.box(rail, (i + 1) * rise + 0.45, front - (i + 0.5) * tread, 0.05, 0.9, 0.05, METAL);
  const dy = FLOOR - rise, dz = b.d - tread;
  kit.add(new THREE.BoxGeometry(0.06, 0.06, Math.hypot(dy, dz)).rotateX(Math.atan2(dy, dz)).translate(rail, (rise + FLOOR) / 2 + 0.9, b.z), METAL);
}

/**
 * A 1 m metal guard rail standing on a floor at height `y`: posts about every metre and a top bar, along the long
 * side. Solid, so she cannot step off the landing or sideways off the stairs.
 * Args: kit: the engine's shape kit. b: ex: { x: 1.45, z: 1.4, w: 4.6, d: 0.1, y: 3.2 }
 */
export function addRailing(kit, b) {
  const alongX = b.w > b.d, len = Math.max(b.w, b.d), n = Math.max(1, Math.round(len));
  kit.box(b.x, b.y + 1.0, b.z, alongX ? len : 0.06, 0.06, alongX ? 0.06 : len, METAL);
  for (let i = 0; i <= n; i++) {
    const t = -len / 2 + i * len / n;
    kit.box(alongX ? b.x + t : b.x, b.y + 0.5, alongX ? b.z : b.z + t, 0.05, 1.0, 0.05, METAL);
  }
}

/**
 * A piece of the second floor: a cream block from the ground up to the landing, with a wainscot and a concrete
 * slab whose top is the height she walks at (`top`). The engine makes it walkable on top, not solid.
 * Args: kit: the engine's shape kit. b: ex: { x: -2.4, z: -2.9, w: 3.0, d: 1.8, top: 3.2 }
 */
export function addLanding(kit, b) {
  kit.box(b.x, (b.top - 0.2) / 2, b.z, b.w, b.top - 0.2, b.d, WALL);
  kit.box(b.x, 0.45, b.z, b.w + 0.04, 0.9, b.d + 0.04, WAINSCOT);
  kit.box(b.x, b.top - 0.1, b.z, b.w + 0.1, 0.2, b.d + 0.1, SLAB);
}

/**
 * The comfort rooms: a closed cream block up to the second floor (its roof is the landing at the top of the
 * stairs, where the demon will wait), two wooden doors on the +z face (boys and girls) and a sign between them.
 * Args: kit: the engine's shape kit. b: ex: { x: 1.5, z: -1.15, w: 4.8, d: 5.3, top: 3.2, sign: "COMFORT ROOM", sub: "BOYS · GIRLS" }
 */
export function addComfortRoom(kit, b) {
  const front = b.z + b.d / 2;
  addLanding(kit, b);
  for (const s of [-1, 1]) kit.box(b.x + s * b.w / 4, 0.95, front + 0.03, 0.9, 1.9, 0.06, DARK_WOOD);
  addSign(kit, b.sign, b.x, 1.55, front + 0.07, 1.2, { sub: b.sub, bg: WAINSCOT, fg: FRAME });
}
