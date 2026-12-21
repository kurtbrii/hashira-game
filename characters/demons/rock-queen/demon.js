/**
 * Rock Queen: a twisted Queen's Head rock with a stone crown, a thin neck and mushroom-rock fists.
 *
 * Chapter 5, Yehliu; story/OUTLINE.md → "Yehliu: the Rock Queen Demon". Its design sheet is design.md.
 * The model is rock-queen.json (made by build.py). Placement and J's answers are the story script's job, not this file's.
 *
 * Called from: the story runtime (worlds/engine/story.js, fight.js) → characters/demons/index.js → this file
 */
export default {
  id: "rock-queen",
  name: "Rock Queen",
  model: new URL("./rock-queen.json", import.meta.url).href,
  radius: 1.4,      // the fight opens at 2.6 m
  view: 8.3,        // max(7.5, 2.6 × 3.2 m)
  headR: 0.48,      // from build.py's check()
  speed: 3.5,       // the outline never makes it rush; here in case a script does
  tag: "#5e4a36",   // the honeycomb pits
  rounds: [8, 8],   // OUTLINE "Fights": 8 hits
  arts: ["stoneFists", "seaSpray"],
  hello: "Bow to the queen.",
  banter: ["Careful, my neck is delicate!", "You're ruining a national treasure!"],  // after hits 2 and 5
  bye: "He's... where the wishes fly...",

  newArts: {
    stoneFists: {  // both mushroom fists swing up over the crown, then slam down on her; rock chips fly
      say: [["石拳", "Stone Fists"]], dur: 1.5,
      tick: (t, k, g) => {
        const ease = (from, span) => { const u = Math.min(1, Math.max(0, (t - from) / span)); return u * u * (3 - 2 * u); };
        k.foe.slam = 2.4 * ease(0, 0.5) - 1.0 * ease(0.55, 0.12) - 1.4 * ease(0.9, 0.5);  // up, down onto her, back to 0
        if (t < 0.67 || k.hit) return;
        k.hit = true;
        for (let i = 0; i < 22; i++) {
          g.spawn(g.pos.clone().setY(g.pos.y + 0.3), i % 2 ? "#c8a46a" : "#8a6a48", 0.6, 1, new g.THREE.Vector3(Math.random() - 0.5, Math.random(), Math.random() - 0.5).multiplyScalar(6));
        }
        g.hurt(k);
      },
    },
    seaSpray: {  // a ring of sea-water jets bursts from the rock at her feet and drenches her
      say: [["血鬼術", "Blood Demon Art"], ["潮飛沫", "Sea Spray"]], dur: 1.5,
      tick: (t, k, g) => {
        if (!k.made) {
          k.made = true;
          k.jets = [...Array(8)].map((_, i) => {
            const m = new g.THREE.Mesh(new g.THREE.CylinderGeometry(0.05, 0.16, 1, 8), new g.THREE.MeshBasicMaterial({ color: i % 2 ? "#e9fbff" : "#7fd3f5", transparent: true, depthWrite: false }));
            const a = i / 8 * Math.PI * 2;
            m.position.set(g.pos.x + Math.cos(a) * 0.9, g.pos.y, g.pos.z + Math.sin(a) * 0.9);
            g.scene.add(m); g.temp.push(m);
            return m;
          });
        }
        const up = Math.min(1, Math.max(0, (t - 0.25) / 0.35)), fade = Math.max(0, 1 - (t - 0.8) / 0.5);
        k.jets.forEach((m, i) => {
          const h = 0.05 + up * (1.8 + (i % 3) * 0.3);
          m.scale.y = h; m.position.y = g.pos.y + h / 2;
          m.material.opacity = 0.85 * fade;
          m.visible = t > 0.25 && fade > 0;
        });
        if (t < 0.6 || k.hit) return;
        k.hit = true;
        for (let i = 0; i < 26; i++) {
          g.spawn(g.pos.clone().setY(g.pos.y + 1.4), i % 2 ? "#e9fbff" : "#7fd3f5", 0.6, 1.2, new g.THREE.Vector3(Math.random() - 0.5, Math.random() * 0.6, Math.random() - 0.5).multiplyScalar(5));
        }
        g.hurt(k);
      },
    },
  },

  // The head turns slowly, like a queen looking over her sea; the fists rise and fall, and Stone Fists swings them.
  animate(f, t) {
    f.arms ??= ["armL", "armR"].map((n) => f.obj.getObjectByName(n));
    f.arms.forEach((arm, i) => { arm.rotation.x = -(f.slam ?? 0) + Math.sin(t * 1.2 + i * 1.5) * 0.06; });
    if (f.head.parent === f.obj) f.head.rotation.y = Math.sin(t * 0.6) * 0.2;
  },
};
