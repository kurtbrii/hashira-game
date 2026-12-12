/**
 * SciHigh's hand-made landmark: the green Mayor Amben S. Amante building, where they met.
 *
 * The engine's plain block can't show its green fascia band, porch and sign, so it gets its own builder,
 * modelled on reference/amante-front.png and reference/amante-flagpole.png.
 *
 * Called from: worlds/scihigh/index.html → runWorld({ builders: { amante } }) → buildWorld → addAmante
 */
import * as THREE from "three";
import { FLOOR, addSign, addFlagpole } from "../engine/build.js";

/**
 * The green Amante building, modelled on the photo: mint walls, a deep green fascia band around a flat roof,
 * brown-framed window grids, a white slab line between floors, planters, side vents, and the porch with the sign.
 * Args: kit: the engine's shape kit. b: ex: { x: 42, z: -10, w: 34, d: 16, floors: 2, wall: "#8fdcb4", trim: "#27a86a", sign: "...", sub: "...", door: [32, 3.8] }
 */
export function addAmante(kit, b) {
  const H = b.floors * FLOOR, front = b.z + b.d / 2, left = b.x - b.w / 2, right = b.x + b.w / 2;
  kit.box(b.x, H / 2, b.z, b.w, H, b.d, b.wall);
  kit.box(b.x, H + 0.1, b.z, b.w, 0.2, b.d, "#cfd3cf");  // flat concrete roof
  for (const [x, z, w, d] of [[b.x, front + 0.35, b.w + 1.2, 0.5], [b.x, b.z - b.d / 2 - 0.35, b.w + 1.2, 0.5],
    [left - 0.35, b.z, 0.5, b.d + 1.2], [right + 0.35, b.z, 0.5, b.d + 1.2]]) kit.box(x, H + 0.5, z, w, 1.8, d, b.trim);  // the overhanging green band
  const winX0 = left + 13.5;  // right of the porch
  for (let f = 0; f < b.floors; f++) for (let x = winX0; x < right - 1.5; x += 3.1) {
    const y = f * FLOOR + 1.6;
    kit.box(x, y, front + 0.02, 2.5, 2.3, 0.1, "#6b4a33");
    kit.box(x, y, front + 0.06, 2.3, 2.1, 0.1, "#2c3e4a");
    kit.box(x, y, front + 0.1, 0.06, 2.1, 0.06, "#6b4a33");
    kit.box(x, y + 0.35, front + 0.1, 2.3, 0.06, 0.06, "#6b4a33");
  }
  kit.box((winX0 + right) / 2 - 1, FLOOR, front + 0.6, right - winX0 + 1, 0.15, 1.2, "#fbf6ec");
  kit.box((winX0 + right) / 2 - 1, 0.2, front + 0.6, right - winX0 - 1, 0.4, 1.0, "#a8473a");
  for (let x = winX0 - 1; x < right - 2.5; x += 1.1) kit.add(new THREE.IcosahedronGeometry(0.45, 1).translate(x, 0.65, front + 0.6), "#4f7d3a");
  for (let f = 0; f < b.floors; f++) for (let i = 0; i < 3; i++) kit.box(right + 0.05, f * FLOOR + 2.4, front - 1.5 - i * 1.0, 0.12, 0.5, 0.6, "#2c3e4a");
  kit.box(right + 0.8, 0.3, front - 4, 1.6, 0.6, 3, "#e9e4da");
  kit.add(new THREE.CylinderGeometry(1, 1, 0.08, 32).rotateZ(Math.PI / 2).translate(left - 0.05, 2.2, front - 3), "#f5f0e6");
  addPortico(kit, b, left + 2, front);
  addFlagpole(kit, b.door[0] + 1, front + 9);
}

/**
 * The Amante porch: a 10 m wide bay sticking out 3 m, with two square columns, a balcony with a rail, glass bays behind,
 * six wide steps, and the school sign on its fascia.
 * Args: kit: the engine's shape kit. b: the Amante building. x0: porch left edge. ex: 27. front: the building's front face z. ex: -2
 */
function addPortico(kit, b, x0, front) {
  const W = 10, D = 3, cx = x0 + W / 2, H = b.floors * FLOOR;
  kit.box(cx, H + 0.3, front + D / 2 - 0.3, W + 0.4, 1.7, D + 0.6, b.trim);
  addSign(kit, b.sign, cx, H + 0.3, front + D + 0.01, 7.4, { sub: b.sub, bg: b.trim, fg: "#fffbe8" });
  for (const sx of [0.5, W - 0.5]) kit.box(x0 + sx, H / 2, front + D - 0.45, 0.9, H, 0.9, b.trim);
  kit.box(cx, FLOOR, front + D / 2, W - 1, 0.25, D, "#fbf6ec");
  for (const y of [0.45, 0.8, 1.05]) kit.box(cx, FLOOR + y, front + D - 0.1, W - 1.8, 0.05, 0.05, "#3b3f44");
  for (let x = x0 + 1.4; x < x0 + W - 1; x += 1.2) kit.box(x, FLOOR + 0.55, front + D - 0.1, 0.05, 1.1, 0.05, "#3b3f44");
  for (let f = 0; f < b.floors; f++) for (let x = x0 + 2; x < x0 + W - 1; x += 3) {
    kit.box(x, f * FLOOR + 1.5, front + 0.02, 2.6, 2.6, 0.1, "#6b4a33");
    kit.box(x, f * FLOOR + 1.5, front + 0.06, 2.4, 2.4, 0.1, "#2c3e4a");
  }
  for (let i = 0; i < 6; i++) {
    const h = (6 - i) * 0.15;
    kit.box(cx, h / 2, front + D + i * 0.35 + 0.175, 7, h, 0.35, "#e9e4da");
  }
}
