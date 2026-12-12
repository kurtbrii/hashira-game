/**
 * Route finding for her: a free/blocked grid over the map, A* search on it, then corner cutting.
 *
 * Without it, a click only gives her a straight direction and she stops at the first wall.
 * No three.js here, so every world can use it and Node can test it (path.check.mjs).
 *
 * Called from: worlds/<world>/index.html → main → makeGrid; tap → findPath
 */

/**
 * The route from her to a target, as the few corner points she walks between.
 * A target inside a wall becomes the nearest free square; an unreachable target gives an empty route (she stays put).
 * Args: grid: from makeGrid. from: her position. ex: { x: -6, z: 0 }. to: the destination. ex: { x: 32, z: 3.8 }
 * Returns: corners, ending at the target. ex: [{ x: -6, z: 13.5 }, { x: 22.5, z: 15.5 }, { x: 32, z: 3.8 }]
 */
export function findPath(grid, from, to) {
  const start = nearestFree(grid, cellOf(grid, from)), goal = nearestFree(grid, cellOf(grid, to));
  if (start < 0 || goal < 0) return [];
  const cells = aStar(grid, start, goal);
  if (!cells.length) return [];
  const end = grid.walkable(to.x, to.z) ? { x: to.x, z: to.z } : centerOf(grid, goal);
  return cutCorners(grid, from, [...cells.slice(1, -1).map((i) => centerOf(grid, i)), end]);}

/**
 * Turn a square-by-square zigzag into a few straight legs: from each fixed point, push the next corner forward
 * while the straight line to it stays clear of walls.
 * Args: grid: from makeGrid. from: her position. ex: { x: -6, z: 0 }. points: square centres then the end. ex: [{ x: -5.5, z: 0.5 }, ...]
 * Returns: the corners she really needs, ending at the last point. ex: [{ x: -6.5, z: 13.5 }, { x: 32, z: 3.8 }]
 */
function cutCorners(grid, from, points) {
  const out = [];
  let anchor = from, i = 0;
  while (i < points.length) {
    let j = i;
    while (j + 1 < points.length && lineClear(grid.walkable, anchor, points[j + 1])) j++;
    out.push(points[j]);
    anchor = points[j];
    i = j + 1;
  }
  return out;
}

/**
 * True when the straight line between two points never touches a wall, sampled every 0.25 m with the exact walk test.
 * Args: walkable: ex: (x, z) => true. a, b: ex: { x: 0, z: 0 }, { x: 10, z: 0 }
 * Returns: ex: false (a building is in the way)
 */
function lineClear(walkable, a, b) {
  const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.25);
  for (let k = 1; k <= n; k++) if (!walkable(a.x + (b.x - a.x) * k / n, a.z + (b.z - a.z) * k / n)) return false;
  return true;
}

const STEPS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]];  // [dc, dr, cost]

/**
 * A* search: grow the route from start, always trying the square with the lowest "walked so far + straight-line guess to goal".
 * Diagonal steps need both side squares free, so she never squeezes between two corners, and no step may cross a
 * thin wall between two free squares (its midpoint must be walkable).
 * Args: grid: from makeGrid. start, goal: free square indices. ex: 14593, 9122
 * Returns: square indices from start to goal, or [] when the goal can't be reached. ex: [14593, 14594, 14395, 9122]
 */
function aStar(grid, start, goal) {
  const { cols, free } = grid, n = free.length;
  const walked = new Float32Array(n).fill(Infinity), came = new Int32Array(n).fill(-1), done = new Uint8Array(n);
  const gc = goal % cols, gr = Math.floor(goal / cols);
  const guess = (i) => { const dx = Math.abs(i % cols - gc), dz = Math.abs(Math.floor(i / cols) - gr); return Math.max(dx, dz) + (Math.SQRT2 - 1) * Math.min(dx, dz); };
  const open = makeHeap();
  walked[start] = 0;
  open.push(start, guess(start));
  while (open.size()) {
    const cur = open.pop();
    if (cur === goal) break;
    if (done[cur]) continue;
    done[cur] = 1;
    const c = cur % cols;
    for (const [dc, dr, cost] of STEPS) {
      const nb = cur + dr * cols + dc;
      if (c + dc < 0 || c + dc >= cols || nb < 0 || nb >= n || !free[nb]) continue;
      if (dc && dr && (!free[cur + dc] || !free[cur + dr * cols])) continue;
      // a wall thinner than a square can sit between two free squares; its padded band always covers the midpoint
      if (!grid.walkable(c + dc / 2 - cols / 2 + 0.5, Math.floor(cur / cols) + dr / 2 - grid.rows / 2 + 0.5)) continue;
      if (walked[cur] + cost < walked[nb]) { walked[nb] = walked[cur] + cost; came[nb] = cur; open.push(nb, walked[nb] + guess(nb)); }
    }
  }
  if (goal !== start && came[goal] < 0) return [];
  const route = [goal];
  while (route.at(-1) !== start) route.push(came[route.at(-1)]);
  return route.reverse();
}

