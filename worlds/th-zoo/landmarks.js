/**
 * Safari World's hand-made landmarks: the red gate, the elephant show, the animal areas, and the capybara pond with its tree.
 *
 * The engine's plain block can't show animals, a straw umbrella or a tree with a branch to hang from. The giraffes, the
 * zebra field and the tiger cub follow the user's own photos (story/photos/originals/zoo_*.jpg, not in git); the gate, the
 * elephant show and the capybaras follow public photos. Every animal moves inside its own area and never leaves it.
 *
 * Called from: worlds/th-zoo/index.html → runWorld({ builders }) → buildWorld → every exported builder
 */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { addSign } from "../engine/build.js";
import { addGroundShape, addHider, hash, paintByHeight } from "../engine/details.js";

const STRAW = "#a58a5f", STRAW_DARK = "#8a7049", ORANGE = "#d98a3a", STEEL = "#8f949e", BARK = "#6b4a33", LOG = "#8a7a68";
const SAND = "#d8c398", WATER = "#6fa7a0", INK = "#2b2524", CREAM = "#f3ead8", ROCK = "#a79c8c";
const LEAVES = ["#4f7d3a", "#5e8f44"], BAMBOO = ["#7d9a45", "#93a955"];  // LEAVES: the engine's own two, so leaves get no ink lines
const ELEPHANT = "#77737a", EAR = "#8d858a", GIRAFFE = "#e0b36a", PATCH = "#8a5526", CAPYBARA = "#9a6b42", SNOUT = "#6e4a30";

// ---------- shapes: each returns one part, [geometry, colour], built around an animal that faces +z ----------

/** A ball, or an egg with `stretch`. Args: ex: "#77737a", [0, 1.7, 0], 1, [0.85, 0.9, 1.35]. Returns: [geometry, colour] */
const ball = (color, [x, y, z], r, stretch = [1, 1, 1]) => [new THREE.IcosahedronGeometry(r, r < 0.3 ? 1 : 2).scale(...stretch).translate(x, y, z), color];

/** A box. Args: centre and size in metres. ex: "#2b2524", [0, 1, 0], [0.1, 0.1, 0.1]. Returns: [geometry, colour] */
const brick = (color, at, size) => [new THREE.BoxGeometry(...size).translate(...at), color];

/** A round bar from point a to point b, r0 thick at a and r1 at b. Args: ex: "#6b4a33", [0, 0, 0], [0, 5, 0], 0.7, 0.5. Returns: [geometry, colour] */
function limb(color, a, b, r0, r1 = r0) {
  const from = new THREE.Vector3(...a), way = new THREE.Vector3(...b).sub(from), len = way.length();
  const turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.normalize());
  return [new THREE.CylinderGeometry(r1, r0, len, 8).translate(0, len / 2, 0).applyQuaternion(turn).translate(...a), color];
}

/** Bars through a list of points, such as a trunk. Args: ex: "#77737a", [[0, 2, 2], [0, 1, 2.4], [0, 0.6, 2.3]], 0.2. Returns: the parts */
const chain = (color, points, r) => points.slice(1).map((p, i) => limb(color, points[i], p, r * (1 - i * 0.2), r * (0.8 - i * 0.2)));

/** Thin dark bands around an egg lying along z (zebra and tiger stripes). Args: centre, its half sizes, how many. ex: [0, 1.1, 0], [0.36, 0.4, 0.78], 9. Returns: the parts */
const stripes = ([x, y, z], [rx, ry, rz], n) => Array.from({ length: n }, (_, i) => {
  const dz = ((i + 0.5) / n * 2 - 1) * rz * 0.92, k = Math.sqrt(1 - (dz / rz) ** 2) * 1.03;
  return [new THREE.CylinderGeometry(1, 1, rz * 0.8 / n, 14).rotateX(Math.PI / 2).scale(rx * k, ry * k, 1).translate(x, y, z + dz), INK];
});

/**
 * Turn finished parts, size them and stand them in the world.
 * Args: kit: the engine's shape kit. parts: ex: elephant(). x, z: the spot in metres. ex: 40, 2
 *       turn: which way it faces, 0 = +z, −π/2 = −x. ex: -1.57. opts: ex: { y: -0.25, s: 1.2 } (y = height, s = size)
 */
function put(kit, parts, x, z, turn = 0, { y = 0, s = 1 } = {}) {
  for (const [geo, color] of parts) kit.add(geo.scale(s, s, s).rotateY(turn).translate(x, y, z), color);
}

// ---------- animals that move: an animal is { body: parts, head: [pivot, parts], legs: [[hip, parts], ...] } ----------

const SWING = 0.35;  // radians a leg swings each way
const PACE = 0.7;  // metres per second of the elephants' line
const COAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });  // one material for every animal; the colours are in the shapes

/**
 * Stand an animal in the world and give it its movement, which the engine runs every frame (details.js `movers`).
 * Args: kit: the engine's shape kit. animal: ex: zebra(). x, z: the spot in metres. ex: 40, 2
 *       turn: which way it faces, 0 = +z, −π/2 = −x. ex: -1.57. move: ex: sway(0.05, 0.08)
 *       opts: ex: { y: -0.25, s: 1.2 } (y = height, s = size)
 */
