/**
 * Leftover Demon: a mini demon made of old canteen food, with a food tray stuck to its back. 15 run at J in the Canteen.
 *
 * Chapter 1, Canteen; story/OUTLINE.md → "Canteen" and "The Leftover Demons". Its design sheet is design.md next to this file.
 * The model is leftover.json (made by build.py). Placement (where, how many, rush) is the story script's job, not this file's.
 *
 * Called from: the story runtime (worlds/engine/story.js, fight.js) → characters/demons/index.js → this file
 *   (until that runtime exists: .claude/skills/characters-create-demon/assets/try-in-poc.py, in a patched copy of the POC page)
 */
export default {
  id: "leftover",
  name: "Leftover Demon",
  model: new URL("./leftover.json", import.meta.url).href,
  radius: 0.5,       // mini class: the fight opens at 1.7 m
  view: 7.5,         // POC fight camera
  headR: 0.21,       // from build.py check()
  speed: 3.5,        // rush speed; her walk is 5 m/s
  tag: "#7a5530",    // old gravy brown, its main colour
  rounds: [1, 1],    // one splash kills all 15
  arts: ["lunge"],   // the outline gives no attack; they only run at her
  hello: "Fresh snacks... and they came to US!",
  banter: ["Recess is over!"],

  // Idle chomp: the head tilts back and snaps shut, like a hungry mouth. f.pos.x shifts each copy's beat, so 15 do not chew in step.
  animate(f, t) {
    if (f.head.parent === f.obj) f.head.rotation.x = -0.18 * Math.max(0, Math.sin(t * 7 + f.pos.x * 3));
  },
};
