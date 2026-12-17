/**
 * Draw a world from its layout.json (ground, buildings, fences, trees, houses, door rings) and build its walk test.
 *
 * Shared by every world so a new world is only data plus its landmark builders, and every art pass improves all worlds.
 * Everything is real scale: 1 unit = 1 metre.
 *
 * Called from: worlds/<world>/index.html → runWorld → buildWorld, makeWalkable
 */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { addIsland, addProps, GLOW, groundTextures, hash, landOutline, slab } from "./details.js";

export const FLOOR = 3.2;  // metres per storey

/**
 * Draw the whole world from layout.json and add a glowing marker at every door.
 * Args: scene: the three.js scene. layout: the parsed layout.json. ex: { size: [200, 170], buildings: [...] }
 *       builders: the world's own building kinds. ex: { amante: addAmante }
 * Returns: one entry per door, for the hints. ex: [{ name: "Canteen", x: 32, z: 39.8, ring: Mesh }]
 * Raises: Error: a building's kind has no builder. ex: "No builder for kind 'fountain' (building 'plaza-fountain')"
 */
export function buildWorld(scene, layout, builders = {}) {
  const kinds = { block: addBlock, court: addCourt, ...builders };
  const kit = makeKit(groundTextures(layout.style?.ground), layout.style?.glow);
  addGround(kit, layout);
  for (const b of layout.buildings) {
    const build = kinds[b.kind ?? "block"];
    if (!build) throw new Error(`No builder for kind '${b.kind}' (building '${b.id}')`);
    build(kit, b, layout);  // layout: for a builder that shapes itself around the `land` (the tunnels' earth)
  }
  layout.fences.forEach((f) => addFence(kit, f));
  treePoints(layout).forEach(([x, z, s]) => addTree(kit, x, z, s));
  layout.houses.forEach((h) => addHouse(kit, h));
  addIsland(kit, layout);
  addProps(kit, layout.props);
  kit.flush(scene);
  return addDoorMarkers(scene, layout);
}

/**
 * Build the walk test from the same layout that drew the world, so walls and collisions always match.
 * Courts are open (walkable underneath) and buildings with `top` are floors she walks on (stairs, landings);
 * every other building, fence and house blocks. With `land`, everything outside its shapes is water and blocks too.
 * Args: layout: ex: { size: [200, 170], land: [{ points: [[0, 0], [9, 0], [9, 9]], color: "#a9a6a8" }], buildings: [...], fences: [...], houses: [...] }
 * Returns: walkable(x, z). ex: walkable(-40, 49) → true (the sidewalk); walkable(42, -10) → false (inside Amante)
 */
export function makeWalkable(layout) {
  const PAD = 0.35;  // her body radius, so she stops at the wall, not inside it
  const rects = [
    ...layout.buildings.filter((b) => b.kind !== "court" && b.top === undefined),
    ...layout.fences,
    ...layout.houses.map(([x, z, w, d]) => ({ x, z, w, d })),
  ];
  const [W, D] = layout.size;
  const shores = layout.land?.map(landOutline);
  const onLand = (x, z) => !shores || shores.some((outline) => isInside(outline, x, z));
  return (x, z) => Math.abs(x) < W / 2 - 1 && Math.abs(z) < D / 2 - 1
    && [[PAD, PAD], [PAD, -PAD], [-PAD, PAD], [-PAD, -PAD]].every(([dx, dz]) => onLand(x + dx, z + dz))
    && !rects.some((r) => Math.abs(x - r.x) < r.w / 2 + PAD && Math.abs(z - r.z) < r.d / 2 + PAD);
}

/**
 * True when a point is inside a closed outline: a line from it toward +x crosses the sides an odd number of times.
 * Args: outline: its corners. ex: [[0, 0], [9, 0], [9, 9]]. x, z: the point in metres. ex: 6, 2
 * Returns: ex: true
 */
function isInside(outline, x, z) {
  return outline.filter(([ax, az], i) => {
    const [bx, bz] = outline[(i + 1) % outline.length];
    return (az > z) !== (bz > z) && x < ax + (bx - ax) * (z - az) / (bz - az);
  }).length % 2 === 1;
}

