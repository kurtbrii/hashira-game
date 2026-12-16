/**
 * Tunnel Demon: a huge mole-centipede of red clay and roots, reared up over its own coil, with shovel claws.
 *
 * Chapter 4, the Cu Chi Tunnels; story/OUTLINE.md → "Cu Chi Tunnels: the Tunnel Demon". Its design sheet is design.md.
 * The model is tunnel.json (made by build.py). Placement and J's answers are the story script's job, not this file's.
 *
 * Called from: the story runtime (worlds/engine/story.js, fight.js) → characters/demons/index.js → this file
 */
export default {
  id: "tunnel",
  name: "Tunnel Demon",
  model: new URL("./tunnel.json", import.meta.url).href,
  radius: 1.5,      // the claws and the front of the coil: the fight opens at 2.7 m
  view: 8.9,        // max(7.5, 2.6 × 3.4 m)
  headR: 0.53,      // from build.py's check()
  speed: 3.5,       // the outline never makes it rush; here in case a script does
  tag: "#5e2a20",   // the dark clay
  rounds: [7, 7],   // OUTLINE "Fights": 7 hits
  arts: ["caveIn", "rootGrab"],
  hello: "Who is stomping on my roof?",
  banter: ["Lost yet, little one?", "I'll bury you!"],  // after hits 2 and 4; its other lines are in the story script, with J's answers

  newArts: {
    caveIn: {  // it rears back, slams both claws on the floor, and clay chunks fall from above around her
      say: [["落盤", "Cave In"]], dur: 1.6,
      tick: (t, k, g) => {
        const f = k.foe, up = ease(t, 0, 0.35), down = ease(t, 0.4, 0.12), home = ease(t, 1.0, 0.5);
        f.lean = -0.2 * up + 0.62 * down - 0.42 * home;
        f.armL = f.armR = -1.4 * up + 1.75 * down - 0.35 * home;  // over its head, flat on the floor, back to rest
        if (!k.made) {
          k.made = true; k.gy = g.pos.y;
          k.chunks = [...Array(11)].map((_, i) => {
            const a = i * 2.4, r = i ? 0.5 + (i % 4) * 0.22 : 0;  // the first one falls on her, the others around her
            const m = new g.THREE.Mesh(new g.THREE.DodecahedronGeometry(0.16 + (i % 3) * 0.07), new g.THREE.MeshStandardMaterial({ color: i % 2 ? "#a8492f" : "#5e2a20", flatShading: true }));
            m.position.set(g.pos.x + Math.cos(a) * r, 0, g.pos.z + Math.sin(a) * r);
            m.visible = false;
            g.scene.add(m); g.temp.push(m);
            return m;
          });
        }
        if (t >= 0.52 && !k.slam) {
          k.slam = true;
          g.S.shake = 0.5;
          dust(g, f.pos.clone().addScaledVector(k.dir, 1.7));  // where the claws land
        }
        k.chunks.forEach((m, i) => {
          const u = Math.min(1, Math.max(0, (t - 0.55 - (i % 4) * 0.04) / 0.4));
          m.visible = u > 0;
          m.position.y = k.gy + 0.12 + 4 * (1 - u * u);  // from 4 m up, faster and faster
          if (u < 1) m.rotation.set(t * 5 + i, t * 3, i);
          m.scale.setScalar(1 - ease(t, 1.25, 0.3));
        });
        if (t < 0.95 || k.hit) return;
        k.hit = true;
        dust(g, g.pos);
        g.hurt(k);
      },
    },
    rootGrab: {  // it stabs one claw into the floor; roots burst up around her, close over her head, then crumble
      say: [["血鬼術", "Blood Demon Art"], ["根掴み", "Root Grab"]], dur: 1.5,
      tick: (t, k, g) => {
        const f = k.foe, up = ease(t, 0, 0.25), down = ease(t, 0.25, 0.12), home = ease(t, 1.0, 0.45);
        f.lean = 0.42 * (down - home);
        f.armR = -1.1 * up + 1.45 * down - 0.35 * home;
        if (!k.made) {
          k.made = true;
          k.roots = [...Array(8)].map((_, i) => {
            const a = i / 8 * Math.PI * 2, at = (r, y, turn) => new g.THREE.Vector3(Math.cos(a + turn) * r, y, Math.sin(a + turn) * r);
            const curve = new g.THREE.CatmullRomCurve3([at(0.75, -0.1, 0), at(0.9, 0.5, 0.2), at(0.7, 1.15, 0.5), at(0.15, 1.75, 0.9)]);
            const m = new g.THREE.Mesh(new g.THREE.TubeGeometry(curve, 20, i % 2 ? 0.06 : 0.085, 6), new g.THREE.MeshStandardMaterial({ color: i % 2 ? "#cdb58a" : "#8a6a48" }));
            m.position.copy(g.pos);
            g.scene.add(m); g.temp.push(m);
            return m;
          });
        }
        const grown = ease(t, 0.38, 0.4), gone = ease(t, 1.1, 0.35);
        k.roots.forEach((m) => {
          m.geometry.setDrawRange(0, Math.floor(20 * grown) * 36);  // 36 indices for each of the 20 segments
          if (k.hit && !g.F.guard) m.position.copy(g.pos);  // they hold her while she is knocked back; a dodge leaves them empty
          m.scale.set(1, 1 - gone, 1);
        });
        if (t >= 0.37 && !k.stab) {
          k.stab = true;
          dust(g, g.pos);
        }
        if (t < 0.8 || k.hit) return;
        k.hit = true;
        g.hurt(k);
      },
    },
  },

  // The front sways, the small legs wriggle in turn, and the claws knead the air; an attack adds its lean and its arm swing.
  animate(f, t) {
    f.rig ??= Object.fromEntries(["body", "armL", "armR", "legsL", "legsR"].map((n) => [n, f.obj.getObjectByName(n)]));
    const { body, armL, armR, legsL, legsR } = f.rig;
    body.rotation.x = (f.lean ?? 0) + Math.sin(t * 1.2) * 0.03;
    body.rotation.z = Math.sin(t * 0.8) * 0.05;
    armL.rotation.x = (f.armL ?? 0) + Math.sin(t * 2) * 0.08;
    armR.rotation.x = (f.armR ?? 0) - Math.sin(t * 2) * 0.08;
    legsL.rotation.x = Math.sin(t * 6) * 0.12;
    legsR.rotation.x = -legsL.rotation.x;
  },
};

/** A smooth 0 → 1 that starts at `from` and takes `span` seconds. ex: ease(0.475, 0.3, 0.35) → 0.5 */
function ease(t, from, span) { const u = Math.min(1, Math.max(0, (t - from) / span)); return u * u * (3 - 2 * u); }

/** Red clay dust bursts out along the ground. Args: g: the art tools. at: where. ex: her feet, a Vector3 */
function dust(g, at) {
  for (let i = 0; i < 20; i++) {
    g.spawn(at.clone().setY(at.y + 0.2), i % 2 ? "#d08a5c" : "#a8492f", 0.7, 1.4, new g.THREE.Vector3(Math.random() - 0.5, Math.random() * 0.4, Math.random() - 0.5).multiplyScalar(6));
  }
}
