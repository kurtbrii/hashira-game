/**
 * Lantern Demon: a giant torn sky lantern with a burning mouth and long paper arms; it floats over the ground.
 *
 * Chapter 5, Shifen and Jiufen; story/OUTLINE.md → "Shifen and Jiufen: the Lantern Demon". Its design sheet is design.md.
 * The model is lantern.json (made by build.py). Placement and J's answers are the story script's job, not this file's.
 *
 * Called from: the story runtime (worlds/engine/story.js, fight.js) → characters/demons/index.js → this file
 */
export default {
  id: "lantern",
  name: "Lantern Demon",
  model: new URL("./lantern.json", import.meta.url).href,
  radius: 1.4,      // the fight opens at 2.6 m
  view: 9.8,        // max(7.5, 2.6 × 3.76 m)
  headR: 0.84,      // from build.py's check()
  speed: 3.5,       // the outline never makes it rush; here in case a script does
  tag: "#3a2422",   // the soot
  rounds: [9, 9],   // OUTLINE "Fights": 9 hits
  arts: ["fallingEmbers", "paperStorm"],
  hello: "Make a wish, little swordswoman.",
  banter: ["You're burning with worry!", "My paper! You tore my paper!"],  // after hits 2 and 5
  bye: "He's... up there... with the one who takes pictures...",

  newArts: {
    fallingEmbers: {  // burning embers rain down on her from above, then burst at her feet
      say: [["血鬼術", "Blood Demon Art"], ["落火", "Falling Embers"]], dur: 1.5,
      tick: (t, k, g) => {
        if (t < 0.9 && Math.random() < 0.8) {
          const at = g.pos.clone().add(new g.THREE.Vector3((Math.random() - 0.5) * 2.4, 3.5 + Math.random(), (Math.random() - 0.5) * 2.4));
          g.spawn(at, Math.random() < 0.5 ? "#ff8a3c" : "#ffd27a", 0.5, 1.2, new g.THREE.Vector3((Math.random() - 0.5) * 0.5, -4, (Math.random() - 0.5) * 0.5));
        }
        if (t < 0.9 || k.hit) return;
        k.hit = true;
        for (let i = 0; i < 24; i++) {
          g.spawn(g.pos.clone().setY(g.pos.y + 0.3), i % 2 ? "#ff8a3c" : "#ffd27a", 0.6, 0.9, new g.THREE.Vector3(Math.random() - 0.5, Math.random() * 0.8, Math.random() - 0.5).multiplyScalar(6));
        }
        g.hurt(k);
      },
    },
    paperStorm: {  // torn paper sheets whirl around her, close in and cut, then scatter
      say: [["血鬼術", "Blood Demon Art"], ["紙吹雪", "Paper Storm"]], dur: 1.6,
      tick: (t, k, g) => {
        if (!k.made) {
          k.made = true;
          const sheet = new g.THREE.PlaneGeometry(0.28, 0.2);
          k.sheets = [...Array(18)].map((_, i) => {
            const m = new g.THREE.Mesh(sheet, new g.THREE.MeshBasicMaterial({ color: i % 3 ? "#f2e2b8" : "#d8453a", side: g.THREE.DoubleSide, transparent: true }));
            g.scene.add(m); g.temp.push(m);
            return m;
          });
        }
        const close = Math.min(1, t / 0.9), out = Math.max(0, (t - 1.0) / 0.5);
        k.sheets.forEach((m, i) => {
          const a = i / 18 * Math.PI * 2 + t * 7, r = 2.2 - close * 1.6 + out * 3;
          m.position.set(g.pos.x + Math.cos(a) * r, g.pos.y + 0.3 + (i % 6) * 0.3 + close * 0.3, g.pos.z + Math.sin(a) * r);
          m.rotation.set(t * 9 + i, t * 6, i);
          m.material.opacity = 1 - out;
          m.visible = out < 1;
        });
        if (t < 0.9 || k.hit) return;
        k.hit = true;
        g.hurt(k);
      },
    },
  },

  // It floats up and down, its paper arms drift, and the fire in its mouth flickers.
  animate(f, t) {
    if (!f.parts) {
      f.parts = ["body", "armL", "armR"].map((n) => f.obj.getObjectByName(n));
      f.base = f.parts.map((p) => p.position.y);
      f.headY = f.head.position.y;
      f.obj.traverse((o) => { if (o.isMesh && o.material.name === "m_ff8a3c") f.fire = o.material; });
    }
    const lift = Math.sin(t * 1.3) * 0.12;
    f.parts.forEach((p, i) => { p.position.y = f.base[i] + lift; });
    if (f.head.parent === f.obj) f.head.position.y = f.headY + lift;
    f.parts[1].rotation.z = Math.sin(t * 1.7) * 0.08;
    f.parts[2].rotation.z = -Math.sin(t * 1.7 + 1) * 0.08;
    if (f.fire) f.fire.emissiveIntensity = 3 + Math.sin(t * 13) * 0.6 + Math.sin(t * 7.3) * 0.4;
  },
};
