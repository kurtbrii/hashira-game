/**
 * Shutter Demon: the main villain. A 5 m ash-gray demon in a cloak of stolen photos that steals Brii.
 *
 * It flees after a short fight at the end of each country and fights J for real in Taiwan.
 * story/OUTLINE.md → "The Shutter Demon (look, for the image later)" and "Singapore" → "End". Sheet: design.md.
 * The model is shutter.json (made by build.py). Placement, flee, photo drop and the final fight's hits are the
 * story script's job (foe keys flees, drops, rounds), not this file's.
 *
 * Called from: the story runtime (worlds/engine/story.js, fight.js) → characters/demons/index.js → this file
 *   (until that runtime exists: .claude/skills/characters-create-demon/assets/try-in-poc.py, in a patched copy of the POC page)
 */
export default {
  id: "shutter",
  name: "Shutter Demon",
  model: new URL("./shutter.json", import.meta.url).href,
  radius: 1.6,                    // boss class; the POC's fixed slash and dragon distances allow 1.6 at most
  view: 13,                       // fight camera frustum height in metres: the 5 m demon and its horns stay in frame
  headR: 0.69,                    // from build.py check()
  speed: 3.5,                     // the outline never makes it rush; kept for the story script
  tag: "#55514f",                 // ash_dk
  rounds: [2, 2],                 // a country fight; the Taiwan story script sets its own 12
  arts: ["lunge", "flash"],       // POC Clawing Lunge (its long claws) and the third-eye flash
  hello: "What a sweet moment. Let me keep it.",
  banter: ["Careful! You'll ruin my collection!"],  // after hit 1, in hit order
  bye: "Keep that one. I have more.",

  newArts: {
    flash: {  // the demon flash: the third eye glows white and grows, then her view goes white
      say: [["血鬼術", "Blood Demon Art"], ["鬼閃光", "Demon Flash"]],
      dur: 1.6,
      tick: (t, k, g) => {
        if (!k.made) {
          k.made = true;
          k.eye = k.foe.obj.getObjectByName("eye3");
          k.lit = new g.THREE.MeshBasicMaterial({ color: "#ffffff" });  // one lit material: the shared ones stay as they are
          k.meshes = [];
          k.eye.traverse((m) => { if (m.isMesh) k.meshes.push([m, m.material]); });
        }
        const on = t < 1.0;  // it glows until just after the flash, while her view is still white
        k.eye.scale.setScalar(on ? 1 + 0.8 * Math.min(1, t / 0.7) : 1);
        k.meshes.forEach(([m, own]) => { m.material = on ? k.lit : own; });
        if (t >= 0.7 && !k.hit) { k.hit = true; if (!g.F.guard) g.blind(0.9); g.hurt(k); }
      },
    },
  },
  // The photo cloak flaps in the wind: two slow swings around the shoulders, so it never looks like a loop.
  animate(f, t) {
    f.cloak ??= f.obj.getObjectByName("cloak");
    f.cloak.rotation.x = Math.sin(t * 1.6) * 0.05 + Math.sin(t * 4.1) * 0.015;
  },
};
