# Demon design sheet (template)

Fill one sheet per demon before any code. It goes into the task brief, and it is saved as `characters/demons/<slug>/design.md` so the next agent knows every choice and its source.

Every row has a **source**: `OUTLINE` (quote the line), `WORLDS`, `POC` (name the file and function), `user` (the user said it in this conversation), or `proposal` (your choice: the user must confirm it in the brief). A story fact is never a `proposal`: if OUTLINE.md does not give it, write it under "Open questions" and ask.

Story facts are: names, every spoken line, what it looks like where OUTLINE.md describes it, its attacks and their names, where it appears, how many there are, what it does in the story, and what happens when it dies. Sizes in metres, colours, timings, hit counts and poly counts are design numbers: you may propose them.

## Contents
1. The sheet
2. How to fill the hard rows
3. Example rows

## 1. The sheet

```markdown
# <Name> (<slug>)

## Identity
| field | value | source |
|-------|-------|--------|
| slug (folder name, demon.js `id`, a script foe's `demon`) | | proposal |
| name (fight bar, talk tag) | | OUTLINE |
| chapter and place | | OUTLINE / WORLDS |
| world folder where J fights it | | WORLDS / worlds/ |
| role (mini / normal / boss; story boss or not) | | OUTLINE |
| what it is a twisted version of | | OUTLINE |

## Size
| field | value | source |
|-------|-------|--------|
| size class (mini / normal / tall / boss) | | proposal from OUTLINE words |
| height in metres (her = 1.54 m) | | OUTLINE ratio or proposal |
| ratio to her | | computed |
| posture (upright, hunched, bent, on its tail, crawling) | | OUTLINE |
| radius on the ground (m) | | proposal (table in SKILL.md) |
| fight view (m) | | proposal (table in SKILL.md) |
| head radius headR (m) | | measured from the model |
| run speed (m/s), if the story makes it rush | | proposal |
| fits the place? (ceiling, doors, the world's open space) | | worlds/<folder>/layout.json |

## Look
| part | shape (primitives) | colour name | hex | source |
|------|--------------------|-------------|-----|--------|
| silhouette in one line | | | | OUTLINE |
| skin / main body | | | | |
| head shape | | | | |
| eyes (glowing) | | | | |
| mouth / teeth / face marks | | | | |
| horns / crest | | | | |
| arms and hands / claws | | | | |
| legs and feet (or what replaces them) | | | | |
| clothing / props on the body | | | | |
| signature feature (the one thing players remember) | | | | OUTLINE |

## Palette (one row per colour; 4–10 colours)
| name | hex | role (main / dark / accent / glow / bone) | value check against the fight ground |
|------|-----|-------------------------------------------|--------------------------------------|

## Named parts (what the game moves)
| part | pivot (Blender x, y, z) | contains | moved by |
|------|-------------------------|----------|----------|
| body | (0, 0, 0) | everything else | engine (bob, lunge, shake, ash) |
| head | the neck | everything above the neck | engine (death: it flies) |
| legL / legR | each hip | one leg and foot | engine (walk swing) |
| <extra> | | | demon.js animate / an art |

## Behaviour
| field | value | source |
|-------|-------|--------|
| rounds [min, max] | | proposal, compared with the other demons |
| hello (first line) | | OUTLINE (word for word) |
| banter lines | | OUTLINE (word for word) |
| bye (last words after death) | | OUTLINE or none |
| idle extras (what moves while it waits) | | proposal from the look |
| story mechanics (rush, count, hidden, flees, drops a photo, flash) | | OUTLINE; the story script sets them, list them here so the model has the parts |

## Attacks (one row per attack)
| id | English name | kanji | blood art? | POC art reused or new | what it looks like | hits when | extra effect (blind, shake) | dur (s) | source |
|----|--------------|-------|-----------|-----------------------|--------------------|-----------|-----------------------------|---------|--------|

## Budget
| field | target | measured |
|-------|--------|----------|
| triangles | | |
| materials (colours) | | |
| <slug>.json size | | |

## Open questions
- <each story fact the outline does not give, as a question with your proposed answer>
```

## 2. How to fill the hard rows

- **Height.** Use the outline's own words first: "about half J's height" = 0.75 m, "about twice J's height" = 3.1 m, "about 5 m" = 5 m. Her height is 1.54 m (`school/game/hero.json` is 1.81 units tall, shown at 0.85). If the outline only says "tall" or "big", propose a number inside the size class and mark it `proposal`.
- **Posture.** A bent or hunched demon is modelled bent. Its height is the bent height (what the camera sees), and the sheet says both: "3.3 m upright, 2.8 m bent".
- **Fits the place.** Read the world's `layout.json` where it fights. A storey is 3.2 m (`FLOOR` in `worlds/engine/build.js`), so an interior ceiling is about 3.0 m. A demon that the story says "bends to fit" must be taller than that upright and shorter than it bent.
- **Value check.** Write the fight ground's colour from the world's `layout.json` patches, and say if the main body colour is lighter or darker. A body within about 10 % lightness of the ground disappears; fix it with a darker outline colour (cracks, clothes) or a darker or lighter main colour.
- **Kanji.** Use short, common Japanese words (2–4 kanji) whose meaning is the English name. Blood arts start with `["血鬼術", "Blood Demon Art"]`. Plain physical attacks (a punch, a lunge) have one phrase and no 血鬼術 (the POC's `lunge` is `[["爪撃", "Clawing Lunge"]]`). List every kanji in the brief so the user can check them.
- **Lines.** Copy hello, banter and bye from OUTLINE.md character for character: the same `...`, capitals and punctuation. An attack name in the outline ("Chalk Needles") is the English name as written.
- **Rounds.** Compare with the POC: practice demons 3–5 and 4–6, the POC boss 6–8, a one-splash mini 1–1. Story words like "more hits than the Canteen demons" give a lower bound only; propose the rest.

## 3. Example rows

| field | value | source |
|-------|-------|--------|
| height | 0.75 m | OUTLINE: "about half J's height" |
| hello | "Fresh snacks... and they came to US!" | OUTLINE: Leftover Demons, Hello |
| uniform colour | faded navy `#3e4a5e` | proposal (OUTLINE says "a torn, old teacher's uniform", no colour) |
| how many Leftover Demons | ? | open question: OUTLINE says "Mini Leftover Demons appear", no count |
