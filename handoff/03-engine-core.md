# Task: the story engine core (make the school chapter playable)

Run this with Opus 5.5, **high** effort. **Start it only after `01-school-scripts.md` and `02-brii-follower.md` are both finished.** This task reads their output and plugs it in:
- the scripts in `story/game.json` and `story/chapters/01-school/*.json`;
- Brii's module, `characters/brii.js`.

## Goal

Today the worlds in `worlds/` can only walk. The talks, fights and cutscenes exist only in the POC (`school/game/index.html`). Port them into the shared engine, so every world can play its story script. Then wire the four school worlds, so the whole school chapter plays from the gate to "Brii... I'll find you."

## Read first

1. `.claude/skills/implement-story/SKILL.md`. Then all of its references:
   - `references/runtime.md`: the plan for this task, with the new files, what moves where and the engine hooks;
   - `references/mechanics.md`;
   - `references/script-schema.md`;
   - `references/example-canteen.md`.
2. `story/OUTLINE.md`: "Forms" (and "How J learns them"), "Fights", "Photos", and "1. School".
3. The two finished tasks' reports, if the user gives them. Then their files: `story/game.json`, `story/chapters/01-school/*.json` and `characters/brii.js` (its docstring holds its API).
4. The POC: `school/game/index.html`. **Read and copy only. Never edit `school/`, and never import from it.**
5. The engine: `worlds/engine/*.js`, `characters/hero.js`, `characters/path.js`, `characters/demons/index.js` and each demon's `demon.js`.
6. The project has CodeGraph: run `codegraph explore "<symbols or question>"` before grep.

## What to build

The new files from `runtime.md`:
- `worlds/engine/story.js`
- `worlds/engine/fight.js`
- `worlds/engine/story.css`

Plus the small engine hooks `runtime.md` lists, and a `story` option on each school world page (`worlds/scihigh*/index.html`).

The runtime must support everything in `script-schema.md`, including what the user decided this week:
- **Circles open in order.** After the gate talk, only the Canteen and Classroom Wing rings show. Each ring hides when its place is done. The green building's ring shows only after both are done. A hidden ring has no ring and does not open its page. (The engine already draws rings only for doors with `enter`.)
- **Fixed fight talk.** A foe's `talk` runs its steps right after the listed hits: the demon's line, then J's answer. Never a random `banter` line. The hit counts are fixed.
- **Group foe.** The 15 Leftover Demons (`count`, `rush`): they appear, run at J, and one splash kills them all.
- **Crowds.** Foes with `fight: false` stand and bounce. They never open a fight.
- **The `jump` step.** The Chalk Demon leaps from the landing to the courtyard, and the ground shakes when it lands.
- **The new-skills card** (the `unlock` step): "You learned new skills!", with one clickable card per new form (blue water, red fire). A click shows that form's detail. **Buttons, menus and cards show only the move's short name. The full title appears only in the move's cinematic banner, one phrase at a time. Always.**
- **Hearts** (`hearts`): floating red hearts. Walking into one shows the "A memory" card.
- **The photo pickup** (the `photo` step with `at`): the photo falls a few metres away and glows. The beat waits until J walks into it. Then it shows, and a tap turns it to its back.
- **Flash, dark and the Shutter Demon's `eye3`.**
- **Brii.** Use `characters/brii.js`: he follows her, takes his fight stance in fights, goes after the flash (`gone`), and can be `tied`.
- **Each demon's own size** in fights: `view`, `radius`, `headR`, and its `newArts` and `animate` (`runtime.md` explains how).
- **Progress per chapter**, so a reload or walking between worlds keeps what is done.

## Rules

- **Copy, don't import, from the POC.** Keep `school/` unchanged. Check with `shasum school/game/*` before and after.
- **Change only:** the new engine files, the small hooks `runtime.md` names in `worlds/engine/world.js` and `play.js`, and the `story` option on the four school world pages. Plus one README line.
- **Do not change** `story/OUTLINE.md`, the scripts, `characters/` or `.claude/`. If a script or `brii.js` is wrong or missing something, report it, and work around it only if it is trivial.
- Code style: caller-first, small single-purpose functions, module and function docstrings with `ex:` examples (match the engine files), the smallest code that works, no dead code.
- **No task brief and no waiting:** the user approved this plan. Work in small steps, but do not stop to ask.
- **Privacy:** never send the user's names, photos or story to an outside service.
- Write your report in plain, short English.

## Check

Serve the repo root on a free port (not 8000). Play the whole chapter headless with Playwright, using the `?test` auto-pick from `runtime.md`. See `testsrv/` for the pattern.

1. The gate talk plays. Then only the Canteen and Classroom Wing rings show.
2. In the Canteen: the talk, 15 demons appear and run at J, one splash, then the new-skills card. The heart at the counter works.
3. In the Classroom Wing: the jump and the shake, the 5-hit fight with talk after hits 2 and 4 only, the last words, the card.
4. Back on the school map: the green building's ring shows only now. The three school hearts work.
5. In the hallway: the crowds bounce, the light goes dark, the Shutter Demon steps out, the flash, Brii is gone, the photo falls, J walks to it, then the last line and "To be continued".
6. Reloading in the middle keeps the progress.
7. The console has 0 errors on every page.
8. `node .claude/skills/implement-story/assets/check-story.mjs 01-school` still prints `0 failures`.

Save screenshots of every stage to `/private/tmp/claude-501/s/795471211642/scratchpad/story/` and look at them. Stop any server you start.

## Report (your final message)

Give, in short and plain English:
- what works;
- the files you changed;
- the test results;
- screenshot paths (full absolute paths);
- anything you worked around;
- open questions;
- risks.