function addAnimal(kit, { body, head: [neck, face], legs = [] }, x, z, turn, move, { y = 0, s = 1 } = {}) {
  const root = new THREE.Group();
  const a = { root, y, turn, seed: hash(x, z) * 6, head: joint(face, neck), legs: legs.map(([hip, leg]) => joint(leg, hip)), hip: s * (legs[0]?.[0][1] ?? 0), walked: 0 };
  root.add(joint(body), a.head, ...a.legs);
  root.position.set(x, y, z); root.rotation.y = turn; root.scale.setScalar(s);
  root.userData.move = (t, dt) => move(a, t, dt);
  kit.extra.push(root);
}

/** An animal that strolls through its area. Args: b: the area. route, speed, dip: see stroll, with the route in metres from the area's middle. ex: [[-4, 3], [-2, 8]], 0.8, 1.45 */
function addWalker(kit, b, animal, route, speed, dip) {
  const spots = route.map(([x, z]) => [b.x + x, b.z + z]), [[x, z]] = spots;
  addAnimal(kit, animal, x, z, hash(x, z) * 6, stroll(spots, speed, dip));
}

/** Merge parts into one mesh that turns around a pivot. Args: parts: ex: [[geometry, "#77737a"]]. at: the pivot. ex: [0, 1.9, 1.1]. Returns: the mesh */
function joint(parts, at = [0, 0, 0]) {
  const geo = mergeGeometries(parts.map(([g, color]) => paintByHeight(g.index ? g.toNonIndexed() : g, color, color)));
  const m = new THREE.Mesh(geo.translate(...at.map((v) => -v)), COAT);
  m.position.set(...at);
  m.castShadow = m.receiveShadow = m.userData.outline = true;
  return m;
}

/** Swing the legs for the metres walked, so the feet do not slide; opposite corners swing together. Args: a: the animal. metres: ex: 0.01. gait: 0 = stands, 1 = walks */
function step(a, metres, gait = 1) {
  a.walked += metres;
  const swing = Math.sin(a.walked * Math.PI / (2 * SWING * a.hip)) * SWING * gait;
  a.legs.forEach((leg, i) => { leg.rotation.x = i % 3 ? -swing : swing; });
}

/** Stay in place and move the head slowly. Args: nod, turn: radians each way. ex: 0.05, 0.08. bob: metres up and down, for water. ex: 0.03. Returns: a movement */
function sway(nod, turn, bob = 0) {
  return (a, t) => {
    const p = t + a.seed;
    a.head.rotation.set(Math.sin(p * 0.9) * nod, Math.sin(p * 0.6) * turn, 0);
    a.root.position.y = a.y + Math.sin(p * 1.3) * bob;
  };
}

/** The dancing elephant: it rocks, turns left and right, nods and waves its lifted foot. Args: a: the animal. t: seconds. ex: 12.3 */
function dance(a, t) {
  a.root.rotation.set(0, a.turn + Math.sin(t) * 0.3, Math.sin(t * 2) * 0.07);
  a.head.rotation.x = Math.sin(t * 4) * 0.1;
  a.legs[1].rotation.x = Math.sin(t * 4) * 0.25;
}

/**
 * Walk a closed loop of spots. At each one it stops for 3 to 9 seconds, lowers its head and nibbles.
 * Args: route: spots in metres. ex: [[-42, 47.5], [-40, 52.5]]. speed: metres per second. ex: 0.8
 *       dip: how far the head goes down at a stop, in radians. ex: 1.45 (to the grass)
 * Returns: a movement
 */
function stroll(route, speed, dip) {
  let goal = 0, rest = 0, gait = 0;
  return (a, t, dt) => {
    const { position, rotation } = a.root, dx = route[goal][0] - position.x, dz = route[goal][1] - position.z, far = Math.hypot(dx, dz);
    if (rest <= 0 && far < 0.05) { goal = (goal + 1) % route.length; rest = 3 + hash(a.seed, goal) * 6; }
    const walks = (rest -= dt) <= 0;
    let metres = 0;
    if (walks && far > 0) {
      const off = Math.atan2(dx, dz) - rotation.y, turn = Math.atan2(Math.sin(off), Math.cos(off));
      rotation.y += turn * Math.min(1, dt * 1.5);
      metres = Math.min(far, speed * dt * Math.max(0, Math.cos(turn)));  // it turns first, then walks
      position.x += dx / far * metres; position.z += dz / far * metres;
    }
    gait += (walks - gait) * Math.min(1, dt * 3);
    step(a, metres, gait);
    a.head.rotation.x = dip * (1 - gait) * (0.9 + 0.1 * Math.sin(t * 2.5 + a.seed)) + gait * Math.sin(t * 3 + a.seed) * 0.04;
  };
}

/** One elephant of the line that walks laps around the painter and the dancer. Args: behind: metres behind the first. ex: 4.25. Returns: a movement */
function parade(behind) {
  let middle = null;
  return (a, t, dt) => {
    middle ??= a.root.position.clone();  // addAnimal put it at the middle of the lap
    const spot = onLap(t * PACE - behind);
    a.root.position.set(middle.x + spot.x, a.y, middle.z + spot.z);
    a.root.rotation.y = spot.turn;
    a.head.rotation.y = Math.sin(t * 0.8) * 0.04;
    step(a, PACE * dt);
  };
}

/**
 * A spot on the elephants' lap: two straights joined by two half circles. The lap fits between the backdrop and the stage's front rocks.
 * Args: s: metres walked, starting along the back toward −x. ex: 7.4
 * Returns: metres from the lap's middle, and which way to face. ex: { x: 0, z: -3.7, turn: -1.57 }
 */
