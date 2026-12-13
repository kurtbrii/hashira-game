/**
 * Merlion Park's hand-made landmarks: the Merlion and its cub, the steps to the water, the jetty hut, One Fullerton,
 * and Esplanade Drive with the buildings behind it.
 *
 * The engine's plain block can't show a lion-fish that spits water or a curved glass building. Modelled on the Street
 * View photos in reference/ (2012 to 2019) and the satellite view.
 *
 * Called from: worlds/sg-merlion/index.html → runWorld({ builders }) → buildWorld → every exported builder
 */
import * as THREE from "three";
import { addSign } from "../engine/build.js";
import { GLOW, alongPath, hash, landOutline, slab } from "../engine/details.js";

const WHITE = "#f4f2ec", SCALE = "#e6e4de", SHADE = "#c9c8c8", MOUTH = "#4a3038";  // the statue
const WAVES = ["#2f6fb0", "#5b3f96", "#b8c0c8", "#27448c"];  // its mosaic
const STONE = "#3b3a42", STEP = "#9a979b", DARK = "#2c2a38", CREAM = "#e0d8c4", WARM = "#e8b465", STRIP = "#fff6e0";  // WARM and STRIP glow (layout style.glow)
const CONCRETE = "#8d8a8e", ASPHALT = "#4b4a54", BLOSSOM = "#c4567e", LEAF = "#4f7d3a";

/**
 * The Merlion: the dark stone base that stands in the water, the 8.6 m statue looking over the bay (+x), its water jet
 * and one real light, so it is the brightest thing in the park. The whole base (w × d) blocks walking.
 * Args: kit: the engine's shape kit. b: ex: { x: 18, z: -1, w: 10, d: 7.6 }
 */
export function addMerlion(kit, { x, z, w, d }) {
  const oval = (grow) => Array.from({ length: 32 }, (_, i) => {
    const a = i / 32 * Math.PI * 2, round = (v) => Math.sign(v) * Math.abs(v) ** 0.7;  // 0.7: between an ellipse and a box, like the real base
    return [x + round(Math.cos(a)) * w / 2 * grow, z + round(Math.sin(a)) * d / 2 * grow];
  });
  kit.add(slab(oval(0.97), -2, 1), STONE);
  kit.add(slab(oval(1), 1, 1.2), "#55535e");
  addFigure(kit, x - 0.5, 1.2, z);
  addJet(kit, new THREE.Vector3(x + 1.3, 7.8, z));
  const light = new THREE.PointLight("#fff1d6", 110, 18);
  light.position.set(x + 5, 6, z + 4);
  kit.extra.push(light);
}

/**
 * The Merlion Cub: the same figure, 2 m tall, in a round planter with a hedge.
 * Args: kit: the engine's shape kit. b: ex: { x: -4, z: -1, w: 4.4 } (w = the planter's width)
 */
export function addCub(kit, { x, z, w }) {
  kit.add(new THREE.CylinderGeometry(w / 2, w / 2, 0.4, 24).translate(x, 0.2, z), "#a8603c");
  kit.add(new THREE.CylinderGeometry(w / 2 - 0.2, w / 2 - 0.2, 0.7, 24).translate(x, 0.35, z), LEAF);
  kit.add(new THREE.CylinderGeometry(0.6, 0.7, 0.9, 12).translate(x, 0.45, z), SHADE);
  addFigure(kit, x, 0.9, z, 2 / 8.6);
}

/**
 * The lion-fish itself, 8.6 m tall at size 1: mosaic waves, a scaled body with its tail curled up in front, the mane
 * and the head. Built looking toward +z, then turned to look toward +x.
 * Args: kit: the engine's shape kit. x, y, z: the middle of its foot in metres. ex: 17.5, 1.2, -1. size: ex: 0.23 (the cub)
 */
function addFigure(kit, x, y, z, size = 1) {
  const add = (geo, color) => kit.add(geo.rotateY(Math.PI / 2).scale(size, size, size).translate(x, y, z), color);
  addWaves(add);
  addBody(add);
  addMane(add);
  addFace(add);
}

/**
 * Four nested mosaic arches on each side of its foot.
 * Args: add: puts one part of the figure in the world. ex: (geo, "#2f6fb0") => {}
 */