/**
 * The floor height she stands at, from buildings with `top`: a number is a flat floor (a landing), [from, to] is a
 * ramp rising toward `up` (stairs). Anywhere else is the ground, 0. Where two overlap, the higher wins.
 * Args: layout: ex: { buildings: [{ x: -2.4, z: -0.25, w: 3, d: 3.5, top: [0, 3.2], up: "n" }, { x: 1.5, z: -1.15, w: 4.8, d: 5.3, top: 3.2 }] }
 *       (up: "n" rises toward −z, "s" +z, "e" +x, "w" −x)
 * Returns: heightAt(x, z) in metres. ex: heightAt(-2.4, -0.25) → 1.6 (half way up the stairs); heightAt(0, 3) → 0
 */
export function makeHeight(layout) {
  const tops = layout.buildings.filter((b) => b.top !== undefined);
  const at = (b, x, z) => {
    if (!Array.isArray(b.top)) return b.top;
    const [lo, hi] = b.top;
    const t = { n: b.z + b.d / 2 - z, s: z - b.z + b.d / 2, e: x - b.x + b.w / 2, w: b.x + b.w / 2 - x }[b.up] / (b.up === "n" || b.up === "s" ? b.d : b.w);
    return lo + (hi - lo) * t;
  };
  return (x, z) => Math.max(0, ...tops.filter((b) => Math.abs(x - b.x) <= b.w / 2 && Math.abs(z - b.z) <= b.d / 2).map((b) => at(b, x, z)));
}

/**
 * A bag of shapes grouped by colour. flush() merges each colour into one mesh (one draw call per colour).
 * A colour in `textures` also gets that texture, laid by world position (one repeat per 8 m) so it never stretches.
 * Args: textures: ground colour → texture, from groundTextures. ex: Map { "#7fa34f" → CanvasTexture (grass) }
 *       glow: the colours that shine, besides the lamp colour. ex: ["#b44cf5"]
 * Returns: ex: kit.box(0, 1, 0, 2, 2, 2, "#efe2b8"); kit.add(geometry, "#3f8a4a"); kit.extra.push(signMesh); kit.flush(scene)
 */
function makeKit(textures, glow = []) {
  const byColor = new Map(), extra = [];
  const add = (geo, color) => {
    if (!byColor.has(color)) byColor.set(color, []);
    byColor.get(color).push(geo.index ? geo.toNonIndexed() : geo);
  };
  return {
    extra,
    add,
    box: (x, y, z, w, h, d, color) => add(new THREE.BoxGeometry(w, h, d).translate(x, y, z), color),
    flush(scene) {
      for (const [color, geos] of byColor) {
        const shine = [GLOW, ...glow].includes(color) ? { emissive: color, emissiveIntensity: 1.2 } : {};  // lamp heads shine without real lights
        const geo = mergeGeometries(geos), map = textures.get(color);
        if (map) {  // one texture repeat every 8 m of ground, whatever the patch size (4 m showed as a grid)
          const { position: p, uv } = geo.attributes;
          for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 8, p.getZ(i) / 8);
        }
        const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.85, map, ...shine }));
        geo.computeBoundingBox();
        m.castShadow = geo.boundingBox.max.y > 0.35;  // flat ground colours (patches, paving, road lines) skip the shadow pass
        m.receiveShadow = true;
        m.userData.outline = true;  // details.js addOutlines draws ink lines on these
        scene.add(m);
      }
      extra.forEach((o) => scene.add(o));
    },
  };
}

/**
 * Lay the ground, then each flat patch (roads, paths, lawns) 2 mm higher than the last so none flicker. The ground is
 * one grass slab over the whole map, or, with `land`, only those shapes, with stone sides down into the water.
 * Args: kit: from makeKit. layout: ex: { size: [200, 170], grass: "#9fb46a", patches: [{ x: -13, z: 54, w: 174, d: 8, color: "#5f6267" }] }
 */
function addGround(kit, layout) {
  const [w, d] = layout.size;
  if (layout.land) layout.land.forEach((l, i) => kit.add(slab(landOutline(l), -2, -i * 0.002), l.color));  // 2 mm a step: overlapping tops flicker
  else kit.box(0, -0.5, 0, w, 1, d, layout.grass);
  layout.patches.forEach((p, i) => kit.box(p.x, 0.01 + i * 0.002, p.z, p.w, 0.02, p.d, p.color));  // 2 mm a step: ~40 patches stay under paving (0.09 m)
}