function onLap(s) {
  const HALF = 7.4, R = 3.7, side = 2 * HALF + Math.PI * R;  // one straight and one half circle; the other side is the same, turned around
  const lap = ((s % (2 * side)) + 2 * side) % (2 * side), back = lap < side, u = lap % side;
  const bend = Math.max(0, u - 2 * HALF) / R, k = back ? 1 : -1;
  return {
    x: k * (Math.max(-HALF, HALF - u) - R * Math.sin(bend)), z: -k * R * Math.cos(bend),
    turn: Math.atan2(-Math.cos(bend), Math.sin(bend)) + (back ? 0 : Math.PI),
  };
}

// ---------- the gate ----------

/**
 * The red "SAFARI WORLD" arch with dark spires on top. Its two feet are separate solid entries in layout.json.
 * Args: kit: the engine's shape kit. b: w = width over both feet. ex: { x: 72, z: 57, w: 16, d: 3, top: 0, sign: "SAFARI WORLD", sub: "Since 1988" }
 */
export function addGate(kit, b) {
  const RED = "#b5332f", SPIRE = "#4a3a44";
  for (const s of [-1, 1]) {
    const x = b.x + s * (b.w / 2 - 1.5);
    kit.box(x, 2.8, b.z, 3, 5.6, b.d, RED);
    for (const [dx, y, r] of [[-1, 0.5, 0.9], [0.9, 0.4, 0.8], [0.2, 0.6, 1]]) put(kit, [ball(ROCK, [0, 0, 0], r)], x + dx, b.z + b.d / 2 - 0.2, 0, { y });
    put(kit, [limb(RED, [x - s * 1.2, 4.2, b.z], [x - s * 3.4, 5.8, b.z], 0.9, 0.5)], 0, 0);  // the curve under the arch
  }
  kit.box(b.x, 6.6, b.z, b.w + 0.8, 2.2, b.d, RED);
  for (let i = 0; i <= 8; i++) {
    const tall = i % 2 ? 1.5 : 2.8;
    kit.add(new THREE.ConeGeometry(0.95, tall, 7).translate(b.x - b.w / 2 + i * b.w / 8, 7.6 + tall / 2, b.z), SPIRE);
  }
  addSign(kit, b.sign, b.x, 6.6, b.z + b.d / 2 + 0.05, 9.5, { sub: b.sub, bg: RED, fg: "#fffbe8" });
}

/** A clipped hedge with a bumpy top, the zoo's outer wall. Args: b: the solid strip. ex: { x: -17, z: 57, w: 162, d: 1.6 } */
export function addHedge(kit, b) {
  kit.box(b.x, 0.8, b.z, b.w, 1.6, b.d, LEAVES[0]);
  for (let x = b.x - b.w / 2 + 0.8; x < b.x + b.w / 2; x += 1.6) kit.add(new THREE.IcosahedronGeometry(0.95, 1).translate(x, 1.5, b.z), LEAVES[1]);
}

// ---------- the elephant show ----------

/**
 * One Asian elephant, 2.6 m tall.
 * Args: trunk: its points from the face to the tip. ex: [[0, 2, 2.05], [0, 1.1, 2.45], [0, 0.5, 2.3]]
 *       lift: true = its front left foot is up, for the dance. ex: true
 * Returns: the animal, for addAnimal
 */
function elephant(trunk = [[0, 2, 2.05], [0, 1.1, 2.45], [0, 0.5, 2.3]], lift = false) {
  return {
    body: [ball(ELEPHANT, [0, 1.7, 0], 1, [0.85, 0.9, 1.4]), limb(ELEPHANT, [0, 1.9, -1.35], [0, 1.1, -1.55], 0.06, 0.04)],
    head: [[0, 1.9, 1.1], [ball(ELEPHANT, [0, 2.1, 1.6], 0.62), ...chain(ELEPHANT, trunk, 0.22), ...[-1, 1].flatMap((s) => [
      ball(EAR, [s * 0.72, 2.05, 1.4], 0.5, [0.35, 1.1, 0.8]), ball(INK, [s * 0.46, 2.25, 2.0], 0.06),
      limb(CREAM, [s * 0.26, 1.75, 2.0], [s * 0.3, 1.5, 2.45], 0.06, 0.03),
    ])]],
    legs: [[-0.45, 0.85], [0.45, 0.85], [-0.45, -0.85], [0.45, -0.85]].map(([x, z], i) => [[x, 1.5, z],
      lift && i === 1 ? chain(ELEPHANT, [[x, 1.4, z], [x, 1.15, z + 0.75], [x, 0.6, z + 0.8]], 0.28) : [limb(ELEPHANT, [x, 1.5, z], [x, 0, z], 0.3, 0.26)]]),
  };
}

/** The easel with a half-finished flower painting, facing +z. Returns: the parts, for put */
function easel() {
  const petals = [[0, 0.17], [0.17, 0.02], [-0.17, 0.02], [0.1, -0.16], [-0.1, -0.16]];
  return [
    limb(BARK, [-0.8, 0, 0.15], [-0.3, 2.5, -0.05], 0.05), limb(BARK, [0.8, 0, 0.15], [0.3, 2.5, -0.05], 0.05), limb(BARK, [0, 0, -0.9], [0, 2.4, -0.1], 0.05),
    brick("#3f6fb0", [0, 1.55, 0.12], [1.8, 1.45, 0.06]), brick("#fffdf6", [0, 1.55, 0.16], [1.6, 1.25, 0.04]),
    brick(LEAVES[0], [-0.25, 1.3, 0.19], [0.05, 0.6, 0.02]), brick(LEAVES[0], [-0.12, 1.2, 0.19], [0.24, 0.06, 0.02]),
    ...petals.map(([x, y]) => brick("#d8483e", [-0.25 + x, 1.72 + y, 0.19], [0.15, 0.15, 0.02])), brick("#f2c84b", [-0.25, 1.72, 0.2], [0.12, 0.12, 0.02]),
  ];
}

