# Props catalog

Real-scale props, how to build them from boxes and simple shapes, and where they go. Metres throughout; she is about 1.5 m tall. Props never block walking. Proportions follow the POC helpers (`lamp`, `bench`, `tree`, `stone_lantern` in `school/build_school.py` and `school/export_world.py`), scaled up to real size: the POC island is a small diorama.

## Contents
1. Layout data for props
2. The catalog
3. Placement rules by area
4. Neighbour houses
5. Ground detail
6. Budget

## 1. Layout data for props

```json
"props": [
  { "type": "lamp", "at": [-30, 44] },
  { "type": "lamp", "from": [-36, 44], "to": [20, 44], "step": 14 },
  { "type": "bench", "at": [30, 12], "face": "n" },
  { "type": "planter", "at": [26, 5], "w": 3, "flowers": "pink" },
  { "type": "flowerbed", "x": 40, "z": 8, "w": 10, "d": 1.4, "colors": ["pink", "yellow"] }
]
```

- `at` places one; `from` / `to` / `step` places a row (same spreading as `treeRows`).
- `face`: which way the front points: `n` (−z), `s` (+z, toward the camera), `e` (+x), `w` (−x). Default `s`.
- Other keys are per type (below). Each builder's docstring lists the keys it reads, with `ex:` values.
- An unknown `type` fails loudly at load, like an unknown building kind.

## 2. The catalog

**Built in `worlds/engine/details.js` today** (`PROPS`): `lamp`, `bench`, `planter`, `flowerbed`, `bush`, `bin`, `bikerack`, `bollard`, `paving`, `autumnTree`, `dash`, `curb`, `crossing`. Every builder's docstring lists its keys with `ex:` values. The other rows are ideas: add a builder and its `PROPS` entry before you use one in a layout.

Ground types (all flat, under 0.1 m, so door rings stay visible):

| type | keys | notes |
|------|------|-------|
| `paving` | `x z w d`, `tile` (2), `colors` (tile1/tile2) | checker plaza or path |
| `dash` | row: `from to step` (6) | 3 m centre-line dashes along the row |
| `curb` | `from to` (no step) | one long 0.25 × 0.12 m stone curb |
| `crossing` | `x z w d` | zebra over a road running along x: `w` crossing width, `d` road depth |

| type | real size | build from | colours | notes |
|------|-----------|-----------|---------|-------|
| `lamp` | 4 m pole, head 0.4 m | thin cylinder pole + a box head + a small arm | metal pole, lamp head (emissive) | POC lamp ×2.2. Head glows; no real light (cost). |
| `bench` | 1.6 × 0.5 m, seat 0.45 m high | seat box, back box, 2 leg boxes | wood + metal | Faces a view: the focal building, a court, a garden. |
| `planter` | 1–4 × 0.8 m, 0.5 m high | brick box + 3–6 icosahedron bushes (+ flower dots) | brick, leaf, a flower accent | Pairs at entrances. |
| `flowerbed` | any w × d, 0.15 m | low border box + rows of tiny boxes or small icosahedra | stone border, 1–2 flower colours | Use at the focal point and along the main walk. |
| `bush` | r 0.5–0.9 m | 2–3 squashed icosahedra | leaf / leaf2 | Softens building corners and fence lines. |
| `bin` | 0.5 × 0.5 × 0.9 m | box + darker lid box | blue or green + metal | Near benches, the canteen, the gate. |
| `bikerack` | 3 × 0.6 m | 4–6 hoops (thin boxes) on a rail | metal | Near the gate, beside a building wall. |
| `bollard` | 0.25 × 0.9 m | short box or cylinder | stone or white | Rows at the gate between road and walk. |
| `sign` | board 1.6 × 1 m on 2 posts | engine `addSign` + 2 posts | sign brown, gold text | Building names, "Welcome", directions. Faces +z. |
| `stonelantern` | 1.8 m | POC `stone_lantern` ×1.3 | stone, stone_dk, lamp glow | Gardens, the focal approach. |
| `flagpole` | 10 m | engine `addFlagpole` | white, flag colours | One per site, in front of the main building. |
| `autumnTree` | like `addTree`, `s` = size | the engine tree's shape | autumn / autumn2 | Accents only: 1–3 per area. |
| `waterTank` | 2 m drum on a 3 m stand | cylinder + 4 legs | white or blue + metal | Rooftops or back yards; real-place flavour. |
| `stall` | 2.5 × 1.5 m, awning | box counter + slanted awning box | wood + a stripe colour | Outside the gate or canteen. |
| `pathStones` | 0.8 m steps | thin boxes every 1.1 m | stone, tile2 | Shortcuts across lawns. |

