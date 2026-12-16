/**
 * Dress a world like the POC island: sky, water, haze, drifting clouds, ink outlines, a stone edge and props.
 *
 * The plain engine draws a faithful but bland place; this is the art pass every world shares.
 * A layout without `style` and `props` gets none of it, so it looks exactly as before.
 *
 * Called from: worlds/<world>/index.html → runWorld → addDetails
 *              worlds/<world>/index.html → runWorld → buildWorld → addIsland, addProps
 *              worlds/sg-gardens/landmarks.js → addHider, lightPools, addGroundShape
 *              worlds/sg-merlion/landmarks.js → alongPath, landOutline, slab
 *              worlds/th-zoo/landmarks.js → addGroundShape, addHider, paintByHeight
 *              worlds/vn-cu-chi/landmarks.js → addHider, groundTextures, landOutline, lightPools, paintByHeight
 */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

/**
 * A stable "random" number from a position, so reloads and before/after screenshots look the same.
 * Args: x, z: any two numbers. ex: 3, 1
 * Returns: a number in [0, 1). ex: 0.4172
 */
export const hash = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };

/**
 * Add the atmosphere and outlines that `layout.style` asks for, after the world is drawn.
 * Args: stage: from makeStage. ex: { scene, camera, view }
 *       layout: the parsed layout.json. ex: { size: [200, 170], style: { sky: "#4a9792", clouds: 9, haze: 0.75 } }
 *       (style.night: true makes it night, see addNight)
 * Returns: what the frame loop calls each frame. ex: { update(dt, pos) {} }
 */
export function addDetails(stage, layout) {
  const style = layout.style;
  if (!style) return { update() {} };
  addSky(stage.scene, style);
  const lantern = style.night ? addNight(stage, layout.props) : null;
  const clouds = addClouds(stage.scene, layout.size, style.clouds ?? 9);
  const lines = addOutlines(stage.scene, style.outline);
  const hiders = stage.scene.children.filter((o) => o.userData.hider);
  const movers = stage.scene.children.filter((o) => o.userData.move);  // a landmark's own moving things. ex: the zoo's animals
  let t = 0;
  return {
    update(dt, pos) {
      t += dt;
      movers.forEach((o) => o.userData.move(t, dt));
      driftClouds(clouds, dt, pos, stage.camera, layout.size);
      fadeHiders(hiders, pos, stage.camera);
      lantern?.position.set(pos.x + 1.6, pos.y + 4, pos.z + 2);  // between her and the camera, so it lights the side we see
      lines.opacity = lines.userData.base * THREE.MathUtils.clamp((90 - stage.view.cur) / 60, 0.25, 1);  // full at zoom ≤ 30, 25 % at 75+
    },
  };
}

/**
 * One tiling canvas texture per ground kind in `style.ground`, keyed by each of its colours, so flat ground reads
 * as grass, dirt, concrete or asphalt. Colours not listed stay flat.
 * Args: ground: kind → colours. ex: { grass: ["#9fb46a", "#7fa34f"], asphalt: ["#5f6267"] } (or undefined: no textures)
 * Returns: colour → texture. ex: Map { "#9fb46a" → CanvasTexture, "#7fa34f" → the same CanvasTexture, "#5f6267" → CanvasTexture }
 * Raises: Error: a kind has no recipe. ex: "No ground texture 'sand'"
 */
export function groundTextures(ground = {}) {
  return new Map(Object.entries(ground).flatMap(([kind, colors]) => {
    if (!GROUND[kind]) throw new Error(`No ground texture '${kind}'`);
    const tex = new THREE.CanvasTexture(paintGround(GROUND[kind]));
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;  // keeps ground seen at an angle sharp; three.js lowers it to what the GPU allows
    return colors.map((c) => [c, tex]);
  }));
}

// Ground recipes for a 256 px tile (= 8 m, 32 px a metre). tone: how far below white the darkest mark goes, so the
// texture only shades the patch colour. mark: [w, h] in px: 2 × 6 blades, 4 × 3 pebbles, 2 × 2 grain.
// Marks under 2 px averaged away to flat colour at zoom 26.
const GROUND = {
  grass: { blotches: 22, marks: 2600, mark: [2, 6], tone: 0.3 },
  dirt: { blotches: 24, marks: 700, mark: [4, 3], tone: 0.26 },
  concrete: { blotches: 14, marks: 1600, mark: [2, 2], tone: 0.14 },
  asphalt: { blotches: 12, marks: 2400, mark: [2, 2], tone: 0.26 },
  slabs: { blotches: 14, marks: 1200, mark: [2, 2], tone: 0.2, stones: 6 },
};

