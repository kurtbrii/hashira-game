# Arts and animation

How a demon moves and attacks. Most motion is the engine's (the POC code, ported by `implement-story` into `worlds/engine/fight.js` and `story.js`). A demon only adds what its own look needs: new attacks in `newArts`, and small extras in `animate`.

## Contents
1. Who moves what
2. The five motions
3. Writing a new art
4. Art recipes
5. `animate`
6. Story mechanics: who owns what

## 1. Who moves what

| motion | done by | where in the POC (`school/game/index.html`) |
|--------|---------|---------------------------------------------|
| idle bob (4 cm), turn to face her within 6 m | engine | the `foes.forEach` loop |
| leg swing while it walks or rushes | engine, from `legL` / `legR` | `animLegs(legs, t * 10, 0.6)` |
| lunge forward and back | engine art `lunge` | `ARTS.lunge`, moves `foe.off` |
| shake when hit (0.6 s) | engine | `impact` sets `foe.shake` |
| head off, arc, bounce at `headR` | engine | `impact`, `tickFinal` |
| body and head fade to ash (1.5 s) | engine | `tickFinal` |
| new attacks | `demon.js` `newArts` | runs inside `bloodArt` like `ARTS` |
| idle extras, a flinch, a walk with no legs | `demon.js` `animate` | runs once a frame in the foe loop (try-in-poc's patch) |

## 2. The five motions

- **Idle.** Free from the engine. Add one extra in `animate` that fits the look: chalk dust drifting from fingers, a cloak swaying, eyes pulsing, steam from food. One extra is enough.
- **Walk.** The engine swings `legL` and `legR`. A demon with no legs shows its walk in `animate`: compare `f.pos` with its value last frame and, while it changes, sway the tail or wave the roots.
- **Attack.** One entry per attack in `arts`. Reuse a POC art when the outline's attack is the same thing: `lunge` (a body rush), `sickles` (thrown blades), `thorns` (spikes from the ground, the Supertree's "Blood Thorns (from the POC)"), `mist` (a cloud; only a thrust hits after it). Otherwise write a new art.
- **Hit.** Free: the engine shakes the model for 0.6 s. An extra flinch goes in `animate`: `if (f.shake > 0)` tilt the head back a little.
- **Death.** Free: the head flies, bounces and fades with the body. The model makes it work: everything above the neck is in `head`, and `headR` in `demon.js` comes from `check()`. The last words (`bye`) show after the ash.

## 3. Writing a new art

```js
newArts: {
  needles: {
    say: [["血鬼術", "Blood Demon Art"], ["白墨針", "Chalk Needles"]],  // banner: one phrase every 0.35 s
    dur: 1.3,                                                          // seconds, real time
    tick: (t, k, g) => { /* draw at time t; call g.hurt(k) once */ },
  },
},
```

- `say`: `[kanji, English]` pairs. A blood art starts with `["血鬼術", "Blood Demon Art"]`, then its own name. A plain physical attack has one pair, like the POC `lunge`: `[["爪撃", "Clawing Lunge"]]`. The English name is the outline's name as written.
- `dur`: 1.2–1.8 s. The banner needs 0.35 s a phrase, and the player must see the attack land.
- `tick(t, k, g)`: runs every frame from `t = 0` to `dur`.
  - `k = { foe, dir, reach, hit, made }`. `dir` points from the demon to her. `reach` is how far a lunge goes (the distance minus the demon's `radius`). Use `k.made` to build meshes once and `k.hit` to land once. You may add your own keys (`k.objs`).
  - `g = { THREE, scene, temp, GEO, F, S, pos, hero, foes, spawn, hurt, bubble, say, ground, animLegs, flash, blind }`. `pos` is her position. `ground(x, z)` is the floor height or `null`.
  - Push every mesh you add to `g.temp`. The engine removes them when the art ends.
  - Call `g.hurt(k)` exactly once, at the moment it lands (0.35–1.0 s in). `hurt` knocks her back and shakes the camera, or shows "Dodged!" if her last form had `guard`.
  - `g.blind(seconds, done)` is the shared blind from the story runtime (implement-story). Use it for anything that whitens her view: Chalk Dust, a flash. Do not write another white overlay. Skip it when she dodged: `if (!g.F.guard) g.blind(0.8);` before `g.hurt(k)`.
  - `g.S.shake = 0.5` shakes the camera for half a second.
- The demon may not win. No art ends the fight, takes a form away or changes `F.round`.

## 4. Art recipes

Copy the POC art that is closest, then change it. All of these follow `ARTS` in the POC.

| outline attack | recipe | POC model |
|----------------|--------|-----------|
| throws things (Chalk Needles) | 3–6 small meshes fly from the demon's hand height to her chest in a fan that closes; `lookAt` her so they point at her | `sickles` |
| cloud that blinds (Chalk Dust) | `g.spawn` puffs that roll from the demon to her, then `g.blind` | `mist` |
| shockwave (Screech, Neon Burst) | 2–3 flat `TorusGeometry` rings that grow along the floor from the demon to her and fade; camera shake | new |
| jet or beam (Water Spout, Laser Sweep) | a thin `CylinderGeometry` from the mouth or eyes to her, growing in length, with particles at the tip; a sweep turns it across her | new |
| body rush (Scale Lunge) | a new art with its own `say`; copy the POC `ARTS.lunge` tick into it (`k.foe.off`, `k.reach`, `g.animLegs`) | `lunge` |
| whip (Vine Whip) | a `CatmullRomCurve3` tube from the demon to her, drawn in with `setDrawRange`, like her slash tubes | `playTechnique` tubes |
| spikes from the ground | `thorns` as it is | `thorns` |

## 5. `animate`

```js
animate(f, t, dt, g) { ... }
```

- Runs every frame while the demon is alive, also during the fight. `f = { obj, pos, off, legs, head, shake, alive, ... }` plus every field of `demon.js`. `t` is game seconds; `dt` is the frame's game time (slow during her cinematic).
- The engine has already set `f.obj.position` this frame (bob and lunge). Add to it; do not replace it.
- **Leave the head alone once it flies:** only touch `f.head` while `f.head.parent === f.obj`.
- **Materials are shared.** Every copy of a demon shares its materials. To change one copy's glow, clone the material once: `m.material = m.material.clone()`.
- Keep it cheap: no new geometry each frame. Use `g.spawn` for particles; the engine removes them.

## 6. Story mechanics: who owns what

The story script (`implement-story`) places demons and decides what happens. This skill gives each demon the data and the parts those mechanics need.

| story element | this skill (`demon.js`, model) | the story script |
|---------------|--------------------------------|------------------|
| demons that run at J | `speed`; legs, or a walk in `animate` | foe `rush: true` |
| one-splash minis | `rounds: [1, 1]`; one body only, small budget | foe `count`, `rounds: [1, 1]` |
| a strong demon, more hits | `rounds` | may override `rounds` |
| first line, banter, last words | `hello`, `banter`, `bye` | does not repeat them |
| blinding attack (Chalk Dust) | the art calls `g.blind` | the runtime provides `blind` |
| Shutter Demon flees in a country fight | the model and its arts; a `head` is still required | foe `flees: true` |
| one memory photo falls per fight | the photo cloak (plain cards, never real photos) | foe `drops: "story/photos/<country>-<place>.<ext>"` |
| the flash | `eye3` in the head; a fight art may glow it, then `g.blind` | step `{ "flash": seconds }` |
| the final fight in Taiwan | high `rounds` | foe `boss: true`, `cutscene`, `rounds` |
| demons pour in, too many to fight | the demons used in the crowd exist | foe `count`, `rush`, `fight: false` |
