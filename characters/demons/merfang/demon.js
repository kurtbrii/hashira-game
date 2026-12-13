/**
 * Merfang Demon: a 3.1 m twisted Merlion of cracked stone that guards the bay.
 *
 * Chapter 2, the Merlion; story/OUTLINE.md → "Merlion: the Merfang Demon". Its design sheet is design.md.
 * The model is merfang.json (made by build.py). Placement and J's answers are the story script's job, not this file's.
 *
 * Called from: the story runtime (worlds/engine/story.js, fight.js) → characters/demons/index.js → this file
 */
export default {
  id: "merfang",
  name: "Merfang Demon",
  model: new URL("./merfang.json", import.meta.url).href,
  radius: 1.2,      // tall class: the fight opens at 2.4 m
  view: 8.1,        // max(7.5, 2.6 × 3.1 m)
  headR: 0.74,      // from build.py's check()
  speed: 3.5,       // the outline never makes it rush; here in case a script does
  tag: "#4a4e55",   // the cracks' dark grey
  rounds: [6, 6],   // OUTLINE "Fights": 6 hits
  arts: ["spout", "scaleLunge"],
  hello: "Who dares come to my bay?",
  banter: ["Water against water? Cute.", "Fire? Against the sea? Cute."],  // both after hit 2: the story script picks the one for J's last form. Its last words are there too, with J's answer

  newArts: {
    spout: {  // a thick jet shoots from its mouth to her chest, splashes, then runs dry from the mouth end
      say: [["血鬼術", "Blood Demon Art"], ["噴水", "Water Spout"]], dur: 1.5,
      tick: (t, k, g) => {
        if (!k.made) {
          k.made = true;
          k.from = k.foe.head.localToWorld(new g.THREE.Vector3(0, 0.32, 0.7));  // the mouth, from the neck
          k.to = g.pos.clone().setY(g.pos.y + 0.9);
          k.jets = [["#7fd8ff", 0.55, 0.2], ["#f2fcff", 0.9, 0.1]].map(([color, opacity, r]) => {  // blue water around a white core
            const m = new g.THREE.Mesh(g.GEO.cyl, new g.THREE.MeshBasicMaterial({ color, opacity, transparent: true, depthWrite: false }));
            m.quaternion.setFromUnitVectors(new g.THREE.Vector3(0, 1, 0), k.to.clone().sub(k.from).normalize());
            g.scene.add(m); g.temp.push(m);
            return { m, r };
          });
        }
        const along = (from, span) => Math.min(1, Math.max(0, (t - from) / span));
        const tip = along(0.4, 0.2), tail = along(1.1, 0.25), length = k.from.distanceTo(k.to) * (tip - tail);
        k.jets.forEach(({ m, r }) => {
          m.visible = length > 0;
          m.position.lerpVectors(k.from, k.to, (tip + tail) / 2);
          m.scale.set(r, Math.max(length, 0.001), r).multiply(new g.THREE.Vector3(1 + Math.sin(t * 50) * 0.12, 1, 1 + Math.cos(t * 50) * 0.12));
        });
        if (length > 0) {
          const splash = new g.THREE.Vector3(Math.random() - 0.5, Math.random() * 0.8, Math.random() - 0.5).multiplyScalar(4);
          g.spawn(k.from.clone().lerp(k.to, tip), Math.random() < 0.5 ? "#bff0ff" : "#7fd8ff", 0.5, 1.5, splash);
        }
        if (t >= 0.6 && !k.hit) { k.hit = true; g.hurt(k); }
      },
    },
    scaleLunge: {  // it leaps off its tail and slams into her; stone scales fly off when it lands
      say: [["鱗突進", "Scale Lunge"]], dur: 1.3,
      tick: (t, k, g) => {
        const u = t < 0.35 ? t / 0.35 : t < 0.6 ? 1 : Math.max(0, 1 - (t - 0.6) / 0.5);  // leap in, hold, slide back (the engine's lunge)
        k.foe.off.copy(k.dir).multiplyScalar(u * k.reach).setY(t < 0.35 ? Math.sin(Math.PI * u) * 0.5 : 0);
        if (t < 0.35 || k.hit) return;
        k.hit = true;
        const at = k.foe.pos.clone().add(k.foe.off).setY(k.foe.pos.y + 1.2);
        for (let i = 0; i < 16; i++) {
          g.spawn(at, i % 2 ? "#dcd8cc" : "#8f9090", 0.7, 0.8, new g.THREE.Vector3(Math.random() - 0.5, Math.random() * 0.8, Math.random() - 0.5).multiplyScalar(6));
        }
        g.hurt(k);
      },
    },
  },

  // Idle extra: the tail sweeps the ground, faster while it moves: this is its walk, because it has no legs.
  animate(f, t, dt) {
    f.last ??= f.pos.clone();
    f.sweep = (f.sweep ?? 0) + dt * 1.5 + f.pos.distanceTo(f.last) * 5;
    f.last.copy(f.pos);
    f.obj.getObjectByName("tail").rotation.y = Math.sin(f.sweep) * 0.14;
  },
};