/**
 * Paint one tiling ground tile in greys just under white: soft light and dark blotches (drawn 9 times, wrapped, so the
 * tile has no seam) and then the small marks, plus the joints when the kind is made of `stones`.
 * The position hash places everything, so reloads match.
 * Args: recipe: one GROUND entry. ex: { blotches: 14, marks: 2200, mark: [1, 4], tone: 0.16 }
 * Returns: the 256 × 256 canvas. ex: HTMLCanvasElement
 */
function paintGround({ blotches, marks, mark: [mw, mh], tone, stones }) {
  const S = 256, c = Object.assign(document.createElement("canvas"), { width: S, height: S }), g = c.getContext("2d");
  const grey = (v, a = 1) => `rgba(${255 * v}, ${255 * v}, ${255 * v}, ${a})`;
  g.fillStyle = grey(1 - tone / 2);
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < blotches; i++) {
    const x = hash(i, 1) * S, y = hash(i, 2) * S, r = 24 + hash(i, 3) * 56, v = hash(i, 4) < 0.5 ? 1 - tone : 1;
    for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) {
      const grad = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
      grad.addColorStop(0, grey(v, 0.5));
      grad.addColorStop(1, grey(v, 0));
      g.fillStyle = grad;
      g.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r);
    }
  }
  for (let i = 0; i < marks; i++) {  // shortcut: marks cut at the tile edge leave a 2–6 px seam, unseen at play zoom
    g.fillStyle = grey(1 - tone * hash(i, 7));
    g.fillRect(hash(i, 5) * S, hash(i, 6) * S, mw, mh);
  }
  if (stones) paintJoints(g, S, stones);
  return c;
}

/**
 * Draw dark joints between irregular paving stones: a pixel about as near to a second stone centre as to its own is a
 * joint. Distances wrap around the tile, so it has no seam.
 * Args: g: the tile's 2D context. S: tile size in px. ex: 256. stones: how many along one side. ex: 6 (about 1.3 m wide each)
 */
function paintJoints(g, S, stones) {
  const centres = Array.from({ length: stones ** 2 }, (_, i) =>
    [(i % stones + hash(i, 8) * 0.8) * S / stones, (Math.floor(i / stones) + hash(i, 9) * 0.8) * S / stones]);
  const wrapped = (d) => Math.min(Math.abs(d), S - Math.abs(d));
  g.fillStyle = "rgba(0, 0, 0, 0.35)";
  for (let x = 0; x < S; x += 2) for (let y = 0; y < S; y += 2) {
    const [own, next] = centres.map(([cx, cy]) => Math.hypot(wrapped(x - cx), wrapped(y - cy))).sort((a, b) => a - b);
    if (next - own < 4) g.fillRect(x, y, 2, 2);
  }
}

/**
 * Draw every prop in `layout.props` into the kit, so props merge by colour with the rest of the world.
 * Props never block walking: anything she must not walk through is a building or a fence.
 * Args: kit: the engine's shape kit. props: ex: [{ type: "lamp", at: [-30, 44] }, { type: "lamp", from: [-46, 28], to: [24, 28], step: 14 }]
 * Raises: Error: a prop's type has no builder. ex: "No builder for prop 'fountain'"
 */
export function addProps(kit, props = []) {
  for (const p of props) {
    const build = PROPS[p.type];
    if (!build) throw new Error(`No builder for prop '${p.type}'`);
    propPoints(p).forEach(([x, z]) => build(kit, { ...p, x, z }));
  }
}

/**
 * Where each copy of a prop stands: `at` is one spot or a list of spots, `from` / `to` / `step` is a row (spread like treeRows),
 * anything else is a rectangle placed by its own `x` / `z`.
 * Args: p: one layout prop. ex: { type: "lamp", from: [-46, 28], to: [24, 28], step: 14 }
 * Returns: [x, z] per copy. ex: [[-46, 28], [-32, 28], [-18, 28], [-4, 28], [10, 28], [24, 28]]
 */
function propPoints({ at, from, to, step, x, z }) {
  if (at) return Array.isArray(at[0]) ? at : [at];
  if (!step) return [[x, z]];
  const n = Math.round(Math.hypot(to[0] - from[0], to[1] - from[1]) / step);
  return Array.from({ length: n + 1 }, (_, i) => [from[0] + (to[0] - from[0]) * i / n, from[1] + (to[1] - from[1]) * i / n]);
}

