# Story data schema

The game reads JSON. People read `story/OUTLINE.md`. The JSON copies lines from the outline word for word and adds only the things a game needs: positions, triggers, order and ids.

All file paths inside story JSON are **from the repo root** (`story/photos/clues/by_the_bay.jpg`). The runtime turns them into URLs from its own location, the way `characters/hero.js` finds `school/game/hero.json`.

## Files

| file | one per | holds |
|------|---------|-------|
| `story/game.json` | game | display names, every form, the final form |
| `story/chapters/<NN>-<slug>/chapter.json` | chapter | first world, forms at the start, next chapter |
| `story/chapters/<NN>-<slug>/<world-folder>.json` | world with story | foes, circles, beats |
| `story/photos/<country>-<place>.<ext>` | memory photo | real photos of Brii and J. The user adds them. |
| `story/photos/clues/<place>.jpg` | clue photo | a real photo of Brii and J in that country, cropped square, as a real JPEG (iPhone photos are HEIC, which Chrome cannot show). The full-size file goes in `story/photos/originals/`, which git ignores. |

The script file name is the world's folder name in `worlds/`: `scihigh-canteen.json` plays in `worlds/scihigh-canteen/`. A world with no story has no script.

## Progress (what lasts between pages)

Each chapter keeps one list of finished beats in `sessionStorage` under `hashira:<NN>-<slug>`, as `"<script>/<beat id>"` strings, plus the form ids unlocked so far. It lasts while the tab is open. It is not a save: a new tab starts the chapter fresh, and `{ "next": true }` clears it. Test switches on the page URL:

| switch | effect |
|--------|--------|
| `?test` | exposes `window.__story` (and `window.__world`) |
| `?fresh` | clears this chapter's progress first |
| `?done=a/b,c/d` | marks those beats done first (start a world mid-chapter) |

## game.json

```json
{
  "names": { "j": "J", "brii": "Brii" },
  "start": "scihigh-canteen",
  "forms": [
    { "id": "water-surface-slash", "el": "water", "form": ["壱ノ型", "First Form"], "name": ["水面斬り", "Water Surface Slash"], "shape": "arc" },
    { "id": "dance", "el": "fire", "name": ["円舞", "Dance"], "shape": "arc" }
  ],
  "finalForm": { "id": "nine-years-of-love", "el": "dual", "form": ["終ノ型", "Final Form"], "name": ["九年の愛", "9 Years of Love"], "shape": "twin" }
}
```

- `names`: speaker key → name shown in the talk box. Demons are named by their own data.
- `start`: the world the whole game starts in (the opening cutscene). The ending card's "Play again" opens it with `?fresh`.
- `forms`: copy `CONFIG.techniques` from the POC in the same order and add an `id`. Keep every other key (`el`, `form`, `name`, `shape`, `n`, `flip`, `guard`). The ids:

| water | fire |
|-------|------|
| `water-surface-slash`, `water-wheel`, `flowing-dance`, `striking-tide`, `whirlpool`, `drop-ripple-thrust`, `constant-flux`, `dead-calm` | `dance`, `clear-blue-sky`, `raging-sun`, `fire-wheel`, `sunflower-thrust`, `fake-rainbow`, `dragon-sun-halo-head-dance` |

- `finalForm`: the POC `CONFIG.finalForm` with an id. Only a boss cutscene opens it.

## chapter.json

```json
{ "title": "School", "first": "scihigh", "startForms": ["water-surface-slash", "dance"], "next": null }
```

| key | meaning |
|-----|---------|
| `title` | the chapter's name from OUTLINE.md, for people and test output |
| `first` | the world folder where the chapter starts |
| `startForms` | form ids J has when the chapter starts. Chapter 1: the outline's "1 water form and 1 fire form". Later chapters: the previous start plus every unlock before it. |
| `next` | the next chapter's first world folder, or `null` (not built yet, or the last chapter) |

## World script

```json
{
  "brii": "follow",
  "foes": [ ... ],
  "circles": [ ... ],
  "hearts": [ ... ],
  "beats": [ ... ]
}
```

