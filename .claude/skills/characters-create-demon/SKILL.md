---
name: characters-create-demon
description: Make one Hashira demon game-ready from its design in story/OUTLINE.md — a Blender model in real metres beside her (POC shapes and palette, named body/head/legL/legR parts, extras like the Shutter Demon's photo cloak and third eye), exported and embedded as <slug>.json, plus its demon.js data (size, radius, fight camera, rounds, hello/banter/bye lines word for word, new blood arts with [kanji, English] names, idle extras), checked with the build script and one preview render. Use this whenever the user says "make the Chalk Demon", "build the Leftover Demons", "model the Shutter Demon", "add the Merfang", "create a demon", "the demon's attacks", or "/characters-create-demon". Not for placing demons in a world or wiring the story (implement-story), or for building places (world-create, world-add-details).
---

# characters-create-demon

Turn one demon's design in `story/OUTLINE.md` into a finished, game-ready demon: its model, its data and its attacks. The story runtime (`implement-story`) places it in a world and runs the fight. This skill makes the demon itself.

**The bar.** Next to her, it is the size the outline says. It looks like it belongs with the POC cast: the same chunky shapes, the same warm palette, glowing eyes. A player can name it from its silhouette and signature feature. In a fight it says its lines word for word, uses only the attacks the outline gives it, and its head comes off cleanly on the final blow.

## What you produce

```
characters/demons/
  _kit.py              shared Blender helpers: a copy of assets/demon_kit.py (first demon only)
  index.js             every demon by slug: import chalk from "./chalk/demon.js"; export default { chalk };
  <slug>/
    design.md          the filled design sheet (references/design-template.md)
    build.py           the Blender script (from assets/build.template.py)
    <slug>.json        the model, .bin embedded (made by build.py; never edit by hand)
    demon.js           data, new arts, idle extras (from assets/demon.template.js)
    preview/           game.png
```

Plus one line in `README.md` for `characters/demons/` (first demon only).

The slug is short, lowercase, with hyphens: `leftover`, `chalk`, `shutter`, `merfang`, `light-show`, `supertree`. A story script's foe names it in `demon` (`implement-story`'s `script-schema.md`).

## Inputs (read before the brief)

1. `story/OUTLINE.md`: Premise, Characters, and the demon's own section, word for word. Also its chapter's events, and the "Open" list at the end. This is the only source of story.
2. `story/WORLDS.md` and the world where it fights: `worlds/<folder>/layout.json` (floor colour, room size, ceiling).
3. One finished demon of the nearest size class: its `build.py` and `demon.js` in `characters/demons/<slug>/`. This is the worked example. Do not read `example-chalk-demon.md`, the POC (`school/`) or other skills.
4. `ARTS` in `worlds/engine/fight.js`: only when the demon needs a new art.
5. This skill's references, each at its own step: `design-template.md` (step 2), `modelling.md` (step 4), `arts-and-animation.md` (step 5).

## Repo rules that apply

- **Task brief first.** The user's CLAUDE.md requires a brief before any code, then a wait for "go". For a demon, the brief holds the filled design sheet, every kanji for the user to check, the files touched, done-when and every open question. End it with "Ready to implement, or do you have any questions?"
- **No tests, no browser.** Do not write or run tests, use Playwright, open the game in a browser or take screenshots. The user fights the demon and sends comments. Use a browser only if the user asks for it in this conversation.
- **Keep token use low.** Search for the function you need and read only those lines. Never print a model `.json` file. Do not load other skills or start agents.
- **One whole file per edit.** The user approved this for this skill, in place of CLAUDE.md's one function per edit. Order: `characters/demons/index.js`, then `build.py`, then `demon.js`.
- **Plain prose.** Short sentences, simple words, active voice (Simplified Technical English), in briefs, docstrings, `design.md` and reports.
- **Privacy.** Never send the user's or their partner's names, photos or story to an outside service. Never put a real memory photo into a model or a texture.
- **No invented story.** Names, lines, looks the outline describes, attacks, counts and what happens at death are story facts. If the outline does not give one, ask. Metres, colours, timings, hit counts and triangles are design numbers: propose them and mark them `proposal`.
- **Never change `school/`.**

## Size classes

Her height is 1.54 m. Turn the outline's words into metres ("about half J's height" = 0.75 m, "about twice" = 3.1 m, "about 5 m" = 5 m), then pick the class.

| class | height | outline demons | `radius` | `view` | `headR` | fight space (world-create step 1) | budget |
|-------|--------|----------------|----------|--------|---------|-----------------------------------|--------|
| mini | 0.5–1.0 m | Leftover Demons (0.75 m) | 0.5 | 7.5 | ~0.15 | 6 m | ≤ 3 000 tris each |
| normal | 1.5–2.5 m | the POC demons (~2 m) | 1.0 | 7.5 | ~0.25 | 6 m | ≤ 10 000 |
| tall | 2.5–4.0 m | Chalk (2.8 m bent), Merfang (3.1 m) | 1.2–1.4 | max(7.5, 2.6 × height) | ~0.3 | 8 m | ≤ 12 000 |
| boss | ~5 m | Shutter Demon | 1.6 | 13 | ~0.5 | 10 m | ≤ 25 000 |

What changes per class:

- **Camera.** `view` is the fight camera's frustum height in metres (the POC's `V.override = 7.5`). The strike close-up is 0.8 × `view` (the POC's 6). The rule `max(7.5, 2.6 × height)` keeps the head in frame next to her.
- **Hit radius.** `radius` is the body's size on the ground. The fight opens when she is within `radius` + 1.2 m (the POC's 2.2 m), and a lunge stops at `radius` from her.
- **Fight framing.** The fight space at the place must hold the class's radius from `world-create`. If it does not, ask the user and `world-create`. Never shrink the demon to fit.
- **Head.** `headR` is the height at which the cut-off head rests. `check()` prints it.
- **Budget.** See `modelling.md` §7.

