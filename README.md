# Catch Me, Hashira — source

## Folders
- `school/` — Blender scripts (run with Python + the `bpy` package: `pip install bpy`)
  - `build_school.py` — school island; renders a preview PNG (set EXPORT=1 to skip rendering)
  - `export_world.py` — school + garden island -> one mesh -> glTF
  - `build_cast.py` — hero, me, demon (legs and demon head are separate objects) -> glTF
  - `build_hero.py` — preview renders of her character only
- `school/game/` — the published game: `index.html` + model files (`world.json`, `hero.json`, `me.json`, `demon.json`)
- `worlds/scihigh/` — the real school (San Pablo City Science Integrated HS) at 1 unit = 1 m. Drawn in three.js from `layout.json` (edit that file to move or add buildings; walls and collisions both follow it). Serve the repo root and open `/worlds/scihigh/`. `reference/` holds the satellite, Street View and photo sources. `landmarks.js` draws the Amante building by hand.
- `worlds/scihigh-classrooms/` — inside the Classroom Wing (ground floor): corridor, 6 classrooms, comfort rooms, and climbable stairs up to a second-floor landing on the comfort-room roof (where the demon will wait). A typical PH school layout, guessed, fitted to the wing's 56 × 8 m footprint. Opens when she stops on the Classroom Wing door in SciHigh.
- `worlds/scihigh-canteen/` — inside the Canteen: serving counter with viands, kitchen strip, menu board, four long tables and an open middle floor for the Leftover Demons fight. A typical PH canteen, guessed, at 14 × 10 m (the real size is unknown; this is a guess, made big enough for the fight). Opens from the Canteen door in SciHigh.
- `worlds/scihigh-amante/` — inside the green Amante (JHS) building, ground floor: one long corridor (34 × 4.5 m), four classroom fronts (doors, signs, jalousie windows, bulletin boards), a double-height stair hall in the middle with a balcony, stairs and a drinking fountain. The boss stage of Chapter 1: room for a demon crowd at each end and the Shutter Demon in the hall (spots in its `index.html` header). A typical PH school layout, guessed; the hall is centred, not under the real left-side porch. Opens from the Amante door in SciHigh.
- `worlds/engine/` — shared by every world: `build.js` draws a `layout.json` and builds its walk test, `play.js` runs the camera, taps and frame loop, `world.js` has `runWorld({ builders })`, the one call each world page makes. `details.js` is the art pass: island edge, sea, clouds, haze, ink outlines and props, turned on by `style` and `props` in a world's `layout.json`. Doors: a building's `enter` opens an interior when she stops on its ring; an interior's `exit` leads back with `?at=<building id>`, which starts her at that door. A building with `top` is a floor she walks on (stairs, landings); `heightAt` lifts her to it.
- `worlds/engine/story.js`, `fight.js`, `story.css` — the story runtime, copied from the POC: a world page with `runWorld({ ..., story: "../../story/chapters/<NN>-<slug>/<world>.json" })` plays that script (talk, beats, circles in order, fights, new-skills card, hearts, polaroid photos, flash, dark, Brii). Progress per chapter lasts in `sessionStorage`; `?fresh` clears it, `?done=a/b` marks beats done, `?test` exposes `window.__story`. The four school worlds play chapter 1 (`story/chapters/01-school/`).
- `story/chapters/02-singapore/` — chapter 2. Gardens by the Bay (`/worlds/sg-gardens/`) and the Merlion (`/worlds/sg-merlion/`) play so far; the end of School opens the first, and a ring after its fight leads to the second.
- `worlds/sg-merlion/` — Merlion Park at night, real scale, from OpenStreetMap and the satellite view (`reference/`). The ground is `land` shapes with water around them. `landmarks.js` draws the Merlion with its water jet, the cub, the steps, the jetty hut, One Fullerton and Esplanade Drive. The ring at the jetty leads to Marina Bay once the Merfang falls.
- `worlds/sg-marina-bay/` — Marina Bay at night: the Event Plaza in front of Marina Bay Sands, from OpenStreetMap, the satellite view and Street View (`reference/`). Walk only: its story is not wired yet (story spots are in its `index.html` header). `landmarks.js` draws the towers (much smaller and closer than real), the mall, a long escalator she can walk up to a high terrace, the Rain Oculus and the Louis Vuitton and Apple pavilions.
- `.claude/skills/world-create/` — skill: build a new real place as a world from Google Maps, Street View and photos (real scale, every building, walkable, verified).
- `.claude/skills/world-add-details/` — skill: the art pass (palette, outlines, island edge, clouds, props) that makes a world look like the POC.
- `characters/` — shared by every world. `hero.js`: loads her and moves her along a route (Water Breathing dashes with spray on trips over 15 m, a walk for the rest). `path.js`: 1 m grid + A* route finding so she goes around buildings. Self-check: `node characters/path.check.mjs`.
- `characters/brii/` — Brii, J's partner, as a Hashira (blue open vest over J's uniform, sheathed sword, short hair), about 1.62 m. `build.py` (run with `uv run --python 3.11 --with bpy python characters/brii/build.py`) makes `brii.json` in real metres (show it at scale 1) with parts `body`, `head`, `legL`, `legR`, and `preview/` beside her. Replaces the POC's carried `me.json` for the story worlds.
- `characters/brii.js` — Brii follower: `loadBrii(scene)` and `makeBriiFollower(brii, { grid, findPath, heightAt, doors }, [x, z])` with `update(dt, herPos, herFacing)`, `follow()`, `fightStance(foePos)`, `gone()`, `tied([x, z])` and `pos`. He walks 1.5 m behind her at her walk speed, steps out of her way, keeps off door rings, waits 3 m back in fights. Wired in by `worlds/engine/story.js`.
- `characters/demons/` — the story's demons, one folder per slug (`leftover`, `chalk`, `shutter`): `build.py` (Blender, run with `uv run --python 3.11 --with bpy python characters/demons/<slug>/build.py`), the embedded model `<slug>.json`, `demon.js` (size, fight camera, rounds, lines, attacks) and `preview/`. `_kit.py` holds the shared Blender helpers; `index.js` lists every demon by slug. Made with `.claude/skills/characters-create-demon/`.
- `testsrv/` — headless browser tests (`test2.py` is the current one; needs `npm i three@0.170.0` and Playwright)