const PROPS = { lamp: addLamp, bench: addBench, planter: addPlanter, flowerbed: addFlowerbed, bin: addBin, paving: addPaving, bollard: addBollard, bikerack: addBikeRack, bush: addBush, autumnTree: addAutumnTree, dash: addDash, curb: addCurb, crossing: addCrossing, ground: addGroundShape, palm: addPalm, railing: addRailing };
export const GLOW = "#ffe2a8";  // the POC lamp colour; the kit gives this one colour a glow (build.js makeKit)
const METAL = "#3b3f44", WOOD = "#9a6a45", BRICK = "#a8473a", LEAVES = ["#4f7d3a", "#5e8f44"], AUTUMN = ["#e0902a", "#d9622b"];
const FLOWERS = { pink: "#e48aa6", yellow: "#f2c84b", white: "#f7f1e3", violet: "#9b7bc4" };

/**
 * A brick planter box, 0.5 m high, with a row of bushes and, if asked, flowers dotted on them.
 * Args: kit: the engine's shape kit. p: ex: { x: 27, z: 3.6, w: 1.6, d: 0.8, flowers: "pink" } (w, d in metres; flowers optional)
 */
function addPlanter(kit, { x, z, w = 2, d = 0.8, flowers }) {
  kit.box(x, 0.25, z, w, 0.5, d, BRICK);
  const n = Math.max(2, Math.round(w / 0.8));
  for (let i = 0; i < n; i++) {
    const bx = x - w / 2 + (i + 0.5) * w / n;
    kit.add(new THREE.IcosahedronGeometry(0.36, 1).scale(1, 0.85, 1).translate(bx, 0.72, z), LEAVES[i % 2]);
    if (flowers) for (const [dx, dz] of [[-0.15, 0.2], [0.18, -0.05], [-0.05, -0.22]]) kit.box(bx + dx, 1.0, z + dz, 0.12, 0.12, 0.12, FLOWERS[flowers]);
  }
}

/**
 * A 1.6 m park bench (POC bench at real size): slatted seat 0.45 m up, a backrest, two metal legs.
 * Built facing +z ("s"), then turned to `face`.
 * Args: kit: the engine's shape kit. p: ex: { x: 40, z: 13, face: "n" }
 */
function addBench(kit, p) {
  const part = (w, h, d, x, y, z, color) => kit.add(placed(new THREE.BoxGeometry(w, h, d).translate(x, y, z), p), color);
  part(1.6, 0.08, 0.45, 0, 0.45, 0, WOOD);
  part(1.6, 0.4, 0.06, 0, 0.75, -0.2, WOOD);
  for (const x of [-0.7, 0.7]) part(0.06, 0.45, 0.45, x, 0.225, 0, METAL);
}

/**
 * A low flower bed: a stone border, soil, and a 0.45 m grid of flowers in the given colours, about a third leaves.
 * Args: kit: the engine's shape kit. p: ex: { x: 47.5, z: 3.2, w: 19, d: 1.4, colors: ["pink", "yellow"] }
 */
function addFlowerbed(kit, { x, z, w, d, colors = ["pink"] }) {
  kit.box(x, 0.075, z, w, 0.15, d, "#bfa98a");
  kit.box(x, 0.16, z, w - 0.3, 0.02, d - 0.3, "#6b4a33");
  for (let fx = -w / 2 + 0.4; fx < w / 2 - 0.2; fx += 0.45) for (let fz = -d / 2 + 0.4; fz < d / 2 - 0.2; fz += 0.45) {
    const h = hash(x + fx, z + fz);
    kit.add(new THREE.IcosahedronGeometry(0.16, 0).translate(x + fx, 0.3, z + fz), h < 0.35 ? LEAVES[0] : FLOWERS[colors[Math.floor(h * 7) % colors.length]]);
  }
}

/**
 * A 0.9 m rubbish bin in the POC blue, with a metal lid.
 * Args: kit: the engine's shape kit. p: ex: { x: 45, z: 13 }
 */
function addBin(kit, { x, z }) {
  kit.box(x, 0.425, z, 0.5, 0.85, 0.5, "#2f5d8a");
  kit.box(x, 0.89, z, 0.56, 0.08, 0.56, METAL);
}

/**
 * A 0.9 m white bollard with a dark cap, for road edges at gates.
 * Args: kit: the engine's shape kit. p: ex: { x: -40, z: 50.15 }
 */
function addBollard(kit, { x, z }) {
  kit.box(x, 0.4, z, 0.25, 0.8, 0.25, "#f5f0e6");
  kit.box(x, 0.85, z, 0.28, 0.1, 0.28, METAL);
}

