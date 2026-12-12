# Worked example: School → Canteen, end to end

This shows one place done fully. It assumes the runtime exists (`runtime.md`) and that `characters-create-demon` has made the Leftover Demon with the id `leftover`.

## 1. What the outline says

From `story/OUTLINE.md`, chapter 1:

- Start: "Two circles show at once: Canteen and Classroom Wing. J picks which one first." The gate dialogue comes before.
- Canteen: the memory talk (3 lines), "Mini Leftover Demons appear. J: 'Shall we?'", "The mini demons run at J. In one splash, J unleashes her skill and kills them.", "'We're done here!' J gets more water forms (water only)."
- The Leftover Demons' look, "Hello" and banter: these belong to `characters-create-demon`, not here.

## 2. What the worlds give

- `worlds/scihigh/layout.json`: spawn `[-40, 49]` (outside the gate). Building `canteen` has `door: [35, 43.5]` and `enter: "../scihigh-canteen/"`. Building `ring-n` (Classroom Wing) has `door` and `enter: "../scihigh-classrooms/"`. Building `amante` has a `door` but **no `enter`**: its inside does not exist yet.
- `worlds/scihigh-canteen/layout.json`: a 28 × 24 m map with the 14 × 10 m room in the middle. Spawn `[0, 2.9]` (J's fight spot; Brii at `[1.2, 3.5]`), Exit ring `[0, 4.3]`, the door gap in the front wall at x −1…1, z 5. Four tables at x ±5.2, z 0 and 2.6 block; the middle floor is open. The macaroon heart is at `[4.5, −2.1]`, by the counter. Never script her to stop closer to the door than z ≈ 3.1: she goes through a door within 1.2 m of its ring.

## 3. Beat table (goes in the brief)

| world | beat id | trigger | after | steps (short) | outline lines |
|-------|---------|---------|-------|---------------|---------------|
| scihigh | gate | start | — | J, Brii, Brii | Start: gate dialogue |
| scihigh-canteen | memory | start | — | J, Brii, J; spawn leftovers; J "Shall we?" | Canteen 1, 2 |
| scihigh-canteen | end | win leftovers | — | J "We're done here!"; unlock | Canteen 3, 4 |

Circles in `scihigh`: canteen and ring-n after `scihigh/gate`, each until its own `end`; amante after both ends.

Foe in `scihigh-canteen`: `leftovers`, demon `leftover`, at `[0, -0.9]` (in front of the counter, as if they crawled out of the leftovers; 15 fit in a 5 × 3 grid, x −2.4…2.4 step 1.2, z −2.0, −0.9, 0.2), `count: 15`, `rush`, `hidden`, `rounds: [1, 1]` ("in one splash").

Open questions in the brief: which forms "more water forms" means and how many; that `amante` needs an inside world.

## 4. The files

`story/chapters/01-school/chapter.json`:

```json
{ "title": "School", "first": "scihigh", "startForms": ["water-surface-slash", "dance"], "next": null }
```

`story/chapters/01-school/scihigh.json`:

```json
{
  "brii": "follow",
  "circles": [
    { "door": "canteen", "after": ["scihigh/gate"], "until": "scihigh-canteen/end" },
    { "door": "ring-n", "after": ["scihigh/gate"], "until": "scihigh-classrooms/end" },
    { "door": "amante", "after": ["scihigh-canteen/end", "scihigh-classrooms/end"] }
  ],
  "beats": [
    { "id": "gate", "on": "start", "steps": [
      { "who": "j", "text": "Wow, it brings back memories!" },
      { "who": "brii", "text": "IKR." },
      { "who": "brii", "text": "Shall we, my love?" }
    ] }
  ]
}
```

`story/chapters/01-school/scihigh-canteen.json`:

```json
{
  "brii": "follow",
  "foes": [
    { "id": "leftovers", "demon": "leftover", "at": [0, -0.9], "count": 15, "rush": true, "hidden": true, "rounds": [1, 1] }
  ],
  "beats": [
    { "id": "memory", "on": "start", "steps": [
      { "who": "j", "text": "Do you remember my favorite tinda?" },
      { "who": "brii", "text": "Yes, I know, it's pineapple juice! I asked you before what your favorite tinda in the canteen was... and I'm glad I did, because I met you." },
      { "who": "j", "text": "Aww, so sweet." },
      { "spawn": "leftovers" },
      { "who": "j", "text": "Shall we?" }
    ] },
    { "id": "end", "on": { "win": "leftovers" }, "steps": [
      { "who": "j", "text": "We're done here!" },
      { "unlock": ["water-wheel"] }
    ] }
  ]
}
```

The `unlock` list is a placeholder until the user answers the open question. Do not ship a guess.

`worlds/scihigh-canteen/index.html`, the one changed line:

```js
runWorld({ builders: { wall: addWall, kitchen: addKitchen, counter: addCounter, table: addTable, sink: addSink },
  story: "../../story/chapters/01-school/scihigh-canteen.json" });
```

`worlds/scihigh/index.html` gets the same `story:` option, pointing at `scihigh.json`.

## 5. What happens in play

1. `scihigh` opens. Progress is empty, so `gate` runs: three lines; Brii stands behind her. No circles show yet.
2. `gate` ends and is saved. Both circles show (canteen, ring-n). Amante's does not.
3. She taps the canteen and walks there (the engine's route finding). She stops on the ring; the canteen page opens.
4. `memory` runs: three lines. `spawn` puffs 15 Leftover Demons in front of the counter. J says "Shall we?". The Exit ring stays hidden.
5. The beat ends. She is free, so the Leftovers rush her through the door at their `speed`. Within their `radius` + 1.2 m the fight opens: their `hello` line, then the move menu with her two forms.
6. She picks a form. The POC cinematic plays; `rounds` is 1, so it is the final blow: all five turn to ash.
7. `end` runs: "We're done here!", then a "New form" note. The beat is saved. Now every beat is done, so the Exit ring shows.
8. She walks to Exit and comes out at the canteen door (`?at=canteen`). `gate` does not replay. The canteen circle is gone; the Classroom Wing circle is still there. Her forms now include the unlocked one.

## 6. Check it

```bash
node .claude/skills/implement-story/assets/check-story.mjs 01-school
python3 .claude/skills/implement-story/assets/test-story.py 01-school scihigh-canteen
python3 .claude/skills/implement-story/assets/test-story.py 01-school scihigh
python3 .claude/skills/implement-story/assets/test-story.py 01-school scihigh "scihigh/gate,scihigh-canteen/end,scihigh-classrooms/end"
```

Expected: `0 failures`, with warns that `amante` has no `enter` page yet and that `scihigh-classrooms/end` is in a place not built yet. Then `PASS` for each world. The last run checks that the Amante circle is the only story circle when both places are done (`circles shown:` lists only `Mayor Amben S. Amante Bldg.`; until its inside page exists, `enter` is empty and it is not listed, so this run is for after `scihigh-amante` is built).

## Playthrough checklist (any chapter, in Chrome)

Serve the repo root (`python3 -m http.server <free port> --bind 127.0.0.1`) and open the chapter's first world with `?fresh`. Use taps only.

1. The first beat plays at once. Every line names the right speaker, and the text matches the outline.
2. A tap anywhere (the canvas or the talk box) finishes the typing, and the next tap goes on. She does not walk during a line.
3. Brii follows her at a short distance, walks around buildings, and never blocks her.
4. Only the circles the outline allows are showing. Tapping a hidden one's building does not open it.
5. Each fight opens the POC way: she walks to the demon, or it runs to her. The move menu lists only her forms for this point in the story.
6. The fight cinematic plays the full title (breathing style → form → name), one phrase at a time.
7. After the fight: the win lines, the "New form" notes, and the circles update.
8. Leave a place mid-way and come back: nothing is lost, nothing replays, no demon is missing.
9. Flash, dark, photo and Brii steps look right: the white hides the world but not the line; the photo falls, shows, turns over and closes.
10. The last step goes to the next chapter's first world, or shows "To be continued".
11. Reload with `?fresh`: the chapter starts over. Open a new tab: also fresh.
12. The console shows no errors from the page (ignore `chrome-extension://`).