/**
 * The rainbow Thai temple cut-out at the back of the stage: teal spires, a purple to orange temple and a golden boat.
 * Args: kit: the engine's shape kit. x, z: its middle, in metres. ex: 44, -3.8. y: the stage floor. ex: 0.4
 */
function addBackdrop(kit, x, z, y) {
  const flat = (points, layer, color) => {
    const shape = new THREE.Shape(points.map(([px, py]) => new THREE.Vector2(px, py)));
    kit.add(new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false }).translate(x, y, z + layer * 0.15), color);
  };
  const spire = (cx, h, w) => [[cx - w, 0], [cx - w * 0.75, h * 0.4], [cx - w * 0.3, h * 0.65], [cx, h], [cx + w * 0.3, h * 0.65], [cx + w * 0.75, h * 0.4], [cx + w, 0]];
  const hall = (cx, w, h, roof) => [[cx - w, 0], [cx - w, h], [cx - w * 1.2, h], [cx, h + roof], [cx + w * 1.2, h], [cx + w, h], [cx + w, 0]];
  flat(spire(-5.2, 5, 0.8), 0, "#3fb3b8");
  flat(spire(-3.9, 5.6, 0.9), 0, "#2f9fc0");
  flat(spire(5.4, 4.4, 0.8), 0, "#4fc0a0");
  flat(hall(0, 3.2, 2.4, 1.6), 0, "#8a3f9e");
  flat(hall(0, 2.3, 2.9, 2.1), 1, "#c43a78");
  flat(hall(0, 1.3, 2.3, 1.7), 2, "#e2643a");
  flat(hall(3.4, 1.1, 1.8, 1.2), 1, "#d8483e");
  flat(hall(-2.7, 0.9, 1.7, 1.1), 2, ORANGE);
  kit.box(x, y + 0.7, z + 0.45, 0.7, 1.4, 0.06, "#f2c84b");  // the temple door
  flat([[-6, 1.4], [-5, 0.5], [-3, 0], [4, 0], [5.6, 0.8], [6.2, 2.6], [7, 2.9], [6.4, 3.2], [5.7, 2.9], [5, 1.4], [3.6, 0.8], [-3, 0.8], [-4.8, 1.1]], 4, "#e0a83a");
}

/**
 * The elephant show: the stone stage, green fence, bamboo, sign and backdrop, and five elephants. One paints, one
 * dances, and three walk laps around them in a line, each holding the tail in front of it. The front faces the benches on +z.
 * Args: kit: the engine's shape kit. b: the solid stage. ex: { x: 40, z: 1.5, w: 27, d: 13, sign: "SAFARI WORLD", sub: "ELEPHANT SHOW" }
 */
export function addElephantShow(kit, b) {
  const H = 0.4, back = b.z - b.d / 2, left = b.x - b.w / 2;
  kit.box(b.x, H / 2, b.z, b.w, H, b.d, "#cfa982");
  for (let x = left + 0.5; x < left + b.w; x += 1.3) put(kit, [ball(ROCK, [0, 0.25, 0], 0.5 + hash(x, 1) * 0.25)], x, b.z + b.d / 2 - 0.3);
  kit.box(b.x, 1.7, back + 0.2, b.w, 2.6, 0.15, "#3f7d4a");
  for (let i = 0; i < 46; i++) {  // bamboo behind the fence, leaning a little each way
    const x = left - 1 + (b.w + 2) * i / 45, z = back - 0.6 - hash(i, 1) * 2.2, h = 5 + hash(i, 2) * 3, lean = (hash(i, 3) - 0.5) * 2.4;
    const color = BAMBOO[i % 2];
    put(kit, [limb(color, [x, 0, z], [x + lean, h, z + 0.4], 0.09, 0.05)], 0, 0);
    for (const t of [0.6, 0.8, 1]) kit.add(new THREE.IcosahedronGeometry(0.6, 1).scale(1.3, 0.5, 0.8).translate(x + lean * t, h * t, z + 0.4 * t), LEAVES[i % 2]);
  }
  const sx = left + 4.5;  // the bamboo doorway the elephants come through
  for (const s of [-1, 1]) kit.box(sx + s * 2.2, 2.2, back + 0.6, 0.35, 4.4, 0.35, BAMBOO[0]);
  kit.box(sx, 4.3, back + 0.6, 5.4, 0.35, 0.4, BAMBOO[0]);
  addSign(kit, b.sign, sx, 3.5, back + 0.85, 4.2, { sub: b.sub, bg: "#6b4a33" });
  addBackdrop(kit, b.x + 4.5, back + 1.2, H);

  const on = { y: H }, west = -Math.PI / 2;
  put(kit, easel(), b.x - 6.5, b.z + 1.5, 0, on);
  const painter = elephant([[0, 2, 2.05], [0, 1.35, 2.6], [0, 1.5, 3]]);
  painter.head[1].push(limb(BARK, [0, 1.5, 3], [0, 1.62, 3.4], 0.03));  // the brush
  addAnimal(kit, painter, b.x - 2.9, b.z + 1.9, west, sway(0.05, 0.08), on);
  addAnimal(kit, elephant([[0, 2.1, 2.05], [0, 2.3, 2.7], [0, 3.1, 2.9]], true), b.x + 7, b.z + 0.6, 0, dance, on);
  for (const i of [0, 1, 2]) addAnimal(kit, elephant(i ? [[0, 2, 2.05], [0, 1.2, 2.45], [0, 1.5, 2.85]] : undefined), b.x, b.z + 1, west, parade(i * 4.25), on);
}