/**
 * A 3 m bike rack: a ground rail and five 0.7 m U-hoops, built along x, then turned to `face`.
 * Args: kit: the engine's shape kit. p: ex: { x: -56, z: 45.2, face: "s" }
 */
function addBikeRack(kit, p) {
  const part = (w, h, d, x, y, z) => kit.add(placed(new THREE.BoxGeometry(w, h, d).translate(x, y, z), p), METAL);
  part(3, 0.06, 0.06, 0, 0.03, 0);
  for (let x = -1.2; x <= 1.21; x += 0.6) {
    for (const z of [-0.25, 0.25]) part(0.05, 0.7, 0.05, x, 0.35, z);
    part(0.05, 0.05, 0.55, x, 0.7, 0);
  }
}

/**
 * A bush about 1.3 m across: three squashed leaf blobs in the tree greens, picked by position so rows vary.
 * Args: kit: the engine's shape kit. p: ex: { x: -30, z: 45.8 }
 */
function addBush(kit, { x, z }) {
  const leaf = LEAVES[Math.floor(hash(x, z) * 2)];
  for (const [dx, dz, r] of [[0, 0, 0.65], [0.5, 0.2, 0.45], [-0.45, 0.15, 0.5]]) {
    kit.add(new THREE.IcosahedronGeometry(r, 1).scale(1, 0.8, 1).translate(x + dx, r * 0.7, z + dz), leaf);
  }
}

/**
 * An accent tree: the engine tree's shape (trunk + five leaf blobs, ~5 m at scale 1) in the POC autumn oranges.
 * Use one to three per area, where the eye should stop.
 * Args: kit: the engine's shape kit. p: ex: { x: -6, z: -1, s: 1.3 } (s = size, default 1)
 */
function addAutumnTree(kit, { x, z, s = 1 }) {
  kit.add(new THREE.CylinderGeometry(0.22 * s, 0.3 * s, 2.6 * s, 8).translate(x, 1.3 * s, z), "#6b4a33");
  const blobs = [[0, 3.4, 0, 1.7], [0.9, 2.9, 0.4, 1.1], [-0.8, 3.0, 0.5, 1.1], [0.2, 2.9, -0.8, 1.1], [0, 4.4, 0, 1.1]];
  blobs.forEach(([dx, dy, dz, r], i) => kit.add(new THREE.IcosahedronGeometry(r * s, 1).translate(x + dx * s, dy * s, z + dz * s), AUTUMN[i % 2]));
}

/**
 * One 3 m white centre-line dash, pointing along its row. Use as a row: `from`, `to`, `step` (6 = 3 m dash, 3 m gap).
 * Args: kit: the engine's shape kit. p: ex: { x: -50, z: 54, from: [-98, 54], to: [62, 54] }
 */
function addDash(kit, { x, z, from, to }) {
  const L = Math.hypot(to[0] - from[0], to[1] - from[1]), ux = (to[0] - from[0]) / L * 1.5, uz = (to[1] - from[1]) / L * 1.5;
  addAlong(kit, [x - ux, z - uz], [x + ux, z + uz], 0.15, 0.02, 0.075, "#f7f3ea");
}

/**
 * A zebra crossing over a road running along x: stripes as long as the crossing is wide (w), 0.5 m deep,
 * repeated every 1 m across the road (d), so she steps over them as she crosses.
 * Args: kit: the engine's shape kit. p: ex: { x: -40, z: 54, w: 4, d: 8 }
 */
function addCrossing(kit, { x, z, w, d }) {
  for (let t = -d / 2 + 0.75; t < d / 2 - 0.25; t += 1) kit.box(x, 0.075, z + t, w, 0.02, 0.5, "#f7f3ea");
}

/**
 * A low stone curb along a road edge, one piece from `from` to `to` (no `step`).
 * Args: kit: the engine's shape kit. p: ex: { from: [-100, 50], to: [62, 50] }
 */
function addCurb(kit, { from, to }) {
  addAlong(kit, from, to, 0.25, 0.12, 0.06, "#bfa98a");
}

/**
 * A box lying from one ground point to another (road dashes, curbs).
 * Args: kit: the engine's shape kit. a, b: the two ends. ex: [-98, 50], [62, 50]
 *       width, height: its cross-section in metres. ex: 0.25, 0.12. y: its centre height. ex: 0.06. color: ex: "#bfa98a"
 */