function addWaves(add) {
  for (const side of [-1, 1]) WAVES.forEach((color, i) =>
    add(new THREE.TorusGeometry(0.5 + i * 0.38, 0.22, 6, 14, Math.PI).scale(1, 0.75, 2).translate(side * 1.25, 0, (i - 1.5) * 0.5), color));
}

/**
 * The fish body: a round column with 13 rows of scales, and the tail that curls up its front and opens in a fin.
 * Args: add: puts one part of the figure in the world. ex: (geo, "#f4f2ec") => {}
 */
function addBody(add) {
  const profile = [[1.15, 0], [1, 1], [0.95, 2.2], [1.05, 3.5], [1.1, 5.4]].map(([r, h]) => new THREE.Vector2(r, h));
  add(new THREE.LatheGeometry(profile, 18), WHITE);
  for (let row = 0; row < 13; row++) for (let i = 0; i < 14; i++)
    add(new THREE.IcosahedronGeometry(1, 1).scale(0.26, 0.25, 0.12).translate(0, 0.5 + row * 0.32, 1.02).rotateY((i + row % 2 / 2) / 14 * Math.PI * 2), SCALE);
  const curl = [[0, 0.5, 0.8], [0, 0.45, 1.4], [0, 1.6, 1.7], [0, 2.9, 1.5], [0, 3.7, 1.5]].map((p) => new THREE.Vector3(...p));
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curl), 16, 0.4, 10), WHITE);
  for (const turn of [-0.8, -0.4, 0, 0.4, 0.8])
    add(new THREE.ConeGeometry(0.24, 1.3, 8).scale(1, 1, 0.5).translate(0, 0.6, 0).rotateZ(turn).translate(0, 3.6, 1.5), WHITE);
}

/**
 * The mane: a thick mass behind the head, with two rings of pointed locks that hang over the body and leave the face free.
 * Args: add: puts one part of the figure in the world. ex: (geo, "#f4f2ec") => {}
 */
function addMane(add) {
  add(ball(0, 6.3, -0.2, 1.3, 1.7, 1.15), WHITE);
  add(ball(0, 7.45, -0.15, 1.25, 1.1, 1.15), WHITE);
  for (const [count, height, out, color] of [[13, 5, 1.2, SHADE], [11, 6.2, 1.3, WHITE]]) for (let i = 0; i < count; i++) {
    const a = 0.6 + i / (count - 1) * (Math.PI * 2 - 1.2);  // 0.6 rad free on each side of the face
    add(new THREE.ConeGeometry(0.42, 2.2, 7).rotateX(Math.PI).translate(0, height, out).rotateY(a), color);
  }
}

/**
 * The lion's face: brow, eyes, ears, muzzle and the open mouth the water comes from.
 * Args: add: puts one part of the figure in the world. ex: (geo, "#f4f2ec") => {}
 */
function addFace(add) {
  add(ball(0, 7.35, 0.65, 0.88, 0.85, 0.75), WHITE);
  add(ball(0, 7.02, 1.3, 0.55, 0.36, 0.5), WHITE);     // muzzle
  add(ball(0, 7.27, 1.7, 0.2, 0.13, 0.14), SHADE);     // nose
  add(ball(0, 6.62, 1.25, 0.42, 0.28, 0.45), MOUTH);
  add(ball(0, 6.3, 1.15, 0.45, 0.2, 0.48), WHITE);     // jaw
  for (const side of [-1, 1]) {
    add(ball(side * 0.38, 7.52, 1.32, 0.12, 0.11, 0.09), MOUTH);  // eye
    add(ball(side * 0.4, 7.76, 1.25, 0.3, 0.11, 0.16), WHITE);    // brow
    add(ball(side * 0.95, 8.1, 0.1, 0.28, 0.36, 0.2), WHITE);     // ear
  }
}

/**
 * A squashed ball.
 * Args: x, y, z: its centre. ex: 0, 7.35, 0.65. rx, ry, rz: its radii in metres. ex: 0.88, 0.85, 0.75
 * Returns: ex: IcosahedronGeometry
 */
const ball = (x, y, z, rx, ry, rz) => new THREE.IcosahedronGeometry(1, 2).scale(rx, ry, rz).translate(x, y, z);

/**
 * The water jet: an arc from the mouth down to the bay 11 m away, with light streaks that run along it, and foam where
 * it lands.
 * Args: kit: the engine's shape kit. mouth: where it starts. ex: Vector3(19.3, 7.8, -1)
 */