/** Rows of open stone benches with a wooden seat. Args: b: the solid block, one row every 1.8 m. ex: { x: 32.5, z: 15.5, w: 9, d: 5 } */
export function addBenches(kit, b) {
  for (let z = b.z - b.d / 2 + 0.4; z < b.z + b.d / 2; z += 1.8) {
    kit.box(b.x, 0.2, z, b.w - 0.4, 0.4, 0.5, "#c9b79a");
    kit.box(b.x, 0.45, z, b.w, 0.1, 0.8, "#9a6a45");
  }
}

// ---------- the animal areas ----------

/** A round straw umbrella on a steel pole, orange underneath, with a gold cap. Args: x, z: its spot. ex: -2, -10. h: pole height. ex: 4 */
function addUmbrella(kit, x, z, h) {
  kit.add(new THREE.CylinderGeometry(0.12, 0.15, h + 0.6, 8).translate(x, (h + 0.6) / 2, z), STEEL);
  kit.add(new THREE.ConeGeometry(2.7, 1.9, 14).translate(x, h + 0.95, z), STRAW);
  kit.add(new THREE.CylinderGeometry(2.6, 2.75, 0.18, 14).translate(x, h - 0.02, z), ORANGE);
  kit.add(new THREE.ConeGeometry(0.55, 0.5, 10).translate(x, h + 1.75, z), "#d8b45a");
}

/**
 * The ground of an animal area and the rough log fence around it. The whole area is solid, so she looks over the fence.
 * Args: kit: the engine's shape kit. b: ex: { x: -68, z: 9, w: 19.6, d: 18 }. color: the ground. ex: "#d8c398"
 */
function addPen(kit, b, color) {
  const x0 = b.x - b.w / 2, x1 = b.x + b.w / 2, z0 = b.z - b.d / 2, z1 = b.z + b.d / 2;
  const corners = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  addGroundShape(kit, { points: corners, color, y: 0.065 });
  corners.forEach(([ax, az], i) => {
    const [bx, bz] = corners[(i + 1) % 4], n = Math.round(Math.hypot(bx - ax, bz - az) / 2);
    const bars = [0.45, 0.95].map((y) => limb(LOG, [ax, y, az], [bx, y, bz], 0.08));
    const posts = Array.from({ length: n }, (_, k) => [ax + (bx - ax) * k / n, az + (bz - az) * k / n]).map(([x, z]) => limb(LOG, [x, 0, z], [x, 1.15, z], 0.13, 0.11));
    put(kit, [...bars, ...posts], 0, 0);
  });
}

/**
 * One giraffe, about 4.8 m tall when it stands straight.
 * Args: head: where its head is. ex: [0, 4.3, 1.5] (standing), [0, 2.6, 2.5] (leaning over a counter)
 * Returns: the animal, for addAnimal
 */
function giraffe(head = [0, 4.3, 1.5]) {
  const neck = [0, 2.5, 0.65], [, hy, hz] = head;
  const onBody = Array.from({ length: 22 }, (_, i) => {
    const a = hash(i, 1) * Math.PI * 2, up = hash(i, 2) * 1.5 - 0.5, k = Math.sqrt(1 - up * up);
    return ball(PATCH, [Math.cos(a) * k * 0.4, 2.2 + up * 0.5, Math.sin(a) * k * 0.82], 0.14);
  });
  const onNeck = Array.from({ length: 10 }, (_, i) => {
    const t = (i + 0.5) / 10;
    return ball(PATCH, [(i % 2 ? 1 : -1) * 0.15, neck[1] + (hy - neck[1]) * t, neck[2] + (hz - neck[2]) * t], 0.11);
  });
  return {
    body: [ball(GIRAFFE, [0, 2.2, 0], 1, [0.45, 0.56, 0.9]), ...onBody, limb(PATCH, [0, 2.3, -0.85], [0, 1.3, -1.05], 0.04)],
    head: [neck, [
      limb(GIRAFFE, neck, head, 0.26, 0.15), ...onNeck,
      ball(GIRAFFE, [0, hy, hz + 0.1], 0.24, [0.85, 0.9, 1.2]), ball(CREAM, [0, hy - 0.12, hz + 0.42], 0.16, [0.9, 0.8, 1.3]),
      ...[-1, 1].flatMap((s) => [
        limb(PATCH, [s * 0.09, hy + 0.15, hz], [s * 0.11, hy + 0.42, hz - 0.03], 0.04, 0.06), ball(INK, [s * 0.19, hy + 0.05, hz + 0.2], 0.045),
        ball(GIRAFFE, [s * 0.32, hy + 0.1, hz - 0.05], 0.14, [1.2, 0.5, 0.4]),
      ]),
    ]],
    legs: [[-0.25, 0.6], [0.25, 0.6], [-0.25, -0.6], [0.25, -0.6]].map(([x, z]) => [[x, 2, z], [limb(GIRAFFE, [x, 2, z], [x, 0, z], 0.14, 0.08)]]),
  };
}

/**
 * The giraffe area: bare ground, straw umbrellas, two giraffes leaning over the terrace counter on −x, and three more.
 * Args: kit: the engine's shape kit. b: the solid area. ex: { x: 2, z: -14, w: 32, d: 36 } (the terrace stands at its −x side)
 */
