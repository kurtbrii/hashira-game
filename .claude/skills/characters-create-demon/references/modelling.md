# Modelling a demon in Blender

How to turn a design sheet into `<slug>.json`: the frame, the kit, the named parts, the palette, the budget and the export. The reference shapes are in `school/build_cast.py` (`build_demon`, the POC oni) and in `school/game/index.html` (`buildThorn`, `buildMist`). Read both before the first part. **Never edit `school/`.**

## Contents
1. Frame and scale
2. The kit
3. Named parts and pivots
4. Shapes in the POC style
5. Extra parts (cloak, third eye, trunk, tray)
6. Palette
7. Budget
8. Outlines
9. Export, embed, previews

## 1. Frame and scale

- **1 Blender unit = 1 m.** The game shows the model at scale 1. Do not scale it in `demon.js`.
- **Her height is 1.54 m.** `school/game/hero.json` is 1.81 units tall, and the game shows it at 0.85 (`HERO_SCALE` in the kit, `loadHero` in `characters/hero.js`). Every height on the sheet is in real metres next to that.
- **Front is −Y, up is +Z, feet on z = 0, centred on x = 0, y = 0.** The glTF export turns −Y into three.js +z, which is the front the game turns toward her.
- **A bent demon is built bent.** `HEIGHT` in `build.py` is the bent height (what the camera sees). The sheet gives both.

## 2. The kit

`assets/demon_kit.py` holds the POC's shape helpers (copied from `build_cast.py`, which cannot be imported: it rebuilds the whole cast and writes to `/home/claude/...` when it loads). On the first demon, copy it to `characters/demons/_kit.py`. Every `build.py` does `from _kit import *`.

| helper | does |
|--------|------|
| `reset()` | empty scene, material cache cleared |
| `box`, `ball`, `cyl`, `torus`, `text` | one shape with its colour; `cyl(..., r2=0.0)` is a cone (horns, claws, teeth) |
| `track(o, d)` | turn a shape so its +Z points along the `Vector` d (limbs, chalk sticks) |
| `with part(name, pivot):` | every shape made inside becomes one object called `name`, origin at `pivot` |
| `check(required, HEIGHT)` | fails on a missing part or a height more than 10 % off; prints triangles, materials and `headR` |
| `export(path)` | `.gltf` + `.bin`, then `school/embed.py` makes `<slug>.json` and removes both |
| `render_previews(dir)` | `front.png`, `side.png`, `game.png` with her standing beside it |

`from _kit import *` also gives `bpy`, `math`, `os` and `Vector`. Do not import `mathutils` yourself: it only loads after `bpy`.

Run: `uv run --python 3.11 --with bpy python characters/demons/<slug>/build.py` (bpy 5.0 wheel, Python 3.11). It takes about 10 s with previews.

## 3. Named parts and pivots

The game finds parts by name. Each part is one joined object; its origin is the joint it turns around.

| part | required | pivot | holds | moved by |
|------|----------|-------|-------|----------|
| `body` | yes | (0, 0, 0) | everything that is not another part | the engine moves the whole model (bob, face her, lunge, shake, ash) |
| `head` | yes | the neck, at the bottom of the head | everything above the neck: horns, eyes, face marks | the final blow cuts it off and it bounces at `headR` |
| `legL`, `legR` | yes, unless it has no legs | each hip | one leg and its foot | the engine swings them when it walks, rushes or lunges |
| extras | only when an art or `animate` moves them | their joint | e.g. `eye3`, `cloak`, `tray` | `demon.js` |

