# Light Show Demon (light-show)

The design sheet for the Light Show Demon. Every row names its source. The user approved the brief with every `proposal` below.

## Identity
| field | value | source |
|-------|-------|--------|
| slug | `light-show` | approved proposal |
| name | Light Show Demon | OUTLINE |
| chapter and place | 2 Singapore, Marina Bay (the last stage, at night) | OUTLINE, WORLDS |
| world folder | none yet | worlds/ |
| role | one story demon; not the Shutter Demon | OUTLINE |
| twisted version of | the night bay; the shape is Marina Bay Sands | OUTLINE "like the bay at night"; shape approved proposal |

## Size
| field | value | source |
|-------|-------|--------|
| size class | tall | approved proposal |
| height | 3.6 m (`HEIGHT`), measured 3.71 m with the bulb on top | approved proposal |
| ratio to her | 2.4 × | computed from 1.54 m |
| posture | upright on two tower legs | approved proposal |
| radius / view | 1.4 m / 9.4 | approved proposal |
| headR | 0.43 m | measured (`check()`) |
| speed | 3.5 m/s | approved proposal |
| fits the place? | not known until the world exists; the tall class needs 8 m of fight space | SKILL.md |

## Look and palette (6 colours)
| part | shape | colour | source |
|------|-------|--------|--------|
| legs and body | three dark towers with neon floors and edges | frame `#1a1430`, purple `#a04dff`, blue `#2fa8ff` | OUTLINE "glowing neon tubes in purple and blue" |
| shoulders | the boat-shaped roof deck with two neon rims and four bulbs | frame, blue, purple, pink `#ff4fd8` | approved proposal |
| arms | thin neon tubes to a knob hand with three claws | purple, blue, pink | approved proposal |
| head | a dark box, two spotlight lamps, a zigzag mouth, a bulb on top | eye `#fff7c8`, pink | OUTLINE "spotlight eyes"; rest approved proposal |
| ground light | two soft round patches in front | spot `#fff3b0`, see-through in the game | OUTLINE "sweep across the ground" |

## Named parts
| part | pivot | moved by |
|------|-------|----------|
| body | (0, 0, 0) | engine |
| bulb1 to bulb4 | each bulb's centre, on the deck | the story's `fall` step, after hit 4 |
| head | the neck, (0, 0, 2.8) | engine (death) |
| legL / legR | each hip, (±0.4, 0, 1.5) | engine (walk) |
| spotL / spotR | (0, 0, 0) | `animate` sweeps them and hides them at death |

## Behaviour
| field | value | source |
|-------|-------|--------|
| rounds | [7, 7] | OUTLINE "Fights" |
| hello | "Ladies and gentlemen... the main event!" | OUTLINE |
| banter | "Enjoy the show... it's your last!" (hit 2), "My bulbs! My beautiful bulbs!" (hit 4) | OUTLINE |
| bye and J's answers | in the story script | OUTLINE |

## Attacks
| id | English | kanji | looks like | hits at | dur (s) |
|----|---------|-------|------------|---------|---------|
| laserSweep | Laser Sweep | 光線薙ぎ | a beam from each eye drags across the ground through her | 0.8 s | 1.5 |
| neonBurst | Neon Burst | 電光爆発 | the tubes flare, then three rings run along the floor to her; camera shake | about 1.0 s | 1.6 |

## Budget
| field | target | measured |
|-------|--------|----------|
| triangles | ≤ 12 000 | 7 448 |
| materials | ≤ 10 | 6 |
| `light-show.json` | ≤ 600 KB | 379 KB |

## Open questions
- **Kanji.** The user should check 光線薙ぎ and 電光爆発.