export function addGiraffes(kit, b) {
  addPen(kit, b, "#cdb68c");
  for (const [x, z] of [[-4, -8], [4, -12], [11, -6], [-9, -14], [9, 4]]) addUmbrella(kit, b.x + x, b.z + z, 5);
  for (const z of [3.5, 8.5]) addAnimal(kit, giraffe([0, 2.6, 2.5]), b.x - b.w / 2 + 2.8, b.z + z, -Math.PI / 2, sway(0.07, 0.12));
  const routes = [  // clear of the umbrella poles and of each other; move them together
    [[0, 3], [-7, 8], [-5, 14], [2, 12]], [[8, 11], [13, 13], [13, 8], [6, 8]], [[5, -4], [-1, -3], [-10, -4], [-10, -9], [0, -12]]];
  for (const route of routes) addWalker(kit, b, giraffe(), route, 0.9, 0.5);
}

/**
 * The terrace where visitors feed the giraffes: a long counter on +x under a straw roof. The roof fades when it hides her.
 * Args: kit: the engine's shape kit. b: the floor she walks on. ex: { x: -17, z: -8, w: 6, d: 12, top: 0 }
 */
export function addTerrace(kit, b) {
  const east = b.x + b.w / 2, across = b.w + 1.4, along = b.d + 1.4;
  addGroundShape(kit, { points: [[b.x - b.w / 2, b.z - b.d / 2], [east, b.z - b.d / 2], [east, b.z + b.d / 2], [b.x - b.w / 2, b.z + b.d / 2]], color: "#b9a88c", y: 0.07 });
  kit.box(east, 0.5, b.z, 0.35, 1, b.d, "#c9b79a");
  kit.box(east, 1.05, b.z, 0.6, 0.1, b.d + 0.3, "#9a6a45");
  for (const sx of [-1, 1]) for (const t of [-0.5, 0, 0.5]) kit.box(b.x + sx * b.w / 2, 1.9, b.z + t * b.d, 0.18, 3.8, 0.18, "#4b5a48");
  const gable = new THREE.Shape([[-across / 2, 0], [across / 2, 0], [0, 1.9]].map(([x, y]) => new THREE.Vector2(x, y)));
  addHider(kit, [[new THREE.ExtrudeGeometry(gable, { depth: along, bevelEnabled: false }).translate(b.x, 3.8, b.z - along / 2), STRAW_DARK, "#c2a878"]]);
}

/** One zebra, 1.5 m at the shoulder. Returns: the animal, for addAnimal */
function zebra() {
  const [hy, hz] = [1.75, 1.15], chest = [0, 1.25, 0.6], white = "#f1ece0";
  const along = (t) => [0, chest[1] + (hy - chest[1]) * t, chest[2] + (hz - chest[2]) * t];
  return {
    body: [ball(white, [0, 1.12, 0], 1, [0.36, 0.4, 0.8]), ...stripes([0, 1.12, 0], [0.36, 0.4, 0.8], 9), limb(INK, [0, 1.25, -0.78], [0, 0.55, -0.95], 0.03, 0.06)],
    head: [chest, [
      limb(white, chest, [0, hy, hz], 0.22, 0.15), ...[0.2, 0.45, 0.7].map((t) => limb(INK, along(t), along(t + 0.09), 0.23 - t * 0.06)),
      limb(INK, [0, chest[1] + 0.25, chest[2] - 0.12], [0, hy + 0.16, hz - 0.14], 0.07),  // the mane
      ball(white, [0, hy, hz + 0.12], 0.2, [0.8, 0.85, 1.4]), ball(INK, [0, hy - 0.06, hz + 0.36], 0.12),
      ...[-1, 1].flatMap((s) => [limb(white, [s * 0.1, hy + 0.12, hz], [s * 0.14, hy + 0.32, hz - 0.03], 0.05, 0.02), ball(INK, [s * 0.14, hy + 0.05, hz + 0.18], 0.035)]),
    ]],
    legs: [[-0.2, 0.5], [0.2, 0.5], [-0.2, -0.5], [0.2, -0.5]].map(([x, z]) => [[x, 1, z],
      [limb(white, [x, 1, z], [x, 0.08, z], 0.12, 0.07), ...[0.35, 0.55, 0.75].map((y) => brick(INK, [x, y, z], [0.2, 0.05, 0.2])), brick(INK, [x, 0.05, z], [0.16, 0.1, 0.18])]]),
  };
}

/** A small white water bird. Returns: the animal, for addAnimal */
const egret = () => ({
  body: [ball("#fffdf6", [0, 0.42, 0], 0.16, [0.8, 0.8, 1.4])],
  head: [[0, 0.48, 0.15], [limb("#fffdf6", [0, 0.48, 0.15], [0, 0.78, 0.22], 0.04, 0.03), ball("#fffdf6", [0, 0.8, 0.24], 0.07), limb(ORANGE, [0, 0.8, 0.29], [0, 0.77, 0.45], 0.02, 0.01)]],
  legs: [0.05, -0.05].map((x) => [[x, 0.35, 0], [limb(INK, [x, 0.35, 0], [x, 0, 0], 0.015)]]),
});

/**
 * The zebra field from the user's photo: bright duckweed green, a sandy corner with tall straw umbrellas, zebras and white birds.
 * Args: kit: the engine's shape kit. b: the solid area. ex: { x: -38, z: 44.5, w: 44, d: 21 }
 */
