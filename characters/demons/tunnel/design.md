# Tunnel Demon (tunnel)

The design sheet for the Tunnel Demon. Every row names its source. The user approved the brief with every `proposal` below.

## Identity
| field | value | source |
|-------|-------|--------|
| slug | `tunnel` | approved proposal |
| name | Tunnel Demon | OUTLINE |
| chapter and place | 4 Vietnam, the Cu Chi Tunnels (first stage), inside the tunnels | OUTLINE / WORLDS |
| world folder | none yet | worlds/ |
| role | one story demon; not a boss | OUTLINE |
| twisted version of | the tunnels: clay, roots and the dark. No war imagery | OUTLINE "Only about the earth"; wording approved proposal |

## Size
| field | value | source |
|-------|-------|--------|
| size class | tall | approved proposal |
| height | 3.4 m (`HEIGHT`), measured 3.30 m | approved proposal |
| ratio to her | 2.14 × | measured |
| posture | the front rears up like a cobra; the long body coils on the floor around its left side | approved proposal |
| footprint | 2.16 m from the middle: she lands about 2.5 m away after a slash | measured |
| radius | 1.5 m (the fight opens at 2.7 m) | approved proposal |
| view | 8.9 | max(7.5, 2.6 × 3.4) |
| headR | 0.53 m | measured (`check()`) |
| speed | 3.5 m/s, not used | approved proposal |

## What the cave must match
| field | value | source |
|-------|-------|--------|
| clear radius | 8 m | user |
| ceiling over the fight | at least 4.5 m (Cave In drops its chunks from 4 m) | approved proposal |
| floor colour | clearly darker or lighter than `#a8492f`, or the demon blends into it | approved proposal |

## Look and palette (9 colours)
| name | hex | role | source |
|------|-----|------|--------|
| clay | `#a8492f` | segments, head, hands | OUTLINE "red clay"; hex approved proposal |
| dark | `#5e2a20` | gaps between segments, legs, arms, brows | approved proposal |
| dry | `#d08a5c` | belly plates, cheeks, lower jaw | approved proposal |
| root | `#8a6a48` | the roots on its back | OUTLINE "roots"; hex approved proposal |
| pale | `#cdb58a` | root tips, whiskers | approved proposal |
| claw | `#efe4cc` | shovel claws, buck teeth | OUTLINE "shovel claws"; POC bone colour |
| nose | `#d98282` | the mole's nose | approved proposal |
| mouth | `#2a1020` | mouth | POC |
| eye | `#ffd23f` | eyes, glow 3.5 | OUTLINE "glowing eyes"; POC colour |

Silhouette: a mole's head and two huge shovel claws on top of a coiled centipede. Signature: the shovel claws.

## Named parts
| part | pivot (Blender x, y, z) | contains | moved by |
|------|-------------------------|----------|----------|
| coil | (0, 0, 0) | the body on the floor, its legs and roots | engine only: it lies still when the front leans |
| body | (0, 0.8, 0.5) | the reared front, belly plates, tallest roots | `animate`, both attacks (`f.lean`) |
| head (inside body) | (0, -0.5, 2.5) | snout, nose, eyes, teeth, whiskers | engine (death) |
| armL / armR (inside body) | (±0.38, -0.2, 2.0) | one arm and its shovel claw | `animate`, attacks (`f.armL`, `f.armR`) |
| legsL / legsR (inside body) | (±0.3, 0.2, 1.2) | the small legs on the front | `animate` |

No `legL` / `legR`: the engine's two-leg walk does not fit a centipede.

## Behaviour
| field | value | source |
|-------|-------|--------|
| rounds | [7, 7] | OUTLINE "Fights": 7 hits |
| hello | "Who is stomping on my roof?" | OUTLINE |
| banter | after hit 2 "Lost yet, little one?"; after hit 4 "I'll bury you!" | OUTLINE |
| other lines | "Down here, nobody finds anybody.", the last words and all of J's answers | OUTLINE; they belong to the story script |
| idle extras | the front sways, the small legs wriggle, the claws knead the air | approved proposal |
| death | the normal one: the head flies off, the body turns to ash | approved proposal (OUTLINE: "the Tunnel Demon falls") |

## Attacks
| id | English | kanji | blood art? | looks like | hits at | dur (s) | source |
|----|---------|-------|-----------|------------|---------|---------|--------|
| caveIn | Cave In | 落盤 | no | it slams both claws down; clay chunks fall around her, with dust and a shake | 0.95 s | 1.6 | name OUTLINE; rest approved proposal |
| rootGrab | Root Grab | 血鬼術 · 根掴み | yes | it stabs one claw into the floor; roots burst up, close over her, then crumble | 0.8 s | 1.5 | name OUTLINE; rest approved proposal |

## Budget
| field | target | measured |
|-------|--------|----------|
| triangles | ≤ 12 000 (tall) | 11 888 |
| materials | ≤ 10 | 9 |
| `tunnel.json` | ≤ 600 KB | 531 KB |
