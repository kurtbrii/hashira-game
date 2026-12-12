# Palette and value

How to choose and check a world's colours so it looks designed. Every shape with the same colour string merges into one mesh, so a tight palette is also the performance budget.

## Contents
1. The POC palette (the starting point)
2. Roles: 60-30-10
3. Value hierarchy
4. Saturation and temperature
5. Variety without noise
6. Building a world's sheet
7. Checks

## 1. The POC palette

From `school/build_school.py` (`C`) and `school/game/index.html`. Use these exact strings when a role matches; they are what makes worlds feel like one game.

| name | hex | role in the POC |
|------|-----|-----------------|
| stone | `#d9c7a8` | edge stones, paving |
| stone_dk | `#bfa98a` | island body, darker stones, lantern bases |
| tile1 / tile2 | `#e6d8bf` / `#dccbad` | plaza checker tiles |
| grass / grass_dk | `#7fa34f` / `#6a8f42` | lawns, two shades |
| water | `#4a9792` | sea plane and sky background (the island floats in it) |
| wall | `#f1e6d2` | warm white walls |
| brick / brick_dk | `#a8473a` / `#7e3229` | brick, planter boxes, red roofs |
| roof | `#5b6670` | slate roof |
| glass | `#3e5f7a` | windows |
| frame / white | `#fbf6ec` / `#f5f0e6` | window frames, trims, lines |
| trunk | `#6b4a33` | tree trunks, dark wood |
| leaf / leaf2 | `#4f7d3a` / `#5e8f44` | foliage, two shades |
| autumn / autumn2 | `#e0902a` / `#d9622b` | accent trees |
| wood | `#9a6a45` | benches, bridge, pier |
| court / court_in | `#4f7f6e` / `#c97b4a` | court surface, inner key |
| line | `#f7f3ea` | court lines |
| metal | `#3b3f44` | poles, rails, bench legs |
| gold | `#e8b84a` | clock rim, small highlights |
| flag | `#c4433a` | flags, hoop rims |
| sign | `#5a3424` | sign boards |
| lamp | `#ffe2a8` | lamp heads (emissive) |
| blue | `#2f5d8a` | accent blue |
| cloud | `#f6f2ea` | clouds |
| sky light / ground light | `#fff4e0` / `#5a8f8a` | hemisphere light (warm top, teal bounce) |

Add for flowers (accents only): pink `#e48aa6`, yellow `#f2c84b`, white `#f7f1e3`, violet `#9b7bc4`.

## 2. Roles: 60-30-10

Estimate screen area at zoom 26 and at 120.

| share | role | typical colours |
|-------|------|-----------------|
| ~60 % | **base**: ground, paths, plaza, campus dirt | grass shades, stone, tiles, warm sand |
| ~30 % | **secondary**: buildings, foliage, fences | walls, leaf greens, building paints |
| ~10 % | **accent**: roofs, flowers, signs, flags, the focal building's trim | brick, flag red, gold, flower colours, blue |

If accents creep past about 15 % the world looks like a toy box; below 5 % it looks bland. A real place's own loud colour (SciHigh's green Amante building) counts as the accent and belongs at the focal point; tone neighbouring buildings down so it wins.

## 3. Value hierarchy

Value means lightness (squint, or turn a screenshot greyscale). Readability comes from value more than hue.

1. **Paths lighter than grass** by a clear step (POC: stone `#d9c7a8` on grass `#7fa34f`). She walks on light, the eye follows light.
2. **Buildings separate from the ground by value.** A mid-green building on a mid-green lawn disappears in the overview. Lighten the walls, darken the lawn near it, or add a light paved apron around it.
3. **Roofs are the overview's main shapes.** At zoom 120 you mostly see roofs; give neighbouring roofs different values, not only different hues.
4. **The focal point has the highest local contrast**: lightest light next to darkest dark (white trim on deep green, dark windows on mint walls).
5. **Margins are quieter**: neighbour houses and far roads stay mid-value and lower saturation.
6. **Shadows carry colour**: keep the hemisphere ground light teal-green (`#5a8f8a`) so shadows read cool against warm sunlight; never pure grey.

Greyscale check: take the zoom-120 after-screenshot, view it greyscale (in the page: `document.querySelector("canvas").style.filter = "grayscale(1)"`, then reset). The focal point and the path network should still read.

## 4. Saturation and temperature

- Paint colours from photos are too saturated on screen under tone mapping. Lower saturation about 10–20 % from the photo pick.
- Warm light, cool shadow: keep the sun `#fff1dc` and the sky light `#fff4e0`.
- Large areas low saturation, small areas high saturation. A whole lawn at accent green is the commonest cause of "cartoonish".
- Greens: use 2–3 shades per area (lawn, darker under trees, a yellower worn patch on the path edges). Never one flat green for the whole map.

## 5. Variety without noise

- Families: each material gets 2–3 shades a small value step apart (leaf / leaf2; stone / stone_dk / tile2). Choose the shade with the position hash, so it is stable.
- Change shade by area or by row, not item by item, except for small things like flowers and edge stones, where per-item variety reads as texture.
- Accent trees (autumn colours) in ones or twos at points you want noticed: the focal area, a corner, the end of a view line.

## 6. Building a world's sheet

1. Start with the POC table.
2. From `reference/` photos, pick the place's real colours: building paints, roofs, fence, paving. Desaturate a little.
3. Map each to a role. If a real colour clashes with the role (a loud paint on a background building), keep the hue and lower saturation and contrast.
4. Merge near duplicates (within about 4 % lightness and the same hue) into one string: fewer meshes, calmer picture.
5. Write the sheet as a table: name, hex, role, where used, source (POC / photo / chosen).

Aim for about 30–45 colours in the whole world, outlines included.

## 7. Checks

- [ ] 60-30-10 roughly holds at zoom 26 and 120.
- [ ] Greyscale overview: focal point and paths read.
- [ ] Paths are lighter than the ground around them.
- [ ] Every building separates from its ground by value.
- [ ] No colour outside the sheet (search the layout and new code for hex strings).
- [ ] Count of distinct colours ≤ about 45.