/**
 * A binary min-heap: push items with a priority, pop the lowest first. Keeps A* fast on 34,000 squares.
 * Returns: ex: { push(item, priority), pop() → item, size() → 3 }
 */
function makeHeap() {
  const items = [], pri = [];
  const swap = (a, b) => { [items[a], items[b]] = [items[b], items[a]]; [pri[a], pri[b]] = [pri[b], pri[a]]; };
  return {
    size: () => items.length,
    push(item, p) {
      items.push(item); pri.push(p);
      for (let i = items.length - 1, up; i > 0 && pri[up = (i - 1) >> 1] > pri[i]; i = up) swap(i, up);
    },
    pop() {
      const top = items[0];
      swap(0, items.length - 1); items.pop(); pri.pop();
      for (let i = 0; ;) {
        const l = 2 * i + 1, r = l + 1;
        let m = i;
        if (l < items.length && pri[l] < pri[m]) m = l;
        if (r < items.length && pri[r] < pri[m]) m = r;
        if (m === i) return top;
        swap(i, m); i = m;
      }
    },
  };
}

/**
 * The closest free square to a given one, searching outward ring by ring (breadth-first).
 * Args: grid: from makeGrid. i: a square index, maybe blocked or -1. ex: 9842
 * Returns: a free square index, or -1 when there is none. ex: 10042
 */
function nearestFree(grid, i) {
  if (i < 0) return -1;
  const seen = new Uint8Array(grid.free.length), queue = [i];
  seen[i] = 1;
  for (let q = 0; q < queue.length; q++) {
    const cur = queue[q];
    if (grid.free[cur]) return cur;
    const c = cur % grid.cols;
    for (const n of [cur - grid.cols, cur + grid.cols, c > 0 ? cur - 1 : -1, c < grid.cols - 1 ? cur + 1 : -1])
      if (n >= 0 && n < grid.free.length && !seen[n]) { seen[n] = 1; queue.push(n); }
  }
  return -1;
}

/**
 * The centre of a grid square, in metres.
 * Args: grid: from makeGrid. i: a square index. ex: 14593
 * Returns: ex: { x: -6.5, z: 0.5 }
 */
function centerOf(grid, i) {
  return { x: (i % grid.cols) - grid.cols / 2 + 0.5, z: Math.floor(i / grid.cols) - grid.rows / 2 + 0.5 };
}

/**
 * The grid square under a point.
 * Args: grid: from makeGrid. p: ex: { x: -6.3, z: 0.8 }
 * Returns: the square's index, or -1 off the map. ex: 14593
 */
function cellOf(grid, p) {
  const c = Math.floor(p.x + grid.cols / 2), r = Math.floor(p.z + grid.rows / 2);
  return c >= 0 && c < grid.cols && r >= 0 && r < grid.rows ? r * grid.cols + c : -1;
}

/**
 * Mark every 1 m square of the map free or blocked, once per world.
 * Args: walkable: the world's exact test. ex: (x, z) => true. size: map [width, depth] in metres, centred on 0. ex: [200, 170]
 * Returns: the grid. ex: { cols: 200, rows: 170, free: Uint8Array(34000), walkable }
 */
export function makeGrid(walkable, [cols, rows]) {
  const free = new Uint8Array(cols * rows);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) free[r * cols + c] = walkable(c - cols / 2 + 0.5, r - rows / 2 + 0.5) ? 1 : 0;
  return { cols, rows, free, walkable };
}
