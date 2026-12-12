# Task: the Brii follower (`characters/brii.js`)

Run this with Opus 5.5, **medium** effort. It can run at the same time as `01-school-scripts.md`. The engine core (`worlds/engine/story.js`) does not exist yet. A later task builds it, and that task will call this module. Write a small, clean API that the later task can plug in.

## Goal

Brii is J's partner, also a Hashira. The player controls only J. Brii follows her everywhere, walks around buildings, never blocks her, steps back during fights, disappears after the demon's flash, and can stand tied up at a spot. This task makes that module and proves it works in a test page.

## Read first

1. `characters/hero.js` (`loadHero`, `makeHeroMover`): J's loader and mover. Copy its patterns: loading by URL with `GLTFLoader`, the leg swing, `heightAt`. Brii's module should look like hers.
2. `characters/path.js` (`findPath`, `makeGrid`): the route finding, so he goes around buildings.
3. `characters/brii/build.py` and its model `characters/brii/brii.json`. It is in real metres: show it at scale 1, not 0.85. Its parts are `body`, `head`, `legL` and `legR`.
4. `worlds/engine/world.js`, `worlds/engine/play.js` (`startLoop`), `worlds/engine/build.js`: how a world loads her, the grid and the frame loop. Read them, but **do not edit them**: the later engine-core task wires Brii in.
5. `.claude/skills/implement-story/references/mechanics.md`, the "Brii follower" bullet. It is the spec: follow it.
6. `story/OUTLINE.md`, the "Characters" section.
7. The project has CodeGraph: run `codegraph explore "<symbols or question>"` before grep.

## What to build

A new file, `characters/brii.js`, with an API like this (you may refine the names; write the final API at the top of the file's docstring and in your report):

```js
const brii = await loadBrii(scene);                 // loads characters/brii/brii.json at scale 1; returns { model, legs }
const follower = makeBriiFollower(brii, { grid, findPath, heightAt }, [x, z]);
follower.update(dt, herPos, herFacing);             // call every frame
follower.follow();                                  // default: stays about 1.5 m behind her; routes with findPath when more than 2.5 m behind
follower.fightStance(foePos);                       // walks to about 3 m behind her and faces the demon
follower.gone();                                    // hides him (the flash takes him)
follower.tied([x, z]);                              // stands still at a spot, arms back if the model allows (else just stands)
follower.pos;                                       // his position (Vector3), for camera or story checks
```

Rules from the spec:
- He moves at her walk speed and swings his legs like hers.
- He never stands on a door ring. He never starts a fight or opens a door.
- He never blocks her route. If she walks toward him, he steps aside.

## Test it

Make a small test page outside the game folders, for example `testsrv/brii-test.html` plus a Playwright script `testsrv/brii_test.py` (see `testsrv/test2.py` for the pattern). It loads the school map with J and Brii, and taps a few spots. Check that:
- he follows her and goes around buildings;
- `gone` hides him;
- `tied` puts him at the spot;
- the console has 0 errors.

Serve the repo root on a free port (not 8000). Save screenshots to `/private/tmp/claude-501/s/795471211642/scratchpad/brii/` and look at them. Stop any server you start.

If the test page cannot work without editing `worlds/engine/`, do not edit the engine. Build the test page from the engine's exported functions, or report what blocked you.

## Rules

- **Only write:** `characters/brii.js`, the test files in `testsrv/`, and one README line for `characters/brii.js`. Do not change `worlds/`, `story/`, `school/`, `characters/hero.js`, `characters/path.js`, `characters/brii/` or `.claude/`.
- Code style: caller-first, small single-purpose functions, docstrings with `ex:` examples (match `hero.js`), the smallest code that works.
- **No task brief and no waiting:** the user approved this plan. Work in small steps, but do not stop to ask.
- **Privacy:** never send the user's names, photos or story to an outside service.
- Write your report in plain, short English.

## Report (your final message)

Give, in short and plain English:
- the final API (function names, arguments, return values);
- the files you wrote;
- what the test showed;
- screenshot paths (full absolute paths);
- what the engine-core task must do to plug Brii in;
- any risk.
