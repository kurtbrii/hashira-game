/**
 * Chalk Demon: a tall, bent, chalk-white teacher demon that waits for J and Brii in the Classroom Wing.
 *
 * Chapter 1, Classroom Wing; story/OUTLINE.md → "The Chalk Demon". Its design sheet is design.md next to this file.
 * The model is chalk.json (made by build.py). Placement (where, how many, rush, hidden) is the story
 * script's job, not this file's.
 *
 * Called from: the story runtime (worlds/engine/story.js, fight.js) → characters/demons/index.js → this file
 *   (until that runtime exists: .claude/skills/characters-create-demon/assets/try-in-poc.py, in a patched copy of the POC page)
 */
export default {
  id: "chalk",
  name: "Chalk Demon",
  model: new URL("./chalk.json", import.meta.url).href,
  radius: 1.2,      // tall class: the fight opens at 2.4 m
  view: 7.5,        // max(7.5, 2.6 × 2.8 m)
  headR: 0.26,      // from build.py's check()
  speed: 3.5,       // the outline never makes it rush; here in case a script does
  tag: "#3e4a5e",   // the uniform's navy
  rounds: [5, 5],   // OUTLINE "Fights": 5 hits
  arts: ["needles", "dust", "screech"],
  hello: "You two are LATE for class!",
  banter: ["Detention!", "Zero out of a hundred!"],  // in hit order: after hit 2, after hit 4 (the story script maps them)
  bye: "Hehe... the master is waiting for you two... in the JHS building...",

  // say = the banner, [kanji, English] pairs. tick(t, k, g) runs every frame for dur seconds and calls g.hurt(k) once.
  // Heights are from k.foe.pos.y, so the arts work on the second-floor landing too.
  newArts: {
    needles: {  // five chalk sticks fly from its hands to her chest in a closing fan
      say: [["血鬼術", "Blood Demon Art"], ["白墨針", "Chalk Needles"]], dur: 1.3,
      tick: (t, k, g) => {
        if (!k.made) {
          k.made = true;
          const geo = new g.THREE.CylinderGeometry(0.03, 0.03, 0.35, 6).rotateX(Math.PI / 2);  // along z, so lookAt aims it
          const mat = new g.THREE.MeshStandardMaterial({ color: "#f7f3ea" });
          k.objs = [-0.5, -0.25, 0, 0.25, 0.5].map((s) => { const m = new g.THREE.Mesh(geo, mat); g.scene.add(m); g.temp.push(m); return { m, s }; });
        }
        const u = Math.min(1, Math.max(0, (t - 0.3) / 0.45)), side = new g.THREE.Vector3(-k.dir.z, 0, k.dir.x);
        const y = k.foe.pos.y + 1.6 + (g.pos.y + 1.0 - k.foe.pos.y - 1.6) * u;
        k.objs.forEach(({ m, s }) => {
          m.position.copy(k.foe.pos).lerp(g.pos, u).addScaledVector(side, s * (1 - u)).setY(y);
          m.lookAt(g.pos.x, g.pos.y + 1.0, g.pos.z); m.visible = u > 0 && u < 1;
        });
        if (u >= 1 && !k.hit) { k.hit = true; g.hurt(k); }
      },
    },
    dust: {  // white puffs roll from it to her, then her view goes white for a moment (it warns of the boss's flash)
      say: [["血鬼術", "Blood Demon Art"], ["白墨粉", "Chalk Dust"]], dur: 1.6,
      tick: (t, k, g) => {
        if (t < 0.9 && Math.random() < 0.7) {
          const r = () => (Math.random() - 0.5) * 1.2;
          const p = k.foe.pos.clone().lerp(g.pos, t / 0.9).add(new g.THREE.Vector3(r(), 0.4 + Math.random() * 1.2, r()));
          g.spawn(p, Math.random() < 0.5 ? "#f7f3ea" : "#d9d4c7", 1.0, 3, new g.THREE.Vector3(k.dir.x, 0.2, k.dir.z));
        }
        if (t >= 0.9 && !k.hit) { k.hit = true; if (!g.F.guard) g.blind(0.8); g.hurt(k); }
      },
    },
    screech: {  // chalk on a blackboard: three white rings grow along the floor to her, and the camera shakes
      say: [["血鬼術", "Blood Demon Art"], ["金切声", "Screech"]], dur: 1.4,
      tick: (t, k, g) => {
        if (!k.made) {
          k.made = true; g.S.shake = 0.5;
          k.objs = [0, 0.15, 0.3].map((delay) => {
            const m = new g.THREE.Mesh(new g.THREE.TorusGeometry(1, 0.05, 6, 40), new g.THREE.MeshBasicMaterial({ color: "#f7f3ea", transparent: true }));
            m.rotation.x = Math.PI / 2; g.scene.add(m); g.temp.push(m); return { m, delay };
          });
        }
        const far = k.foe.pos.distanceTo(g.pos) + 0.5;
        k.objs.forEach(({ m, delay }) => {
          const u = Math.min(1, Math.max(0, (t - 0.2 - delay) / 0.6));
          m.position.set(k.foe.pos.x, k.foe.pos.y + 0.3, k.foe.pos.z); m.scale.setScalar(0.3 + u * far);
          m.material.opacity = 1 - u; m.visible = u > 0;
        });
        if (t >= 0.6 && !k.hit) { k.hit = true; g.hurt(k); }
      },
    },
  },

  // Idle extras: chalk dust falls from its fingertips, and its head tilts slowly like a teacher who waits.
  animate(f, t, dt, g) {
    if (Math.random() < dt * 3) {
      const tip = f.obj.localToWorld(new g.THREE.Vector3(Math.random() < 0.5 ? -0.45 : 0.45, 0.55, 1.0));  // a hand, in front of it
      g.spawn(tip, "#f7f3ea", 1.2, 0.3, new g.THREE.Vector3(0, -0.3, 0));
    }
    if (f.head.parent === f.obj) f.head.rotation.z = Math.sin(t * 1.3) * 0.08;  // never once the head flies
  },
};