/**
 * A plain building: walls, a white slab line per floor, window rows on every face, a roof and an optional sign.
 * Args: kit: from makeKit. b: one layout building. ex: { x: -6, z: 38, w: 44, d: 10, floors: 3, wall: "#efe2b8", roof: "#3f8a4a" }
 */
function addBlock(kit, b) {
  const h = b.floors * FLOOR;
  kit.box(b.x, h / 2, b.z, b.w, h, b.d, b.wall);
  for (let f = 1; f <= b.floors; f++) kit.box(b.x, f * FLOOR - 0.1, b.z, b.w + 0.3, 0.22, b.d + 0.3, "#fbf6ec");
  addWindows(kit, b);
  addRoof(kit, b, h);
  if (b.sign) addSign(kit, b.sign, b.x, h + 0.9, b.z + b.d / 2 + 0.05, Math.min(b.w, 14));
}

/**
 * Put a framed window about every 3.2 m along each face, on every floor.
 * Args: kit: from makeKit. b: ex: { x: 0, z: -34, w: 20, d: 11, floors: 1 }
 */
function addWindows(kit, b) {
  const faces = [[b.w, 0, b.d / 2], [b.w, 0, -b.d / 2], [b.d, b.w / 2, 0], [b.d, -b.w / 2, 0]];  // [length, x offset, z offset]
  for (const [len, ox, oz] of faces) {
    const n = Math.floor(len / 3.2), alongX = ox === 0;
    for (let f = 0; f < b.floors; f++) for (let i = 0; i < n; i++) {
      const t = (i + 0.5) * len / n - len / 2, y = f * FLOOR + 1.7;
      const [x, z] = alongX ? [b.x + t, b.z + oz] : [b.x + ox, b.z + t];
      const [w, d] = alongX ? [1.6, 0.1] : [0.1, 1.6];
      kit.box(x, y, z, w + 0.24, 1.64, d + 0.04, "#fbf6ec");
      kit.box(x, y, z, w, 1.4, d + 0.08, "#3e5f7a");
    }
  }
}

/**
 * A low gable roof (triangular prism) running along the building's long side, with a 0.6 m overhang.
 * Args: kit: from makeKit. b: ex: { x: -6, z: 38, w: 44, d: 10, roof: "#3f8a4a" }. h: wall height in metres. ex: 9.6
 */
function addRoof(kit, b, h) {
  const along = Math.max(b.w, b.d) + 1.2, across = Math.min(b.w, b.d) + 1.2, rise = across * 0.2;
  const tri = new THREE.Shape([new THREE.Vector2(-across / 2, 0), new THREE.Vector2(across / 2, 0), new THREE.Vector2(0, rise)]);
  const geo = new THREE.ExtrudeGeometry(tri, { depth: along, bevelEnabled: false }).translate(0, 0, -along / 2);
  if (b.w > b.d) geo.rotateY(Math.PI / 2);
  kit.add(geo.translate(b.x, h, b.z), b.roof);
}

/**
 * An open covered court: a concrete floor with a basketball court, steel posts, two hoops and a high roof. Walkable inside.
 * Args: kit: from makeKit. b: ex: { x: -62, z: 6, w: 20, d: 32, roof: "#3d5d93" }
 */
function addCourt(kit, b) {
  const H = 8;
  kit.box(b.x, 0.08, b.z, b.w, 0.16, b.d, "#c9c6bd");
  kit.box(b.x, 0.17, b.z, b.w - 4, 0.02, b.d - 4, "#4f7f6e");
  kit.box(b.x, 0.19, b.z, b.w - 4, 0.02, 0.12, "#f7f3ea");
  for (let z = -b.d / 2; z <= b.d / 2 + 0.01; z += b.d / 4)
    for (const sx of [-1, 1]) kit.box(b.x + sx * b.w / 2, H / 2, b.z + z, 0.3, H, 0.3, "#3b3f44");
  for (const sz of [-1, 1]) {
    const z = b.z + sz * (b.d / 2 - 1.2);
    kit.box(b.x, 1.5, z + sz * 0.4, 0.15, 3, 0.15, "#3b3f44");
    kit.box(b.x, 3.0, z, 1.8, 1.05, 0.08, "#f5f0e6");
  }
  addRoof(kit, b, H);
}

/**
 * A flagpole: a stepped stone base, a 10 m white pole, and a blue-over-red flag.
 * Args: kit: from makeKit. x, z: pole position in metres. ex: 33, 7
 */
