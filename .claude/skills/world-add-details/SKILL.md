---
name: world-add-details
description: Art pass that turns a plain Hashira world into a finished, cozy, playable-looking diorama like the POC island in school/ — colour palette and value hierarchy, soft ink outlines, a stone island edge on water, drifting clouds and haze, and real-scale props (lamps, benches, planters, flowers, bins, bike racks, signs, ground detail) placed with intent around a focal point. Use this whenever the user says a world looks bland, empty, flat, unfinished, "needs details", "needs more colour", "make it pretty", "make it look like the POC", "add props/clouds/outlines", or "/world-add-details", or right after world-create when they want it polished. Not for building a new place from maps — that is world-create.
---

# world-add-details

Dress a world built by `world-create` so it looks designed, not generated. The target look is the POC island (`school/game/index.html`, built by `school/build_school.py` and `school/export_world.py`): warm low-poly diorama, a stone-edged island floating on teal water, soft clouds, cozy props, and one clear focal point. Read those files for the reference shapes and colours; **never edit `school/`**.

The world must stay the real place at real scale. You are adding what a designer adds to a faithful model: colour discipline, readability, and life. You are not moving buildings or changing the layout's walls.

## What "done" looks like

At the default zoom, a screenshot of any part of the world should pass the five-second test: someone who has never seen it can say where they are, where the important building is, where they can walk, and that it feels like a place people use. In detail:

1. **Focal point**: the heart landmark has the strongest contrast and the densest detail. The eye lands on it first in the overview.
2. **Palette**: about 60 % calm base (ground, paths), 30 % secondary (buildings, foliage), 10 % accent (roofs, flowers, signs, flags). Every colour comes from the world palette sheet; nothing is a one-off.
3. **Value hierarchy**: walkable paths are lighter than grass; buildings separate from the ground by value, not just hue; the map edge and the far margins are quieter than the campus.
4. **Outlines**: soft dark warm lines on hard edges, so shapes read like a drawn illustration.
5. **Island and sky**: the world sits on a stone edge in teal water, with slow clouds and an edge haze, like the POC.
6. **Props with a reason**: every lamp lights a path, every bench faces something, every planter frames an entrance. Real metres.
7. **Ground with a story**: no plain one-colour ground area wider than about 15 m at zoom 26 unless it has a use (a field, a court, a plaza). Paths join every door to the walk network. Lawns, dirt and paving each have 2–3 shades.
8. **Margins finished, just quieter**: every building in view, including neighbour houses at the map edge, has a door, windows and something around it (a yard tree, a bush, a path to the road). Quiet means lower contrast and fewer props, never none.
9. **Still playable**: routes, door rings, tap targets and frame rate are as good as before.

## Repo rules that apply

- The user's CLAUDE.md requires a **task brief before any code** and caller-first, one-function-per-step building. The brief for an art pass covers: the audit findings, the palette sheet, the focal point, the prop plan with counts, engine changes, the performance budget. Wait for "go".
- Prose follows the user's plain-English style rules.
- Props never block walking. If she must not walk through something, it is a building or a fence in the layout. This keeps `makeWalkable` and the route grid unchanged.
- Determinism: use a position hash, never `Math.random()`, so reloads and before/after screenshots match: `const hash = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };`

## Where the code goes

| what | where | why |
|------|-------|-----|
| Outlines, island edge, water, clouds, haze, prop builders | `worlds/engine/details.js` (new on the first run, reused after) | every world gets them for free |
| Which props stand where, palette and atmosphere settings | the world's `layout.json`: `props`, `style` | data, not code; tweakable without touching JS |
| Prop kinds only one world has | that world's `landmarks.js`, passed in like builders | keeps the engine generic |

`worlds/engine/details.js` exists (built on the SciHigh pass), so a run is usually data only: `style`, `patches` and `props` in the world's `layout.json`. Read `references/outlines-and-atmosphere.md` for how it is wired, its performance numbers and the gotchas (hard-reload after editing engine JS: Chrome caches ES modules). Add engine code only for a new prop kind.

## Workflow

### 1. Audit (before anything changes)

Serve the repo root (`python3 -m http.server <free port> --bind 127.0.0.1`) and open `/worlds/<slug>/?test`. Take **before** screenshots with `save_to_disk` at three zooms and three places, nine in total:

| zoom (`window.__world.stage.view.user`) | what it shows |
|------|------|
| 12 | close-up: her scale, prop detail |
| 26 | the default play view |
| 120 | the overview: composition and focal point |

Places: the spawn, the heart landmark's door, and the busiest open area. Then add **four edge shots at zoom 26**, one per map side (north, south, east, west, 10 m inside the edge). The margins are where a pass most often stops; the first SciHigh pass left the neighbour houses as bare boxes because no audit shot showed them. Move her with `window.__world.mover.pos.set(x, 0, z)`; wait 2 s for the camera to settle. Record `renderer.info.render.calls` and `.triangles` from `window.__world.stage.renderer`.

Then go over the overview shot twice, with two fixed questions:

1. **Ground**: for each ground area (campus, lawns, outside grass, lots across the road), what is on it besides its colour? A plain area wider than about 15 m with no use is a finding.
2. **Buildings**: for each building, including every neighbour house, does it have a door, windows, and something around it? A bare box is a finding.

