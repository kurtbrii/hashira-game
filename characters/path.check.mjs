/**
 * Self-check for path.js: routes go around walls, wall targets snap to free ground, unreachable targets give no route.
 *
 * Run with: node characters/path.check.mjs (prints "path ok" or throws on the first failure).
 *
 * Called from: a developer, by hand; no CI yet.
 */
import assert from "node:assert/strict";
import { makeGrid, findPath } from "./path.js";

// 40 × 20 m map; a wall across x = 0 from z = -10 to z = 6, so the only way past is the 4 m gap at the bottom (z > 6)
const wall = (x, z) => !(Math.abs(x) < 1 && z < 6);
const walkable = (x, z) => Math.abs(x) < 19.5 && Math.abs(z) < 9.5 && wall(x, z);
const grid = makeGrid(walkable, [40, 20]);
const clear = (a, b) => { for (let k = 1; k <= 100; k++) if (!walkable(a.x + (b.x - a.x) * k / 100, a.z + (b.z - a.z) * k / 100)) return false; return true; };

// 1. a wall in the way: the route goes through the gap, and every straight leg is clear of the wall
const route = findPath(grid, { x: -10, z: 0 }, { x: 10, z: 0 });
assert.ok(route.length >= 2, "goes around, not straight");
assert.ok(route.some((p) => p.z > 6), "passes through the gap");
[{ x: -10, z: 0 }, ...route].reduce((a, b) => { assert.ok(clear(a, b), `leg ${JSON.stringify(a)} → ${JSON.stringify(b)} hits the wall`); return b; });
assert.deepEqual(route.at(-1), { x: 10, z: 0 }, "ends exactly on the target");

// 2. a target inside the wall: the route ends on the nearest free square
const intoWall = findPath(grid, { x: -10, z: 0 }, { x: 0, z: -5 });
assert.ok(intoWall.length && walkable(intoWall.at(-1).x, intoWall.at(-1).z), "ends on free ground next to the wall");

// 3. an unreachable target (a sealed room): no route, she stays put
const sealed = makeGrid((x, z) => walkable(x, z) && !(Math.abs(x - 10) < 3 && Math.abs(z) < 3 && (Math.abs(x - 10) > 2 || Math.abs(z) > 2)), [40, 20]);
assert.deepEqual(findPath(sealed, { x: -10, z: 0 }, { x: 10, z: 0 }), [], "no route into a sealed room");

// 4. open ground: one straight leg
assert.deepEqual(findPath(grid, { x: -15, z: -5 }, { x: -5, z: 5 }), [{ x: -5, z: 5 }], "straight line when nothing is in the way");

// 5. a thin wall: its blocked band (x -0.45…0.45) fits between the square centres -0.5 and 0.5, so both squares are
//    free side by side. The route must still go round through the gap, never step through the wall.
const thin = makeGrid((x, z) => Math.abs(x) < 19.5 && Math.abs(z) < 9.5 && !(x > -0.45 && x < 0.45 && z < 6), [40, 20]);
const thinRoute = findPath(thin, { x: -5, z: 0 }, { x: 5, z: 0 });
assert.ok(thinRoute.some((p) => p.z > 6), "goes round a wall thinner than a square");

console.log("path ok");
