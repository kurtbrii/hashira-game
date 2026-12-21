# Rock Queen (rock-queen)

The design sheet for the Rock Queen Demon. Every row names its source. The user approved the brief with every `proposal` below.

## Identity
| field | value | source |
|-------|-------|--------|
| slug | `rock-queen` | approved proposal |
| name | Rock Queen | OUTLINE dialogue tag; the fight table says "Rock Queen Demon" (approved proposal) |
| chapter and place | 5 Taiwan, Yehliu (by day, by the sea), on a flat rock area | OUTLINE / user |
| world folder | none yet | worlds/ |
| role | one story demon; not a boss | OUTLINE |
| twisted version of | the Queen's Head rock | OUTLINE |

## Size
| field | value | source |
|-------|-------|--------|
| size class | tall; needs a clear radius of 8 m | approved proposal / user |
| height | 3.2 m (`HEIGHT`), measured 3.28 m | approved proposal |
| ratio to her | 2.13 × | computed from 1.54 m |
| posture | upright; rises from a wide rock base; no legs | approved proposal |
| radius | 1.4 m (the fight opens at 2.6 m) | approved proposal |
| view | 8.3 | max(7.5, 2.6 × 3.2) |
| headR | 0.48 m | measured (`check()`) |
| speed | 3.5 m/s, not used | approved proposal |

## Look and palette (8 colours)
| name | hex | glow | role | source |
|------|-----|------|------|--------|
| sand | `#c8a46a` | none | skin, head, bun, fist caps | approved proposal (sandstone) |
| band | `#8a6a48` | none | rock base, sandstone layers, stalks, cap rims | approved proposal |
| pit | `#5e4a36` | none | honeycomb pits | approved proposal |
| crown | `#7d7468` | none | the stone crown | OUTLINE "stone crown"; colour approved proposal |
| moss | `#6f9a7a` | none | sea moss on the base | approved proposal |
| eye | `#ffd23f` | 3.5 | eyes with a slit pupil | approved proposal |
| mouth | `#2a1020` | none | mouth, pupils | POC |
| teeth | `#fffaf0` | none | teeth | POC |

The Yehliu rock must be clearly lighter or greyer than `sand`, or the demon blends into the ground.

## Named parts
| part | pivot (Blender x, y, z) | contains | moved by |
|------|-------------------------|----------|----------|
| body | (0, 0, 0) | rock base, moss, trunk, shoulders, the thin neck | engine |
| head | (0, -0.06, 2.35) | face, bun, crown | `animate` turns it; engine (death: it flies) |
| armL / armR | each shoulder (±0.58, 0, 1.65) | one arm and its mushroom-rock fist | `animate`; `stoneFists` swings them (`f.slam`) |

## Behaviour
| field | value | source |
|-------|-------|--------|
| rounds | [8, 8] | OUTLINE "Fights": 8 hits |
| hello | "Bow to the queen." | OUTLINE |
| banter | after hit 2 "Careful, my neck is delicate!"; after hit 5 "You're ruining a national treasure!" | OUTLINE |
| bye | "He's... where the wishes fly..." | OUTLINE |
| other lines | "I've waited thousands of years. He can wait too." and all of J's lines | OUTLINE; they belong to the story script |
| idle extras | the head turns slowly; the fists rise and fall | approved proposal; the sand drift was left out |
| death | the head comes off at the thin neck | approved proposal, from "Careful, my neck is delicate!" |

## Attacks
| id | English | kanji | blood art? | looks like | hits at | dur (s) | source |
|----|---------|-------|-----------|------------|---------|---------|--------|
| stoneFists | Stone Fists | 石拳 | no | both fists swing up over the crown, then slam down on her; rock chips fly | 0.67 s | 1.5 | name OUTLINE; rest approved proposal |
| seaSpray | Sea Spray | 潮飛沫 | yes | a ring of sea-water jets bursts from the rock at her feet and drenches her | 0.6 s | 1.5 | name OUTLINE; rest approved proposal |

## Budget
| field | target | measured |
|-------|--------|----------|
| triangles | ≤ 12 000 (tall) | 11 696 |
| materials | ≤ 10 | 8 |
| `rock-queen.json` | ≤ 600 KB | 454 KB |
