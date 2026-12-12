# Chalk Demon (chalk)

The design sheet for the Chalk Demon. Every row names its source. A `proposal` is a design number that the user did not confirm yet.

## Identity
| field | value | source |
|-------|-------|--------|
| slug | `chalk` | proposal (already in `characters/demons/index.js`) |
| name | Chalk Demon | OUTLINE: "The Chalk Demon speaks first" |
| chapter and place | 1 School, Classroom Wing | OUTLINE |
| world folder | `worlds/scihigh-classrooms` | worlds/ |
| where it waits | the second-floor landing at the top of the stairs, over the comfort rooms | `worlds/scihigh-classrooms/landmarks.js` (`addComfortRoom`) |
| role | one strong story demon; not a boss | OUTLINE: "one strong demon" |
| twisted version of | a teacher | OUTLINE: "a torn, old teacher's uniform", "school ID", "red marks on a test" |

## Size
| field | value | source |
|-------|-------|--------|
| size class | tall | OUTLINE: "Tall and very thin" |
| height | 2.8 m bent (`HEIGHT`), about 3.1 m upright | proposal: taller than a 3.0 m classroom ceiling upright, shorter bent |
| ratio to her | 1.8 × bent, 2.0 × upright | computed from 1.54 m |
| posture | torso leans 35° forward from the hip; the head hangs forward | OUTLINE: "It bends over to fit under the classroom ceiling" |
| radius | 1.2 m (the fight opens at 2.4 m) | proposal (tall class) |
| view | 7.5 | max(7.5, 2.6 × 2.8 = 7.3) |
| headR | 0.26 m | measured (`check()`) |
| speed | 3.5 m/s | proposal (the outline never makes it rush) |
| fits the place? | No ceiling on the landing in the world (walls are 2.4 m, open top), so the bent 2.8 m model fits. The space up there is an L inside railings: the 4.8 × 5.3 m comfort-room roof plus the 3.0 × 1.8 m landing. That is less than the tall class's 8 m fight space. | `layout.json`: `landing` 3.0 × 1.8 m + `cr` roof 4.8 × 5.3 m at 3.2 m; open question |

## Look
| part | shape (primitives) | colour name | hex | source |
|------|--------------------|-------------|-----|--------|
| silhouette | a tall, thin, bent figure in a dark suit; long arms to its knees with white chalk-stick fingers; a pale head with two red rings | | | OUTLINE |
| skin | thin cylinders (neck, forearms, shins) and balls | chalk | `#e6e1d3` | OUTLINE "Chalk-white, dusty skin"; hex proposal |
| cracks | thin slate lines, half sunk in the skin, in zigzags on the forearms and head | slate | `#3b4a44` | OUTLINE "cracked like an old blackboard"; hex proposal |
| head | a long ball, no mouth, hangs forward | chalk | `#e6e1d3` | OUTLINE "No mouth" |
| face words | mesh text "LATE" on the forehead and "0/100" where a mouth would be | slate | `#3b4a44` | OUTLINE "chalk words are scribbled on its face"; the words are a proposal, taken from its own lines |
| eyes | two glowing rings (glow 3.0) | red | `#e0213a` | OUTLINE "two red circles, like a teacher's red marks"; POC blood red |
| hands and fingers | a bony knuckle ball, 4 long thin fingers per hand, each ends in a chalk stick | chalk_dk / chalk / stick | `#b9b2a1` / `#e6e1d3` / `#f7f3ea` | OUTLINE "Long fingers that end in sticks of chalk" |
| uniform | blazer cone with a ragged hem, sleeves torn at the elbow, trousers torn above the knee, dirty shirt front, old shoes | navy / navy_dk / chalk_dk | `#3e4a5e` / `#2c3544` / `#b9b2a1` | OUTLINE "A torn, old teacher's uniform"; colours proposal |
| ID | blue lanyard from the neck, a card broken in two that hangs straight down in front of the bent chest | lanyard / card | `#2f5d8a` / `#f5f0e6` | OUTLINE "A broken school ID hangs from its neck"; colours proposal |
| signature | chalk-stick fingers and red-ring eyes | | | OUTLINE |

