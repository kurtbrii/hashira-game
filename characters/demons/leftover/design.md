# Leftover Demon (leftover)

The user approved building directly, with no brief. Every `proposal` below is a design number the user has not confirmed yet.

## Identity
| field | value | source |
|-------|-------|--------|
| slug | `leftover` | user |
| name | Leftover Demon | OUTLINE: "Leftover Demon: 'Fresh snacks...'" |
| chapter and place | 1 School, Canteen | OUTLINE |
| world folder | `scihigh-canteen` | worlds/ |
| role | mini; a group of 15, not a boss | OUTLINE: "15 mini Leftover Demons appear" |
| twisted version of | old canteen food nobody ate | OUTLINE: "Made of old canteen food nobody ate" |

## Size
| field | value | source |
|-------|-------|--------|
| size class | mini | OUTLINE: "Mini demons" |
| height | 0.75 m (`HEIGHT = 0.75`) | OUTLINE: "about half J's height" |
| ratio to her | 0.5 × | computed from 1.54 m |
| posture | upright, short and round | OUTLINE: "short and round" |
| radius | 0.5 m | proposal (mini class table) |
| view | 7.5 m | proposal (POC camera) |
| headR | 0.21 m | measured by `check()` |
| speed | 3.5 m/s | proposal (user range 3–4 m/s) |
| fits the place? | yes in height (walls 2.4 m). The canteen floor is 7.76 × 5.76 m, a little under the mini class's 6 m fight space; the yard (10 × 17 m) is larger | worlds/scihigh-canteen/layout.json |

## Look
| part | shape (primitives) | colour name | hex | source |
|------|--------------------|-------------|-----|--------|
| silhouette | a round brown food blob with a big toothy mouth and a green food tray on its back | | | OUTLINE |
| main body | one big ball, stubby ball arms | stew | `#7a5530` | OUTLINE "rice, noodles and spilled juice, melted into one creature"; colour proposal |
| head | a round lump on the body | stew | `#7a5530` | proposal |
| eyes (glowing) | two small squashed balls, glow 4.0 | eye | `#ffd23f` | OUTLINE "small eyes"; POC oni eye |
| mouth and teeth | a wide dark ball, 5 upper and 4 lower cone teeth | mouth / rice | `#2a1020` / `#efe4cc` | OUTLINE "Big hungry mouths"; POC colours |
| food bits | 5 rice clumps on the body, 3 on the head; 3 noodles hang down the front; 2 juice drips | rice / noodle | `#efe4cc` / `#d9a845` | OUTLINE "rice, noodles and spilled juice"; shapes proposal |
| legs and feet | short cones with round feet | stew | `#7a5530` | proposal |
| signature | a plastic food tray stuck to the back: one slab with a rim and two compartment ridges, leaning back 17° | tray | `#4f7f6e` | OUTLINE "a plastic food tray stuck to the back like a shell"; colour proposal (POC court green) |

## Palette (6 colours)
| name | hex | role | value check (canteen tiles `#e6d8bf` 83 %, `#dccbad` 77 %; yard `#b5a173` 58 %) |
|------|-----|------|------|
| stew | `#7a5530` | main | 33 %: much darker than the tiles and the yard; reads |
| mouth | `#2a1020` | dark | darkest |
| rice | `#efe4cc` | bone (rice, teeth) | light accent on the dark body |
| noodle | `#d9a845` | accent (noodles, juice) | mid; reads on the brown body |
| tray | `#4f7f6e` | accent (tray) | 40 %: reads on the tiles |
| eye | `#ffd23f` | glow | glow |

## Named parts
| part | pivot (Blender x, y, z) | contains | moved by |
|------|-------------------------|----------|----------|
| body | (0, 0, 0) | blob, arms, rice, noodles, drips, tray | engine |
| head | the neck, (0, −0.02, 0.42) | head lump, mouth, teeth, eyes, rice on top | engine (death); `animate` (chomp) |
| legL / legR | (∓0.13, 0, 0.16) | one leg and foot | engine (walk, rush) |

## Behaviour
| field | value | source |
|-------|-------|--------|
| rounds | [1, 1] | OUTLINE: "Fight (1 hit)"; "one splash kills all 15" |
| hello | "Fresh snacks... and they came to US!" | OUTLINE |
| banter | "Recess is over!" (the story script decides the moment) | OUTLINE |
| bye | none: they die in one splash | OUTLINE |
| idle extra | chomp: the head tilts back up to 0.18 rad and snaps shut, 7 rad/s; each copy's beat is shifted by its x position | proposal |
| story mechanics | 15 (`count`), they run at J (`rush`). The story script sets both. "Give me your baon!" and J's and Brii's answers are in the story script | OUTLINE |

## Attacks
| id | English name | kanji | blood art? | POC art reused or new | what it looks like | hits when | extra effect | dur (s) | source |
|----|--------------|-------|-----------|-----------------------|--------------------|-----------|--------------|---------|--------|
| lunge | Clawing Lunge | 爪撃 | no | POC `lunge` | rushes at her and back | 0.35 s | none | 1.3 | proposal (OUTLINE gives no attack; they only run at her) |

## Budget
| field | target | measured |
|-------|--------|----------|
| triangles | ≤ 3 000 each (15 on screen) | 2 458 (15 × = 36 870) |
| materials | ≤ 6 | 6 |
| leftover.json | ≤ 200 KB | 126 KB |
| height | 0.75 m ± 10 % | 0.78 m |

## Open questions
- Colours (stew brown, tray green): proposal. The outline gives none.
- `lunge` as their only attack: proposal. With `rounds: [1, 1]` and a fixed script, they may never attack at all.
- The canteen floor (5.76 m deep) is a little under the mini fight space of 6 m. For `implement-story` / `world-create`: fight inside, or in the yard.
