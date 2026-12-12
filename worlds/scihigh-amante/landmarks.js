/**
 * Builders for the hallway inside the green Amante (JHS) building: mint walls with a green wainscot, the classroom
 * fronts (doors, signs, jalousie windows, bulletin boards, vent blocks), the double-height stair hall with its
 * balcony, the stairs and the drinking fountain.
 *
 * The engine only knows whole buildings (block, court). An interior needs walls and fittings she walks around,
 * so each is a solid layout building with its own kind, drawn here. Colours follow the outside of the building
 * (mint body, deep green trim) from worlds/scihigh/reference/amante-front.png.
 *
 * Called from: worlds/scihigh-amante/index.html → runWorld({ builders }) → buildWorld → addWall, addRooms,
 *              addHallWall, addStairs, addFountain
 */
import * as THREE from "three";
import { FLOOR, addSign } from "../engine/build.js";
import { hash } from "../engine/details.js";

// Palette strings shared with the other worlds, so they merge into few meshes.
const WALL = "#dcefe6", GREEN = "#27a86a", FRAME = "#fbf6ec", GLASS = "#3e5f7a", DARK = "#2c3e4a", SLAB = "#cfd3cf";
const DOOR = "#6b4a33", WOOD = "#9a6a45", METAL = "#3b3f44", STONE = "#d9c7a8", CREAM = "#fffbe8", RED = "#c4433a";
const PAPERS = ["#f5f0e6", "#f2c84b", "#e48aa6", "#8fdcb4"];
const WAINSCOT_H = 0.9;
const STAIR_W = 1.9;  // the stairs land on the balcony's west end, so the fascia and rail start past them

/**
 * A straight wall to `h` metres: mint above, a green wainscot below 0.9 m, a white cap. A 0.9 m wall is all wainscot
 * (the near walls, cut away so the camera sees in).
 * Args: kit: the engine's shape kit. b: ex: { x: -17.1, z: 2.25, w: 0.2, d: 4.5, h: 3.2 }
 */
export function addWall(kit, b) {
  kit.box(b.x, b.h / 2, b.z, b.w, b.h, b.d, WALL);
  kit.box(b.x, Math.min(b.h, WAINSCOT_H) / 2, b.z, b.w + 0.04, Math.min(b.h, WAINSCOT_H), b.d + 0.04, GREEN);
  kit.box(b.x, b.h + 0.03, b.z, b.w + 0.06, 0.06, b.d + 0.06, FRAME);
}

/**
 * One closed classroom seen from the corridor: a one-storey mint block with the second floor's slab on top, and on
 * its corridor face (+z) a wainscot, a wooden door near the +x end with its sign above, a jalousie window, a bulletin
 * board, and a band of vent blocks under the ceiling.
 * Args: kit: the engine's shape kit. b: ex: { x: -14, z: -4, w: 6, d: 8, sign: "GRADE 7", sub: "ROOM 101" }
 */
export function addRooms(kit, b) {
  const face = b.z + b.d / 2, doorX = b.x + b.w / 2 - 1;
  kit.box(b.x, FLOOR / 2, b.z, b.w, FLOOR, b.d, WALL);
  kit.box(b.x, FLOOR + 0.1, b.z, b.w, 0.2, b.d, SLAB);
  kit.box(b.x, WAINSCOT_H / 2, face + 0.02, b.w, WAINSCOT_H, 0.04, GREEN);
  kit.box(doorX, 1.1, face + 0.03, 1.16, 2.2, 0.06, FRAME);
  kit.box(doorX, 1.05, face + 0.06, 1.0, 2.1, 0.06, DOOR);
  kit.box(doorX, 1.6, face + 0.1, 0.3, 0.4, 0.02, GLASS);
  kit.box(doorX - 0.38, 1.0, face + 0.12, 0.08, 0.04, 0.06, METAL);
  addSign(kit, b.sign, doorX, 2.55, face + 0.07, 1.1, { sub: b.sub, bg: GREEN, fg: CREAM });
  addJalousie(kit, b.x - b.w / 2 + 1.3, face);
  addBulletinBoard(kit, b.x - 0.1, face);
  kit.box(b.x, 2.95, face + 0.02, b.w, 0.36, 0.04, FRAME);
  for (let x = b.x - b.w / 2 + 0.3; x < b.x + b.w / 2 - 0.2; x += 0.4) kit.box(x, 2.95, face + 0.03, 0.22, 0.22, 0.04, DARK);
}

/**
 * A framed jalousie window on a +z face: a white frame, glass, and three white slats.
 * Args: kit: the engine's shape kit. x: window centre. ex: -15.7. face: the wall face z. ex: 0
 */
function addJalousie(kit, x, face) {
  kit.box(x, 1.6, face + 0.02, 1.84, 1.24, 0.04, FRAME);
  kit.box(x, 1.6, face + 0.04, 1.6, 1.0, 0.04, GLASS);
  for (const y of [1.35, 1.6, 1.85]) kit.box(x, y, face + 0.07, 1.6, 0.04, 0.04, FRAME);
}

/**
 * A cork bulletin board in a wooden frame with a few pinned papers (colours and spots from the position hash, so
 * each board differs but reloads match).
 * Args: kit: the engine's shape kit. x: board centre. ex: -14.1. face: the wall face z. ex: 0
 */