export function addZebras(kit, b) {
  addPen(kit, b, "#8fb840");
  const at = (points) => points.map(([x, z]) => [b.x + x, b.z + z]);
  addGroundShape(kit, { points: at([[-21, -9.5], [-4, -9.5], [-6, -5], [-12, -2], [-18, -3], [-21, -1]]), color: "#cdb68c", y: 0.075 });
  addGroundShape(kit, { points: at([[-2, -7], [8, -8.5], [18, -6], [20, 1], [14, 5], [4, 3], [-3, -1]]), color: "#7fb52e", y: 0.075 });  // the pond, all duckweed
  for (const [x, z] of [[-18, -7], [-13.5, -5.5], [-9, -7.5], [10, 7], [16, 7.5]]) addUmbrella(kit, b.x + x, b.z + z, 4.4 + hash(x, z));
  const routes = [  // clear of the umbrella poles, the pond and each other; move them together
    [[-4, 3], [-0.5, 4.5], [-2, 8], [-7, 6.5]], [[5, 6], [6.5, 8.6], [2.5, 8.6]], [[-10, 1], [-7.5, -2.5], [-12, -1.5], [-15, 0]], [[-15, 5], [-19, 3], [-19, 8], [-13, 8]]];
  for (const route of routes) addWalker(kit, b, zebra(), route, 0.8, 1.45);
  for (const [x, z] of [[4, -3], [6, -1.5], [9, -4], [13, -1], [1, 0.5], [16, 2], [11, 2.5]]) addWalker(kit, b, egret(), [[x, z], [x + 1.3, z - 0.7]], 0.4, 1.1);
}

/**
 * The tiger cub corner from the user's photo: a keeper on golden rocks bottle-feeds a cub behind a blue rope.
 * The keeper is a plain figure, not the real person. The palms behind are props in layout.json.
 * Args: kit: the engine's shape kit. b: the solid area, front on +z. ex: { x: 34, z: 45, w: 14, d: 7 }
 */
export function addTigerCub(kit, b) {
  const GOLD = "#c49a4a", SHIRT = "#5a3d33", KHAKI = "#cbb593", SKIN = "#c08a62", FUR = "#d9853b";
  const front = b.z + b.d / 2;
  addGroundShape(kit, { points: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => [b.x + x * b.w / 2, b.z + z * b.d / 2]), color: "#6f9f45", y: 0.065 });
  for (const [x, z, r] of [[-5, -1, 1.5], [-2.8, -0.8, 1.4], [2.6, -0.8, 1.5], [5, -1.2, 1.6], [0, -1.9, 1.7]]) put(kit, [ball(GOLD, [0, 0.2, 0], r, [1.25, 0.75, 0.9])], b.x + x, b.z + z);
  kit.box(b.x, 0.28, b.z - 0.5, 2.4, 0.56, 1.2, GOLD);  // the seat
  put(kit, [
    limb(SHIRT, [0, 0.6, -0.1], [0, 1.15, -0.08], 0.22, 0.2), ball(SKIN, [0, 1.42, -0.05], 0.19), ball(INK, [0, 1.49, -0.09], 0.19),
    ...[-1, 1].flatMap((s) => [
      ...chain(KHAKI, [[s * 0.12, 0.64, 0], [s * 0.2, 0.62, 0.5], [s * 0.2, 0.08, 0.55]], 0.11), brick(INK, [s * 0.2, 0.05, 0.63], [0.13, 0.1, 0.28]),
      ...chain(SKIN, [[s * 0.24, 1.08, -0.05], [s * 0.3, 0.82, 0.18], [s * 0.08, 0.88, 0.36]], 0.06), ball(INK, [s * 0.07, 1.42, 0.13], 0.025),
    ]),
    limb("#fffdf6", [-0.16, 1.16, 0.6], [0.02, 1.05, 0.6], 0.045),  // the bottle
  ], b.x, b.z - 0.5, 0, { s: 1.1 });
  const cub = {
    body: [ball(FUR, [0.06, 0.82, 0.22], 1, [0.15, 0.16, 0.28]), ...stripes([0.06, 0.82, 0.22], [0.15, 0.16, 0.28], 5)],
    head: [[0.06, 0.9, 0.36], [ball(FUR, [0.06, 1.05, 0.44], 0.14), ball(CREAM, [0.06, 1.02, 0.56], 0.06), ball(FUR, [-0.04, 1.17, 0.41], 0.05), ball(FUR, [0.16, 1.17, 0.41], 0.05)]],
  };
  addAnimal(kit, cub, b.x, b.z - 0.5, 0, sway(0.08, 0.1), { s: 1.1 });
  for (let x = -b.w / 2; x <= b.w / 2; x += 3.5) kit.box(b.x + x, 0.5, front, 0.1, 1, 0.1, STEEL);
  kit.box(b.x, 0.9, front, b.w, 0.09, 0.03, "#3549b8");
}

// ---------- the capybara pond ----------

/**
 * One calm capybara, about 1.2 m long.
 * Args: up: how far its head looks up, in radians. ex: 0.7
 * Returns: the animal, for addAnimal
 */
function capybara(up = 0) {
  const head = [
    ball(CAPYBARA, [0, 0.04, 0.16], 1, [0.17, 0.18, 0.28]), brick(SNOUT, [0, 0.03, 0.42], [0.22, 0.2, 0.1]),
    ...[-1, 1].flatMap((s) => [ball(SNOUT, [s * 0.12, 0.2, 0.02], 0.05), brick(INK, [s * 0.16, 0.11, 0.2], [0.03, 0.025, 0.08])]),  // flat eyes: half closed, very calm
  ].map(([geo, color]) => [geo.rotateX(-up).translate(0, 0.66, 0.42), color]);
  return {
    body: [ball(CAPYBARA, [0, 0.45, 0], 1, [0.3, 0.31, 0.55]), ball(CAPYBARA, [0, 0.58, 0.36], 0.22)],
    head: [[0, 0.66, 0.42], head],
    legs: [[-0.17, 0.32], [0.17, 0.32], [-0.18, -0.32], [0.18, -0.32]].map(([x, z]) => [[x, 0.35, z], [limb(SNOUT, [x, 0.35, z], [x, 0, z], 0.08, 0.07)]]),
  };
}

