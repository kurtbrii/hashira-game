# The story runtime (first run only)

The worlds in `worlds/` can only walk. Talk, fights and cutscenes live only in the POC (`school/game/index.html`). Before the first chapter, port them into the shared engine so every world gets them. Do this once, as its own task with its own brief. Skip this file when `worlds/engine/story.js` exists.

**Copy, do not import.** Read the POC and copy the code into the new files. Never edit `school/` and never import from it. Loading its model files by URL is fine (`characters/hero.js` already does it for her).

## New files

| file | holds |
|------|-------|
| `worlds/engine/story.js` | `startStory(url, world)`: loads the script, `chapter.json`, `game.json` and the demon data; progress; triggers; the `STEPS` table; talk box; bubble; circles; Brii; photos; blind; dark; the per-frame `update` |
| `worlds/engine/fight.js` | the fight: `F`, menu, picks, blood arts, the technique cinematic, the boss climax |
| `worlds/engine/story.css` | the POC's style blocks for `#talk`, `#banner`, `#bannerEn`, `#flash`, `#memcard`, `#shout`, `#fight`, `#moves`, `.move`, `#memo`, `.card`, `.lb`, plus `#blind` and the photo card |
| `story/game.json` | names and forms (`script-schema.md`) |

`story.js` adds its own DOM (the POC's talk box, banners, cards) to the page on start, so world pages need no new HTML. It adds the Google fonts the POC uses (Shojumaru, Yuji Syuku).

## What moves where

| POC (`school/game/index.html`) | new home | change |
|---|---|---|
| `#talk`, `show`, `advance`, `say`, `NAMES`, `talking` | `story.js` | names from `game.json` + foe names; `#who.j` / `#who.k` take the POC `hero` / `me` colours; a tap on the canvas **or** the talk box advances |
| `playScene`, `SCENE`, `endScene` | `story.js` `runSteps`, `STEPS` | one list for dialogue and cutscene; a line is `{ who, text }`; NEW steps are new `STEPS` entries |
| `run`, `act`, `stopAct` | `story.js` | ticked from the engine loop through `story.update(rdt)` |
| `bubble`, `placeBubble` | `story.js` | |
| `CONFIG.foes`, `makeFoe`, the foe loop (`d < 2.2 && armed`) | `story.js` | bodies and data from `characters/demons/index.js`, whose shape is `export default { <slug>: demon }` (load each `model` with `GLTFLoader().parseAsync`, as `loadHero` does); 2.2 becomes `radius + 1.2` (plus 1.2 more for a group foe, whose bodies stand on a 1.2 m circle); the re-arm check `d > 3.5` becomes `d > radius + 2.5`; add `hidden`, `rush`, `count`, `fight`; run each demon's `animate(f, t, dt, g)` while alive; `#who.<id>` takes its `tag` colour |
| `F`, `startFight`, `bossFight`, `menu`, `pick`, `afterHit`, `winFight`, `hits`, `moveList` | `fight.js` | moves = unlocked forms; `flees` / `drops`; no exit, she cannot lose |
| test panel (`#panel`, `autoPick`) | `fight.js` | only with `?test`; `__story.auto = true` turns on auto-pick for tests |
| `bloodArt`, `demonTurn`, `ARTS`, `hurt`, `CONFIG.bloodArts` | `fight.js` | keep the POC four as the base table; add each demon's `newArts` the way `characters-create-demon`'s `assets/try-in-poc.py` does (its `REGISTER` patch): `ARTS[id] = { dur, tick: (t, k) => a.tick(t, k, g) }`, with the same helpers object `g`, plus `g.blind` |
| `playTechnique`, `SHAPES`, `STYLE`, `coil`, `along`, `across`, `impact`, `tickTech`, `tickFinal`, `ghost`, `bannerAt`, `bannerOff` | `fight.js` | `pos` → `mover.pos`; `ground(x, z)` → `walkable(x, z) ? heightAt(x, z) : null`; `me` → Brii. Replace the POC's fixed sizes with the demon's own, as `characters-create-demon`'s `assets/try-in-poc.py` `PATCHES` do: the fight zoom `V.override = 7.5` → `foe.view`; the strike close-up `V.override = 6` → `0.8 × foe.view`; the head rest `+ 0.25` in `tickFinal` → `foe.headR`; a lunge's `reach` stops at `foe.radius`, not 1.0 m |
| `climax`, `CONFIG.cutscene`, `CONFIG.finalForm` | `fight.js` | cutscene from the foe's `cutscene`; final form from `game.json` |
| `spawn`, `tickFx`, `rnd`, `animLegs`, `step` | `fight.js` (export the ones `story.js` needs) | |
| `finish`, `#end` | `story.js` `STEPS.end` | text from the step |
| `S.ts` (slow motion), `S.shake`, `S.kneel`, `S.cam`, `S.lift` | `story.js` state | read by the engine loop (below) |

## Engine hooks (the only engine changes)

Keep them small. Each is one call or one check.

1. **`world.js` `runWorld`.** Take a `story` option (a URL relative to the page). After the mover exists: `const story = await startStory(new URL(opts.story, location.href), { stage, mover, grid, findPath, layout, doors, walkable, heightAt })`. Pass `story` to `startLoop`. Without the option, pass a no-op story, so worlds without story behave as now.
2. **`play.js` tap.** In `runWorld`'s `onTap`, call `story.tap()` first. When it returns true (a line, a photo or a menu took the tap), do not walk.
3. **`play.js` `startLoop`.** Each frame: `const dt = rdt * story.timeScale`; skip `mover.update` while `story.busy` (talk, fight, scene); call `story.update(rdt, dt)`; let `story.camera()` return `{ focus, zoom }` or `null`, and use it in `followCamera` the way the POC used `focus` and `V.override`. Apply `story.shake` to the camera centre like the POC.
4. **Doors.** No engine change. Story hides circles by setting `ring.visible` and `enter` on the `doors` entries (see `mechanics.md`). The Exit ring is the entry named `"Exit"`; hide it until every beat of the script is done.
5. **`?test`.** Expose `window.__story = { ready, state, busy, progress, forms, foes, k, auto, tap }`. `state` is one of `"walk"`, `"talk"`, `"fight"`, `"scene"`, `"photo"`, `"end"`. Each foe has at least `id`, `pos`, `alive` (false while hidden) and `fight`. `assets/test-story.py` reads exactly these.

## Scale check

The POC island and the worlds both use her model at 0.85 and the same camera angle, so fights look the same. The fight zoom is the demon's `view` (the POC's `V.override = 7.5`), and the strike close-up is 0.8 × `view` (the POC's 6). Never keep the POC's fixed numbers: they fit only a 1.5 m demon, and they crop a 5 m boss. The worlds' default zoom is 26 instead of 15: after a fight, ease back to `view.user`, as the POC does.

## Done when (runtime task)

- `worlds/scihigh/?test` still walks and opens doors exactly as before when the page has no `story` option.
- A throwaway chapter `story/chapters/00-test/` (a `chapter.json` and a `scihigh.json` with two lines, one foe and one `on: { win }` beat) plays through `test-story.py scihigh` with PASS. Delete the folder after.
- Nothing in `school/` changed: run `shasum school/game/*` before you start and after you finish, and compare.
