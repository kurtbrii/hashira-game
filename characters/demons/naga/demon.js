/**
 * Naga Demon: a river serpent wrapped around the dinner cruise; its head rises 4 m over the top deck.
 *
 * Chapter 3, the Cruise; story/OUTLINE.md → "Cruise: the Naga Demon". Its design sheet is design.md.
 * The model is naga.json (made by build.py). Placement and J's answers are the story script's job, not this file's.
 *
 * Called from: the story runtime (worlds/engine/story.js, fight.js) → characters/demons/index.js → this file
 */
export default {
  id: "naga",
  name: "Naga Demon",
  model: new URL("./naga.json", import.meta.url).href,
  radius: 1.4,      // the ring on the deck: the fight opens at 2.6 m
  view: 10.4,       // max(7.5, 2.6 × 4.0 m)
  headR: 0.66,      // from build.py's check()
  speed: 3.5,       // the outline never makes it rush; here in case a script does
  tag: "#2b2745",   // the dark scales
  rounds: [6, 6],   // OUTLINE "Fights": 6 hits
  arts: ["riverCoil", "tidalBite"],
  hello: "Good evening. Table for one?",
  banter: ["I will pull thisss ship under!", "Ssstop rocking the boat!"],  // after hits 2 and 4; its other lines are in the story script, with J's answers

  newArts: {
    riverCoil: {  // a rope of river water winds up around her, squeezes, then bursts
      say: [["血鬼術", "Blood Demon Art"], ["河締め", "River Coil"]], dur: 1.6,
      tick: (t, k, g) => {
        if (!k.made) {
          k.made = true;
          const helix = [...Array(49)].map((_, i) => new g.THREE.Vector3(Math.cos(i / 48 * Math.PI * 6), i / 48 * 1.5 + 0.1, Math.sin(i / 48 * Math.PI * 6)));
          const curve = new g.THREE.CatmullRomCurve3(helix);
          k.ropes = [["#4aa8e8", 0.55, 0.14], ["#f2fcff", 0.9, 0.06]].map(([color, opacity, r]) => {  // blue water around a white core
            const m = new g.THREE.Mesh(new g.THREE.TubeGeometry(curve, 120, r, 8), new g.THREE.MeshBasicMaterial({ color, opacity, transparent: true, depthWrite: false }));
            m.position.copy(g.pos);
            g.scene.add(m); g.temp.push(m);
            return m;
          });
        }
        const wound = Math.min(1, t / 0.6), squeeze = Math.min(1, Math.max(0, (t - 0.65) / 0.25));
        k.ropes.forEach((m) => {
          m.visible = t < 0.9;
          m.geometry.setDrawRange(0, Math.floor(120 * wound) * 48);  // 48 indices for each of the 120 segments
          m.rotation.y = -t * 5;
          m.scale.set(1.3 - squeeze * 0.9, 1, 1.3 - squeeze * 0.9);
        });
        if (t < 0.9 || k.hit) return;
        k.hit = true;
        splash(g, g.pos.clone().setY(g.pos.y + 0.9));
        g.hurt(k);
      },
    },
    tidalBite: {  // the neck rears back, then the jaws snap down at her and a wave rolls out
      say: [["潮噛み", "Tidal Bite"]], dur: 1.4,
      tick: (t, k, g) => {
        const ease = (from, span) => { const u = Math.min(1, Math.max(0, (t - from) / span)); return u * u * (3 - 2 * u); };
        k.foe.lean = -0.3 * ease(0, 0.4) + 1.25 * ease(0.42, 0.18) - 0.95 * ease(0.8, 0.5);  // back, down, up again to 0
        if (t >= 0.6 && !k.hit) {
          k.hit = true;
          k.wave = new g.THREE.Mesh(new g.THREE.TorusGeometry(1, 0.12, 8, 40), new g.THREE.MeshBasicMaterial({ color: "#7fd8ff", transparent: true, depthWrite: false }));
          k.wave.rotation.x = Math.PI / 2; k.wave.position.copy(g.pos).y += 0.1;
          g.scene.add(k.wave); g.temp.push(k.wave);
          splash(g, g.pos.clone().setY(g.pos.y + 0.6));
          g.hurt(k);
        }
        if (k.wave) {
          const u = Math.min(1, (t - 0.6) / 0.6);
          k.wave.scale.setScalar(0.4 + u * 2); k.wave.material.opacity = 0.8 * (1 - u);
        }
      },
    },
  },

  // The neck sways and leans into a bite, the glow swells from purple to pink and back, and the coils stay on the ship.
  animate(f, t, dt, { THREE }) {
    if (!f.glow) {
      f.glow = {};
      f.obj.traverse((o) => { if (o.isMesh) f.glow[o.material.name] = o.material; });
      const coils = f.obj.getObjectByName("coils");
      coils.updateMatrix = () => {  // at draw time, after the engine's last turn, so the loops never lag behind it
        coils.rotation.y = Math.PI - f.obj.rotation.y;  // half a turn: the loops lie toward the bow (+x), so they don't block her way
        THREE.Object3D.prototype.updateMatrix.call(coils);
      };
    }
    const neck = f.obj.getObjectByName("body"), pulse = Math.sin(t * 1.8);
    neck.rotation.x = (f.lean ?? 0) + Math.sin(t * 1.3) * 0.04;
    neck.rotation.z = Math.sin(t * 0.9) * 0.07;
    f.glow["m_9b4dff"].emissiveIntensity = 1.4 + pulse * 0.6;
    f.glow["m_ff4fd8"].emissiveIntensity = 1.6 - pulse * 0.8;
  },
};

/** River water flies up and out. Args: g: the art tools. at: where. ex: her chest, a Vector3 */
function splash(g, at) {
  for (let i = 0; i < 20; i++) {
    g.spawn(at, i % 2 ? "#bff0ff" : "#4aa8e8", 0.7, 1.2, new g.THREE.Vector3(Math.random() - 0.5, Math.random() * 0.8, Math.random() - 0.5).multiplyScalar(6));
  }
}
