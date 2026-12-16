# Naga Demon (naga)

The design sheet for the Naga Demon. Every row names its source. The user approved the brief with every `proposal` below.

## Identity
| field | value | source |
|-------|-------|--------|
| slug | `naga` | approved proposal |
| name | Naga Demon | OUTLINE |
| chapter and place | 3 Thailand, the Cruise (first stage, at night), on the top deck | OUTLINE / WORLDS |
| world folder | `th-cruise` | worlds/ |
| role | one story demon; not a boss | OUTLINE |
| twisted version of | the dinner cruise: its glow is the ship's lights | OUTLINE: "like the ship's lights" |

## Size
| field | value | source |
|-------|-------|--------|
| size class | tall | approved proposal |
| height | 4.0 m above the top deck (`HEIGHT`), measured 4.02 m | approved proposal |
| ratio to her | 2.61 × | computed from 1.54 m |
| posture | an S-shaped neck that rises from a ring on the deck; no arms, no legs | OUTLINE "serpent", "its head rises over the top deck"; S-shape approved proposal |
| radius | 1.4 m (the fight opens at 2.6 m) | approved proposal |
| view | 10.4 | max(7.5, 2.6 × 4.0) |
| headR | 0.66 m | measured (`check()`) |
| speed | 3.5 m/s, not used | approved proposal |

## What the cruise world must match
The coils have a fixed place on the ship. These are the sizes of `worlds/th-cruise`. If the ship changes, change `SIDE` and `WATER` in `build.py`, then run it again.

| field | value |
|-------|-------|
| ship's length | along the world's x axis |
| hull width | 18.6 m, with the demon on the centre line |
| top deck above the water | 4.3 m |
| clear deck around the demon | 8 m |
| where the loops are | 3 to 6 m from the demon, toward +x (the bow), so they do not block her way. One crosses the deck to the −z side; the tail comes up the +z side |
| rail | leave a gap where the loops go over the sides, or the coils pass through it |
| walking | nothing blocks the coils; they lie behind the demon, and the fight opens before she gets there |

## Look and palette (8 colours)
| name | hex | glow | role | source |
|------|-----|------|------|--------|
| scale | `#2b2745` | none | raised dark scales, skull, upper jaw | OUTLINE "dark scales" |
| belly | `#5a4a78` | none | belly plates, lower jaw | approved proposal |
| gold | `#d9a640` | 0.3 | flame crest, cheek flames, brows, back spikes, collar, tail tuft | OUTLINE "gold crest"; flame shape approved proposal |
| purple | `#9b4dff` | 1.4 | the skin that shows between the scales | OUTLINE |
| pink | `#ff4fd8` | 1.6 | one scale in eleven, tongue, nostrils, brow jewel | OUTLINE |
| eye | `#ffd23f` | 3.5 | eyes with a slit pupil | approved proposal |
| mouth | `#2a1020` | none | mouth, pupils | POC |
| fang | `#fffaf0` | none | fangs | POC |

The value check against the deck waits for the world. The glow between the scales keeps the body readable at night.

## Named parts
| part | pivot (Blender x, y, z) | contains | moved by |
|------|-------------------------|----------|----------|
| body | (0, 0, 0) | the neck, belly plates, collar, back spikes | `animate` sways it; `tidalBite` leans it (`f.lean`) |
| head (inside body) | (0, -0.1, 2.9) | skull, jaws, crest | follows the neck; engine (death) |
| coils | (0, 0, 0) | the deck ring, the loop over the side, the tail | `animate` cancels the engine's turn, so it stays on the ship |

## Behaviour
| field | value | source |
|-------|-------|--------|
| rounds | [6, 6] | OUTLINE "Fights": 6 hits |
| hello | "Good evening. Table for one?" | OUTLINE |
| banter | after hit 2 "I will pull thisss ship under!"; after hit 4 "Ssstop rocking the boat!" | OUTLINE |
| other lines | "He isssn't coming. You are the dinner.", the last words and all of J's answers | OUTLINE; they belong to the story script |
| idle extras | the neck sways; the glow swells from purple to pink and back | approved proposal |
| death | it falls into the river whole, head on: the script's `flees` and `sink` | OUTLINE "falls into the river" |

## Attacks
| id | English | kanji | blood art? | looks like | hits at | dur (s) | source |
|----|---------|-------|-----------|------------|---------|---------|--------|
| riverCoil | River Coil | 河締め | yes | a rope of river water winds around her, squeezes and bursts | 0.9 s | 1.6 | name OUTLINE; rest approved proposal |
| tidalBite | Tidal Bite | 潮噛み | no | the neck rears back, the jaws snap down, a wave rolls out | 0.6 s | 1.4 | name OUTLINE; rest approved proposal |

## Budget
| field | target | measured |
|-------|--------|----------|
| triangles | ≤ 12 000 (tall) | 11 355 |
| materials | ≤ 10 | 8 |
| `naga.json` | ≤ 600 KB | 527 KB |
