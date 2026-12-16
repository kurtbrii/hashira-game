/**
 * The Cu Chi Tunnels from the inside: the earth around the passages, oil lamps, roots, the steps and the arches.
 *
 * The engine draws places that stand on the ground; here the place is a hole in the ground. So one builder fills
 * everything outside layout.json `land` with earth, cut open from above and low wherever it would hide her.
 * Only earth, roots and lamps: no war imagery.
 *
 * Called from: worlds/vn-cu-chi/index.html → runWorld({ builders }) → buildWorld → addEarth, addSteps, addVault, addBench, addRib
 */
import * as THREE from "three";
import { GLOW, addHider, groundTextures, hash, landOutline, lightPools, paintByHeight } from "../engine/details.js";

const CLAY = "#7d5436", LIT = "#95603a", FLOOR = "#6b4a33", CUT = "#2e1c12", VOID = "#0d0807";  // VOID: the layout's water colour, so the map has no visible edge. LIT: clay near a lamp, for the shapes that get no painted light
const DAY = "#dce8ff", ROOTS = ["#8a6a48", "#5c4330"];
const WARM = [1.6, 0.95, 0.5], COOL = [1.1, 1.35, 1.7];  // how much lamp light and daylight add to the red, green and blue of the clay
const AWAY = [-0.616, -0.788];  // on the ground, the way the camera looks (play.js CAM_DIR)
const CELL = 0.5;  // metres between two points of the earth's surface
const LOW = 0.5, HIGH = 3.2;  // wall height on the camera's side, and on the far side

/**
 * All the earth: the floor, the walls, the cut top, an oil lamp at each lamp spot, roots and loose clods.
 * Args: kit: the engine's shape kit.
 *       b: ex: { x: 0, z: 0, w: 110, d: 80, lamps: [[-33, 19.4]], cool: [[-42, 14]], roots: [{ at: [37, -14], count: 44 }] }
 *       (lamps = floor spots; each lamp hangs on the far wall behind its spot. cool = spots with white light.
 *       roots = the middle of a room and how many roots hang around it)
 *       layout: ex: { land: [{ points: [[-40, 18], [-34, 19.5]], w: 4 }] }
 *       (deep: true = a piece she cannot enter, so the earth in front of it may stand high)
 */
export function addEarth(kit, b, { land }) {
  const depth = earthDepth(land), top = cutHeight(earthDepth(land.filter((l) => !l.deep)));
  const lamps = b.lamps.map((spot) => wallFrom(depth, spot, AWAY));
  const lights = [...lamps.map(([x, z]) => ({ x, y: 1.5, z, r: 7, color: WARM })), ...b.cool.map(([x, z]) => ({ x, y: 1.5, z, r: 6, color: COOL }))];
  kit.extra.push(earthMesh(b, depth, top, lights));
  lamps.forEach(([x, z]) => addOilLamp(kit, x, z));
  b.roots.forEach((r) => addRoots(kit, depth, top, r));
  addClods(kit, depth, b);
}

/**
 * How deep a point lies in the earth: the distance to the nearest floor edge, negative on a floor.
 * Args: land: ex: [{ points: [[-40, 18], [-34, 19.5]], w: 4 }]
 * Returns: depth(x, z) in metres. ex: depth(-37, 18.7) → −2 (middle of a 4 m passage)
 */
function earthDepth(land) {
  const outlines = land.map(landOutline);
  return (x, z) => {
    let depth = Infinity;
    for (const outline of outlines) {  // plain loops: this runs some 100,000 times while the page loads
      let near = Infinity, inside = false;
      for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
        const ax = outline[j][0], az = outline[j][1], ex = outline[i][0] - ax, ez = outline[i][1] - az;
        const t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez)));
        near = Math.min(near, (x - ax - ex * t) ** 2 + (z - az - ez * t) ** 2);
        if ((az > z) !== (az + ez > z) && x < ax + ex * (z - az) / ez) inside = !inside;
      }
      depth = Math.min(depth, inside ? -Math.sqrt(near) : Math.sqrt(near));
    }
    return depth;
  };
}

