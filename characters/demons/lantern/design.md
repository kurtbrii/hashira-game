# Lantern Demon (lantern)

The design sheet for the Lantern Demon. Every row names its source. The user said "no questions asked, just do it now", so every `proposal` below went in without a brief. Check them.

## Identity
| field | value | source |
|-------|-------|--------|
| slug | `lantern` | proposal |
| name | Lantern Demon | OUTLINE |
| chapter and place | 5 Taiwan, Shifen and Jiufen (night, final stage), on a flat area | OUTLINE / user |
| world folder | none yet | worlds/ |
| role | one story demon; not the boss (the Shutter Demon fights after it) | OUTLINE |
| twisted version of | the sky lanterns that carry wishes up | OUTLINE "Wishes here go up... and never come back." |

## Size
| field | value | source |
|-------|-------|--------|
| size class | tall; needs a clear radius of 8 m | proposal / user |
| height | 3.5 m (`HEIGHT`), measured 3.76 m with the dome on top | proposal |
| ratio to her | 2.44 × | computed from 1.54 m |
| posture | an upright eight-sided lantern that floats 0.7 m above the ground; its fire hangs under it; no legs | proposal |
| radius | 1.4 m (the fight opens at 2.6 m) | proposal |
| view | 9.8 | max(7.5, 2.6 × 3.76) |
| headR | 0.84 m | measured (`check()`) |
| speed | 3.5 m/s, not used | proposal |

## Look and palette (8 colours)
| name | hex | glow | role | source |
|------|-----|------|------|--------|
| paper | `#d8453a` | 0.35 | the lantern's paper, the dome, red flaps and stripes | proposal (Shifen's red lanterns) |
| cream | `#f2e2b8` | 0.25 | the paper arms, flaps, torn top, paper teeth | proposal |
| bamboo | `#8a6a3a` | none | ribs and rims | proposal |
| soot | `#3a2422` | none | burnt holes, brows, the mouth's edge, the fuel block | proposal |
| fire | `#ff8a3c` | 3.0 (flickers) | the burning mouth, flames, the edges of the holes | OUTLINE "burning mouth" |
| core | `#ffd27a` | 4.0 | the mouth's hot centre, the fire under the lantern | proposal |
| eye | `#ffd23f` | 3.5 | eyes with a slit pupil | POC |
| mouth | `#2a1020` | none | pupils | POC |

The stage is at night, and the glowing paper keeps the demon readable on a dark ground.

## Named parts
| part | pivot (Blender x, y, z) | contains | moved by |
|------|-------------------------|----------|----------|
| body | (0, 0, 0) | the lower paper, ribs, burnt holes, torn flaps, the fire under it | `animate` floats it; engine |
| head | (0, 0, 2.1), the lantern's waist | the upper paper, dome, eyes, burning mouth | `animate` floats it; engine (death: it flies) |
| armL / armR | each side (±0.82, -0.05, 1.85) | one long torn paper arm with three paper fingers | `animate` floats and sways them |

## Behaviour
| field | value | source |
|-------|-------|--------|
| rounds | [9, 9] | OUTLINE "Fights": 9 hits |
| hello | "Make a wish, little swordswoman." | OUTLINE |
| banter | after hit 2 "You're burning with worry!"; after hit 5 "My paper! You tore my paper!" | OUTLINE |
| bye | "He's... up there... with the one who takes pictures..." | OUTLINE |
| other lines | "Wishes here go up... and never come back." and all of J's lines | OUTLINE; they belong to the story script |
| idle extras | it floats up and down; the arms sway; the mouth fire flickers | proposal |
| death | the top half (the head) comes off at the waist | proposal |

## Attacks
| id | English | kanji | blood art? | looks like | hits at | dur (s) | source |
|----|---------|-------|-----------|------------|---------|---------|--------|
| fallingEmbers | Falling Embers | 落火 | yes | burning embers rain down on her, then burst at her feet | 0.9 s | 1.5 | name OUTLINE; rest proposal |
| paperStorm | Paper Storm | 紙吹雪 | yes | red and cream paper sheets whirl around her, close in and cut, then scatter | 0.9 s | 1.6 | name OUTLINE; rest proposal |

## Budget
| field | target | measured |
|-------|--------|----------|
| triangles | ≤ 12 000 (tall) | 6 575 |
| materials | ≤ 10 | 8 |
| `lantern.json` | ≤ 600 KB | 267 KB |