function addAlong(kit, [x0, z0], [x1, z1], width, height, y, color) {
  const geo = new THREE.BoxGeometry(Math.hypot(x1 - x0, z1 - z0), height, width).rotateY(Math.atan2(-(z1 - z0), x1 - x0));
  kit.add(geo.translate((x0 + x1) / 2, y, (z0 + z1) / 2), color);
}

/**
 * Checker paving like the POC plaza: square tiles in two shades over a rectangle, top at 0.09 m (above every patch).
 * Args: kit: the engine's shape kit. p: ex: { x: -6, z: -2, w: 40, d: 18, tile: 2, colors: ["#e6d8bf", "#dccbad"] }
 */
function addPaving(kit, { x, z, w, d, tile = 2, colors = ["#e6d8bf", "#dccbad"] }) {
  const nx = Math.round(w / tile), nz = Math.round(d / tile);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    kit.box(x - w / 2 + (i + 0.5) * w / nx, 0.08, z - d / 2 + (j + 0.5) * d / nz, w / nx, 0.02, d / nz, colors[(i + j) % 2]);
  }
}

/**
 * Flat ground in a free shape, for places that are not square: a winding path (`w` = its width, `points` = its middle
 * line) or a filled area (no `w`, `points` = its outline).
 * Args: kit: the engine's shape kit. p: ex: { points: [[57, -10], [77, -9]], w: 3, color: "#a396a3", y: 0.05 }
 *       (y = height in metres, under the paving at 0.09; give a shape that lies over another one a higher y)
 */
export function addGroundShape(kit, { points, w, color, y = 0.05 }) {
  const outline = w ? pathOutline(points, w) : points;
  const shape = new THREE.Shape(outline.map(([x, z]) => new THREE.Vector2(x, -z)));  // rotateX(-90°) turns (x, -z) back into (x, z)
  kit.add(new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2).translate(0, y, 0), color);
}

/**
 * The outline of a piece of ground: its own corners, or, with `w`, a strip that wide along its points (a bridge).
 * Args: land: ex: { points: [[9, -24], [5, -42]], w: 6.4 }
 * Returns: ex: [[12.1, -23.2], [8.1, -41.2], [1.9, -42.8], [5.9, -24.8]]
 */
export const landOutline = ({ points, w }) => w ? pathOutline(points, w) : points;

/**
 * A solid block in a free shape, such as a quay, a curved building or its roof.
 * Args: outline: its corners seen from above. ex: [[0, 0], [9, 0], [9, 9]]. bottom, top: heights in metres. ex: -2, 0
 * Returns: ex: ExtrudeGeometry
 */
export function slab(outline, bottom, top) {
  const shape = new THREE.Shape(outline.map(([x, z]) => new THREE.Vector2(x, -z)));  // rotateX(-90°) turns (x, -z) back into (x, z)
  return new THREE.ExtrudeGeometry(shape, { depth: top - bottom, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, bottom, 0);
}

/**
 * Points spread evenly along a line with corners; every corner gets one.
 * Args: points: ex: [[0, 0], [4, 0]]. step: the wished distance in metres. ex: 2
 * Returns: ex: [[0, 0], [2, 0], [4, 0]]
 */
export function alongPath(points, step) {
  const spread = points.slice(1).flatMap(([bx, bz], i) => {
    const [ax, az] = points[i], n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / step));
    return Array.from({ length: n }, (_, k) => [ax + (bx - ax) * k / n, az + (bz - az) * k / n]);
  });
  return [...spread, points.at(-1)];
}

/**
 * A 1.1 m steel railing along a water edge: a thick top rail, three thin ones and a post every 2 m. It does not block
 * walking; the edge of the `land` under it does.
 * Args: kit: the engine's shape kit. p: ex: { points: [[12.6, -25.2], [36.8, -33.8]] }
 */
function addRailing(kit, { points }) {
  const STEEL = "#b9bec6";
  for (let i = 1; i < points.length; i++) {
    addAlong(kit, points[i - 1], points[i], 0.1, 0.08, 1.1, STEEL);
    for (const y of [0.3, 0.55, 0.8]) addAlong(kit, points[i - 1], points[i], 0.04, 0.04, y, STEEL);
  }
  for (const [x, z] of alongPath(points, 2)) kit.box(x, 0.55, z, 0.1, 1.1, 0.1, METAL);
}

/**
 * The outline of a path: down its left side, then back up its right side.
 * Args: points: the middle line. ex: [[0, 0], [10, 0]]. w: width in metres. ex: 3
 * Returns: ex: [[0, 1.5], [10, 1.5], [10, -1.5], [0, -1.5]]
 */
