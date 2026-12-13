/**
 * Light Show Demon: a 3.7 m walking Marina Bay Sands of neon tubes, with two spotlight eyes.
 *
 * Chapter 2, Marina Bay; story/OUTLINE.md → "Marina Bay: the Light Show Demon". Its design sheet is design.md.
 * The model is light-show.json (made by build.py). Placement, J's answers and its last words are the story script's job.
 *
 * Called from: the story runtime (worlds/engine/story.js, fight.js) → characters/demons/index.js → this file
 */
export default {
  id: "light-show",
  name: "Light Show Demon",
  model: new URL("./light-show.json", import.meta.url).href,
  radius: 1.4,      // tall class: the fight opens at 2.6 m
  view: 9.4,        // max(7.5, 2.6 × 3.6 m)
  headR: 0.43,      // from build.py's check()
  speed: 3.5,       // the outline never makes it rush; here in case a script does
  tag: "#1a1430",   // the frame's dark blue
  rounds: [7, 7],   // OUTLINE "Fights": 7 hits
  arts: ["laserSweep", "neonBurst"],
  hello: "Ladies and gentlemen... the main event!",
  banter: ["Enjoy the show... it's your last!", "My bulbs! My beautiful bulbs!"],  // after hits 2 and 4

  newArts: {
    laserSweep: {  // a beam from each eye drags along the ground, from one side of her to the other
      say: [["血鬼術", "Blood Demon Art"], ["光線薙ぎ", "Laser Sweep"]], dur: 1.5,
      tick: (t, k, g) => {
        if (!k.made) {
          k.made = true;
          k.side = new g.THREE.Vector3(-k.dir.z, 0, k.dir.x);
          k.aim = g.pos.clone().setY(g.pos.y + 0.4);  // where she stood: a dodge steps out of it
          k.beams = [-0.2, 0.2].map((x) => {
            const m = new g.THREE.Mesh(g.GEO.cyl, new g.THREE.MeshBasicMaterial({ color: "#ff4fd8", opacity: 0.85, transparent: true, depthWrite: false }));
            g.scene.add(m); g.temp.push(m);
            return { m, from: k.foe.head.localToWorld(new g.THREE.Vector3(x, 0.47, 0.45)) };  // an eye, from the neck
          });
        }
        const u = (t - 0.4) / 0.8, end = k.aim.clone().addScaledVector(k.side, (u - 0.5) * 5);
        k.beams.forEach(({ m, from }) => {
          m.visible = u >= 0 && u <= 1;
          m.position.lerpVectors(from, end, 0.5);
          m.quaternion.setFromUnitVectors(new g.THREE.Vector3(0, 1, 0), end.clone().sub(from).normalize());
          m.scale.set(0.06, from.distanceTo(end), 0.06);
        });
        if (u >= 0 && u <= 1) g.spawn(end, Math.random() < 0.5 ? "#ff4fd8" : "#fff7c8", 0.5, 2, new g.THREE.Vector3(0, 1 + Math.random() * 2, 0));
        if (u >= 0.5 && !k.hit) { k.hit = true; g.hurt(k); }
      },
    },
    neonBurst: {  // its tubes flare, then rings of neon light run along the floor to her
      say: [["血鬼術", "Blood Demon Art"], ["電光爆発", "Neon Burst"]], dur: 1.6,
      tick: (t, k, g) => {
        if (!k.made) {
          k.made = true;
          k.far = g.pos.distanceTo(k.foe.pos);
          k.rings = ["#a04dff", "#2fa8ff", "#a04dff"].map((color) => {
            const m = new g.THREE.Mesh(new g.THREE.TorusGeometry(1, 0.05, 6, 48), new g.THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false }));
            m.rotation.x = Math.PI / 2;
            m.position.copy(k.foe.pos).y += 0.3;
            g.scene.add(m); g.temp.push(m);
            return m;
          });
        }
        k.foe.flare = t < 0.6 ? t / 0.6 * 2 : 0;  // animate() reads it
        k.rings.forEach((m, i) => {
          const u = (t - 0.6 - i * 0.15) / 0.5, r = Math.max(0.01, u * (k.far + 0.8));
          m.visible = u > 0 && u < 1;
          m.scale.set(r, r, 1);
          m.material.opacity = 1 - Math.max(0, u) * 0.6;
          if (m.visible) g.spawn(k.foe.pos.clone().addScaledVector(k.dir, r).setY(k.foe.pos.y + 0.4), i % 2 ? "#2fa8ff" : "#a04dff", 0.4, 2, new g.THREE.Vector3(Math.random() - 0.5, Math.random() * 2, Math.random() - 0.5));
        });
        if ((t - 0.6) / 0.5 * (k.far + 0.8) >= k.far && !k.hit) { k.hit = true; g.hurt(k); g.S.shake = 0.6; }
      },
    },
  },

  // Idle extras: the tubes pulse and the two light patches sweep the ground. The lights go out when the head comes off.
  animate(f, t) {
    if (!f.glow) {
      const own = new Map();  // this copy's materials, so another copy does not pulse with it
      f.spots = ["spotL", "spotR"].map((name) => f.obj.getObjectByName(name));
      f.obj.traverse((m) => {
        if (!m.isMesh) return;
        if (!own.has(m.material)) own.set(m.material, m.material.clone());
        m.material = own.get(m.material);
      });
      f.spots.forEach((s) => s.traverse((m) => { if (m.isMesh) Object.assign(m.material, { transparent: true, opacity: 0.35, depthWrite: false }); }));
      f.glow = [...own.values()].filter((m) => m.emissive.getHex()).map((m) => [m, m.emissiveIntensity]);
    }
    f.glow.forEach(([m, base]) => { m.emissiveIntensity = base * (1 + Math.sin(t * 4) * 0.25 + (f.flare ?? 0)); });
    f.spots.forEach((s, i) => {
      s.visible = f.head.parent === f.obj;
      s.rotation.y = Math.sin(t * 0.9 + i * 2) * 0.5;
    });
  },
};
