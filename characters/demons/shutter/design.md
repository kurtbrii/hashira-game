# Shutter Demon (shutter)

The main villain. Built directly with the user's approval (no brief). Every `proposal` is listed in the hand-over report for the user to check.

## Identity
| field | value | source |
|-------|-------|--------|
| slug | `shutter` | user (index.js already imports it) |
| name | Shutter Demon | OUTLINE |
| chapter and place | 1 School, green building (steals Brii, no fight); a short fight at the end of each country; the final boss in Taiwan | OUTLINE |
| world folder | none yet (the Gardens by the Bay world is not built) | worlds/ |
| role | boss; the main villain of the whole game | OUTLINE: "The main villain of the whole game." |
| twisted version of | a collector of memories ("did its research") | OUTLINE: "It collects memories as photos" |

## Size
| field | value | source |
|-------|-------|--------|
| size class | boss | OUTLINE: "about 5 m" |
| height | 5.0 m to the horn tips (`HEIGHT = 5.0`) | OUTLINE: "about 5 m, about three times J's height" |
| ratio to her | 3.25 × | computed from 1.54 m |
| posture | upright, gorilla stance: hands on the ground, head forward | OUTLINE: "arms that reach the ground, like a gorilla's" |
| radius | 1.6 m | proposal (boss class; the POC's fixed slash and dragon distances allow 1.6 at most) |
| view | 13 m | proposal (boss class) |
| headR | 0.69 m (horns included) | measured by `check()` |
| speed | 3.5 m/s | proposal (the outline never makes it rush) |
| fits the place? | needs a 10 m fight space; no world for it exists yet | open question |

## Look
| part | shape (primitives) | colour name | hex | source |
|------|--------------------|-------------|-----|--------|
| silhouette | a hunched 5 m gorilla demon with long arms to the ground, two black horns, a photo cape and a trunk on its back | | | OUTLINE |
| skin | big balls (chest, shoulders, skull, jaw), tapered cylinders (arms) | ash | `#8b8783` | OUTLINE "ash-gray skin" |
| legs, hips, hands, brow | thick tapered cylinders, balls, bevelled box feet | ash_dk | `#55514f` | proposal |
| head | skull ball + a wide jaw ball | ash | `#8b8783` | OUTLINE |
| eyes | two slanted squashed balls, glow 4.0 | red | `#e0213a` | OUTLINE "Two red demon eyes"; POC blood red |
| third eye (`eye3`) | a white glowing ball between two shut lids: a white slit in the forehead | white / ash_dk | `#fff8ee` | OUTLINE "a third eye in the middle of its forehead. The third eye glows white before it opens" |
| mouth, teeth | a dark squashed ball, 9 upper and 9 lower cone teeth along the jaw | black / bone | `#2b2327` / `#efe4cc` | OUTLINE "a wide mouth full of sharp teeth" |
| horns | two cones per horn: out, then up and forward | black | `#2b2327` | OUTLINE "two curved black horns" |
| arms, claws | shoulder → elbow → wrist cylinders; knuckles on the ground; 4 long bone cones per hand, 3 small ones per foot | ash / bone | | OUTLINE "Long, thin arms that reach the ground ... claw-tipped fingers", "long claws" |
| cloak (signature) | 15 rows of plain photo cards (a coloured box in a paper-white box) on a cape over the back and sides, wider at the hem, fixed random tilt | paper + 4 photo colours | | OUTLINE "A cloak of thousands of stolen photos"; plain cards only, never a real photo (user) |
| travel trunk | bevelled box with two black straps, high on the back over the cloak | leather / black | `#7a5236` | OUTLINE "An old travel trunk on its back" |
| stickers | one plain card per country with its name in paper-white letters: SINGAPORE (right side), THAILAND (left side), VIETNAM and TAIWAN (back) | sg / th / vn / tw | | OUTLINE "covered in stickers: Singapore, Thailand, Vietnam, Taiwan"; shapes, colours and words proposal |

## Palette (12 colours = 12 materials, the boss budget)
| name | hex | role | value check (no world yet; POC plaza `#e6d8bf`, lawn `#7fa34f`) |
|------|-----|------|------------------------------------------------------------------|
| ash | `#8b8783` | main | much darker than the plaza, lighter than the lawn: reads |
| ash_dk | `#55514f` | dark (legs, hands, lids); talk tag | darker: reads |
| black | `#2b2327` | horns, mouth, straps | darkest |
| bone | `#efe4cc` | claws, teeth (POC bone) | light accent |
| red | `#e0213a` | eyes, glow 4.0 (POC blood red) | glow |
| white | `#fff8ee` | third eye, glow 4.0 | glow |
| paper | `#f5f0e6` | photo borders, sticker letters (POC white) | light |
| sg | `#c4433a` | photo colour, Singapore sticker (POC flag) | accent |
| th | `#4f7fa8` | photo colour, Thailand sticker | accent |
| vn | `#e0b04a` | photo colour, Vietnam sticker | accent |
| tw | `#6a8f42` | photo colour, Taiwan sticker (POC grass_dk) | accent |
| leather | `#7a5236` | trunk | mid |

All hex values are `proposal` except where a POC colour is named.

## Named parts
| part | pivot (Blender x, y, z) | contains | moved by |
|------|-------------------------|----------|----------|
| body | (0, 0, 0) | chest, hips, neck, shoulders, arms, hands, claws, trunk, stickers | engine |
| head | neck (0, −0.35, 3.7) | skull, jaw, mouth, teeth, brow, red eyes, horns | engine (death: it flies) |
| eye3 | (0, −0.83, 4.47), child of `head` | the third eye and its lids | `flash` art; the story runtime's `{ "flash": s, "from": "shutter" }` |
| cloak | shoulders (0, 0.1, 3.45) | every photo card | `animate` (flaps) |
| legL / legR | (∓0.42, 0, 1.35) | one leg and its foot | engine (walk) |

## Behaviour
| field | value | source |
|-------|-------|--------|
| rounds | [2, 2] | OUTLINE Fights: "Shutter Demon, short fight at the end of a country: 2". The Taiwan script sets its own 12 |
| hello | none: its first line differs per country, so the story script says it | approved Zoo brief |
| banter | ["Careful! You'll ruin my collection!"] (after hit 1, in hit order) | OUTLINE Singapore End, step 4 |
| bye | none: its last lines differ per country, so the story script says them | user |
| other lines | the green-building lines, "I already have the photo. Smile!", every J and Brii answer | story script, not demon.js (user) |
| idle extra | the photo cloak flaps: two slow swings around the shoulders (±0.05 and ±0.015 rad) | proposal |
| story mechanics | flees (`flees: true`) and leaves one clue photo (a `photo` step) per country fight; the flash from `eye3`; the final fight in Taiwan | OUTLINE; story-script keys, not demon.js. Whether it dies in Taiwan: open. The model has a real `head`, so both work |

## Attacks
| id | English name | kanji | blood art? | POC art reused or new | what it looks like | hits when | extra effect | dur (s) | source |
|----|--------------|-------|-----------|-----------------------|--------------------|-----------|--------------|---------|--------|
| lunge | Clawing Lunge | 爪撃 | no | POC `lunge` as it is | rushes at her, claws first, walks back | 0.35 s | — | 1.3 | proposal from OUTLINE "long claws" |
| flash | Demon Flash | 血鬼術 + 鬼閃光 | yes | new | the third eye turns pure white and grows 1.8 ×, then her view goes white | 0.7 s | `g.blind(0.9)` unless she dodged | 1.6 | proposal from OUTLINE "the demon flash comes from it" |

## Budget
| field | target | measured |
|-------|--------|----------|
| triangles | ≤ 25 000 (boss) | 18 128 |
| materials | ≤ 12 | 12 |
| shutter.json | ≤ 1.2 MB | 1.14 MB (1 137 015 bytes) |
| height | 5.0 m ± 10 % | 5.00 m |

## Open questions
- Does it flee each country fight and die only in Taiwan? (OUTLINE "Open"). The model supports both.
- Where is each fight, and does the place have a 10 m fight space? No country world exists yet.
- Sticker words and shapes: proposal plain coloured cards with the full country names.
- Is the claw attack the POC Clawing Lunge (爪撃), or should it get its own name? Is 鬼閃光 right for "Demon Flash"?
- The final fight in Taiwan may want a third attack; the outline names none.
