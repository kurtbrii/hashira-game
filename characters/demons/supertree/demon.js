/**
 * Supertree Demon: a 4 m demon shaped like a Supertree that guards Gardens by the Bay at night.
 *
 * Chapter 2, Gardens by the Bay; story/OUTLINE.md → "Gardens by the Bay: the Supertree Demon". Its design sheet is design.md.
 * The model is supertree.json (made by build.py). Placement and J's answers are the story script's job, not this file's.
 *
 * Called from: the story runtime (worlds/engine/story.js, fight.js) → characters/demons/index.js → this file
 */
export default {
  id: "supertree",
  name: "Supertree Demon",
  model: new URL("./supertree.json", import.meta.url).href,
  radius: 1.4,      // tall class, the longest root: the fight opens at 2.6 m
  view: 10.4,       // max(7.5, 2.6 × 4 m)
  headR: 0.92,     // from build.py's check()
  speed: 3.5,       // the outline never makes it rush; here in case a script does
  tag: "#4b2a80",   // the trunk's purple, in shadow
  rounds: [5, 5],   // OUTLINE "Fights": 5 hits
  arts: ["whip", "thorns"],  // thorns is the engine's own Blood Thorns
  hello: "Shh... the garden is sleeping.",
  banter: ["Stay a while... forever, in my roots!", "My thorns never let go!"],  // after hits 1 and 3 (the story script maps them); its last words are in the script's end beat, with J's answer

  newArts: {
    whip: {  // a vine shoots from the trunk, swings out to one side, lashes across her chest, then pulls back
      say: [["血鬼術", "Blood Demon Art"], ["蔦鞭", "Vine Whip"]], dur: 1.4,
      tick: (t, k, g) => {
        if (!k.made) {
          k.made = true;
          const side = new g.THREE.Vector3(-k.dir.z, 0, k.dir.x);
          const at = (u, out, y) => k.foe.pos.clone().lerp(g.pos, u).addScaledVector(side, out).setY(g.pos.y + y);
          k.curve = new g.THREE.CatmullRomCurve3([at(0, 0, 1.8), at(0.3, 1.0, 2.7), at(0.7, 0.9, 1.9), at(1, 0, 1.0), at(0.95, -0.8, 0.6)]);
          k.vine = new g.THREE.Mesh(new g.THREE.TubeGeometry(k.curve, 60, 0.07, 6),
            new g.THREE.MeshStandardMaterial({ color: "#9be07a", emissive: "#4f9a4a", emissiveIntensity: 0.8 }));
          g.scene.add(k.vine); g.temp.push(k.vine);
        }
        const u = Math.min(1, Math.max(0, Math.min((t - 0.35) / 0.25, (1.3 - t) / 0.35)));  // out fast, hold, back slower
        k.vine.geometry.setDrawRange(0, Math.floor(60 * u) * 36);  // 36 indices a ring: 6 sides × 2 triangles
        if (u > 0 && u < 1) g.spawn(k.curve.getPoint(u), "#ff9cf0", 0.5, 1);  // petals fall off the tip
        if (t >= 0.6 && !k.hit) { k.hit = true; g.hurt(k); }
      },
    },
  },

  // Idle extras: the canopy sways and its glow breathes. The roots creep around the trunk, faster while it moves: this is its walk.
  animate(f, t, dt) {
    f.last ??= f.pos.clone();
    f.crawl = (f.crawl ?? 0) + dt * 1.2 + f.pos.distanceTo(f.last) * 6;
    f.last.copy(f.pos);
    f.obj.getObjectByName("rootsA").rotation.y = Math.sin(f.crawl) * 0.12;
    f.obj.getObjectByName("rootsB").rotation.y = -Math.sin(f.crawl) * 0.12;
    if (f.head.parent !== f.obj) return;  // never once the head flies
    f.head.rotation.z = Math.sin(t * 0.9) * 0.05;
    f.glow ??= f.head.children.map((m) => { m.material = m.material.clone(); return { m: m.material, full: m.material.emissiveIntensity }; });  // its own copies: the demon's materials are shared
    f.glow.forEach(({ m, full }) => { m.emissiveIntensity = full * (1 + Math.sin(t * 1.6) * 0.25); });
  },
};