## Rebuilding models
1. `python3 school/export_world.py` and/or `python3 school/build_cast.py` (writes .gltf + .bin into school/game)
2. Embed each .bin into its .gltf and save as .json (the artifact host serves no .glb/.bin):
   see `embed.py`
3. Republish the changed files.

## Running the game locally
Serve `school/game/` with any static server, e.g. `python3 -m http.server` inside it, then open http://localhost:8000.
Story text, dialogue and the ending are in `CONFIG` at the top of the script in `index.html`.

## Fights (POC testing ground)
Two practice demons stand on the school island: Thorn (red, tall) and Mist (green, round). Walk up to one to start a turn-based fight. She cannot lose; after a random number of hits (`rounds`) the head falls off.
- `CONFIG.techniques`: her 15 forms (8 water, 7 fire). `shape` picks how the slash is drawn (`arc`, `wheel`, `weave`, `multi`, `spiral`, `thrust`, `ring`, `dragon`, `afterimage`; see `SHAPES`); `guard: true` also dodges the demon's next attack.
- `CONFIG.bloodArts` + `ARTS`: the demons' attacks (`lunge`, `sickles`, `thorns`, `mist`). After Crimson Mist only a thrust hits.
- `CONFIG.foes`: each demon's spot, rounds range, attacks, opening line and banter. The bodies are built in the page from simple shapes (`buildThorn`, `buildMist`), not in Blender.
- Test panel during a fight: Exchange blows (auto-fight), Fire unlocked, Blood art now, Last round, Exit fight.
- Names: buttons show only the move's short name (`name[1]`). The full title (breathing style → form → name) is revealed one phrase at a time in the cinematic banner (`bannerAt`). Keep it that way for every move.
- Final boss (POC): the garden demon. Its "Water Surface Slash" choice starts the fight (`CONFIG.boss`, 6–8 hits). At one hit left it knocks her down and `CONFIG.cutscene` plays (steps: `say`, `pose`, `card`, `shout`, `aura`; see `SCENE`). Then the only move is `CONFIG.finalForm`: Crimson Tide Breathing · Final Form · 9 Years of Love (two twisted dragons, water and fire). The boss turns to petals and the ending card shows.
