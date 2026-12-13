# Supertree Demon (supertree)

The design sheet for the Supertree Demon. Every row names its source. `user` is approved in the task. A `proposal` is a design number that the user did not confirm yet.

## Identity
| field | value | source |
|-------|-------|--------|
| slug | `supertree` | user |
| name | Supertree Demon | OUTLINE |
| chapter and place | 2 Singapore, Gardens by the Bay (the first stage) | OUTLINE |
| world folder | the Gardens world, in progress when this was made | user |
| role | one story demon; not a boss | OUTLINE |
| twisted version of | a Supertree at night | OUTLINE: "Shaped like a Supertree" |

## Size
| field | value | source |
|-------|-------|--------|
| size class | tall | user |
| height | 4.0 m (`HEIGHT`), measured 4.03 m | user: "about 4 m" |
| ratio to her | 2.6 × | computed from 1.54 m |
| posture | upright; it stands on its roots | OUTLINE: "Its roots crawl on the ground like legs" |
| radius | 1.4 m, the longest root (the fight opens at 2.6 m) | user |
| canopy | reaches 1.9 m from the middle, above 3.6 m, so J walks under it | proposal |
| view | 10.4 | user: max(7.5, 2.6 × 4) |
| headR | 0.92 m | measured (`check()`) |
| speed | 3.5 m/s | proposal (the outline never makes it rush) |
| fits the place? | outdoors, no ceiling; the place needs the tall class's 8 m fight space | SKILL.md |

## Look
| part | shape (primitives) | colour name | source |
|------|--------------------|-------------|--------|
| silhouette | a small Supertree with a grinning face and eight spider-like roots | | OUTLINE |
| trunk | one smooth skin, wide at the foot, in a lattice of 10 crossing lit rods | trunk, rod | OUTLINE "a purple metal trunk"; photo |
| vines | 3 vines, once around the trunk each, with leaves and small flowers; thick at the foot | vine, leaf, white, lit | OUTLINE "covered in vines"; photo |
| head | the whole canopy: a goblet funnel, lit inside, with 16 rods that fork twice and grow side twigs, like an upside-down umbrella | funnel, lit, rod, tip | OUTLINE "a glowing canopy for a head"; photo |
| eyes | two slanted dark sockets with glowing yellow slits | dark, eye | user: "glowing eyes"; shape proposal |
| mouth | a wide jagged grin around the funnel, 11 thorn teeth | dark, white | user: "a mouth or face"; shape proposal |
| roots | 8 roots, each with a raised knee and 2 thorns | trunk, tip | OUTLINE |
| signature | the glowing rod canopy with the grin under it | | OUTLINE |

The front rods are short and stay off the outside of the funnel, so the face stays clear from the game camera.

## Palette (10 colours)
| name | hex | glow | role | lightness, against the night ground `#4a4356` (30 %) |
|------|-----|------|------|------------------------------------------------------|
| trunk | `#8448d0` | 0.3 | trunk, roots | 44 %, plus the glow: reads |
| rod | `#b44cf5` | 0.8 | lattice, canopy rods | 53 %, plus the glow |
| tip | `#ff4fd0` | 1.0 | canopy twigs, root thorns | 63 %, plus the glow |
| funnel | `#a455f0` | 0.6 | funnel outside (the face) | 53 %, plus the glow |
| lit | `#ff9cf0` | 0.5 | funnel inside, pink flowers | 77 %, plus the glow |
| dark | `#2a1020` | none | sockets, mouth | 9 %: reads on the lit funnel, not on the ground |
| eye | `#ffd23f` | 2.5 | eyes | 86 %, plus the glow |
| vine | `#4f9a4a` | 0.25 | vines | 57 % |
| leaf | `#9be07a` | 0.35 | leaves | 83 % |
| white | `#fffaf0` | 0.4 | white flowers, teeth | 98 % |

## Named parts
| part | pivot (Blender x, y, z) | contains | moved by |
|------|-------------------------|----------|----------|
| body | (0, 0, 0) | trunk, lattice, vines, flowers | engine |
| head | the neck, (0, 0, 2.2) | funnel, face, every canopy rod | engine (death); `animate` sways it while attached |
| rootsA / rootsB | (0, 0, 0) | every second root, 4 each | `animate` twists them against each other |

There is no `legL` or `legR`: the engine swings legs around a sideways axis, and that would push the front and back roots into the floor.

## Behaviour
| field | value | source |
|-------|-------|--------|
| rounds | [5, 5] | OUTLINE "Fights": 5 hits |
| hello | "Shh... the garden is sleeping." | OUTLINE |
| banter | "Stay a while... forever, in my roots!" (hit 1), "My thorns never let go!" (hit 3) | OUTLINE |
| bye | none here: "He's... with the lion... the one that spits water..." (after hit 5) is in the story script, with J's answer | OUTLINE |
| other lines | "He's close. You'll never reach him." and all of J's answers | OUTLINE; they belong to the story script |
| idle extras | the canopy sways and its glow breathes; the roots creep a little, and faster while it moves | proposal |
| story mechanics | none | OUTLINE |

## Attacks
| id | English | kanji | blood art? | new or POC | looks like | hits at | dur (s) | source |
|----|---------|-------|-----------|------------|------------|---------|---------|--------|
| whip | Vine Whip | 蔦鞭 | yes | new | a glowing green vine shoots from the trunk, swings out to one side, lashes across her chest and pulls back; pink petals fall off its tip | 0.6 s | 1.4 | OUTLINE; kanji from the user's task |
| thorns | Blood Thorns | 血棘 | yes | the engine's `thorns` | red spikes burst from the ground under her | 0.55 s | 1.6 | OUTLINE "Blood Thorns (from the POC)" |

## Budget
| field | target | measured |
|-------|--------|----------|
| triangles | ≤ 12 000 (tall) | 10 052 |
| materials | ≤ 10 | 10 |
| `supertree.json` | ≤ 600 KB | 453 KB |

## Open questions
- **Kanji.** 蔦鞭 (Vine Whip; 蔦 is ivy, 鞭 is whip). The user should check it.
- **Colours and face.** The yellow eyes and the grin are proposals.