function addJet(kit, mouth) {
  const end = mouth.clone().add(new THREE.Vector3(11, 0, 0)).setY(-1.1), peak = mouth.clone().add(new THREE.Vector3(7, 1.2, 0));
  const c = Object.assign(document.createElement("canvas"), { width: 128, height: 32 }), g = c.getContext("2d");
  g.fillStyle = "#a9cbe2"; g.fillRect(0, 0, 128, 32);
  g.fillStyle = "#ffffff";
  for (let i = 0; i < 40; i++) g.fillRect(hash(i, 1) * 112, hash(i, 2) * 32, 16, 2);  // 112 + 16 = the tile, so no streak is cut
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(4, 1);
  const water = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(mouth, peak, end), 24, 0.3, 8),
    new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 0.8 }));
  water.onBeforeRender = () => { map.offset.x = -performance.now() / 600 % 1; };
  kit.extra.push(water);
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2, out = 0.4 + hash(i, 3) * 1.2;
    kit.add(ball(end.x + Math.cos(a) * out, -1.05, end.z + Math.sin(a) * out, 0.5, 0.25, 0.5), "#dfeaf2");
  }
}

/**
 * Four wide stone steps from the terrace down to the water. She stops at the top one.
 * Args: kit: the engine's shape kit.
 *       b: ex: { upper: [[16.9, -18.3], [17.3, -5]], lower: [[20.4, -19.5], [21.5, -5]] } (the terrace edge and the water
 *       edge: the same number of points, in the same order)
 */
export function addSteps(kit, { upper, lower }) {
  const STEPS = 4;
  const line = (t) => upper.map(([x, z], i) => [x + (lower[i][0] - x) * t, z + (lower[i][1] - z) * t]);
  for (let i = 0; i < STEPS; i++)
    kit.add(slab([...line(i / STEPS), ...line((i + 1) / STEPS).reverse()], -2, -0.22 * (i + 1)), i % 2 ? STEP : SHADE);
}

/**
 * The square stone seats on the viewing platform. They do not block walking.
 * Args: kit: the engine's shape kit. b: ex: { at: [[38, -30.5], [41, -27.8]] }
 */
export function addSeats(kit, { at }) {
  for (const [x, z] of at) kit.box(x, 0.25, z, 0.7, 0.5, 0.7, STONE);
}

/**
 * The jetty's ticket hut: cream louvred walls, a wide flat roof with warm lights under it, and its sign.
 * Args: kit: the engine's shape kit. b: ex: { x: 22.5, z: 36, w: 3.2, d: 12, sign: "MERLION JETTY" }
 */
export function addHut(kit, { x, z, w, d, sign }) {
  kit.box(x, 1.35, z, w, 2.7, d, CREAM);
  for (let y = 0.5; y < 2.2; y += 0.25) kit.box(x, y, z, w + 0.08, 0.06, d - 1, SHADE);
  kit.box(x, 2.62, z, w + 0.3, 0.08, d + 0.3, STRIP);
  kit.box(x, 2.8, z, w + 1.4, 0.2, d + 1.4, CREAM);
  addSign(kit, sign, x, 2, z + d / 2 + 0.06, w - 0.4, { bg: DARK, fg: "#ffe2a8" });
}

/**
 * A low hedge with the mall's name standing in front of it.
 * Args: kit: the engine's shape kit. b: ex: { x: 5, z: 41, w: 6, d: 1, sign: "ONE FULLERTON" }
 */
export function addLetters(kit, { x, z, w, d, sign }) {
  kit.box(x, 0.4, z, w, 0.8, d, LEAF);
  addSign(kit, sign, x, 0.75, z + d / 2 + 0.06, w, { bg: DARK, fg: "#ffffff" });
}

/**
 * One Fullerton: a lit ground floor, a dark glass upper floor with steel posts, and a flat roof with a light edge and
 * solar panels. The edge of the layout's `land` blocks walking into it, so the curve needs no boxes.
 * Args: kit: the engine's shape kit. b: ex: { outline: [[-29, 36], [-23, 28], ...], x: -22, z: 68 }
 */
