---
name: world-create
description: Build a new, complete, playable world for the Hashira game from a real place — real scale (1 unit = 1 m), every building from the satellite view, walkable with route finding, door rings, and the place's heart landmark modelled from photos. Use this whenever the user wants a new world, map, level, chapter location or "place" in the game, gives a Google Maps link, address, satellite or Street View screenshot, or says things like "make the park world", "add our church as a world", "build chapter 2's place", or "/world-create". Not for making an existing world prettier — that is world-add-details.
---

# world-create

Build a real place as a playable world on the shared engine in `worlds/engine/`. The reference result is `worlds/scihigh/`: read its `layout.json`, `landmarks.js` and `index.html` before you start, because every new world follows the same shape.

**The bar.** This is the actual world, not a sketch. Every structure visible on the satellite view is there, at its real size and position, with the right floors, colours and roofs. She can walk everywhere a person could, routes go around buildings, and every door is reachable. It may be plain-looking: `world-add-details` does the art pass afterwards. Plain is fine; missing, misplaced or unreachable is not.

## What you produce

```
worlds/<slug>/
  index.html        page shell + runWorld(...)            (from assets/index.template.html)
  layout.json       the whole place as data, in metres     (schema: references/layout-schema.md)
  landmarks.js      hand-made builders for the heart spot  (only if the place has one; see references/landmark-builders.md)
  reference/        every satellite, Street View and photo you used
```

Plus one line in `README.md`, and a memory note if the user told you why the place matters.

Do not touch `school/` (the POC) or `characters/`. Change `worlds/engine/` only when a new building kind is generic enough that other worlds will reuse it (a chapel, a stage, a pavilion); a one-off belongs in the world's `landmarks.js`.

## Repo rules that apply

- The user's CLAUDE.md requires a **task brief before any code** and caller-first, one-function-per-step building. The brief for a world covers: the place, the frame (size, axes, origin), the building inventory, the heart landmark, open questions. Wait for "go".
- Prose follows the user's plain-English style rules (short sentences, simple words).
- Never send the user's personal details to outside services. Searching the *place's* public name on Google Maps is fine; searching the user or their partner is not.

## Workflow

### 1. Read the story first

The world is a stage for the story. Before you measure anything, read this place's section in `story/OUTLINE.md` (and `story/WORLDS.md`). Write down:

- **Every circle** the story uses here (which building, which sub-world it opens, and the unlock order). Each one becomes a door ring.
- **Every fight**: where it happens, how many demons, and their size class (mini, normal, tall, boss). The Shutter Demon is about 5 m tall.
- **Every scene**: where dialogue or a cutscene plays, and who stands there (J, Brii, demons).

Then plan a clear **fight space** at each fight spot: flat, walkable ground with no solid thing inside it. Start from a radius of 6 m for mini and normal demons, 8 m for tall ones, and 10 m for a boss, and widen it if the camera framing looks cramped. These radii are starting guesses, not measured values. A real room is often too small for a fight (the Canteen was): when the real place and the fight space disagree, ask the user how to change the scenery. Never shrink the fight to fit.

If the place has no section in `OUTLINE.md` yet, stop and say so: the story comes first.

### 2. Intake

Ask only what the conversation and the story haven't answered:

1. **The place**: name and town, or a Maps link. A pasted Maps link often holds `@lat,lng` and a place id; use it.
2. **The heart spot**: the building or corner that matters most (where something happened). It gets a landmark builder and the most care. Ask for the user's own photos of it; Street View rarely shows the angle that matters.
3. **Doors**: which buildings should be enterable later (they get door rings). Default: every building a visitor would enter.
4. **The slug**: short folder name (`scihigh`, `rizal-park`). Lowercase, hyphens.

If the user gives Street View links, open them; they are usually the most recent imagery.

### 3. Research the place in Chrome

Read `references/measuring-from-maps.md` now; it has the exact URLs, the popup traps, and how to get a 960 × 960 px crop you can measure. In short:

1. Satellite view centred on the site, at an altitude where the whole site fits (about 200–400 m), then a closer one (about 130 m) for detail.
2. Save each useful view with `save_to_disk` and copy it into `worlds/<slug>/reference/` with a plain name (`satellite.png`, `streetview-gate.png`).
3. Read the scale bar to get pixels per metre. Write it down; every number in the layout depends on it.
4. Walk the perimeter in Street View for facades: floor count (count window rows; 3.2 m per floor), wall and roof colours, fence style, gate positions, signs.
5. Note the imagery date. Old satellite photos show buildings under construction or missing; Street View and the user's photos win when they disagree. Say which source you trusted.

### 4. Fix the frame