Keep detail low: icosahedron detail 1, cylinders 8 segments. At this camera distance, more facets cost triangles nobody sees.

## 3. Placement rules by area

**Gate and entrance**
- Bollards across the road edge, 1.2 m apart, leaving the gate gap clear.
- A sign beside the gate, a planter pair flanking it, 1–2 lamps.
- A bike rack along the inside of the fence, not in the walking line.

**Main walks**
- Lamps on one side, every 12–16 m, all on the same side (rhythm). Start and end at path junctions.
- Trees or bushes on the other side, offset half a step from the lamps.
- A bench every 25–40 m, set back 1 m from the path edge, with a bin beside every second bench.

**The focal point** (within about 15 m)
- A flower bed along its front, planters at its entrance, two lamps framing the approach.
- One bench facing it from 8–12 m away: this is where a player would stop and look.
- Lighter paving apron in front of the entrance. The flagpole if the real place has one.
- Nothing tall between the default camera and its entrance.

**Courtyards and plazas**
- A centre feature (a tree in a round planter, a stone lantern group, a small garden) and benches around it, facing in.
- Paving pattern: two tile shades in a checker, as in the POC plaza.

**Courts and fields**
- Benches along the long sides facing in, bins at the corners. Lines on the surface are ground detail.
- Leave the playing area empty.

**Edges and margins**
- Bushes along the fence, trees in loose rows, a few stalls or parked tricycles outside the gate if the place has them. Fewer props, lower contrast.
- Quiet is not empty: every neighbour house follows "Neighbour houses" below.

**Everywhere**
- 2 m clear around door rings and gate gaps.
- Nothing taller than 1 m within 1.5 m of a door's approach, so taps on the building still hit the building.
- Props sit on the ground: y = 0 plus the patch height (under 0.25 m); no floating.

## 4. Neighbour houses

Houses at the map edge are seen in every overview. A bare box with a roof reads as a placeholder. Each house needs, at minimum (the engine's `addHouse` in `build.js` draws all of these; a layout only sets `face`, the 6th item of a house):

- **A front door** on the side that faces its lane or road, with a 0.2 m concrete step.
- **Windows**: two or three per long face, one per short face, in the same frame and glass colours as the school.
- **Wall shades**: two or three warm whites and creams by position hash, so a row of houses does not look stamped.
- **A way in**: a short path or driveway from the door toward the lane.
- **A yard item**: one tree or bush beside the house, picked by hash and side, so the row breaks its rhythm.

Rows of houses face a lane. If the satellite shows a road or lane behind the campus fence, add it as a patch; houses floating on unbroken grass look unfinished.

## 5. Ground detail

Large flat areas are the biggest cause of blandness. These are rules, not ideas: the audit's ground question (SKILL.md step 1) checks them. Break big areas without blocking:

- **Path network**: a light path (tile1, 2–3 m wide) from every door ring to the main walk. A door ring on bare dirt is a finding. The camera never turns, so a path that runs within about 8 m behind (north of) a two-storey building is hidden under its roof. It still works as a route, but do not count it as ground detail.
- **Split by use**: a campus is never one sand colour. Use the satellite: lawn where it is green, packed dirt (a darker sand) where it is worn, paving at entrances.

- **Two-tone lawns**: a darker patch (grass_dk) under tree groups and along building shadows; a worn, yellower strip on path edges.
- **Paving**: checker tiles (tile1 / tile2, 1–2 m squares) on plazas; a stone curb (0.3 m, stone_dk, 0.08 m high) along paths and roads.
- **Road markings**: white dashes 3 m long, 6 m apart on road centres; a zebra crossing at the gate.
- **Drains and covers**: small dark squares along road edges every 20 m.
- **Fallen leaves / petals**: tiny flat boxes in clusters under accent trees (POC petals).

All of these are patches or thin boxes in the kit: they merge into the existing colour meshes.

## 6. Budget

- Each new colour = one more mesh and one more outline. Reuse palette strings.
- Rough triangle costs: lamp 60, bench 72, planter with 4 bushes 700, tree 1,000, flowerbed 10 m 1,000–2,000.
- A 200 × 170 m world comfortably holds about 60 lamps, 40 benches, 60 planters, 30 flower beds and 300 trees within the budget in SKILL.md. Check `renderer.info.render.triangles` after each area.