/**
 * The big tree beside the pond. Its strong branch runs straight toward the camera and passes 6.6 m over `hang`: the
 * height of Brii's rope knot (characters/brii.js ROPE_TOP). The crown stays behind the trunk, so it never covers him.
 * Args: kit: the engine's shape kit. hang: the spot under the branch. ex: [-60.5, 10.5]
 */
function addHangingTree(kit, [hx, hz]) {
  const OUT = [0.616, 0.788];  // along the ground toward the camera (play.js CAM_DIR)
  const from = (d, y) => [hx - 0.2 + OUT[0] * d, y, hz - 0.26 + OUT[1] * d];  // d metres nearer the camera than the rope, which hangs just behind him
  const [tx, , tz] = from(-5, 0);
  const leaf = (x, y, z, r, i) => kit.add(new THREE.IcosahedronGeometry(r, 1).scale(1.15, 0.8, 1.15).translate(x, y, z), LEAVES[i % 2]);
  put(kit, [
    limb(BARK, [tx, 0, tz], from(-5.2, 5.2), 0.75, 0.55), limb(BARK, from(-5.2, 5), from(-7, 8.4), 0.5, 0.25),
    limb(BARK, from(-5.2, 4.9), from(-2.5, 6.5), 0.42, 0.32), limb(BARK, from(-2.6, 6.46), from(0, 6.82), 0.32, 0.22), limb(BARK, from(0, 6.82), from(1.6, 7.2), 0.22, 0.1),
    limb(BARK, [tx, 4.6, tz], [tx - 2.6, 7.4, tz + 1], 0.35, 0.18), limb(BARK, [tx, 4.8, tz], [tx + 1.8, 7.8, tz - 2.4], 0.35, 0.18),
    ...Array.from({ length: 6 }, (_, i) => limb(BARK, [tx, 0.7, tz], [tx + Math.cos(i * 1.05) * 1.6, 0, tz + Math.sin(i * 1.05) * 1.6], 0.3, 0.1)),
  ], 0, 0);
  const crown = [[0, 9.2, 0, 2.6], [-2.8, 8.4, 1, 2.1], [2, 8.8, -2.4, 2.2], [-2, 8.8, -2.6, 2.4], [-0.6, 10.6, -1.2, 2.1], [-4.2, 8, -1.2, 1.7]];
  crown.forEach(([x, y, z, r], i) => leaf(tx + x, y, tz + z, r, i));
  [[1.7, 7.5, 0.8], [1, 7.6, 0.6], [-1.6, 7.5, 0.7]].forEach(([d, y, r], i) => { const [x, , z] = from(d, y); leaf(x, y, z, r, i); });  // leaves on top of the branch
}

/**
 * The capybara area: sand, a rock wall with a cave at the back, the pond, the big tree, and calm capybaras around `hang`
 * that all look up at that spot.
 * Args: kit: the engine's shape kit. b: the solid area and where Brii hangs. ex: { x: -68, z: 9, w: 19.6, d: 18, hang: [-60.5, 10.5] }
 */
export function addCapybaras(kit, b) {
  const [hx, hz] = b.hang, back = b.z - b.d / 2;
  addPen(kit, b, SAND);
  const pond = [[1.3, -1.5], [1.2, 2], [0.2, 4.6], [-3, 5.6], [-6.5, 5], [-9, 2.6], [-9.2, -0.4], [-7, -2.2], [-3.8, -2], [-1, -2.8]];
  addGroundShape(kit, { points: pond.map(([x, z]) => [hx + x, hz + z]), color: WATER, y: 0.08 });
  pond.forEach(([x, z], i) => { if (i > 2) put(kit, [ball(ROCK, [0, 0.1, 0], 0.35 + hash(i, 4) * 0.3)], hx + x * 1.05, hz + z * 1.05); });
  for (let x = b.x - b.w / 2 + 1.2; x < b.x + b.w / 2 - 0.5; x += 1.9) put(kit, [ball(ROCK, [0, 0.8, 0], 1.3 + hash(x, 2) * 0.5, [1, 1.25, 0.8])], x, back + 1.4);
  kit.box(b.x - 3, 0.7, back + 2.5, 2, 1.4, 0.8, "#4a4038");  // the cave mouth
  addHangingTree(kit, b.hang);
  for (const [x, z, y] of [[-2.4, -0.6, -0.22], [-2.2, 1.8, -0.22], [0.2, 2.6, -0.22], [-4.6, 0.8, -0.25], [1.3, -2.4, 0.06], [-0.9, -3.4, 0.06]])
    addAnimal(kit, capybara(0.75), hx + x, hz + z, Math.atan2(-x, -z), sway(0.04, 0.08, y < 0 ? 0.03 : 0), { y, s: 1.15 });  // faces the spot under the branch; y < 0 = in the water, where it bobs
  addWalker(kit, b, capybara(), [[-6.5, 5.5], [-4, 7], [-7.5, 3], [-7, -2]], 0.35, 0.7);  // one that does not care
}