- **Axes**: turn the frame so the main buildings line up with x and z. Real campuses are rarely north-up; aligned boxes are simpler to build and to collide. The rotation formula is in the measuring reference.
- **+z faces the camera.** The isometric camera looks from +x, +z toward −x, −z. Put the main road and the front of the heart building on the +z side, so their facades face the player.
- **Origin** at the middle of the site.
- **Size** = the site plus a 25–30 m margin of streets, neighbours and fields on every side, rounded up to 10 m. Real scale, never squeezed to fit a square: SciHigh is 200 × 170. A map smaller than 140 × 140 m feels cramped; if the site is tiny, show more of its surroundings.

### 5. Write the inventory, then the layout

Before any JSON, write a table of every structure you measured:

| id | name | kind | centre x, z | w × d (m) | floors | wall / roof | door | source |
|----|------|------|-------------|-----------|--------|-------------|------|--------|

The table is your checklist against the satellite crop: tick each roof you can see. Then write `layout.json` following `references/layout-schema.md`, in this order: `size`, `grass`, `spawn`, `patches` (biggest first: site base, roads, sidewalks, paths, lawns), `buildings`, `fences`, `trees` and `treeRows`, `houses`.

Real-world sizes to sanity-check against:

| thing | size |
|-------|------|
| storey | 3.2 m (the engine's `FLOOR`) |
| classroom wing depth | 8–10 m (one row of rooms + corridor) |
| covered court | about 20 × 32 m, roof 8 m up |
| road lane / two-lane road | 3.5 m / 7–8 m |
| sidewalk | 1.5–3 m |
| gate opening | 4–8 m |
| fence | 2.2 m |
| tree | 4–6 m tall (`addTree` scale 1 ≈ 5 m) |
| house | 7–11 m wide, one storey |
| her | about 1.5 m |

### 6. Design for walking

The walk test is built from the same layout (`makeWalkable` in `worlds/engine/build.js`): every building except `kind: "court"`, every fence and every house is solid, padded by her 0.35 m radius.

- Split fences around every real gate, leaving a gap of at least 4 m.
- Leave real passages into courtyards. A closed ring of buildings is a sealed room: no route can enter it.
- Keep at least 1.5 m between solid things a person would walk between, because the padding eats 0.7 m.
- Put `spawn` just outside the main gate, on the sidewalk, with no tree on it.
- Put each `door` 1–2 m in front of the real entrance, on free ground, never on steps or inside the box.

### 7. Model the heart landmark

Read `references/landmark-builders.md`. Build the heart building in `worlds/<slug>/landmarks.js` from the user's photos: masses first, then roof and trim, then openings, then the entrance, then its own props. Give it a `kind` (e.g. `"amante"`) and register it in the page's `runWorld({ builders: { ... } })`. Other buildings use the plain `block` kind unless their real shape truly needs more.

### 8. Make the page

Copy `assets/index.template.html` to `worlds/<slug>/index.html` and fill the placeholders: the title, the HUD name, the loading line, the header comment, and the `builders` import (delete the import if there are no landmarks).

### 9. Verify

Serve the repo root (`python3 -m http.server <free port> --bind 127.0.0.1`; if the port is taken, pick another) and open `/worlds/<slug>/?test` in Chrome.

1. Run `assets/verify-world.js` with the javascript tool. It checks: spawn walkable, every building inside the map and solid, no solid buildings overlapping, every door walkable and reachable from spawn. Fix every FAIL before going on.
2. Take three screenshots with `save_to_disk`: the overview (set `window.__world.stage.view.user = 120`), the spawn view, and the heart landmark (move her there with `window.__world.mover.pos.set(x, 0, z)`). Compare the overview against the satellite crop, building by building.
3. Tap the heart building with a real click and confirm she walks around obstacles to its door, and the HUD names it.
4. Check the console for errors from the page (ignore errors from `chrome-extension://`).
5. For each fight spot from step 1, move her there and take a screenshot. Confirm the fight space is clear and reachable from spawn, and that the biggest demon there would fit in the frame.

### 10. Hand over

Report what was built, what was checked, and the risks. Include the screenshot paths. Name every estimate (positions from old imagery, guessed colours, hidden buildings). Add the README line. If the user said why the place matters, save a memory note, the way `scihigh-world.md` does.

## Pitfalls we already hit

- **The Maps pin is not the site.** The place pin can sit 50 m off; centre on the actual buildings.
- **Popups** ("Ask Maps", sign-in panels) cover the map. Dismiss them with their close or "Maybe later" button before measuring.
- **Scroll-to-zoom often does nothing** through the browser extension. Change the altitude in the URL instead (`…,130m/data=!3m1!1e3`), and use the `zoom` screenshot action to crop.
- **Old satellite imagery**: the SciHigh ring building was still a construction site. Trust newer Street View and the user's photos.
- **A roof tap lands behind the building** on the ground. The engine already sends taps on a building with a `door` to that door, so give important buildings a door.
- **Trees on the spawn or the gate path**: a `treeRows` step can land a trunk right on them. Shift the row start.
- **Door markers on steps**: put them at the foot of the steps.
- **A wall between courtyard and outside with no gap** makes doors unreachable; the verify script catches it.