function pathOutline(points, w) {
  const side = (s) => points.map(([x, z], i) => {
    const [ax, az] = points[Math.max(0, i - 1)], [bx, bz] = points[Math.min(points.length - 1, i + 1)];
    const len = Math.hypot(bx - ax, bz - az);
    return [x - s * (bz - az) / len * w / 2, z + s * (bx - ax) / len * w / 2];
  });
  return [...side(1), ...side(-1).reverse()];
}

/**
 * A tropical palm, about 7 m tall at scale 1: a thin trunk, a ring of raised fronds and a wider ring of drooping ones.
 * Args: kit: the engine's shape kit. p: ex: { x: 92, z: 10, s: 1.1 } (s = size; default 0.8–1.2 by position)
 */
function addPalm(kit, { x, z, s = 0.8 + hash(x, z) * 0.4 }) {
  const h = 5.6 * s, leaf = LEAVES[Math.floor(hash(z, x) * 2)];
  kit.add(new THREE.CylinderGeometry(0.13 * s, 0.24 * s, h, 7).translate(x, h / 2, z), "#6b4a33");
  for (const [n, tilt, reach] of [[7, 0.35, 1.2], [9, -0.45, 1.5]]) for (let i = 0; i < n; i++) {
    const frond = new THREE.OctahedronGeometry(1).scale(reach * s, 0.06 * s, 0.38 * s).translate(reach * s, 0, 0);
    kit.add(frond.rotateZ(tilt).rotateY(i / n * Math.PI * 2 + hash(x, z) * 6).translate(x, h, z), leaf);
  }
}

/**
 * Turn a prop part built facing +z toward `face`, then move it to the prop's spot.
 * Args: geo: the part, built around (0, 0). p: ex: { x: 40, z: 13, face: "n" } ("s" +z, "n" −z, "e" +x, "w" −x; default "s")
 * Returns: the same geometry, turned and moved. ex: BoxGeometry
 */
function placed(geo, { x, z, face = "s" }) {
  return geo.rotateY({ s: 0, e: Math.PI / 2, n: Math.PI, w: -Math.PI / 2 }[face]).translate(x, 0, z);
}

/**
 * A 4 m street lamp, the POC lamp at real size: a base, a thin pole, a glowing head and a cap.
 * Args: kit: the engine's shape kit. p: ex: { x: -46, z: 28 }
 */
function addLamp(kit, { x, z }) {
  kit.box(x, 0.15, z, 0.3, 0.3, 0.3, METAL);
  kit.add(new THREE.CylinderGeometry(0.06, 0.08, 4, 8).translate(x, 2, z), METAL);
  kit.box(x, 4.2, z, 0.4, 0.45, 0.4, GLOW);
  kit.box(x, 4.47, z, 0.55, 0.1, 0.55, METAL);
}

/**
 * The POC's chunky stone edge at real scale: square stones in three shades all around the map, inner faces on the
 * walk limit (1 m inside the map), reaching down to the water. Skipped when `style.edge` is unset.
 * Args: kit: the engine's shape kit. layout: ex: { size: [200, 170], style: { edge: 2.2 } } (edge = stone size in metres)
 */
export function addIsland(kit, { size: [W, D], style }) {
  const s = style?.edge;
  if (!s) return;
  const SHADES = ["#d9c7a8", "#bfa98a", "#dccbad"];  // POC stone, stone_dk, tile2
  const stone = (x, z) => {
    const top = 0.25 + (hash(x, z) - 0.5) * 0.24, h = top + 1.05;  // bottom at -1.05, just above the sea
    kit.box(x, top - h / 2, z, s * 0.96, h, s * 0.96, SHADES[Math.floor(hash(z, x) * 3)]);
  };
  const ox = W / 2 - 1 + s / 2, oz = D / 2 - 1 + s / 2;
  const nx = Math.round(2 * ox / s), nz = Math.round(2 * oz / s);
  for (let i = 0; i <= nx; i++) { const x = -ox + i * 2 * ox / nx; stone(x, -oz); stone(x, oz); }
  for (let i = 1; i < nz; i++) { const z = -oz + i * 2 * oz / nz; stone(-ox, z); stone(ox, z); }
}

/**
 * Puffy POC clouds at real scale: five squashed spheres merged into one mesh per cloud, 22–32 m up (under the sun,
 * so their shadows drift over the campus), spread over the map plus a 40 m margin.
 * Args: scene: the three.js scene. size: the map. ex: [200, 170]. count: how many. ex: 9
 * Returns: the cloud meshes, for drifting. ex: [Mesh, Mesh, ...]
 */
