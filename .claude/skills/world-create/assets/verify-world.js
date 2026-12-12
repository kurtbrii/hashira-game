// Verify a world's layout in the running page. Run with the javascript tool on /worlds/<slug>/?test after it loads.
// Checks: spawn walkable; every building inside the map and solid (courts and `top` floors excepted); no two solid buildings overlap;
// every door walkable and reachable from spawn; no jump between floors (railings missing on stairs or landings). Prints "N failures" then one line per check.
(() => {
  const w = window.__world, L = w.layout, [W, D] = L.size, out = [];
  const ok = (pass, msg) => out.push((pass ? "ok   " : "FAIL ") + msg);
  const spawn = { x: L.spawn[0], z: L.spawn[1] };
  ok(w.walkable(spawn.x, spawn.z), `spawn ${L.spawn} is walkable`);
  const isFloor = (b) => b.kind === "court" || b.top !== undefined;  // walked under (courts) or on (stairs, landings)
  const solid = L.buildings.filter((b) => !isFloor(b));
  for (const b of L.buildings) {
    ok(Math.abs(b.x) + b.w / 2 <= W / 2 && Math.abs(b.z) + b.d / 2 <= D / 2, `${b.id} is inside the map`);
    if (!isFloor(b)) ok(!w.walkable(b.x, b.z), `${b.id} blocks walking`);
    if (!b.door) continue;
    const [dx, dz] = b.door;
    ok(w.walkable(dx, dz), `${b.id} door [${b.door}] is on free ground`);
    const end = w.findPath(w.grid, spawn, { x: dx, z: dz }).at(-1);
    ok(end && Math.hypot(end.x - dx, end.z - dz) < 0.01, `${b.id} door is reachable from spawn`);
  }
  const { cols, rows, free } = w.grid, X = (c) => c - cols / 2 + 0.5, Z = (r) => r - rows / 2 + 0.5;
  let jumps = 0;  // a route steps between free neighbours whose midpoint is walkable (path.js), so a big height gap there is a jump
  for (let r = 0; r < rows - 1; r++) for (let c = 1; c < cols - 1; c++) if (free[r * cols + c]) {
    for (const [dc, dr] of [[-1, 1], [0, 1], [1, 1], [1, 0]]) {
      const c2 = c + dc, r2 = r + dr;
      if (free[r2 * cols + c2] && w.walkable((X(c) + X(c2)) / 2, (Z(r) + Z(r2)) / 2) && Math.abs(w.heightAt(X(c), Z(r)) - w.heightAt(X(c2), Z(r2))) > 1.2) jumps++;
    }
  }
  ok(jumps === 0, `no two neighbouring walk squares differ by more than 1.2 m in height (${jumps} found)`);
  for (let i = 0; i < solid.length; i++) for (let j = i + 1; j < solid.length; j++) {
    const a = solid[i], b = solid[j];
    const overlap = Math.abs(a.x - b.x) < (a.w + b.w) / 2 - 0.01 && Math.abs(a.z - b.z) < (a.d + b.d) / 2 - 0.01;
    if (overlap) ok(false, `${a.id} overlaps ${b.id}`);
  }
  return `${out.filter((l) => l.startsWith("FAIL")).length} failures\n` + out.join("\n");
})();