/**
 * How high the earth may stand so it never hides a passage: low next to a floor that lies behind it (seen from the
 * camera), and 0.55 m higher for each metre away from that floor. The camera looks down at 0.62, so this is on the safe side.
 * Args: depth: from earthDepth.
 * Returns: top(x, z) in metres. ex: top(x, z) → 0.5 (the camera's side of a passage); 3.2 (its far side)
 */
function cutHeight(depth) {
  return (x, z) => {
    for (let t = 0, d; LOW + t * 0.55 < HIGH; t += Math.max(0.25, d)) {
      d = depth(x + AWAY[0] * t, z + AWAY[1] * t);
      if (d < 0) return LOW + t * 0.55;
    }
    return HIGH;
  };
}

/**
 * The first wall on a straight line from a floor spot.
 * Args: depth: from earthDepth. spot: ex: [-33, 19.4]. dir: one metre along the line. ex: [-0.616, -0.788]
 * Returns: the foot of the wall. ex: [-34.4, 17.6]
 */
function wallFrom(depth, [x, z], [dx, dz]) {
  while (depth(x, z) < 0.1) { x += dx * 0.1; z += dz * 0.1; }
  return [x, z];
}

/**
 * The earth's surface as one rough mesh. The light of the lamps and the daylight is painted into its colours, because
 * thirty real lights would slow the game down.
 * Args: b: ex: { x: 0, z: 0, w: 110, d: 80 }. depth: from earthDepth. top: from cutHeight.
 *       lights: ex: [{ x: -34.4, y: 1.5, z: 17.6, r: 7, color: [2.4, 1.2, 0.45] }] (r = reach in metres)
 * Returns: ex: Mesh
 */
function earthMesh(b, depth, top, lights) {
  const geo = new THREE.PlaneGeometry(b.w, b.d, b.w / CELL, b.d / CELL).rotateX(-Math.PI / 2).translate(b.x, 0, b.z);
  const { position: p, uv } = geo.attributes, colors = new Float32Array(p.count * 3), c = new THREE.Color(), dark = new THREE.Color(VOID);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), d = depth(x, z), rough = hash(x, z);
    const rise = THREE.MathUtils.clamp((d - 0.15) / 0.45, 0, 1);  // the wall: from the floor to its full height within 0.45 m
    const y = 0.02 + rough * 0.04 + (rise && rise * (top(x, z) - 0.15 + rough * 0.3));
    c.set(d < 0.1 ? FLOOR : d < 1 ? CLAY : CUT);
    if (d > 1) c.lerp(dark, Math.min(1, (d - 1) / 6));
    const light = [0.5, 0.5, 0.5];
    for (const l of lights) {
      const k = Math.max(0, 1 - Math.hypot(x - l.x, y - l.y, z - l.z) / l.r) ** 2;
      light.forEach((_, j) => { light[j] += k * l.color[j]; });
    }
    const shade = 0.85 + rough * 0.3;
    colors.set([c.r * light[0] * shade, c.g * light[1] * shade, c.b * light[2] * shade], i * 3);
    p.setY(i, y);
    uv.setXY(i, x / 8, z / 8);  // laid from above, so on the walls the grain stretches into the long strokes of the photo
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const map = groundTextures({ dirt: [CLAY] }).get(CLAY);
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, map, roughness: 1, flatShading: true }));
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

/**
 * A small oil lamp on a clay shelf, 1.4 m up the wall.
 * Args: kit: the engine's shape kit. x, z: the foot of the wall. ex: -34.4, 17.6
 */
function addOilLamp(kit, x, z) {
  kit.add(new THREE.CylinderGeometry(0.34, 0.16, 0.2, 8).translate(x, 1.3, z), LIT);
  kit.add(new THREE.CylinderGeometry(0.07, 0.11, 0.14, 8).translate(x, 1.47, z), ROOTS[1]);
  kit.add(new THREE.SphereGeometry(0.1, 8, 8).scale(1, 1.7, 1).translate(x, 1.7, z), GLOW);
}