export function addFullerton(kit, { outline, x, z }) {
  const grown = (k) => outline.map(([px, pz]) => [x + (px - x) * k, z + (pz - z) * k]);
  kit.add(slab(outline, -2, 0.3), CONCRETE);
  kit.add(slab(grown(0.97), 0.3, 4.4), WARM);
  kit.add(slab(grown(1.01), 4.4, 4.9), CREAM);
  kit.add(slab(grown(0.98), 4.9, 10.8), "#34495e");
  kit.add(slab(grown(1.04), 10.8, 11), STRIP);
  kit.add(slab(grown(1.05), 11, 11.6), CONCRETE);
  for (const [px, pz] of alongPath([...outline, outline[0]], 3)) kit.box(px, 5.4, pz, 0.22, 10.8, 0.22, DARK);
  for (const points of [[[-12, 42], [-24, 76]], [[-19, 40], [-31, 74]]]) kit.add(slab(landOutline({ points, w: 4.5 }), 11.6, 11.8), "#26365e");
}

/**
 * Esplanade Drive: the raised road along the west side. It stands on piers over the water and on a wall over the land,
 * with lane lines, street lamps and the pink flowers along its edge. It also lays the city ground behind it.
 * Args: kit: the engine's shape kit.
 *       b: ex: { edge: [[-3.2, -115], [-22.7, -12.2], [-45.9, 110]], wide: 42, height: 3 }
 *       (edge = its side toward the park, from north to south; the middle point is where the bridge meets the land)
 */
export function addEsplanade(kit, { edge, wide, height: h }) {
  const strip = (from, to, points = edge) => [...points.map(([x, z]) => [x - from, z]), ...points.map(([x, z]) => [x - to, z]).reverse()];
  const [north, bank, south] = edge;
  kit.add(slab([bank, south, [-200, south[1]], [-200, -60], [bank[0] - wide, -50]], -2, 0), CONCRETE);
  kit.add(slab(strip(0, wide, [bank, south]), 0, h - 0.9), CONCRETE);
  kit.add(slab(strip(0, wide), h - 0.9, h), CONCRETE);
  kit.add(slab(strip(3, wide - 3), h, h + 0.02), ASPHALT);
  for (const from of [0, wide / 2, wide - 0.4]) kit.add(slab(strip(from, from + 0.4), h, h + 0.9), CONCRETE);  // edge walls and the middle wall
  for (const [x, z] of alongPath([north, bank], 22)) for (const across of [4, wide / 2, wide - 4]) kit.box(x - across, 0, z, 3, 2 * (h - 0.9), 2, CONCRETE);
  for (const [x, z] of alongPath(edge, 7)) for (const across of [8, 13, 27, 32]) kit.box(x - across, h + 0.03, z, 0.15, 0.02, 3, WHITE);
  for (const [x, z] of alongPath(edge, 1.6)) kit.add(ball(x - 0.7, h + 0.95, z, 0.75, 0.5, 0.8), hash(x, z) < 0.6 ? BLOSSOM : LEAF);
  for (const [x, z] of alongPath(edge, 20)) {
    kit.box(x - 2, h + 3.5, z, 0.16, 7, 0.16, DARK);
    kit.box(x - 3.2, h + 7, z, 2.6, 0.18, 0.4, GLOW);
  }
}

/**
 * A backdrop building across the road: plain walls with a pale line and lit windows on every floor, and a coloured roof.
 * Windows are only on the two sides the camera sees (+x and +z). She can't reach it.
 * Args: kit: the engine's shape kit. b: ex: { x: -140, z: 58, w: 60, d: 120, height: 25, wall: "#b9b3a8", roof: "#a8503c" }
 */
export function addLit(kit, { x, z, w, d, height: h, wall, roof }) {
  const PITCH = 4;  // metres between two windows, and between two floors
  kit.box(x, h / 2, z, w, h, d, wall);
  kit.box(x, h + 0.6, z, w - 2, 1.2, d - 2, roof);
  for (let y = 2.2; y < h - 1; y += PITCH) {
    kit.box(x, y + 1.9, z, w + 0.4, 0.25, d + 0.4, CREAM);
    for (let t = PITCH / 2 - w / 2; t < w / 2; t += PITCH) kit.box(x + t, y, z + d / 2, 1.6, 2.2, 0.16, hash(t + x, y) < 0.55 ? WARM : "#3b4a5e");
    for (let t = PITCH / 2 - d / 2; t < d / 2; t += PITCH) kit.box(x + w / 2, y, z + t, 0.16, 2.2, 1.6, hash(y, t + z) < 0.55 ? WARM : "#3b4a5e");
  }
}
