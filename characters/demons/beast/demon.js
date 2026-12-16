/**
 * Beast Demon: a tiger with an elephant's trunk and a crocodile's tail sewn on; the zookeeper who cages people.
 *
 * Chapter 3, the Zoo; story/OUTLINE.md → "Zoo: the Beast Demon". Its design sheet is design.md.
 * The model is beast.json (made by build.py). Placement and J's answers are the story script's job, not this file's.
 *
 * Called from: the story runtime (worlds/engine/story.js, fight.js) → characters/demons/index.js → this file
 */
export default {
  id: "beast",
  name: "Beast Demon",
  model: new URL("./beast.json", import.meta.url).href,
  radius: 1.4,      // its chest and head: the fight opens at 2.6 m
  view: 8.5,        // wider than 7.5, because it is long
  headR: 0.54,      // from build.py's check()
  speed: 3.5,       // the outline never makes it rush; here in case a script does
  tag: "#2f2320",   // the dark stripes
  rounds: [7, 7],   // OUTLINE "Fights": 7 hits
  arts: ["pounce", "trunkSlam"],
  hello: "Welcome! Please do not feed the humans.",
  banter: ["Bad human! Sit!", "Feeding time!"],  // after hits 2 and 4; its other lines are in the story script, with J's answers

  newArts: {
    pounce: {  // it crouches, leaps at her in a high arc, lands in dust and walks back
      say: [["虎跳び", "Pounce"]], dur: 1.5,
      tick: (t, k, g) => {
        const f = k.foe, air = ease(t, 0.3, 0.35), home = ease(t, 0.9, 0.5), arc = air < 1 ? Math.sin(Math.PI * air) : 0;  // exactly 0 on landing, so animate lets the legs walk again
        f.off.copy(k.dir).multiplyScalar(k.reach * (air - home) - 0.35 * (ease(t, 0, 0.25) - air)).y = arc * 1.3;  // a step back, then the leap
        f.pitch = -0.35 * Math.sin(2 * Math.PI * air);  // nose up on the way up, down on the way down
        f.leap = arc;
        g.animLegs(f.legs, t * 20, home > 0 && home < 1 ? 0.5 : 0);
        if (t < 0.65 || k.hit) return;
        k.hit = true;
        dust(g, g.pos);
        g.hurt(k);
      },
    },
    trunkSlam: {  // it rears up with the trunk high, then slams it down in front of her; a dust ring rolls out
      say: [["象鼻打ち", "Trunk Slam"]], dur: 1.5,
      tick: (t, k, g) => {
        const f = k.foe, up = ease(t, 0, 0.45), down = ease(t, 0.55, 0.15), home = ease(t, 0.95, 0.5);
        f.off.copy(k.dir).multiplyScalar(Math.min(0.5, k.reach) * (up - home));
        f.pitch = -0.3 * up + 0.42 * down - 0.12 * home;
        f.trunk = -2.2 * up + 1.5 * down + 0.7 * home;  // up over its head, down to point at her, back to hanging
        if (t >= 0.7 && !k.hit) {
          k.hit = true;
          k.ring = new g.THREE.Mesh(new g.THREE.TorusGeometry(1, 0.12, 8, 40), new g.THREE.MeshBasicMaterial({ color: "#d8c49a", transparent: true, depthWrite: false }));
          k.ring.rotation.x = Math.PI / 2; k.ring.position.copy(g.pos).y += 0.1;
          g.scene.add(k.ring); g.temp.push(k.ring);
          dust(g, g.pos);
          g.hurt(k);
          g.S.shake = 0.5;  // after hurt(), which sets a smaller shake
        }
        if (k.ring) {
          const u = Math.min(1, (t - 0.7) / 0.6);
          k.ring.scale.setScalar(0.4 + u * 2.2); k.ring.material.opacity = 0.8 * (1 - u);
        }
      },
    },
  },

  // The tail sweeps, the trunk and the keys swing, and the back legs follow the front ones.
  animate(f, t) {
    if (!f.rig) {
      f.rig = Object.fromEntries(["legL", "legR", "backL", "backR", "tail", "trunk", "keys"].map((n) => [n, f.obj.getObjectByName(n)]));
      f.obj.rotation.order = "YXZ";  // turn toward her first, then pitch
    }
    const { legL, legR, backL, backR, tail, trunk, keys } = f.rig, pitch = f.pitch ?? 0, leap = f.leap ?? 0;
    f.obj.rotation.x = pitch;
    f.obj.position.y += Math.abs(Math.sin(pitch)) * 0.8;  // it tips over its lowest paws, 0.8 m from the middle, so none sink
    if (leap) legL.rotation.x = legR.rotation.x = -leap;  // front paws reach for her
    backL.rotation.x = leap || legR.rotation.x; backR.rotation.x = leap || legL.rotation.x;  // a trot, or stretched out behind
    tail.rotation.y = Math.sin(t * 1.4) * 0.25;
    trunk.rotation.x = (f.trunk ?? 0) + Math.sin(t * 1.1) * 0.06;
    trunk.rotation.z = Math.sin(t * 0.8) * 0.12;
    keys.rotation.z = Math.sin(t * 2.6) * 0.15;
  },
};

/** A smooth 0 → 1 that starts at `from` and takes `span` seconds. ex: ease(0.475, 0.3, 0.35) → 0.5 */
function ease(t, from, span) { const u = Math.min(1, Math.max(0, (t - from) / span)); return u * u * (3 - 2 * u); }

/** Zoo dust bursts out along the ground. Args: g: the art tools. at: where. ex: her feet, a Vector3 */
function dust(g, at) {
  for (let i = 0; i < 20; i++) {
    g.spawn(at.clone().setY(at.y + 0.2), i % 2 ? "#d8c49a" : "#a8895c", 0.7, 1.4, new g.THREE.Vector3(Math.random() - 0.5, Math.random() * 0.4, Math.random() - 0.5).multiplyScalar(6));
  }
}
