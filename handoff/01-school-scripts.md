# Task: write the school chapter's story scripts

Run this with Opus 5.5, **medium** effort. It can run at the same time as `02-brii-follower.md`. The engine core (`worlds/engine/story.js`, `fight.js`) does not exist yet. A later task builds it and reads these files. This task writes **data only**: no engine code.

## Goal

Turn Chapter 1 (School) of `story/OUTLINE.md` into the JSON files the story runtime will read. Every line, step, fight, heart, circle and photo must match the outline. The files must pass `check-story.mjs`.

## Read first

1. `story/OUTLINE.md`: all of it. Especially "Forms" (and "How J learns them"), "Fights", "Photos", and "1. School". This is the only source of story. Never invent a line.
2. `.claude/skills/implement-story/SKILL.md`, then `references/script-schema.md` (the file format; it has today's new keys: `talk`, `hearts`, `jump`, the `photo` step with `at`, the new `unlock` card), `references/mechanics.md` and `references/example-canteen.md` (a worked example; its canteen coordinates are current).
3. The worlds and their `layout.json`: `worlds/scihigh/`, `worlds/scihigh-canteen/`, `worlds/scihigh-classrooms/`, `worlds/scihigh-amante/`. The header comment of `worlds/scihigh-amante/index.html` lists the hallway spots.
4. The demon data: `characters/demons/index.js` and each `characters/demons/<slug>/demon.js` (`leftover`, `chalk`, `shutter`).
5. The form names: `CONFIG.techniques` in `school/game/index.html` (read only; never edit `school/`).
6. The project has CodeGraph: run `codegraph explore "<symbols or question>"` before grep.

## Files to write

```
story/game.json                              names and forms (script-schema.md "game.json")
story/chapters/01-school/chapter.json        first world, startForms, next
story/chapters/01-school/scihigh.json        the school map: gate talk, circles, hearts
story/chapters/01-school/scihigh-canteen.json
story/chapters/01-school/scihigh-classrooms.json
story/chapters/01-school/scihigh-amante.json  the green building (JHS building) hallway
```

## What the user decided (follow exactly)

- **Names:** the speakers are `j` (J) and `brii` (Brii), plus foe ids. `game.json` `names`: `{ "j": "J", "brii": "Brii" }`.
- **Forms:** chapter 1 starts with First Form: Water Surface Slash and Dance. The Canteen unlocks Water Wheel and Flowing Dance. The Classroom Wing unlocks Striking Tide and Clear Blue Sky. Ids and names come from the POC's `CONFIG.techniques`.
- **New forms show as one card:** "You learned new skills!", with clickable form cards (the `unlock` step). The card comes after the stage's last demon dies and says its last words.
- **Circles:** at the start, after the gate talk, only the Canteen and Classroom Wing rings show. Each ring hides once its place is finished. The green building's ring shows only after both are finished.
- **Fights:** the hit counts are fixed (`rounds: [n, n]`). The talk during a fight goes in the foe's `talk`, by hit number, exactly as the outline lists it (the demon's line, then J's answer). Hits without talk are left out. Every talk line comes before the last hit.
  - Leftover Demons: 15 of them, 1 hit. They appear in front of the counter (spots in `example-canteen.md`), then run at J.
  - Chalk Demon: 5 hits; talk after hits 2 and 4. It waits on the second-floor landing at the top of the stairs. After "You two are LATE for class!" it **jumps** down to the courtyard in front of the wing (`jump` step, the ground shakes), and the fight happens in the courtyard. Choose a courtyard spot from `worlds/scihigh-classrooms/layout.json` with room for a tall demon (radius 1.2, about 8 m of space). Say where in your report.
  - Shutter Demon in the green building: no fight (`fight: false`). It steps out of the dark doorway after the light goes down.
  - The demon crowds in the green building: `fight: false`. They stand at both ends and bounce. Use the hallway spots from `worlds/scihigh-amante/index.html`.
- **Photo:** the clue photo (Brii tied up, Merlion behind him; back: "Catch me, Hashira.") falls at the hallway's photo-drop spot. J walks to it to pick it up. The image file does not exist yet, so the checker's warning is expected. Use `story/photos/clues/merlion.png`.
- **Hearts** (`hearts` in each world script; the text is word for word from the outline's "Heart memories" table):
  - School map: in front of the Main Classroom Building, by the Multipurpose Hall, and on the gate path by the road. Pick walkable spots from `worlds/scihigh/layout.json`.
  - Canteen: at the counter, `[4.5, -2.1]`.
- **Chapter end:** after "Brii... I'll find you.", go to the next chapter with the `next` step. Singapore is not built yet, so set `chapter.json` `next` to `null` (it shows "To be continued").
- **The building name:** the Chalk Demon's last line says "JHS building". The outline's heading is "The green building (JHS building)". Copy the lines word for word as they are.

## Rules

- **Only write** the files listed above. Do not change `story/OUTLINE.md`, `worlds/`, `characters/`, `school/` or `.claude/`. If the outline is missing something a script needs, do not invent it: list it in your report.
- If `check-story.mjs` or the schema cannot express something the outline needs, do not change the checker: report it.
- **No task brief and no waiting:** the user approved this plan. Work in small steps, but do not stop to ask.
- **Privacy:** never send the user's names, photos or story to an outside service.
- Write your report in plain, short English.

## Check

1. Run `node .claude/skills/implement-story/assets/check-story.mjs 01-school` from the repo root. It must print `0 failures`. Warnings about photos not made yet are fine.
2. Read every script once more against the outline, line by line.

## Report (your final message)

Give, in short and plain English:
- the files you wrote;
- the checker output;
- every spot you chose, with coordinates (hearts, the Chalk Demon's courtyard spot, J's fight spot);
- anything the outline or the schema did not cover;
- any risk.