/**
 * Roots around a room: each starts in the cut earth, hangs down the wall and creeps a little over the floor.
 * An opening has no near wall, so it gets none.
 * Args: kit: the engine's shape kit. depth: from earthDepth. top: from cutHeight. r: ex: { at: [37, -14], count: 44 }
 */
function addRoots(kit, depth, top, { at, count }) {
  const walls = Array.from({ length: count }, (_, i) => {
    const a = (i + hash(i, at[0]) * 0.8) / count * Math.PI * 2, dir = [Math.cos(a), Math.sin(a)], foot = wallFrom(depth, at, dir);
    return { dir, foot, far: Math.hypot(foot[0] - at[0], foot[1] - at[1]) };
  });
  const reach = walls.map((w) => w.far).sort((a, b) => a - b)[count >> 1] + 1.5;  // the usual distance to the wall
  walls.filter((w) => w.far < reach).forEach(({ dir: [dx, dz], foot: [x, z] }, i) => {
    const at3 = (out, y, k) => { const side = (hash(i, k) - 0.5) * 0.7; return new THREE.Vector3(x + dx * out - dz * side, y, z + dz * out + dx * side); };
    const h = top(x + dx * 0.6, z + dz * 0.6);
    const line = [at3(1.6, top(x + dx * 1.6, z + dz * 1.6) + 0.12, 1), at3(0.55, h + 0.15, 2), at3(0.25, h * 0.7, 3), at3(0.05, h * 0.35, 4), at3(-0.2, 0.12, 5), at3(-0.6 - hash(i, 6) * 0.8, 0.06, 6)];
    kit.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line), 14, 0.05 + hash(i, 7) * 0.09, 5), ROOTS[i % 2]);
  });
}

/**
 * Loose clods of clay on the floor along the walls. They do not block walking.
 * Args: kit: the engine's shape kit. depth: from earthDepth. b: ex: { x: 0, z: 0, w: 110, d: 80 }
 */
function addClods(kit, depth, { x, z, w, d }) {
  for (let i = 0; i < 2500; i++) {
    const cx = x + (hash(i, 11) - 0.5) * w, cz = z + (hash(i, 12) - 0.5) * d, at = depth(cx, cz), r = 0.08 + hash(i, 13) * 0.14;
    if (at > -0.6 && at < 0) kit.add(new THREE.IcosahedronGeometry(r, 0).scale(1, 0.7, 1).translate(cx, r * 0.4, cz), CLAY);
  }
}

/**
 * Earth steps up to the surface, a root along each edge, the bright sky at the top and daylight falling on their foot.
 * They rise toward −z, away from the camera.
 * Args: kit: the engine's shape kit. b: ex: { x: -42, z: 10.1, w: 3.2, d: 6 }
 */
export function addSteps(kit, { x, z, w, d }) {
  const n = 10, deep = d / n, rise = HIGH / n, front = z + d / 2;
  for (let i = 0; i < n; i++) {
    const h = (i + 1) * rise;
    kit.box(x, h / 2, front - (i + 0.5) * deep, w, h, deep, LIT);
    kit.add(new THREE.CylinderGeometry(0.06, 0.06, w, 6).rotateZ(Math.PI / 2).translate(x, h, front - i * deep), ROOTS[1]);
  }
  kit.add(new THREE.CircleGeometry(w / 2, 20, 0, Math.PI).translate(x, HIGH, z - d / 2 + 0.05), DAY);
  const beam = paintByHeight(new THREE.CylinderGeometry(1.2, 2.2, 6, 24, 1, true).translate(x, 3.1, front + 0.5), "#2c3640", "#000000");
  kit.extra.push(
    new THREE.Mesh(beam, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })),
    lightPools([{ x, z: front + 1.5, r: 4.5, color: "#55616e" }]),
  );
}

