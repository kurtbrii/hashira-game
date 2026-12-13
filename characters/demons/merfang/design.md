# Merfang Demon (merfang)

The design sheet for the Merfang Demon. Every row names its source. The user approved the brief with every `proposal` below, unless "Open questions" lists it.

## Identity
| field | value | source |
|-------|-------|--------|
| slug | `merfang` | approved proposal |
| name | Merfang Demon | OUTLINE |
| chapter and place | 2 Singapore, the Merlion (the second stage) | OUTLINE |
| world folder | `worlds/sg-merlion/`, only a placeholder page when this was made | worlds/ |
| role | one story demon; not a boss | OUTLINE |
| twisted version of | the Merlion statue | OUTLINE: "A twisted copy of the Merlion statue" |

## Size
| field | value | source |
|-------|-------|--------|
| size class | tall | approved proposal |
| height | 3.1 m (`HEIGHT`), measured 3.09 m | OUTLINE: "about twice J's height" |
| ratio to her | 2.0 × | computed from 1.54 m |
| posture | upright on its tail | OUTLINE: "It stands on its tail" |
| radius | 1.2 m (the fight opens at 2.4 m) | approved proposal |
| view | 8.1 | max(7.5, 2.6 × 3.1) |
| headR | 0.74 m | measured (`check()`) |
| speed | 3.5 m/s | approved proposal (the outline never makes it rush) |
| fits the place? | not known until the world exists; the place needs the tall class's 8 m fight space | SKILL.md |

## Look
| part | shape (primitives) | colour name | source |
|------|--------------------|-------------|--------|
| silhouette | a maned lion's head on an upright fish body, with a fin curled beside it | | OUTLINE |
| body | one smooth skin in 13 rows of raised scales; some fell off | shade, stone | OUTLINE "a fish's body, cracked white stone skin" |
| cracks | dark jagged lines on the chest, belly, brow and cheek | crack | OUTLINE "cracked" |
| head | a ball skull, a muzzle, angry brows, small round ears | stone, crack | OUTLINE "a lion's head" |
| mane | three rings of 14 curved locks, light and dark in turn | shade, stone | approved proposal |
| eyes | glowing red in dark sockets | eye, mouth | OUTLINE "Red eyes" |
| mouth | wide open, 7 fangs, a wet glow in the throat | mouth, fang, throat | OUTLINE "sharp fangs where the statue's mouth is"; glow proposal |
| arms | none, like the statue | | approved proposal |
| tail | curls around its left side to the front and lifts a wide fin | shade, stone, fin | approved proposal |
| signature | the open, fanged mouth that spits the water jet | | OUTLINE |

## Palette (8 colours)
| name | hex | glow | role |
|------|-----|------|------|
| stone | `#dcd8cc` | 0.12 | scales, face, light locks |
| shade | `#8f9090` | 0.08 | skin between the scales, dark locks |
| crack | `#4a4e55` | none | cracks, nose, inner ears |
| fin | `#7fa3a8` | 0.2 | fin webs |
| eye | `#ff2a3a` | 3.5 | eyes |
| mouth | `#2a1020` | none | mouth, eye sockets |
| fang | `#fffaf0` | none | fangs |
| throat | `#7fd8ff` | 1.5 | the water in its throat |

`shade` was `#a9a89f` in the brief. It is darker now, because the mane did not stand out from the face.
The value check against the fight ground waits for the world. The faint glow keeps the stone readable at night.

## Named parts
| part | pivot (Blender x, y, z) | contains | moved by |
|------|-------------------------|----------|----------|
| body | (0, 0, 0) | the standing body, its back fin, cracks | engine |
| head | the neck, (0, 0, 2.0) | skull, face, mane | engine (death) |
| tail | (0, 0.1, 0.2) | the lying tail and its fin | `animate` sweeps it |

There is no `legL` or `legR`: it stands on its tail.

## Behaviour
| field | value | source |
|-------|-------|--------|
| rounds | [6, 6] | OUTLINE "Fights": 6 hits |
| hello | "Who dares come to my bay?" | OUTLINE |
| banter | after hit 2: "Water against water? Cute." (water form) or "Fire? Against the sea? Cute." (fire form) | OUTLINE |
| bye | none here: "He... went to the lights..." (after hit 6) is in the story script, with J's answer | OUTLINE |
| other lines | "The one with the camera took him. I just guard the water." and all of J's answers | OUTLINE; they belong to the story script |
| idle extras | the tail sweeps the ground, and faster while it moves | approved proposal |
| story mechanics | the hit 2 line depends on J's last form; the engine cannot do this yet (`talk` in `worlds/engine/fight.js` has one version per hit) | OUTLINE |

## Attacks
| id | English | kanji | blood art? | new or POC | looks like | hits at | dur (s) | source |
|----|---------|-------|-----------|------------|------------|---------|---------|--------|
| spout | Water Spout | 噴水 | yes | new | a thick jet shoots from its mouth to her chest and splashes | 0.6 s | 1.5 | OUTLINE "spits a jet like the real Merlion" |
| scaleLunge | Scale Lunge | 鱗突進 | no | new, with the engine's `lunge` timing | it leaps at her and slams down; stone scales fly off | 0.35 s | 1.3 | OUTLINE |

## Budget
| field | target | measured |
|-------|--------|----------|
| triangles | ≤ 12 000 (tall) | 6 686 |
| materials | ≤ 10 | 8 |
| `merfang.json` | ≤ 600 KB | 384 KB |

## Open questions
- **Kanji.** 噴水 (fountain) and 鱗突進 (scale charge). The user should check them.
- **Day or night.** The outline does not say. The model assumes night, like the stages before and after it.