## Palette (9 colours)
| name | hex | role | value check against the landing slab `#cfd3cf` (about 82 % lightness) |
|------|-----|------|-------------------------------------------------------------------------|
| chalk | `#e6e1d3` | main skin | about 86 %: only 4 % lighter, so the skin alone does not read on the slab. The navy uniform carries the shape. |
| chalk_dk | `#b9b2a1` | knuckles, knees, shirt | about 68 %: a bit darker |
| slate | `#3b4a44` | cracks, face words | much darker: reads |
| navy | `#3e4a5e` | blazer, sleeves (the main dark mass) | about 31 %: reads strongly |
| navy_dk | `#2c3544` | trousers, belt, shoes | darker still |
| stick | `#f7f3ea` | chalk sticks | lightest |
| red | `#e0213a` | eyes, glow 3.0 | glow |
| card | `#f5f0e6` | ID card | light accent |
| lanyard | `#2f5d8a` | lanyard, card stripe | accent |

## Named parts
| part | pivot (Blender x, y, z) | contains | moved by |
|------|-------------------------|----------|----------|
| body | (0, 0, 0) | torso, belt, blazer hem, shirt, neck, arms, hands, chalk fingers, lanyard and ID | engine |
| head | the neck, (0, −0.69, 2.38) | head ball, eye rings, face words, head cracks | engine (death); `animate` tilts it while attached |
| legL / legR | (∓0.13, 0, 1.4) | one trouser leg with its torn hem, shin, knee and shoe | engine (walk) |

## Behaviour
| field | value | source |
|-------|-------|--------|
| rounds | [5, 5] | OUTLINE "Fights": Chalk Demon, 5 hits; user: fixed |
| hello | "You two are LATE for class!" | OUTLINE: "The Chalk Demon speaks first" |
| banter | "Detention!", "Zero out of a hundred!" (in hit order: after hit 2, after hit 4) | OUTLINE: Classroom Wing, step 3 |
| bye | "Hehe... the master is waiting for you two... in the JHS building..." | OUTLINE: "After it dies" |
| other lines | "Not for you. You still owe me a final exam.", "Books away. Swords out!" and all of J's and Brii's answers | OUTLINE; they belong to the story script, not `demon.js` |
| idle extras | fine chalk dust falls from its fingertips; its head tilts slowly | proposal |
| story mechanics | none: one demon, it waits on the landing and does not rush | OUTLINE |

## Attacks
| id | English | kanji | blood art? | new or POC | looks like | hits at | extra | dur (s) | source |
|----|---------|-------|-----------|------------|------------|---------|-------|---------|--------|
| needles | Chalk Needles | 白墨針 | yes (like the POC's Blood Sickles) | new, from `sickles` | 5 chalk sticks fly from 1.6 m to her chest in a closing fan | 0.75 s | none | 1.3 | OUTLINE "it throws chalk sticks"; kanji proposal |
| dust | Chalk Dust | 白墨粉 | yes | new, from `mist` | white puffs roll from it to her, then her view goes white | 0.9 s | `g.blind(0.8)`, not when she dodged | 1.6 | OUTLINE "a white cloud that blinds J for a moment"; kanji proposal |
| screech | Screech | 金切声 | yes | new | 3 white rings grow along the floor from it to her and fade | 0.6 s | camera shake 0.5 s | 1.4 | OUTLINE "chalk on a blackboard, a shockwave"; kanji proposal |

All three start with `["血鬼術", "Blood Demon Art"]`. There is no `lunge`: the outline gives it exactly three attacks. Every height in the arts is measured from the demon's own floor (`k.foe.pos.y`), so they work on the second floor.

## Budget
| field | target | measured |
|-------|--------|----------|
| triangles | ≤ 12 000 (tall) | 5 896 |
| materials | ≤ 10 | 9 |
| `chalk.json` | ≤ 600 KB | 349 KB |

## Open questions
- **Fight space.** The landing and the comfort-room roof give an L of 4.8 × 5.3 m plus 3.0 × 1.8 m inside the railings, less than the tall class's 8 m. The POC lands her 2.4 m past the demon after a slash, which can put her past a railing. Proposal: `world-create` widens the second floor, or the story script places the fight in the corridor.
- **Face words.** "LATE" and "0/100" (from its own lines). Proposal; the outline does not name them.
- **Kanji.** 白墨針 (Chalk Needles), 白墨粉 (Chalk Dust), 金切声 (Screech). The user should check them.
- **Colours.** Navy uniform, slate cracks and words, blue lanyard: proposals.
