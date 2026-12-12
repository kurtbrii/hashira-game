# Outlines and atmosphere

How the engine's art-pass pieces work (`worlds/engine/details.js`, built on the first run for SciHigh, December 2026) and how a world turns them on with `style` in `layout.json`. Later passes change data, not code, unless a new prop kind is needed.

## Contents
1. `style` in layout.json
2. Where it is wired
3. Outlines
4. Island edge and water
5. Clouds
6. Haze
7. Performance notes
8. Gotchas

## 1. `style` in layout.json

```json
"style": { "water": "#4a9792", "haze": 0.75, "clouds": 6, "edge": 2.2,
           "outline": { "color": "#3a2a20", "opacity": 0.55, "angle": 30 },
           "ground": { "grass": ["#9fb46a", "#7fa34f"], "dirt": ["#c4b48a"], "concrete": ["#cbbd9c"], "asphalt": ["#5f6267"] } }
```

| key | default | meaning |
|-----|---------|---------|
| `water` | `#4a9792` | sea plane colour (POC) |
| `sky` | the water colour | scene background; the POC uses the water colour so the island floats |
| `haze` | 0.75 | opacity of the CSS edge haze (0–1) |
| `clouds` | 9 | how many; 0 for none |
| `edge` | none | stone size in metres for the island edge; leave it out for no edge |
| `outline.color` | `#3a2a20` | warm near-black ink, never pure black |
| `outline.opacity` | 0.55 | at zoom ≤ 30; fades to 25 % of this by zoom 75 |
| `outline.angle` | 30 | degrees; edges sharper than this get a line |
| `ground` | none | kind → colours: `grass`, `dirt`, `concrete`, `asphalt`. Each listed colour gets that kind's tiling texture (drawn in code, one repeat per 8 m, 0 extra draw calls). List only ground colours: every shape of a listed colour gets the texture. Leave paving tile colours out. |

A layout with no `style` and no `props` looks exactly as before.

## 2. Where it is wired

```
runWorld (world.js)
  ├─ buildWorld (build.js) ─ … buildings, fences, trees, houses
  │    ├─ addIsland(kit, layout)      edge stones, merged with everything else by colour
  │    ├─ addProps(kit, layout.props) props, same kit
  │    └─ kit.flush                   marks each colour mesh for outlines; GLOW colour gets an emissive material
  ├─ addDetails(stage, layout)        sky, sea, haze, clouds, outlines → returns { update(dt, pos) }
  └─ startLoop(…, details)            calls details.update every frame (cloud drift + fade, outline fade)
```

## 3. Outlines

- `addOutlines` builds an `EdgesGeometry` for every kit colour mesh and **merges them all into one `LineSegments`**: one draw call for every line in the world. (One line set per colour cost 59 draw calls on SciHigh.)
- Foliage colours (`LEAVES`, `AUTUMN` in details.js) are skipped: round icosahedra have no edge past 30°, yet they took ~40 % of the outline time. If you add a new foliage colour, add it to those lists.
- Not outlined: the hero, door rings, the tap marker, signs, water, clouds (none are kit meshes).
- WebGL lines are always 1 px, so `update` fades them with zoom.
- Avoid the inverted-hull method: the kit's boxes are flat-shaded and non-indexed, so pushed-out hulls crack at the corners.

## 4. Island edge and water

- Stones: `edge` metres square, three POC shades (stone, stone_dk, tile2) by position hash, top at about +0.25 m with a little jitter, bottom at −1.05 m. Their inner faces sit on the walk limit (1 m inside the map), so she never walks into them. SciHigh (200 × 170, 2.2 m) has about 330 stones in 3 meshes.
- Sea: a 2000 × 2000 plane at y = −1.1 that receives shadows. The hemisphere light's ground colour turns teal (`#5a8f8a`) so shadows pick up the sea.

## 5. Clouds

- The POC cloud (five squashed spheres) at 4–5.5× size, merged into one mesh per cloud, spread over the map plus a 40 m margin by hash.
- Height 22–32 m: **under the sun** (play.js puts it 44 m above her), so cloud shadows drift over the campus. Above the sun they cast nothing.
- Drift 1.5 m/s along +x, wrapping past the margin.
- A cloud whose centre is within ~8–18 m of her line of sight to the camera fades to 15 %, so it never hides her.

## 6. Haze

`#haze` in `worlds/engine/world.css` is the POC's gradient (warm corner wash + vignette). `addSky` appends the div, so pages need no change. `pointer-events: none`, under the HUD.

## 7. Performance notes

SciHigh before → after the first pass:

| | before | after |
|---|---|---|
| draw calls, zoom 26 | — | 62 |
| draw calls, zoom 120 | 79 | 97 |
| triangles | ~71k | ~96k |
| buildWorld | 44–61 ms | 92–147 ms |
| addDetails (outlines, clouds) | — | 131–154 ms |

Second pass (ground pass + finished houses, 32 patches): 68 draw calls at zoom 26, 96 at zoom 120, about 110–115k triangles.

- `renderer.info.render.calls` does not include the shadow pass. Compare like with like.
- Colours that never rise above 0.35 m (patches, paving, road lines) skip the shadow pass (`kit.flush`); they still receive shadows.
- Each new colour is one more mesh. Reuse palette strings.

## 8. Gotchas

- **Browser cache**: Chrome keeps old ES modules across normal reloads. After editing engine JS, hard-reload (cmd+shift+r) or you will test the old code. `layout.json` reloads fine.
- **Door rings sit at 0.12 m and the tap marker at 0.13 m**, above paving (top 0.09 m). Anything new on the ground must stay under 0.1 m or the rings vanish.
- **Ground textures**: marks under 2 px and a 4 m repeat both failed on SciHigh (the marks averaged away to flat colour; the blotches showed as a grid). Keep 32 px a metre, an 8 m repeat and anisotropy on. Tune strength with `tone` in `GROUND` (details.js).
- **Patch height budget**: each patch sits 0.002 m above the one before, so about 40 patches still stay under paving (0.09 m) and door rings (0.12 m). More than that and late patches cover the rings.
- **Patch order matters**: a later patch covers an earlier one. A path listed before the lawn it crosses is hidden (SciHigh's Amante walk was).
- **Zebra crossings**: stripes lie along the road and repeat across it (`w` = crossing width along the road, `d` = road depth).
- **Camera occlusion** (not fixed by this pass): tall buildings on the camera side hide her in courtyards and behind the cream building. That needs a camera or roof-fade fix, not art.
