/**
 * {{NAME}}: {{ONE_LINE: what it is and where J meets it}}.
 *
 * {{WHY: which chapter and place; story/OUTLINE.md → {{SECTION}}. Its design sheet is design.md next to this file.}}
 * The model is {{SLUG}}.json (made by build.py). Placement (where, how many, rush, hidden) is the story
 * script's job, not this file's.
 *
 * Called from: the story runtime (worlds/engine/story.js, fight.js) → characters/demons/index.js → this file
 *   (until that runtime exists: .claude/skills/characters-create-demon/assets/try-in-poc.py, in a patched copy of the POC page)
 */
export default {
  id: "{{SLUG}}",                 // = the folder name; a story script's foe `demon` names it
  name: "{{NAME}}",               // shown on the fight bar and the talk box tag
  model: new URL("./{{SLUG}}.json", import.meta.url).href,  // built in metres, shown at scale 1
  radius: {{METRES}},             // body radius on the ground: the fight opens at radius + 1.2 m (POC: 1)
  view: {{METRES}},               // fight camera: frustum height in metres (POC: 7.5); the strike uses 0.8 ×
  headR: {{METRES}},              // head radius: the cut-off head bounces at this height (POC: 0.25)
  speed: {{M_PER_S}},             // run speed when the story makes it rush at her (her walk is 5 m/s)
  tag: "{{#hex}}",                // talk box name tag colour: the body's darkest main colour
  rounds: [{{MIN}}, {{MAX}}],     // hits before the head falls; a story script may override it
  arts: [{{"lunge", "newArtId"}}],  // attacks it picks from, at random: POC ids or ids in newArts
  hello: "{{OUTLINE: its first line, word for word}}",
  banter: [{{OUTLINE: banter lines, word for word}}],
  bye: "{{OUTLINE: its last words after death, or delete this key}}",

  // New attacks. say = the banner, [kanji, English] pairs revealed one at a time (blood arts start with
  // ["血鬼術", "Blood Demon Art"]). tick(t, k, g) runs every frame for dur seconds; call g.hurt(k) once when it lands.
  // k = { foe, dir (demon → her), reach, hit, made }. g = { THREE, scene, temp, GEO, F, S, pos, hero, foes, spawn,
  // hurt, bubble, say, ground, animLegs, flash, blind(seconds, done) }. Push every mesh you add to g.temp.
  newArts: {
    // TODO: (one entry per new attack in the design sheet) newArts
  },

  // Optional: per-frame extras while it is alive (cloak sway, eye glow, idle twitch). Delete if not needed.
  // f = the live foe ({ obj, pos, off, legs, head, shake, alive }), t = game seconds, dt = frame seconds, g = helpers.
  animate(f, t, dt, g) {
    // TODO: (idle extras from the design sheet) animate
  },
};
