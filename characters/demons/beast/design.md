# Beast Demon (beast)

The design sheet for the Beast Demon. Every row names its source. The user approved the brief with every `proposal` below.

## Identity
| field | value | source |
|-------|-------|--------|
| slug | `beast` | approved proposal |
| name | Beast Demon | OUTLINE |
| chapter and place | 3 Thailand, the Zoo (Safari World, last stage), by day | OUTLINE / WORLDS |
| world folder | none yet | worlds/ |
| role | one story demon; not a boss | OUTLINE |
| twisted version of | the zoo: "It is the keeper, and people are the exhibit" | OUTLINE |

## Size
| field | value | source |
|-------|-------|--------|
| size class | tall | approved proposal |
| height | 2.6 m to the top of the cap (`HEIGHT`), measured 2.65 m | approved proposal |
| ratio to her | 1.72 × | measured |
| posture | on four legs, head high | approved proposal, from OUTLINE "a tiger's body" |
| length | the trunk reaches 2.2 m in front of the middle, the tail 3.2 m behind it | measured |
| radius | 1.4 m (the fight opens at 2.6 m) | approved proposal |
| view | 8.5 | approved proposal: wider than max(7.5, 2.6 × 2.6), because it is long |
| headR | 0.54 m | measured (`check()`) |
| speed | 3.5 m/s, not used | approved proposal |
| space it needs | 8 m clear, with free space behind it for the tail | size class |

## Look and palette (10 colours)
| name | hex | role | source |
|------|-----|------|--------|
| tiger | `#d9782d` | body, neck, legs, head | OUTLINE "a tiger's body"; colour approved proposal |
| stripe | `#2f2320` | stripes, brows, collar, cap band and peak | approved proposal |
| cream | `#efe0c4` | belly, cheeks, claws, fangs, the stitches' thread | approved proposal |
| grey | `#8b8a92` | the trunk, the patch on its left flank | OUTLINE "an elephant's trunk"; patch approved proposal |
| croc | `#5f7a45` | the tail | OUTLINE "a crocodile's tail" |
| spike | `#3f5433` | the tail's back spikes | approved proposal |
| seam | `#2a1020` | the seams under the stitches, mouth, nostril | POC mouth colour |
| khaki | `#b9a06a` | the keeper's cap | OUTLINE "A zookeeper's cap" |
| brass | `#d9a640` | the key ring, the cap's badge | OUTLINE "a ring of keys" |
| eye | `#ffd23f` | eyes, glow 3.5 | POC |

Signature: the stitches, where the trunk, the tail and the grey patch are sewn on.
The value check against the ground waits for the Zoo world.

## Named parts
| part | pivot (Blender x, y, z) | contains | moved by |
|------|-------------------------|----------|----------|
| body | (0, 0, 0) | torso, neck, patch, collar | engine |
| head | (0, -0.85, 1.85) | face, ears, cap | engine (death) |
| trunk (inside head) | (0, -1.42, 2.0) | the trunk and its seam | `animate`, `trunkSlam` (`f.trunk`) |
| legL / legR | (∓0.38, -0.5, 1.3) | the front legs | engine, `pounce` (`f.leap`) |
| backL / backR | (∓0.38, 0.72, 1.3) | the back legs | `animate`: they follow the opposite front leg |
| tail | (0, 1.15, 1.42) | the tail and its seam | `animate` |
| keys | (0, -1.06, 1.5) | the ring and four keys; they stay on the body when the head flies | `animate` |

## Behaviour
| field | value | source |
|-------|-------|--------|
| rounds | [7, 7] | OUTLINE "Fights": 7 hits |
| hello | "Welcome! Please do not feed the humans." | OUTLINE |
| banter | after hit 2 "Bad human! Sit!"; after hit 4 "Feeding time!" | OUTLINE |
| other lines | "The loud one? He kept waving at the animals.", "I have an empty cage. Just your size.", the last words and all of J's answers | OUTLINE; they belong to the story script |
| idle extras | the tail sweeps, the trunk and the keys swing | approved proposal |
| death | the normal one: the head flies off, the body turns to ash | approved proposal (OUTLINE: "the Beast falls") |

## Attacks
| id | English | kanji | blood art? | looks like | hits at | dur (s) | source |
|----|---------|-------|-----------|------------|---------|---------|--------|
| pounce | Pounce | 虎跳び | no | it crouches, leaps at her in a high arc, lands in dust, walks back | 0.65 s | 1.5 | name OUTLINE; rest approved proposal |
| trunkSlam | Trunk Slam | 象鼻打ち | no | it rears up with the trunk high and slams it down; a dust ring rolls out | 0.7 s | 1.5 | name OUTLINE; rest approved proposal |

## Budget
| field | target | measured |
|-------|--------|----------|
| triangles | ≤ 12 000 (tall) | 11 952 |
| materials | ≤ 10 | 10 |
| `beast.json` | ≤ 600 KB | 491 KB |