- The neck height matters: the slash aims at the `head` origin (`playTechnique` reads its world height).
- Anything that should stay with the body when the head flies (a lanyard, a collar, a cloak) is in `body`, not `head`.
- No legs (Merfang stands on its tail, the Supertree crawls on roots): leave `legL` and `legR` out. `try-in-poc.py` prints a note, and `animate` must show the walk (see `arts-and-animation.md`).
- A part inside another part (the Shutter Demon's `eye3` flies off with the head): make it first with its own `part()`, then parent it, so the head's `part()` does not swallow it:
  ```python
  eye3.parent = head; eye3.matrix_parent_inverse = head.matrix_world.inverted()
  ```

## 4. Shapes in the POC style

- Chunky primitives only: balls for masses, cones for horns, claws, teeth and spikes, cylinders for limbs, bevelled boxes for cloth, cards and feet. No sculpting, no textures, no modifiers except the kit's bevel.
- Big readable masses first, then the signature feature, then small bits. If a detail is smaller than about 4 cm at her scale, leave it out: the game camera cannot see it.
- Heads are big. The POC oni's head is about a third of its height above the waist. Minis get even bigger heads and smaller eyes ("short and round").
- Eyes glow: a small squashed ball (or a `torus` ring) with `emit=3.0`–`4.0`. They are the first thing a player sees at fight zoom.
- Claws and teeth: `cyl(..., r2=0.0, verts=6..8)` in the bone colour.
- Ragged cloth: a cone or cylinder for the garment, plus 8–10 small bevelled boxes around the hem at random-looking but fixed angles (see the oni's waist cloth).
- Text on a body (the Chalk Demon's scribbles): `text()` makes real mesh letters. Each letter costs 100–300 triangles. Use a few short words, not sentences.

## 5. Extra parts

| demon | part | how |
|-------|------|-----|
| Leftover Demons | food tray shell on the back | one bevelled `box`, tilted, in `body`. Rice, noodles and juice: balls and thin cylinders in 3 food colours |
| Chalk Demon | chalk-stick fingers, broken ID | white `cyl` sticks at each finger end; ID = two small `box` halves with a gap, hanging from a thin `torus` lanyard, in `body` |
| Shutter Demon | photo cloak | 150–300 small cards (`box` 0.14 × 0.01 × 0.1 m, bevel 0) in 3–4 muted photo colours plus a paper-white border colour, overlapping on a cape cone from the shoulders down. In `body`, or in `cloak` (pivot at the shoulders) if `animate` sways it. **Never put a real photo into the model.** The memory photos stay in `story/photos/` and the story runtime shows them |
| Shutter Demon | third eye | `eye3`, pivot at its centre, inside `head`: a lid ball in skin colour over a white glowing ball (`emit=4.0`). `animate` or an art lights it before a flash |
| Shutter Demon | travel trunk | a bevelled `box` on the back with 4 small flat `box` stickers in country colours; the sticker words are open (ask) |
| Merfang | fish tail | 4–6 cylinders from thick to thin, curving back and up; the tail touches the ground and holds it upright |

## 6. Palette

Start from the POC palette in `.claude/skills/world-add-details/references/palette.md` and the POC demons' colours:

| POC demon | colours |
|-----------|---------|
| oni (`build_cast.py`) | skin `#5b4a6e`, skin_dk `#463858`, belly `#6a5880`, horn and claw `#efe4cc`, eye `#ffd23f` (glow), cloth `#7c2430`, teeth `#fffaf0`, mouth `#2a1020` |
| thorn | skin `#7a2430`, dark `#4f141c`, bone `#eadfc8`, eye `#ffe066` (glow) |
| mist | skin `#5f7d68`, dark `#41584a`, belly `#a5bba6`, eye `#ff5fd2` (glow), mouth `#2a1020`, tooth `#fffaf0` |

Rules:

- 4–10 colours per demon. Each colour is one more material.
- One main colour, a darker shade of it for legs, hands and cracks, one bone or light colour for horns, claws and teeth, one glow colour for the eyes, and at most two accents.
- Reuse the POC strings when a role matches (mouth `#2a1020`, teeth `#fffaf0`, bone `#efe4cc`, blood red `#e0213a`). That is what makes the cast look like one game.
- Desaturate colours from the outline's words 10–20 %. No pure black, no pure white except a glow.
- **Value check.** Compare the main colour with the fight ground (the world's `layout.json` patch where it fights). If the two are within about 10 % lightness, the demon disappears. Fix it with a darker or lighter main colour, or with dark clothes and cracks.

## 7. Budget

The POC oni is 6 800 triangles, 8 materials and 384 KB. Her model is 16 600 triangles and 660 KB.

| class | triangles | materials | `<slug>.json` |
|-------|-----------|-----------|---------------|
| mini (5 in a group) | ≤ 3 000 each | ≤ 6 | ≤ 200 KB |
| normal | ≤ 10 000 | ≤ 10 | ≤ 500 KB |
| tall | ≤ 12 000 | ≤ 10 | ≤ 600 KB |
| boss | ≤ 25 000 | ≤ 12 | ≤ 1.2 MB |

Over budget: use `ball(..., segments=12, rings=6)` for small balls, `verts=8` for thin cylinders and cones, fewer text letters, fewer cloak cards.

## 8. Outlines

Characters have no ink outlines. The world's outline pass (`worlds/engine/details.js`) draws lines only on the world's own meshes; her model has none, and the POC demons have none. A demon matches her: no line pass, no inverted hull. It reads by value: dark limbs against a lighter body, light bone, glowing eyes. If the user asks for outlines on characters, it is an engine change for every character, not a demon task.

## 9. Export, embed, previews

1. `check([...every part name...], HEIGHT)`. Copy the printed `headR` into `demon.js`.
2. `export(<folder>/<slug>.gltf)`. The host serves no `.glb` or `.bin`, so `school/embed.py` puts the buffer into `<slug>.json`. Only the `.json` stays.
3. `render_previews(<folder>/preview)`. Read the three PNGs. Her model stands to its left at her real height. Check:
   - the silhouette matches the sheet's one line;
   - the height next to her matches the sheet's ratio;
   - the signature feature reads in `game.png` (the game camera angle);
   - the eyes glow and the main colour is not muddy.
4. Never edit `<slug>.json` by hand. Change `build.py` and run it again.
