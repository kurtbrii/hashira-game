# Catfish Demon (catfish)

The design sheet for the Catfish Demon. Every row names its source. The user approved the brief with every `proposal` below.

## Identity
| field | value | source |
|-------|-------|--------|
| slug | `catfish` | approved proposal |
| name | Catfish Demon | OUTLINE |
| chapter and place | 4 Vietnam, the Mekong River, on a riverbank | OUTLINE / user |
| world folder | none yet | worlds/ |
| role | one story demon; not a boss | OUTLINE |
| twisted version of | the river: mud and a broken boat | OUTLINE "a twisted version of its place" |

## Size
| field | value | source |
|-------|-------|--------|
| size class | tall; needs a clear radius of 8 m | approved proposal / user |
| height | 3.0 m (`HEIGHT`), measured 2.96 m | approved proposal |
| ratio to her | 1.92 × | computed from 1.54 m |
| posture | front raised on two side fins, tail curled behind; no legs | approved proposal |
| radius | 1.4 m (the fight opens at 2.6 m) | approved proposal |
| view | 7.8 | max(7.5, 2.6 × 3.0) |
| headR | 0.68 m | measured (`check()`); the brief estimated 0.55 |
| speed | 3.5 m/s, not used | approved proposal |

## Look and palette (9 colours)
| name | hex | glow | role | source |
|------|-----|------|------|--------|
| mud | `#6b5236` | none | skin, skull, fin spines | OUTLINE "muddy" |
| back | `#3a2c22` | none | back, fin webs, whiskers, brows | approved proposal |
| belly | `#c9b48a` | none | belly, lower jaw | approved proposal |
| wet | `#8a6a3f` | none | mud clumps | approved proposal |
| wood | `#a0522d` | none | boat planks, mast | OUTLINE "broken boat" |
| darkwood | `#5a3320` | none | boat planks, rails | approved proposal |
| eye | `#ffd23f` | 3.5 | eyes with a slit pupil | approved proposal |
| mouth | `#2a1020` | none | mouth, pupils, nostrils | POC |
| teeth | `#fffaf0` | none | teeth | POC |

The riverbank must be clearly lighter than `mud`, or the demon blends into the ground.

## Named parts
| part | pivot (Blender x, y, z) | contains | moved by |
|------|-------------------------|----------|----------|
| body | (0, 0, 0) | the raised front, belly, side fins, boat | `animate` (breathing); engine |
| head | (0, -0.15, 2.15) | skull, mouth, teeth, eyes, four short whiskers | engine (death: it flies) |
| whiskerL / whiskerR (inside head) | the corners of the mouth | one long whisker each | `animate` sways them |
| tail | (0, 0.95, 0.45) | tail and tail fin | `animate` flicks it |

## Behaviour
| field | value | source |
|-------|-------|--------|
| rounds | [8, 8] | OUTLINE "Fights": 8 hits |
| hello | "No boat crosses my river." | OUTLINE |
| banter | after hit 2 "You're getting wet!"; after hit 5 "My whiskers! I just grew those!" | OUTLINE |
| bye | "He's... under the little bridge..." | OUTLINE |
| other lines | "The noisy one? He scared away my dinner." and all of J's lines | OUTLINE; they belong to the story script |
| death | the head comes off | approved proposal, from J's "Wait until I cut your head." |

## Attacks
| id | English | kanji | blood art? | looks like | hits at | dur (s) | source |
|----|---------|-------|-----------|------------|---------|---------|--------|
| whiskerLash | Whisker Lash | 髭打ち | no | a long whisker whips out in a wide curve and cracks on her | 0.5 s | 1.3 | name OUTLINE; rest approved proposal |
| mudWave | Mud Wave | 泥波 | yes | a brown wall of mud rolls from the demon over her | when it reaches her, about 0.9 s | 1.6 | name OUTLINE; rest approved proposal |

## Budget
| field | target | measured |
|-------|--------|----------|
| triangles | ≤ 12 000 (tall) | 11 258 |
| materials | ≤ 10 | 9 |
| `catfish.json` | ≤ 600 KB | 424 KB |