The Light Show and Supertree demons have no height in the outline: ask.

## Workflow

### 1. Scope

Ask only what is not clear: which demon. Check that its section exists in OUTLINE.md. If the outline marks it as a draft (the Thailand demons), stop and ask.

### 2. Design sheet

Copy the sheet from `references/design-template.md` and fill every row. Each row names its source: `OUTLINE` (quote it), `WORLDS`, `POC`, `user`, or `proposal`. Then list every gap as an open question with your proposal.

### 3. Brief, then wait

Write the brief (repo rules above) with the sheet in it. Wait for "go".

### 4. Build the model

Read `references/modelling.md`. In order, caller-first:

1. On the first demon only: copy `assets/demon_kit.py` to `characters/demons/_kit.py`, and create `characters/demons/index.js` with the new slug.
2. Write `<slug>/build.py` from `assets/build.template.py` in one go: `HEIGHT` and `P` from the sheet, `build()` with one call per part, then the parts: legs, body, head, and the extras the sheet names.
3. Run `uv run --python 3.11 --with bpy python characters/demons/<slug>/build.py`. Fix every failure. Read `preview/game.png` and compare it with the sheet (`modelling.md` §9). Fix everything you see in one pass, then look once more. Two looks is the limit: after that, hand over and name what is still off.

### 5. Data, arts and idle extras

Read `references/arts-and-animation.md`. Write `demon.js` from `assets/demon.template.js` and the sheet in one go: the size fields, `tag` (the darkest main colour), `rounds`, `arts`, the lines copied character for character (the same `...`, `—`, capitals and quotes), each new art, and `animate`.

- Reuse a POC art (`lunge`, `sickles`, `thorns`, `mist`) only when the outline's attack is that thing.
- Every art name is a `[kanji, English]` pair. A blood art starts with `["血鬼術", "Blood Demon Art"]`.
- Anything that whitens her view calls the shared `g.blind(seconds, done)`. Do not write a second white overlay.

### 6. Special mechanics

The story script decides these; the demon must support them (full table: `arts-and-animation.md` §6).

- **Demons that run at J** (`rush`): give `speed` (her walk is 5 m/s; 3–4 m/s lets her see them come). The engine swings `legL`/`legR`; a demon with no legs shows its walk in `animate`.
- **One-splash minis** (`count`, `rounds: [1, 1]`): model one body and set `rounds: [1, 1]`. The script makes the group. Keep each body small (`count` × triangles).
- **Shutter Demon, country fights:** it flees (`flees: true`) and drops exactly one memory photo per fight (`drops: "story/photos/<country>-<place>.<ext>"`). Both are story-script keys, not `demon.js` keys. The model has the photo cloak (plain coloured cards) and still needs a `head`, for the final fight in Taiwan. Whether it dies there is open in OUTLINE.md: ask.
- **The flash:** the story's `{ "flash": seconds }` step uses the shared blind. The model gives the Shutter Demon an `eye3` part in its head, so an art or `animate` can light it white first.

### 7. Verify

1. `build.py` prints the height, the triangle count, the materials and `headR`, all inside the sheet and the budget.
2. `node --input-type=module -e "const d = (await import('./characters/demons/<slug>/demon.js')).default; console.log(Object.keys(d).join(' '))"` from the repo root. It loads, and it lists `id name model radius view headR speed tag rounds arts hello banter` (plus `bye`, `newArts`, `animate` when used).

### 8. Hand over

Report: the sheet's final numbers (measured column filled), the files, the build output, the path of `game.png`, the kanji for the user to check, and the open questions. Add the README line on the first demon.

## Done when

- [ ] `design.md` has every row filled with a source; every `proposal` was in the brief.
- [ ] `build.py` runs clean: every named part present, height within 10 %, triangles and materials inside the class budget.
- [ ] `<slug>.json` exists, and no `.gltf` or `.bin` is left.
- [ ] `game.png` shows the right size beside her and the signature feature, or the report names what is off.
- [ ] `demon.js` loads; every line is word for word in OUTLINE.md; every attack is from the outline; every art has `[kanji, English]` names.
- [ ] `index.js` lists the demon.
- [ ] Nothing in `school/` changed.

## Pitfalls

- **`mathutils` loads only after `bpy`.** `from _kit import *` already gives `Vector`. Do not add `from mathutils import Vector` to `build.py`.
- **`build_cast.py` cannot be imported.** It rebuilds the whole cast and writes to `/home/claude/...` when it loads. Use the kit.
- **The head takes too much or too little.** Everything above the neck goes in `head`; anything that should stay on the body (a lanyard, a collar, the cloak) goes in `body`.
- **A bent demon fails the height check.** `HEIGHT` is the bent height. The sheet gives both.
- **Shared materials.** Every copy of a demon shares its materials. Clone a material before you change one copy's glow.
- **`animate` moves the flying head.** Touch `f.head` only while `f.head.parent === f.obj`.
- **Text is heavy.** Each mesh letter costs 100–300 triangles. Use a few short words.
- **Big demons and fixed POC distances.** The POC lands her 2.4 m past the demon and coils dragons at 1.3 m around it. With a `radius` over about 1.6, the slashes pass through the body. Keep the boss's ground radius at 1.6 or less, and say so in the brief.
- **Duplicate names.** Blender renames a second `head` to `head.001`, and the game cannot find it. `check()` fails on a missing name.
