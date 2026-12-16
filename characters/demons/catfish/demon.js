/**
 * Catfish Demon: a giant muddy catfish with long whiskers and a broken boat on its back.
 *
 * Chapter 4, the Mekong River; story/OUTLINE.md → "Mekong River: the Catfish Demon". Its design sheet is design.md.
 * The model is catfish.json (made by build.py). Placement and J's answers are the story script's job, not this file's.
 *
 * Called from: the story runtime (worlds/engine/story.js, fight.js) → characters/demons/index.js → this file
 */
export default {
  id: "catfish",
  name: "Catfish Demon",
  model: new URL("./catfish.json", import.meta.url).href,
  radius: 1.4,      // the fight opens at 2.6 m
  view: 7.8,        // max(7.5, 2.6 × 3.0 m)
  headR: 0.68,      // from build.py's check()
  speed: 3.5,       // the outline never makes it rush; here in case a script does
  tag: "#3a2c22",   // the dark back
  rounds: [8, 8],   // OUTLINE "Fights": 8 hits
  arts: ["whiskerLash", "mudWave"],
  hello: "No boat crosses my river.",
  banter: ["You're getting wet!", "My whiskers! I just grew those!"],  // after hits 2 and 5
  bye: "He's... under the little bridge...",

  newArts: {
    whiskerLash: {  // a long whisker whips out in a wide curve, cracks on her and pulls back
      say: [["髭打ち", "Whisker Lash"]], dur: 1.3,
      tick: (t, k, g) => {
        if (!k.made) {
          k.made = true;
          const side = new g.THREE.Vector3(-k.dir.z, 0, k.dir.x);
          const root = k.foe.pos.clone().addScaledVector(k.dir, 0.8).addScaledVector(side, 0.66);
          root.y += 2.4;
          const bend = root.clone().lerp(g.pos, 0.5).addScaledVector(side, 1.6);
          bend.y += 0.6;
          const curve = new g.THREE.QuadraticBezierCurve3(root, bend, g.pos.clone().setY(g.pos.y + 1));
          k.lash = new g.THREE.Mesh(new g.THREE.TubeGeometry(curve, 40, 0.07, 6), new g.THREE.MeshBasicMaterial({ color: "#3a2c22" }));
          g.scene.add(k.lash); g.temp.push(k.lash);
        }
        const reach = t < 0.5 ? Math.max(0, (t - 0.2) / 0.3) : Math.max(0, 1 - (t - 0.7) / 0.4);
        k.lash.geometry.setDrawRange(0, Math.floor(40 * Math.min(1, reach)) * 36);  // 36 indices for each of the 40 segments
        if (t < 0.5 || k.hit) return;
        k.hit = true;
        for (let i = 0; i < 12; i++) {
          g.spawn(g.pos.clone().setY(g.pos.y + 1), "#fffaf0", 0.4, 0.5, new g.THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(7));
        }
        g.hurt(k);
      },
    },
    mudWave: {  // a brown wall of mud rolls from the demon over her
      say: [["血鬼術", "Blood Demon Art"], ["泥波", "Mud Wave"]], dur: 1.6,
      tick: (t, k, g) => {
        if (!k.made) {
          k.made = true;
          k.side = new g.THREE.Vector3(-k.dir.z, 0, k.dir.x);
          k.from = k.foe.pos.clone().addScaledVector(k.dir, 1.2);
          k.span = k.from.distanceTo(g.pos) + 1;  // it rolls 1 m past her
          k.lumps = [...Array(11)].map((_, i) => {
            const m = new g.THREE.Mesh(new g.THREE.SphereGeometry(0.34, 12, 8), new g.THREE.MeshBasicMaterial({ color: i % 2 ? "#8a6a3f" : "#6b5236", transparent: true }));
            g.scene.add(m); g.temp.push(m);
            return m;
          });
        }
        const u = Math.min(1, Math.max(0, (t - 0.2) / 0.9)), gone = u * k.span;
        const tall = Math.sin(Math.PI * Math.min(1, u * 0.85 + 0.1));  // it swells, then breaks
        k.lumps.forEach((m, i) => {
          const s = (i - 5) * 0.35;
          m.position.copy(k.from).addScaledVector(k.dir, gone - s * s * 0.15).addScaledVector(k.side, s);
          m.position.y += tall * (0.6 + (i % 2) * 0.3);
          m.scale.set(1, 0.4 + tall * 1.6, 1);
          m.material.opacity = Math.min(1, (1.4 - t) * 3);
          m.visible = t > 0.2 && t < 1.4;
        });
        if (k.hit || gone < k.span - 1) return;
        k.hit = true;
        for (let i = 0; i < 24; i++) {
          g.spawn(g.pos.clone().setY(g.pos.y + 0.8), i % 2 ? "#8a6a3f" : "#3a2c22", 0.7, 1, new g.THREE.Vector3(Math.random() - 0.5, Math.random() * 0.8, Math.random() - 0.5).multiplyScalar(6));
        }
        g.hurt(k);
      },
    },
  },

  // The whiskers sway, the body breathes and the tail flicks now and then.
  animate(f, t) {
    f.parts ??= ["body", "tail", "whiskerL", "whiskerR"].map((n) => f.obj.getObjectByName(n));
    const [body, tail, left, right] = f.parts;
    body.scale.x = 1 + Math.sin(t * 1.6) * 0.015;
    tail.rotation.y = Math.sin(t * 2.2) * 0.12 * Math.max(0, Math.sin(t * 0.5));
    left.rotation.z = Math.sin(t * 1.4) * 0.1;
    right.rotation.z = Math.sin(t * 1.4 + 2) * 0.1;
  },
};