function addClouds(scene, [W, D], count) {
  const PUFFS = [[0, 0, 0, 1.1], [1.1, -0.1, 0.2, 0.8], [-1, -0.15, 0.1, 0.75], [0.4, 0.1, -0.6, 0.7], [1.9, -0.3, 0.3, 0.5]];  // the POC cloud
  return Array.from({ length: count }, (_, i) => {
    const s = 4 + hash(i, 1) * 1.5;
    const geo = mergeGeometries(PUFFS.map(([x, y, z, r]) => new THREE.SphereGeometry(r * s, 16, 10).scale(1, 0.7, 1).translate(x * s, y * s, z * s)));
    const cloud = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: "#f6f2ea", roughness: 1, transparent: true }));
    cloud.position.set((hash(i, 2) - 0.5) * (W + 80), 22 + hash(i, 3) * 10, (hash(i, 4) - 0.5) * (D + 80));
    cloud.castShadow = true;
    scene.add(cloud);
    return cloud;
  });
}

/**
 * Soft ink lines on every edge sharper than `angle`, so shapes read like a drawn illustration. Only meshes the
 * kit marked get lines: not the hero, door rings, signs, water or clouds.
 * Args: scene: the three.js scene. outline: ex: { color: "#3a2a20", opacity: 0.55, angle: 30, skip: ["#b44cf5"] }
 *       (skip = colours that get no lines, such as lights)
 * Returns: the shared line material, for fading with zoom. ex: LineBasicMaterial (userData.base = 0.55)
 */
function addOutlines(scene, { color = "#3a2a20", opacity = 0.55, angle = 30, skip = [] } = {}) {
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity, userData: { base: opacity } });
  const soft = [...LEAVES, ...AUTUMN, ...skip];  // foliage is round (no edge passes 30°) but costs ~40 % of the outline time
  const hard = scene.children.filter((o) => o.userData.outline && !soft.includes("#" + o.material.color.getHexString()));
  const edges = hard.map((m) => new THREE.EdgesGeometry(m.geometry, angle));
  scene.add(new THREE.LineSegments(mergeGeometries(edges), mat));  // one draw call for every line in the world that stands still
  const inked = [];  // parts of moving things carry their own lines
  scene.traverse((o) => { if (o.userData.outline && o.parent !== scene) inked.push(o); });
  inked.forEach((o) => o.add(new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, angle), mat)));
  return mat;
}

/**
 * Drift the clouds along +x and wrap them back past the margin. A cloud on the line from her to the camera
 * fades to 15 %, so it never hides her.
 * Args: clouds: from addClouds. dt: seconds. ex: 0.016. pos: her position. ex: Vector3(32, 0, 3.8)
 *       camera: the stage camera. size: the map. ex: [200, 170]
 */
function driftClouds(clouds, dt, pos, camera, [W]) {
  const toCam = camera.getWorldDirection(new THREE.Vector3()).negate();
  for (const c of clouds) {
    c.position.x += dt * 1.5;
    if (c.position.x > W / 2 + 40) c.position.x -= W + 80;
    const t = (c.position.y - pos.y) / toCam.y;  // how far along her line of sight it reaches the cloud's height
    const miss = Math.hypot(c.position.x - (pos.x + toCam.x * t), c.position.z - (pos.z + toCam.z * t));
    c.material.opacity = THREE.MathUtils.clamp((miss - 8) / 10, 0.15, 1);
  }
}

/**
 * Add one glowing thing that hangs high over the ground (a canopy, a bridge) and fades before it can hide her.
 * It is one mesh with its own material, so it fades alone. It shines by itself, so it needs no lights.
 * Args: kit: the engine's shape kit.
 *       parts: [geometry, colour, top colour (optional: the part blends from bottom to top)].
 *       ex: [[funnelGeo, "#ff9cf0", "#a455f0"], [rodGeo, "#b44cf5"]]
 */
export function addHider(kit, parts) {
  const geo = mergeGeometries(parts.map(([g, low, high = low]) => paintByHeight(g.index ? g.toNonIndexed() : g, low, high)));
  geo.computeBoundingSphere();
  const { x, y, z } = geo.boundingSphere.center;
  geo.translate(-x, -y, -z);
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide }));
  mesh.position.set(x, y, z);  // its real centre: fadeHiders measures from it, and see-through things are drawn in its order
  mesh.userData.hider = true;
  kit.extra.push(mesh);
}

/**
 * Colour a geometry's vertices from its lowest point to its highest.
 * Args: geo: ex: LatheGeometry. low, high: ex: "#ff9cf0", "#a455f0"
 * Returns: the same geometry, with a `color` attribute. ex: LatheGeometry
 */