function addBulletinBoard(kit, x, face) {
  kit.box(x, 1.55, face + 0.02, 1.6, 1.1, 0.04, WOOD);
  kit.box(x, 1.55, face + 0.04, 1.44, 0.94, 0.04, STONE);
  for (let i = 0; i < 4; i++) {
    const px = x - 0.5 + i * 0.33, py = 1.4 + hash(x, i) * 0.35;
    kit.box(px, py, face + 0.07, 0.26, 0.34, 0.01, PAPERS[Math.floor(hash(i, x) * PAPERS.length)]);
  }
}

/**
 * The back wall of the double-height stair hall: mint to `h`, a green wainscot, three tall glass bays up high,
 * the second-floor balcony (slab, green fascia with the sign, steel rail), a dark doorway under the balcony
 * (the shadows the Shutter Demon steps out of) and a fire extinguisher. The balcony is drawn outside the footprint,
 * so she can walk under it.
 * Args: kit: the engine's shape kit.
 *       b: ex: { x: 0, z: -8.1, w: 10, d: 0.2, h: 6.4, sign: "JUNIOR HIGH SCHOOL", sub: "GRADES 7 – 10" }
 */
export function addHallWall(kit, b) {
  const front = b.z + b.d / 2, rail = front + 1.5, x0 = b.x - b.w / 2 + STAIR_W, len = b.x + b.w / 2 - x0, cx = x0 + len / 2;
  kit.box(b.x, b.h / 2, b.z, b.w, b.h, b.d, WALL);
  kit.box(b.x, WAINSCOT_H / 2, front + 0.02, b.w, WAINSCOT_H, 0.04, GREEN);
  for (const x of [-2.5, 0.5, 3.5]) {
    kit.box(b.x + x, 5.0, front + 0.02, 2.6, 2.2, 0.04, DOOR);
    kit.box(b.x + x, 5.0, front + 0.05, 2.4, 2.0, 0.04, DARK);
    kit.box(b.x + x, 5.0, front + 0.08, 0.06, 2.0, 0.04, DOOR);
    kit.box(b.x + x, 5.35, front + 0.08, 2.4, 0.06, 0.04, DOOR);
  }
  kit.box(b.x, FLOOR - 0.12, front + 0.75, b.w, 0.25, 1.5, SLAB);
  kit.box(cx, FLOOR - 0.25, rail, len, 0.95, 0.1, GREEN);
  addSign(kit, b.sign, cx, FLOOR - 0.25, rail + 0.06, 4, { sub: b.sub, bg: GREEN, fg: CREAM });
  kit.box(cx, FLOOR + 1.0, rail, len, 0.06, 0.06, METAL);
  for (let x = x0 + 0.1; x <= x0 + len; x += 0.6) kit.box(x, FLOOR + 0.5, rail, 0.05, 1.0, 0.05, METAL);
  kit.box(b.x + 1.5, 1.15, front + 0.03, 2.2, 2.3, 0.06, DARK);
  kit.add(new THREE.CylinderGeometry(0.09, 0.09, 0.5, 10).translate(b.x + 3.6, 1.1, front + 0.12), RED);
}

/**
 * The stairs to the second floor: 16 stone steps rising toward −z from the hall floor to the balcony, with a metal
 * handrail on the +x (open) side. Solid: she does not climb them in this scene.
 * Args: kit: the engine's shape kit. b: ex: { x: -4.05, z: -3.75, w: 1.8, d: 5.5 }
 */
export function addStairs(kit, b) {
  const STEPS = 16, rise = FLOOR / STEPS, tread = b.d / STEPS, front = b.z + b.d / 2, rail = b.x + b.w / 2 - 0.1;
  for (let i = 0; i < STEPS; i++) kit.box(b.x, (i + 1) * rise / 2, front - (i + 0.5) * tread, b.w, (i + 1) * rise, tread, STONE);
  for (let i = 0; i < STEPS; i += 5) kit.box(rail, (i + 1) * rise + 0.45, front - (i + 0.5) * tread, 0.05, 0.9, 0.05, METAL);
  const dy = FLOOR - rise, dz = b.d - tread;
  kit.add(new THREE.BoxGeometry(0.06, 0.06, Math.hypot(dy, dz)).rotateX(Math.atan2(dy, dz)).translate(rail, (rise + FLOOR) / 2 + 0.9, b.z), METAL);
}

/**
 * A steel drinking fountain against a wall on its −z side, facing +z: the cabinet, a basin, a spout and a white
 * tiled splash board on the wall.
 * Args: kit: the engine's shape kit. b: ex: { x: -1.6, z: -7.75, w: 0.9, d: 0.5 }
 */
export function addFountain(kit, b) {
  const wall = b.z - b.d / 2;
  kit.box(b.x, 0.45, b.z, b.w, 0.9, b.d, SLAB);
  kit.box(b.x, 0.91, b.z + 0.03, b.w - 0.2, 0.03, b.d - 0.14, METAL);
  kit.box(b.x, 1.0, wall + 0.1, 0.06, 0.08, 0.12, METAL);
  kit.box(b.x, 1.25, wall + 0.01, b.w + 0.1, 0.6, 0.02, FRAME);
}
