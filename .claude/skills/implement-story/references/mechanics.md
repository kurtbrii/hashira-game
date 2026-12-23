# Story element → mechanic

Every event in OUTLINE.md uses one of these. **POC** means the POC (`school/game/index.html`) already does it; the runtime port (`runtime.md`) brings it over unchanged. **NEW** means nothing does it yet; the section below the table says how to add it in the POC's style. Add a NEW mechanic only when your chapter needs it, and say so in the brief.

| story element (OUTLINE.md) | in the script | POC source | status |
|---|---|---|---|
| A spoken line ("J: …", "Brii: …") | `{ who, text }` | `show`, `advance`, `#talk` | POC |
| A choice | `{ choices }` | `show` (choice buttons) | POC (no chapter uses one yet) |
| Dialogue when she arrives (school gate) | beat `on: "start"` | `startTalk` ran only when she cornered the demon | NEW trigger |
| Dialogue when she reaches a spot | beat `on: { near }` | the `dist < 2.2` check in the loop | NEW trigger |
| A place's circle; she enters it to go inside | `circles` entry → the building's door ring with `enter` | `worlds/engine` door rings | exists in the engine |
| Two circles at once; the last one after both | `circles` with `after` / `until` | — | NEW: circle order |
| Brii follows J | script `brii: "follow"` | `characters/brii/brii.json` (Brii as a Hashira) | NEW: Brii follower |
| Brii does not fight | Brii steps back during a fight | — | NEW (part of Brii follower) |
| Demons appear | foe `hidden` + `{ spawn }` | `makeFoe` | NEW: appear |
| Demons run at J | foe `rush` | the POC demon's run along `ROUTE`, turned toward her | NEW: rush |
| J walks up to a demon; the fight starts | foe at `at`; fight opens at the demon's `radius` + 1.2 m | `foes.forEach` … `d < 2.2` … `startFight` | POC |
| The demon's first line ("Hello") | demon data `hello` | `startFight` → `say(foe.id, foe.hello)` | POC |
| Talk during the fight: a fixed line after the hits OUTLINE.md names, and J's answer; every line said by the death | demon data `banter`, in hit order; the hit numbers and J's answers come from the outline | `afterHit` says a random line 35 % of the time | NEW: static talk (never random) |
| A strong demon with more hits | foe `rounds` / demon data `rounds` | `foe.rounds` | POC |
| The demon's attacks (Chalk Needles, Water Spout…) | demon data `arts` | `bloodArt`, `ARTS` | made by `characters-create-demon` |
| A group killed "in one splash" | foe `count` + `rounds: [1, 1]` | — | NEW: group foe |
| J starts with 1 water + 1 fire form | `chapter.json` `startForms` | `F.fire` switched fire on or off | NEW: form list |
| J gets more forms after a fight | `{ unlock }` in the `on: { win }` beat | — | NEW: unlock |
| The demon's last words after it dies ("the master is waiting…") | demon data `bye`, said after the ash and before the `on: { win }` beat | — | NEW (the line is `characters-create-demon` data; the runtime says it) |
| What happens after a fight (J's line, new forms) | beat `on: { win }` | — | NEW trigger |
| Demons pour in, too many to fight | foe `count`, `rush`, `fight: false` + `{ spawn }` | — | NEW: crowd (uses group + rush) |
| The light goes dark | `{ dark: true }` | — | NEW |
| The Shutter Demon steps out of the shadows | foe `hidden`, `fight: false` + `{ spawn }` | — | NEW (uses appear) |
| FLASH, the screen goes white | `{ flash: seconds }` | `#flash` (0.7 s, on every hit) | NEW: blind (longer, talk box on top) |
| Chalk Dust blinds J for a moment | the art calls the same blind overlay | — | NEW blind, used by `characters-create-demon` |
| Brii is gone | `{ brii: "gone" }` | — | NEW (part of Brii follower) |
| A photo falls to the ground; its back has words | `{ photo, back }` | `#memcard` style | NEW: falling photo |
| Clue photo at a country's start | `{ photo }` in the `on: "start"` beat | — | NEW (same falling photo, no fall: she holds it) |
| "I can sniff Brii… and the demon." | `{ who: "j", text }` | `show` | POC |
| One demon per place | one foe per world script | `CONFIG.foes` | POC |
| Cute scene with Brii | lines + `{ pose: "stand" }` close-up + `{ wait }` | `SCENE.pose` | POC + NEW `wait` |
| Brii hangs from something at the place in the boss fight (Singapore: a palm tree at Marina Bay; OUTLINE.md "Hanging Brii") | `{ brii: { hung: [x, z] } }` | — | built (Marina Bay): rope, swing, kicking legs, panicked face. The rope's knot is 6.6 m up (`ROPE_TOP` in `characters/brii.js`) |
| The sun sets over the place (the Zoo) | `{ sunset: 0.5 }`, later `{ sunset: 1 }` | — | built (Zoo) |
| A light show over the place | `{ lights: "<building id>" }` | — | built (Marina Bay) |
| "Look up, J.": the camera shows something else | `{ look: [x, z], zoom }`, then `{ wait }` | — | built (Marina Bay) |
| Parts fall off a demon in the fight (the Light Show Demon's bulbs) | `{ fall: "bulb", from }` in its `talk` | — | built (Marina Bay); the parts need their own names in the model (`bulb1`…) |
| A demon falls into the water (the Naga Demon) | foe `flees: true` + `{ sink, to }` in its `on: { win }` beat | — | built (Cruise) |
| J performs her latest Hinokami Kagura form before the short Shutter fight | `{ technique: "fire-wheel", on: "shutter" }` | `playTechnique` | built (Marina Bay) |
| Short Shutter Demon fight; it flees, and only the clue photo falls | foe `flees: true`; its last lines, the `flash` and one `photo` step in the `on: { win }` beat | `winFight` always killed | built (Marina Bay) |
| Flash; Shutter takes Brii to the next country | `{ flash }`, `{ brii: "gone" }`, `{ photo }` (clue), `{ next: true }` | — | NEW: chapter hand-off |
| Final fight in Taiwan, many slashes | foe `boss: true`, `cutscene`, high `rounds` | `bossFight`, `climax`, `CONFIG.cutscene`, `finalForm` | POC |
| "Untie Brii" button after the Shutter Demon disappears (Taiwan) | `{ choices: [{ label: "Untie Brii", go }] }` | `show` choices | the button exists; the untie animation is NOT BUILT |
| "Now that the demons are dead, we can continue our date. Shall we?" | `{ who: "brii", text }`, then `{ end }` | `finish`, `#end` | POC |

## How to add each NEW mechanic, POC style

The POC style is: data in a table, one small function per job, and timed things through `run(dur, tick, done)`. A new step type is one new entry in the runtime's `STEPS` table, like `SCENE.shout` in the POC. Each handler gets `(step, go)` and calls `go()` when it is finished.

- **Triggers (`start`, `near`, `win`).** One function, `nextBeat()`, runs when no beat is playing and she is free: it finds the first beat in the script that is not done, whose `after` beats are done, and whose `on` matches now. `start` matches at once; `near` matches by distance to `mover.pos`; `win` matches when that foe was won this page. Call it from the frame loop, like the POC's `dist < 2.2` check.
- **Circle order.** On load and after every beat: for each circle, `show = after.every(done) && !done(until)`. A hidden circle sets its door ring's `visible = false` and its `enter` to `null` (keep the real value on `door.storyEnter`), so the engine's `goThroughDoor` skips it without a change.
- **Brii follower.** Load `characters/brii/brii.json` by URL at scale 1 (it is in real metres; parts `body`, `head`, `legL`, `legR`), the way `loadHero` loads her. Each frame in `follow`: if he is more than 2.5 m behind her, route to 1.5 m behind her with `findPath` and move at her walk speed; swing his legs like `animLegs`. In a fight he walks to 3 m behind her and faces the demon. `gone` hides him. `tied` puts him at the spot, standing, arms back (rotate the arm pivots if the model has them; if not, stand still). Never let him start a fight or open a door.
- **Appear (`spawn`).** `makeFoe` builds the body but leaves `obj.visible = false` and `alive = false` while `hidden`. The step sets both on and puffs `spawn()` particles at `at`, like the POC's memory pickup.
- **Rush.** In the frame loop, only while she is free: route from the foe to her with `findPath` every 0.5 s and step along it at the demon's `speed`. The normal `d < radius + 1.2 && armed` check opens the fight. A crowd (`fight: false`) stops at 3 m instead.
- **Last words.** After `winFight` (ash done), if the demon has `bye`, `say(foe.id, bye, …)`, then run the `on: { win }` beat.
- **Group foe (`count`).** Build `count` bodies on a 1.2 m circle around `at` inside one group; that group is `foe.obj`. Use the first body's head for the neck height in `playTechnique`. The fight opens at `radius` + 1.2 m from the outside of the circle, so check `d < radius + 1.2 + 1.2` from `at`; otherwise she is already among the bodies when it opens. On the last hit every body turns to ash (`tickFinal` already walks every mesh of `foe.obj`). shortcut: only the first head flies off; give each body its own arc if the user wants it.
- **Form list and unlock.** The fight menu lists `game.json` forms whose id is in `startForms` plus the unlocked ids, in `game.json` order. This replaces the POC's `F.fire` switch (no greyed fire buttons). `{ unlock }` adds the ids to progress and shows one card, "You learned new skills!", with one clickable card per new form (blue water, red fire, short name `name[1]` only). A click opens that form's detail (water or fire, what the move does; never the full title, which stays for the cinematic). The player closes it to walk on (OUTLINE.md, Forms → "How J learns them").
- **Blind / flash.** A white `#blind` layer like `#flash`, but held: opacity 1 for the step's seconds, then fade over 0.6 s with `run`. Put `#talk` above it (z-index 10) so lines during the white still show. Export `blind(seconds, done)` so a demon art (Chalk Dust) can call it. When the step names a foe (`{ "flash": 2, "from": "shutter" }`), first light that foe's `eye3` part white for 0.5 s, then blind: the outline says the flash comes from the Shutter Demon's third eye.
- **Dark.** Lower the stage's hemisphere and sun intensity to 30 % over 0.8 s with `run`, and back. No new lights.
- **Falling photo.** Load the image as a texture on a 0.6 × 0.45 m plane. Drop it from the foe's chest (or 3 m above her) to her feet over 1.4 s, rocking side to side like a leaf. Then show the POC `.card` with the image at full size. A tap flips it to `back` (plain text on paper); the next tap closes it. A clue photo at a country's start skips the fall.
- **Flee + drop.** In `pick`, a `flees` foe's last hit plays as a normal hit (`final: false`), so no head comes off. Then `winFight` skips ash and removal, drops `drops` with the falling photo, and runs the `on: { win }` beat. The flash and `{ brii: "gone" }` in that beat take Brii; a `{ spawn }`-style puff hides the demon.
- **Wait.** `run(step.wait, () => {}, go)`.
- **Chapter hand-off.** `{ next: true }`: clear this chapter's progress, then `location.href` to `worlds/<next>/` (from the repo root). With `next: null`, show the POC `.card` with "To be continued" and no button. A chapter's first world then plays its `on: "start"` beat, which holds the clue photo.

## Gaps the outline leaves (ask, do not guess)

- Which water form and which fire form J starts with. A safe proposal is the first of each list (`water-surface-slash`, `dance`); the user confirms.
- How many forms each unlock gives, and which ones. "More water forms" has no count. There are 23 forms (11 water, 12 fire) for every fight of the game.
- Chapter 1 step 2 says "Demons come. J fights them" — are there demons in the school yard, or only in the Canteen and the Classroom Wing?
- The green building has no inside world yet (`amante` has a `door` but no `enter`). `world-create` must build `scihigh-amante` first.
- The chalkboard screech: the POC has no sound. Show it how?
- Which demons make the crowd in the green building, and how many.
- Display names: him = `Brii` (decided). Her: `J` or a real name?
- Does Brii ever fight ("does not fight in normal fights")?
- Heart memories: the outline lists them per chapter (place + text), like the POC's `CONFIG.memories`. Only School has them so far.
