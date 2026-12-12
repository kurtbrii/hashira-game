---
name: implement-story
description: Make one chapter (or one place) of the Hashira story playable in its world — dialogue scripts, story circles that open in order, fights that start when J walks up to a demon or a demon runs at her, form unlocks, cutscenes, Brii following J, the flash, the falling memory and clue photos, and the hand-off to the next chapter. The story stays in story/OUTLINE.md; the game reads one JSON script per world, in the POC's { who, text } / { choices } step shapes. Use this whenever the user says "implement chapter 1", "make the canteen playable", "add the story to the Merlion world", "wire the dialogue", "put the fight in", "do the Singapore chapter", or "/implement-story". Not for building a place (world-create), making it pretty (world-add-details) or making a demon's model and moves (characters-create-demon).
---

# implement-story

Turn one chapter of `story/OUTLINE.md` into play inside its worlds. The world already exists (made by `world-create`). The demons already exist (made by `characters-create-demon`). This skill adds the story on top: who says what, when the circles open, where the demons stand, what J learns, and where the chapter goes next.

**The bar.** A player who has never read the outline can play the chapter from its first world to its last line with taps only. Every line in the game is word for word from OUTLINE.md. Every fight starts the POC way: J walks to a demon, or the demon runs to her, and the fight opens when she is within the demon's `radius` + 1.2 m (2.2 m in the POC). Nothing can trap her (no softlock).

## What you produce

```
story/
  game.json                       shared: display names and every form (created once, on the first run)
  photos/                         memory photos (the user adds them) and clues/<place>.png (game pictures)
  chapters/<NN>-<slug>/           one folder per chapter, e.g. 01-school
    chapter.json                  first world, forms at the start, the next chapter's first world
    <world-folder>.json           one script per world that has story, e.g. scihigh.json, scihigh-canteen.json
worlds/<world-folder>/index.html  one change: runWorld({ ..., story: "../../story/chapters/<NN>-<slug>/<world-folder>.json" })
```

The script schema, with examples, is in `references/script-schema.md`. Start new files from `assets/chapter.template.json` and `assets/world-script.template.json`. A full worked example (School → Canteen) is in `references/example-canteen.md`.

On the first run only, the story runtime does not exist yet. You port it from the POC into `worlds/engine/story.js`, `fight.js` and `story.css` (see `references/runtime.md`). That is its own task with its own brief, before any chapter.

## Inputs (read before the brief)

1. `story/OUTLINE.md`: read **only** Premise, Characters, Forms, and the section of your chapter. This is the only source of story. A line, a name or an event that is not in it does not go in the game.
2. `story/WORLDS.md`: the places of your chapter and which world folder each one is.
3. `worlds/<world>/layout.json` for each world of the chapter: `spawn`, the building ids with `door` and `enter`, the interiors' `exit`.
4. The demons from `characters-create-demon`: `characters/demons/<slug>/demon.js`, listed in `characters/demons/index.js`. Each gives `id`, `name`, the model, `hello`, `banter`, `bye` (last words), `arts` and `newArts`, `rounds`, `radius`, `speed`, `tag` and `view`. Read its SKILL.md. Do not redo any of it here: a script only places a demon and may override `rounds`.
5. `school/game/index.html`: the POC. Read it once in full so you know `show`, `advance`, `say`, `startFight`, `menu`, `pick`, `afterHit`, `winFight`, `playScene` and `SCENE`. **Never edit anything in `school/`.**
6. `story/chapters/<previous>/` if it exists: its `chapter.json` and its unlock steps give your chapter's `startForms`.

## Repo rules that apply

- **Task brief first.** The user's CLAUDE.md requires a brief before any code, then wait for "go". The brief for a chapter has: the beat table (below), the circles and their order, the foes and where they stand, the forms at the start and every unlock, the NEW mechanics this chapter needs, the files touched, done-when, and every open question.
- **Caller-first, one function per step.** Start from `runWorld` and go down. Use `# TODO:`-style comments (`// TODO: (what) function_name`) on calls to functions that do not exist yet.
- **Plain prose.** Short sentences, simple words, active voice (Simplified Technical English). This applies to docstrings, briefs and reports.
- **Privacy.** Never send the user's or their partner's names, photos or story to an outside service. Memory photos stay on disk.
- **No invented story.** If the outline does not say who speaks a line, what a demon says, how many forms she gets or where a photo was taken, ask. Placement in metres and timing in seconds are yours to pick; words and events are not.
- **Never change `school/`.** Copy code out of the POC; do not import from it or edit it. Loading its model files by URL (as `characters/hero.js` does) is fine.