export function addFlagpole(kit, x, z) {
  kit.box(x, 0.25, z, 1.8, 0.5, 1.8, "#d9d2c3");
  kit.box(x, 0.75, z, 1.0, 0.5, 1.0, "#e9e4da");
  kit.add(new THREE.CylinderGeometry(0.06, 0.08, 10, 8).translate(x, 6, z), "#f5f0e6");
  kit.box(x + 0.7, 10.3, z, 1.3, 0.42, 0.04, "#1f4fa8");
  kit.box(x + 0.7, 9.88, z, 1.3, 0.42, 0.04, "#c4302b");
}

/**
 * A boundary fence: a low mint wall, green pillars every 3 m, and a dark grill on top (the SciHigh fence from Street View).
 * Args: kit: from makeKit. f: one fence run as a thin rectangle. ex: { x: 13, z: 47, w: 98, d: 0.3 }
 */
function addFence(kit, f) {
  kit.box(f.x, 0.45, f.z, f.w, 0.9, f.d, "#dcefe6");
  const len = Math.max(f.w, f.d), alongX = f.w > f.d;
  const at = (t, y, s, h) => kit.box(alongX ? f.x + t : f.x, y, alongX ? f.z : f.z + t, alongX ? s : 0.05, h, alongX ? 0.05 : s, "#3b3f44");
  for (const y of [1.0, 2.0]) at(0, y, len, 0.06);
  for (let t = -len / 2 + 0.25; t < len / 2; t += 0.5) at(t, 1.5, 0.04, 1.0);
  for (let t = -len / 2; t <= len / 2 + 0.01; t += len / Math.round(len / 3)) {
    kit.box(alongX ? f.x + t : f.x, 1.1, alongX ? f.z : f.z + t, 0.45, 2.2, 0.45, "#3fa35a");
  }
}

/**
 * Every tree to plant: the single trees plus each row spread out at its step.
 * Args: layout: ex: { trees: [[-75, -40, 1.2]], treeRows: [{ from: [64, -80], to: [64, 44], step: 5 }] }
 * Returns: [x, z, scale] per tree. ex: [[-75, -40, 1.2], [64, -80, 1], [64, -75, 1]]
 */
function treePoints(layout) {
  const rows = layout.treeRows.flatMap(({ from: [x0, z0], to: [x1, z1], step }) => {
    const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / step);
    return Array.from({ length: n + 1 }, (_, i) => [x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, 0.9 + (i % 3) * 0.12]);
  });
  return [...layout.trees, ...rows];
}

/**
 * One leafy tree: a trunk and five leaf blobs, about 5 m tall at scale 1.
 * Args: kit: from makeKit. x, z: position in metres. ex: 64, -75. s: size. ex: 1.1
 */
function addTree(kit, x, z, s) {
  kit.add(new THREE.CylinderGeometry(0.22 * s, 0.3 * s, 2.6 * s, 8).translate(x, 1.3 * s, z), "#6b4a33");
  const leaf = Math.round(x + z) % 2 ? "#4f7d3a" : "#5e8f44";
  for (const [dx, dy, dz, r] of [[0, 3.4, 0, 1.7], [0.9, 2.9, 0.4, 1.1], [-0.8, 3.0, 0.5, 1.1], [0.2, 2.9, -0.8, 1.1], [0, 4.4, 0, 1.1]])
    kit.add(new THREE.IcosahedronGeometry(r * s, 1).translate(x + dx * s, dy * s, z + dz * s), leaf);
}

/**
 * A one-storey neighbour house outside the fence, finished so the map edge looks lived in: a darker grass lot,
 * cream walls (one of three by position), two windows per face, a door with a step and a 5 m path on its front,
 * and one yard tree beside it.
 * Args: kit: from makeKit. h: [x, z, w, d, roof colour, face]. ex: [-8, 66, 11, 9, "#5e7182", "n"]
 *       (face: the door side, "s" +z, "n" −z, "e" +x, "w" −x; default "s")
 */