export function paintByHeight(geo, low, high) {
  geo.computeBoundingBox();
  const { min, max } = geo.boundingBox, p = geo.attributes.position, from = new THREE.Color(low), to = new THREE.Color(high);
  const colors = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) from.clone().lerp(to, (p.getY(i) - min.y) / (max.y - min.y || 1)).toArray(colors, i * 3);
  return geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
}

/**
 * Fade every hider (addHider) that comes near the line from her to the camera: 12 % when it covers her, solid again
 * when its edge is 5 m off that line. The room around her also keeps a fight or a heart beside her clear.
 * Args: hiders: the hider meshes. pos: her position. ex: Vector3(4, 0, 4). camera: the stage camera.
 */
function fadeHiders(hiders, pos, camera) {
  const sight = new THREE.Ray(pos, camera.getWorldDirection(new THREE.Vector3()).negate());
  for (const h of hiders) {
    const gap = sight.distanceToPoint(h.position) - h.geometry.boundingSphere.radius;
    h.material.opacity = THREE.MathUtils.clamp((gap - 1) / 4, 0.12, 1);
  }
}

/**
 * Turn the day into night: blue moonlight instead of the sun, violet light from below, dark screen edges, a warm pool
 * of light under every lamp, and one warm lantern that stays with her, so she and the demon she fights are easy to see.
 * The story's "dark" steps lower the sky light and the moon from these values; the lantern stays on.
 * Args: stage: from makeStage. ex: { scene, sun }. props: layout.props. ex: [{ type: "lamp", at: [64, -5] }]
 * Returns: the lantern, to move with her. ex: PointLight
 */
function addNight({ scene, sun }, props = []) {
  const sky = scene.children.find((o) => o.isHemisphereLight);
  sky.color.set("#c9cdf5");
  sky.groundColor.set("#8a6fb5");
  sky.intensity = 1.9;
  sun.color.set("#cfd6ff");
  sun.intensity = 1.4;
  document.getElementById("haze").className = "night";
  const lamps = props.filter((p) => p.type === "lamp").flatMap(propPoints);
  const lantern = new THREE.PointLight("#ffdcae", 48, 16);
  scene.add(lantern, lightPools(lamps.map(([x, z]) => ({ x, z, r: 5, color: "#6e4a24" }))));
  return lantern;
}

/**
 * Soft round pools of light on the ground, as if a lamp above lit it. They only look like light (one draw call for
 * all of them), because real lights would slow the game down.
 * Args: spots: r = radius in metres, color = the light it adds. ex: [{ x: 64, z: -5, r: 5, color: "#8a5a26" }]
 * Returns: the mesh to add to the scene. ex: InstancedMesh
 */
export function lightPools(spots) {
  const c = Object.assign(document.createElement("canvas"), { width: 128, height: 128 }), g = c.getContext("2d");
  const fade = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  fade.addColorStop(0, "#ffffff"); fade.addColorStop(0.4, "#666666"); fade.addColorStop(1, "#000000");
  g.fillStyle = fade; g.fillRect(0, 0, 128, 128);
  const mat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const pools = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), mat, spots.length);
  spots.forEach(({ x, z, r, color }, i) => {
    pools.setMatrixAt(i, new THREE.Matrix4().makeScale(r, 1, r).setPosition(x, 0.1, z));  // above paving (0.09), under door rings (0.12)
    pools.setColorAt(i, new THREE.Color(color));
  });
  pools.renderOrder = -1;  // before the hiders, so a faded canopy does not cut a hole in the light
  return pools;
}

/**
 * The POC's sea and sky: the background and a wide water plane share one teal, so the island floats;
 * the hemisphere light's ground colour turns teal so shadows pick up the sea; a CSS haze softens the screen edges.
 * Args: scene: the three.js scene. style: ex: { sky: "#4a9792", water: "#4a9792", haze: 0.75 }
 */
function addSky(scene, { water = "#4a9792", sky = water, haze = 0.75 }) {
  scene.background = new THREE.Color(sky);
  scene.children.find((o) => o.isHemisphereLight).groundColor.set("#5a8f8a");
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: water, roughness: 0.35 }));
  sea.position.y = -1.1;
  sea.name = "sea";  // story.js setDusk colours it
  sea.receiveShadow = true;
  scene.add(sea);
  const div = Object.assign(document.createElement("div"), { id: "haze" });
  div.style.opacity = haze;
  document.body.append(div);
}