## Workflow

### 1. Scope

Ask only what is not clear: which chapter, or which single place. One place is fine: build that world's script and leave the others for later. Check that each world of the chapter exists; if not, stop and say that `world-create` must build it first.

### 2. Gap list

Go through the chapter section line by line. For each event, find the mechanic in `references/mechanics.md`. Write down:

- every line, with its speaker, as the outline gives it;
- every demon, and whether `characters-create-demon` has made it;
- every photo, and whether the file is there;
- every event with no mechanic yet (marked NEW in the table);
- every gap: a missing speaker, count, place or line. Those become open questions. `references/mechanics.md` ends with the gaps already known.

### 3. Beat table

A beat is one run of steps that starts on one trigger. Plan the chapter as a table before any JSON:

| world | beat id | trigger | after | steps (short) | outline lines |
|-------|---------|---------|-------|---------------|---------------|
| scihigh | gate | start | — | J, Brii lines | Start: gate dialogue |

Then list the circles (door, after, until) and the foes (id, demon, at, count, rush, hidden, rounds). Put all three in the brief.

### 4. Brief, then wait

Write the brief (rule above). End with "Ready to implement, or do you have any questions?" Wait for "go".

### 5. Build

In this order, caller-first:

1. The page: add `story:` to the world's `runWorld` call.
2. `chapter.json` (first world of the chapter only).
3. The world's script: foes, then circles, then beats in play order.
4. Each NEW mechanic the chapter needs, one at a time, as `references/mechanics.md` says. A NEW step type is one new entry in the `STEPS` table in `worlds/engine/story.js`, the way the POC adds a cutscene step to `SCENE`.

Copy every line from OUTLINE.md character for character: the same `...`, `—`, quotes and capitals.

### 6. Check

1. `node .claude/skills/implement-story/assets/check-story.mjs <NN>-<slug>` from the repo root. It checks step shapes, ids, forms, circle doors and photos, and that **every spoken line is word for word in OUTLINE.md**. Fix every FAIL. A `warn` for a photo the user has not added yet is fine; name it in the report.
2. `python3 .claude/skills/implement-story/assets/test-story.py <NN>-<slug> <world-folder>` for each world. It plays the world headless with real taps and prints PASS when every beat is done. For a world that needs earlier progress, pass it: `... 01-school scihigh "scihigh/gate,scihigh-canteen/end"`. It needs Playwright (`pip install playwright && playwright install chromium`). `testsrv/test2.py` is the older POC test; its `/home/claude` paths do not run on this machine.
3. Play the chapter once in Chrome with the checklist in `references/example-canteen.md` ("Playthrough checklist").

### 7. Hand over

Report: the beats built, the NEW mechanics added, the check and test output, the screenshots, the photos still missing, and the open questions. Update `README.md` with one line for the chapter folder.

## Done when

- Every event of the chapter section maps to a beat, a circle, a foe or a step, and the brief's table shows which.
- `check-story.mjs` prints `0 failures`.
- `test-story.py` prints PASS for every world of the chapter, with no page errors.
- The playthrough checklist passes in Chrome: from the first world's spawn to the chapter's last step, taps only.
- The next chapter's `startForms` equal this chapter's start forms plus all its unlocks (the check script tests it when the next folder exists).
- Nothing in `school/` changed.

## Pitfalls

- **Softlock by leaving.** If she walks out mid-chapter, a spawned demon must still be there when she comes back. The runtime hides a world's Exit ring until every beat of its script is done.
- **A beat that replays.** Beats run once per chapter. Coming back out of the canteen must not replay the gate dialogue.
- **Two shapes for one line.** The POC cutscene writes a line as `{ say: "demon", text }`. In scripts, a line is always `{ who, text }`.
- **Forms that depend on order.** Two circles open at once, so she can do either first. Never hard-code forms per world: the runtime adds the chapter's `startForms` to every `unlock` step already done.
- **The flash hides the talk box.** The POC flash sits above the dialogue (z-index 9 over 5). Brii's "J—!" during the flash needs the talk box above the white.
- **POC keys.** The POC uses Space, Enter and WASD. The worlds are tap-only: a tap anywhere, the talk box included, moves the dialogue on.