/**
 * The arch in the photo of J and Brii (story/photos/clues/cu_chi_tunnels.jpg): a low clay arch with cool white light
 * on its edge and warm orange light deeper in. Its tunnel gets too narrow to walk, so it is solid. The front faces +z.
 * Args: kit: the engine's shape kit. b: ex: { x: -6, z: -30.4, w: 5.4, d: 4 }
 */
export function addVault(kit, { x, z, w, d }) {
  const front = z + d / 2;
  kit.add(archShape(1.2, 2.1, w / 2, HIGH, d).translate(x, 0, z), LIT);
  kit.add(archShape(1.16, 2.06, 1.32, 2.24, 0.2, Math.PI * 0.1, Math.PI * 0.8).translate(x, 0, front), DAY);
  kit.box(x, 1.1, z - d / 2 + 0.05, 2.5, 2.2, 0.1, VOID);
  kit.extra.push(vaultLining(x, z, d), lightPools([{ x, z: front + 1.5, r: 3, color: "#3c4858" }, { x, z, r: 2, color: "#a04a14" }]));
}

/**
 * The inside of the arch's tunnel: clay at the mouth, orange lamp light in the middle, strongest near the floor, then dark.
 * Args: x, z: the middle of the tunnel. ex: -6, -30.4. d: its length in metres. ex: 4
 * Returns: ex: Mesh
 */
function vaultLining(x, z, d) {
  const geo = archShape(1.1, 2.0, 1.19, 2.09, d - 0.1, 0, Math.PI, 8), p = geo.attributes.position;
  const colors = new Float32Array(p.count * 3), mouth = new THREE.Color("#5a3b26"), lit = new THREE.Color("#e8652a"), dark = new THREE.Color(VOID);
  for (let i = 0; i < p.count; i++) {
    const into = 0.5 - p.getZ(i) / d, warm = Math.sin(Math.PI * into) * (1 - p.getY(i) / 3);
    mouth.clone().lerp(dark, into).lerp(lit, warm).toArray(colors, i * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return new THREE.Mesh(geo.translate(x, 0, z), new THREE.MeshBasicMaterial({ vertexColors: true }));
}

/**
 * A clay arch over a passage, like the ribs of the real tunnels. She walks under it, and it fades before it can hide her.
 * Args: kit: the engine's shape kit. b: ex: { x: -34, z: 19.5, turn: 1.57 } (turn = the way the passage runs, in radians from +z to +x)
 */
export function addRib(kit, { x, z, turn }) {
  addHider(kit, [[archShape(2, 2.5, 2.9, HIGH, 0.9).rotateY(turn).translate(x, 0, z), "#4a2c19", "#8a5734"]]);
}

/**
 * A block with a tunnel-shaped hole, standing on the ground around (0, 0); the hole runs along z.
 * Args: inW, inH: half the width and the height of the hole. ex: 1.2, 2.1. outW, outH: the same for the outside. ex: 2.7, 3.2
 *       d: length along z. ex: 4. from, to: the part of the arch, in radians from its right foot. ex: 0, Math.PI (all of it)
 *       steps: slices along z, for painting. ex: 8
 * Returns: ex: ExtrudeGeometry
 */
function archShape(inW, inH, outW, outH, d, from = 0, to = Math.PI, steps = 1) {
  const arc = (w, h) => Array.from({ length: 19 }, (_, i) => {
    const a = from + (to - from) * i / 18;
    return new THREE.Vector2(Math.cos(a) * w, Math.max(0, Math.sin(a)) ** 0.8 * h);  // 0.8: steep sides and a round top, as in the photo
  });
  const shape = new THREE.Shape([...arc(outW, outH), ...arc(inW, inH).reverse()]);
  return new THREE.ExtrudeGeometry(shape, { depth: d, steps, bevelEnabled: false }).translate(0, 0, -d / 2);
}

/**
 * A bench cut from the earth along a wall, 0.45 m high.
 * Args: kit: the engine's shape kit. b: ex: { x: -1.7, z: 20, w: 1, d: 3.6 }
 */
export function addBench(kit, { x, z, w, d }) {
  kit.box(x, 0.225, z, w, 0.45, d, LIT);
}