function addHouse(kit, [x, z, w, d, roof, face = "s"]) {
  kit.box(x, 0, z, w + 3, 0.01, d + 3, "#93a960");  // lot: top at 5 mm, under every patch
  kit.box(x, 1.4, z, w, 2.8, d, ["#efe6d6", "#f1e6d2", "#e8dcc4"][Math.floor(hash(x, z) * 3)]);
  addRoof(kit, { x, z, w, d, roof }, 2.8);
  for (const [nx, nz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    const len = nx ? d : w, out = nx ? w / 2 : d / 2;
    for (const t of [-len / 4, len / 4]) {  // ±¼ of the face never meets a centre door (houses are ≥ 7 m)
      const wx = x + nx * out + (nx ? 0 : t), wz = z + nz * out + (nx ? t : 0);
      kit.box(wx, 1.5, wz, nx ? 0.12 : 1.4, 1.2, nx ? 1.4 : 0.12, "#fbf6ec");
      kit.box(wx, 1.5, wz, nx ? 0.16 : 1.2, 1.0, nx ? 1.2 : 0.16, "#3e5f7a");
    }
  }
  const [fx, fz] = { s: [0, 1], n: [0, -1], e: [1, 0], w: [-1, 0] }[face];
  const out = fx ? w / 2 : d / 2, at = (o) => [x + fx * (out + o), z + fz * (out + o)];
  const front = (o, y, along, h, depth, color) => { const [px, pz] = at(o); kit.box(px, y, pz, fx ? depth : along, h, fx ? along : depth, color); };
  front(0, 1.05, 1.0, 2.1, 0.14, "#6b4a33");    // door
  front(0.3, 0.1, 1.4, 0.2, 0.6, "#d9c7a8");    // step
  front(3.1, 0.0075, 1.2, 0.005, 5, "#e6d8bf");  // path, 5 m: reaches the lane from the deepest SciHigh house
  const side = hash(z, x) < 0.5 ? -1 : 1;
  addTree(kit, x + side * Math.abs(fz) * (w / 2 + 2), z + side * Math.abs(fx) * (d / 2 + 2), 0.8);
}

/**
 * A glowing ring on the ground at every building door that opens a page (`enter`), plus an "Exit" ring for an interior's
 * way out. A door without `enter` gets no ring. She enters when she stops on a ring; the Exit leads back to the door she came in by.
 * Args: scene: the three.js scene.
 *       layout: ex: { buildings: [{ name: "Canteen", door: [32, 39.8], enter: "../scihigh-canteen/" }],
 *                     exit: { at: [0, 4], to: "../scihigh/", door: "canteen" } } (exit only in interiors)
 * Returns: one entry per door. ex: [{ name: "Canteen", x: 32, z: 39.8, ring: Mesh, enter: "../scihigh-canteen/" }]
 */
function addDoorMarkers(scene, layout) {
  const geo = new THREE.RingGeometry(0.6, 0.85, 40).rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({ color: "#ff1f1f", toneMapped: false });  // bright red: pale yellow got lost on the paving
  const { exit } = layout, heightAt = makeHeight(layout);
  const exits = exit ? [{ name: "Exit", door: exit.at, enter: `${exit.to}?at=${exit.door}` }] : [];
  return [...layout.buildings.filter((b) => b.door && b.enter), ...exits].map(  // a ring only where a door opens something
    ({ name, door: [x, z], enter }) => {
    const ring = new THREE.Mesh(geo, mat);
    ring.position.set(x, heightAt(x, z) + 0.12, z);  // above paving (top 0.09), also on a raised floor
    scene.add(ring);
    return { name, x, z, ring, enter };
  });
}

/**
 * A flat sign board facing +z (the camera side), with one or two lines of text drawn on a canvas.
 * Args: kit: from makeKit. text: ex: "SAN PABLO CITY SCIENCE HIGH SCHOOL". x, y, z: board centre in metres. ex: -40, 4.1, 42.05
 *       width: board width in metres. ex: 14. opts: ex: { sub: "MAYOR AMBEN S. AMANTE TYPE BLDG.", bg: "#27a86a", fg: "#fffbe8" }
 */
export function addSign(kit, text, x, y, z, width, { sub = "", bg = "#5a3424", fg = "#f1d27a" } = {}) {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = sub ? 220 : 150;
  const g = c.getContext("2d");
  g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  const fit = (s, px, y) => { g.font = `900 ${px}px system-ui`; g.font = `900 ${px * Math.min(1, 960 / g.measureText(s).width)}px system-ui`; g.fillText(s, 512, y); };
  fit(text, 90, sub ? 80 : 75);
  if (sub) fit(sub, 52, 165);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(width, width * c.height / c.width), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }));
  m.position.set(x, y, z);
  kit.extra.push(m);
}