| key | meaning |
|-----|---------|
| `brii` | Brii when the page opens: `"follow"`, `"gone"`, `{ "tied": [x, z] }` or `{ "hung": [x, z] }`. Steps change it later. |
| `foes` | the demons placed in this world (may be empty) |
| `circles` | story doors in this world (only worlds that have them). Door rings not listed stay as the engine draws them. |
| `hearts` | NEW. Heart memories: `[{ "at": [x, z], "text": "…" }]`. A floating red heart (the POC's). Put it where the camera sees it: the camera looks from +x +z, so a building hides about 1.3 × its height of ground on its −z side and 1 × on its −x side. She walks into it, and the POC `#memo` card shows "A memory" and `text`. With `"photo": "story/photos/thailand-zebra.jpg"` in place of `text`, the photo shows full size in its polaroid until a tap. Optional, any order, never blocks the story. Saved as picked up. |
| `beats` | the story, in play order |

### Foe

```json
{ "id": "leftovers", "demon": "leftover", "at": [0, 6.5], "count": 5, "rush": true, "hidden": true, "rounds": [1, 1] }
```

| key | default | meaning |
|-----|---------|---------|
| `id` | required | unique in this script. Used as a speaker (`who`), by `spawn`, by `on.win` and by a beat's `foe`. |
| `demon` | required | the demon's slug in `characters/demons/` (made by `characters-create-demon`). Body, name, `hello`, `banter`, `bye`, `arts`, `rounds`, `radius`, `speed` and `tag` come from there. |
| `at` | required | `[x, z]` in metres, on walkable ground of this world |
| `count` | 1 | NEW. Several bodies around `at` that fight as one foe; the last hit kills all of them. |
| `rush` | false | NEW. Runs at her (route finding, at the demon's `speed`) while she walks, instead of standing still. The fight opens at the demon's `radius` + 1.2 m either way. |
| `hidden` | false | NEW. Not in the world until a `spawn` step. If that beat is already done, it shows on load. |
| `fight` | true | false = never opens a fight (a crowd, or the Shutter Demon in the green building) |
| `rounds` | from demon | `[min, max]` hits, when the story needs a different count (one splash = `[1, 1]`). The story always uses a fixed count (`[n, n]`, OUTLINE.md "Fights"). |
| `arts` | from demon | the attacks it may use in this fight. The Shutter Demon's country fights use `["lunge"]`: its Demon Flash attack right before the story's flash looks like the flash plays twice. |
| `talk` | — | NEW. The fight's static talk: `{ "<hit number>": [steps] }`, the steps that run right after that hit (the demon's line, then J's answer). Hits not listed have no talk. The runtime never picks a random `banter` line. Every hit number is below the hit count, so every line is said before the demon dies. ex: `{ "2": [{ "who": "chalk", "text": "Detention!" }, { "who": "j", "text": "I never got detention. I won't start now." }] }`. When the lines depend on J's form for that hit, give one list per element, always both: `{ "2": { "water": [steps], "fire": [steps] } }` (the Merfang Demon). |
| `flees` | false | NEW. The last hit does not kill: no head off, no ash. The `on.win` beat still runs. |
| `drops` | — | NEW. Photo paths, one per hit: hit 1 knocks the first off the foe's cloak, like armor breaking (the cloak shrinks a step). Each photo lands near the foe and stays there until a `collect` step. |
| `boss` | false | POC boss: at one hit left, `cutscene` plays, then only `finalForm` can be picked |
| `cutscene` | — | the boss's steps (same step shapes as beats) |

### Circle

```json
{ "door": "amante", "after": ["scihigh-canteen/end", "scihigh-classrooms/end"], "until": null }
```

| key | meaning |
|-----|---------|
| `door` | a building `id` in this world's `layout.json` that has `door` and `enter` |
| `after` | beats that must be done before the ring shows. `[]` = from the start. |
| `until` | a beat that hides the ring again when done (the place is finished). Optional. |

A hidden circle has no ring and does not open its page. Two circles with the same `after` show at once.

### Beat

```json
{ "id": "end", "on": { "win": "leftovers" }, "after": [], "foe": null, "steps": [ ... ] }
```

| key | meaning |
|-----|---------|
| `id` | unique in this script. Saved as `"<script>/<id>"`. |
| `on` | when it starts: `"start"` (the page opens), `{ "near": [x, z], "r": 3 }` (she comes within `r` m), or `{ "win": "<foe id>" }` (that fight is won). `"choice"`: never by itself, only when a choice's `go` plays it |
| `after` | other beats that must be done first (any script of the chapter) |
| `foe` | the foe that `{ "attack": true }` fights in this beat |
| `guide` | true = while this `near` beat waits for her, a red arrow beside her points to its place and a red ring marks it. Use it when the place is off screen. |
| `steps` | what happens, in order |

A beat runs once per chapter. It is saved as done when its last step ends. While a beat runs she cannot walk, and foes do not move.

### Steps

A step has exactly one action key.

From the POC (same shapes, same behaviour):

| step | does |
|------|------|
| `{ "who": "j", "text": "Shall we?" }` | one line in the talk box, typed out; a tap shows it all, the next tap goes on. `who`: a key of `names` or a foe id (the tag shows that demon's `name` in its `tag` colour). |
| `{ "choices": [{ "label": "…", "go": "<beat id>" }, { "attack": true }] }` | buttons. `go` plays another beat of this script. `attack` starts the fight with the beat's `foe`; its button shows her first form's name. `{ "label": "Continue to The Cruise", "next": true }` opens the next chapter, like the `next` step but only when the player taps it. |
| `{ "pose": "kneel" }` / `{ "pose": "stand" }` | she kneels; stand also gives the close-up camera |
| `{ "card": "…" }` | flashback text on a sepia world, 2.6 s |
| `{ "shout": "…" }` | big slammed text with a shake, 1.6 s |
| `{ "aura": true }` | water and fire spirals around her, 2.2 s |

The POC cutscene wrote a line as `{ "say": "demon", "text": "…" }`. In scripts it is `{ "who": "…", "text": "…" }`.

NEW (see `mechanics.md` for how each is built):

| step | does |
|------|------|
| `{ "spawn": "<foe id>" }` | a hidden foe comes: the ground shakes, black smoke as big as the foe rises just behind its `at`, then it steps out of the smoke (2.4 s) |
| `{ "brii": "follow" }`, `{ "brii": "gone" }`, `{ "brii": { "tied": [x, z] } }`, `{ "brii": { "hung": [x, z] } }`, `{ "brii": { "flop": [x, z] } }` | Brii follows her, is gone, is tied at a spot, hangs there from a rope (he swings, kicks and panics), or flops there like a fish |
| `{ "unlock": ["water-wheel"] }` | adds forms and shows one card, "You learned new skills!", with one clickable card per new form (blue water, red fire, short name only). A click opens that form's detail (water or fire, what the move does; never the full title). The step ends when the player closes it. |
| `{ "photo": "story/photos/clues/by_the_bay.jpg", "at": [x, z], "back": "Catch me, Hashira." }` | a photo falls at `at`, a few metres from her (OUTLINE.md "Photos"), and glows like a heart. She can walk again; the beat waits until she walks into it. Then it shows full size; a tap turns it to `back` (if any), the next tap closes it. Without `at`, she already holds the photo: it shows at once (a country's start). |
| `{ "jump": "<foe id>", "to": [x, z] }` | the foe leaps from where it stands to `to` (an arc, about 0.8 s), and the ground shakes when it lands (the POC `S.shake`). Its `at` becomes `to`. The Chalk Demon drops from the landing to the courtyard this way. |
| `{ "flash": 2 }` | the screen goes white and stays white for that many seconds (and while a line is showing), then fades. The next step starts on the white, so its line shows before the fade. The flash takes every demon in the world: none is left when the white fades. Add `"from": "<foe id>"` to light that foe's `eye3` white for 0.5 s first (the Shutter Demon's third eye). |
| `{ "dark": true }` / `{ "dark": false }` | the light goes down or comes back |
| `{ "sunset": 0.5 }` | the light, sky and sea turn toward sunset over 4 s: 0.5 = golden, 1 = deep orange. It stays after a reload. Day worlds only. |
| `{ "wait": 2 }` | nothing for that many seconds (a quiet moment) |
| `{ "fall": "bulb", "from": "<foe id>" }` | every part of the foe's model whose name starts with `bulb` drops, bounces and breaks into sparks (1.4 s) |
| `{ "sink": "<foe id>", "to": [x, z] }` | the foe topples over the side in an arc and lands in the water at `to` with a splash (1.6 s), then it is gone. The foe needs `flees: true`, so the last hit leaves its head on. |
| `{ "technique": "<form id>", "on": "<foe id>" }` | she performs that form on the foe by herself, full title and all. It is not a hit, and the foe stays. She lands beside it, so its fight opens when the beat ends. |
| `{ "lights": "<building id>" }` | coloured beams sweep the sky from that building's roof until she leaves the world |
| `{ "look": [x, z], "zoom": 85 }` | the camera looks at that spot and shows `zoom` metres from top to bottom, until the next `look` or the end of the beat |
| `{ "next": true }` | goes to `chapter.json` `next`, and clears this chapter's progress. With `next: null` it shows "To be continued". |
| `{ "end": "…" }` | the POC ending card: "Happy anniversary.", that text and "Play again" |
| `{ "collect": "<foe id>" }` | the photos that foe's hits knocked off (`drops`) fly into her one after another, then an album shows them one polaroid at a time ("3 / 10"): ◀ ▶, the arrow keys or a swipe turn them (round from the last to the first), and only its "Finished Looking" button closes it and goes on |
| `{ "untie": true }` | Brii is hung: the rope snaps, he falls on his face, stands up with his normal face. Follow it with `{ "brii": "follow" }` |
| `{ "lantern": "9 years. Many more.", "at": [x, z] }` | a paper sky lantern with those words rises from `at` into the sky (7 s); the camera follows it |
| `{ "sepia": true }`, `{ "sepia": false }` | the whole world stays sepia (a flashback scene) until `sepia: false`. Without it, only `card` steps are sepia. |
| `{ "movie": true }`, `{ "movie": false }` | a movie cutscene: black bars, no HUD, buttons or "Tap to continue"; taps and Space do nothing; each line types slower and goes on by itself (1.4 s + 30 ms a letter after it is typed); cards stay 4.5 s with slow fades. The end of the beat turns it off. Keep `choices` and walking outside it: a movie eats taps. |
| `{ "music": "sad" }` | crossfades the music to that mood's song (made in code: `worlds/engine/music.js` SONGS) until the next `music` step or the next page. Moods: `memory`, `montage`, `explore` (every page starts with it; each country has its own), `fight` and `boss` (fights play these by themselves: `boss` for a `boss: true` foe, then back), `sad`, `ending`. |
| `{ "begin": true }` | a black screen with one Begin button; the story waits for the click. Chrome plays no sound before a tap on the page, so the game's first beat starts with it. |
| `{ "outfit": "school" }`, `{ "outfit": "hashira" }` | J and Brii in their SciHigh uniforms (her off-white blouse and apple-green skirt, his off-white polo and black pants, no swords) or back in their Hashira gear (`characters/outfit.js`) |
| `{ "face": "j" }`, `{ "face": "brii" }` | that one turns slowly (0.8 s) to face the other. Brii keeps it while he stands (tied, or after a `walk`); in `follow` he faces her anyway. |
| `{ "reel": "hunt" }`, `{ "reel": false }` | cuts to a film shot over the world (`worlds/engine/reel.js`): a small set made only for the camera, with its own slow camera move. The first cut fades in; later cuts dip to black. Put the `card` after it: the words show over the shot. `false` fades back to the world. Shots: `hashira` (the two students become Hashira; the flash at 4.2 s), `hunt` (a crowd of demons, both slashing), `together` (walking into a sunset), `canteen` (sepia), `singapore`, `thailand`, `vietnam`, `taiwan`. |
| `{ "walk": "j", "to": [x, z] }`, `{ "walk": "brii", "to": [x, z], "run": true }` | she or Brii walks (or runs, without spray) there by themselves; the step ends when they arrive. Brii then stands still until a `brii` step. |
| `{ "world": "scihigh" }` | opens another world of the same chapter and keeps the chapter's progress (the opening goes from the canteen to the gate). The beat is saved as done first. |

Every `text` (lines and hearts), `label`, `card`, `shout`, `back` and `end` must be word for word in OUTLINE.md. `check-story.mjs` fails otherwise.