Then write the audit as a short list of findings, each tied to a principle. Example: "Overview: Amante doesn't stand out; its green matches the lawn (focal point, value)." "Default: the courtyard is 40 × 30 m of bare dirt (empty space with no use)." "Close: all trees are the same two greens (variety)."

### 2. Palette sheet

Read `references/palette.md`. Build the world's sheet: start from the POC palette, add the place's real colours from `reference/` photos (desaturated a little), and assign each colour a role (base, secondary, accent, outline, shadow tint). Check the 60-30-10 split and the value steps listed there. Put the sheet in the brief as a table. Changing an existing building's colours in `layout.json` is allowed when the photo supports it, or when the audit shows a value clash; say which.

### 3. Focal point and composition

- Name the focal point (the heart landmark from `world-create`).
- Within about 15 m of it: the richest props (flowers, lamps, a bench facing it, a flagpole or a sign), the warmest accent colours and the cleanest ground.
- Lead the eye to it: a path line of lamps or trees that points toward it, lighter paving on its approach.
- Calm the margins: neighbour houses and far roads get fewer props and lower contrast. Calm is not empty: each house still gets its door, windows, a yard item and a way in (see "Neighbour houses" in `references/props-catalog.md`).

### 4. Ground pass

Do the ground before the props: props on bare ground still look generated. Read "Ground detail" in `references/props-catalog.md`. In order:

1. **Path network**: a light path from every door ring to the main walk, and a lane to every row of neighbour houses (check `reference/satellite.png`: real places almost always have one).
2. **Break big areas**: split each plain area from the audit into uses: lawn, packed dirt, paving. Follow the satellite where it shows grass and dirt.
3. **Shades**: 2–3 shades per ground type, as patches: darker grass under tree groups and in building shade, worn yellower strips beside paths and roads.
4. **Texture**: list every ground colour in `style.ground` (grass, dirt, concrete, asphalt), so no large area is one flat colour up close.

All of this is `patches` data. Mind the patch order and height gotchas in `references/outlines-and-atmosphere.md`.

### 5. Prop plan

Read `references/props-catalog.md`. For each area (gate, main walk, courtyard, the focal area, the court, the edges) list the props, counts and spacing, using the placement rules there. Write it as a table in the brief: area, prop, count, spacing or positions, reason. Keep 2 m clear around every door ring and every gate gap so taps and routes stay obvious.

### 6. Atmosphere

Use `style` in `layout.json` (schema in `references/outlines-and-atmosphere.md`): island edge on, water colour, sky colour, cloud count, haze strength, outline colour and opacity. Default to the POC values; change them only for a reason (a night chapter, a beach).

### 7. Implement

Build it caller-first per the repo rules: engine pieces (first run), then `style`, then the ground pass (`patches`), then `props` area by area, starting with the focal area. After each area, reload and look at it at zoom 26. Fix before moving on: it is cheaper than a full redo at the end.

### 8. Verify

1. Take the thirteen **after** screenshots (nine plus the four edges) at the same zooms and places. Compare each pair against the audit findings: every finding is fixed or explained.
2. Run `.claude/skills/world-create/assets/verify-world.js` in the page: still 0 failures.
3. Tap the focal building with a real click: she routes to its door and the HUD names it.
4. Performance budget (from `renderer.info.render` at zoom 26 and 120):
   - draw calls ≤ 2× the before value and ≤ 150;
   - triangles ≤ 1.5 million;
   - load time (until "Click where she should walk") ≤ 1 s more than before;
   - smooth movement on the user's laptop (look at a dash: no stutter).
   If over budget: merge prop colours into existing palette colours (each new colour costs a mesh and its outline), lower icosahedron detail, or space props wider at the margins.
5. The page console shows no errors from the page (ignore `chrome-extension://`).

### 9. Hand over

Report the audit findings and what fixed each, the palette sheet, the prop counts, the before/after numbers (draw calls, triangles, load time), and the screenshot paths in pairs. Name what you did not check (phones, slow machines) and any estimate (colours guessed without a photo).

## Taste checks (read before you call it done)

- **Too busy beats too empty? No.** Empty space is fine when it has a use (a field, a court, a plaza for an event). Fill dead space, not every space.
- **Quiet is not empty.** A margin with bare boxes on flat grass reads as unfinished, not calm. Lower contrast and fewer props, but every house keeps its door, windows and yard.
- **Don't confetti.** Random scatter looks generated. Use rows, pairs, clusters of 3–5, and symmetry at entrances; break the rhythm on purpose, about every third item.
- **One accent per area.** A red bench, a yellow flower bed or a blue sign, not all three side by side.
- **Outlines are seasoning.** If lines dominate at the overview zoom, lower the opacity or fade them with zoom.
- **Scale tells the truth.** A bench is 1.5 m, a lamp 4 m, she is 1.5 m. A prop at the wrong scale breaks the real-place feeling faster than any colour.
- **The POC is the mood, not the map.** Match its warmth, edge stones, water and clouds; don't copy its buildings or layout into a real place.
