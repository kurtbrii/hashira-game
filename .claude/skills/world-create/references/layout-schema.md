# layout.json schema

The single source of truth for a world. `worlds/engine/build.js` draws it and `makeWalkable` turns it into the walk test, so the picture and the collisions can never disagree. All numbers are **metres**; x runs right, z runs toward the camera (+z = the front, the side the player sees), y is up. The map is centred on (0, 0).

A full working example: `worlds/scihigh/layout.json`.

## Top level

| key | type | meaning | example |
|-----|------|---------|---------|
| `size` | `[width, depth]` | Map extent, centred on 0. The grass slab and the walk bounds (1 m inset). Also the route grid: one cell per square metre. | `[200, 170]` |
| `grass` | colour | The base slab colour (the land outside every patch). | `"#9fb46a"` |
| `land` | array | Places by the water: the only ground there is, in free shapes. Everything outside them is water and blocks walking. Replaces `grass`. `points` = the outline, or with `w` the middle line of a strip (a bridge). Shapes must overlap where she walks from one to the next, and overlapping shapes need the same colour (two colours flicker). Leave a notch in the outline for a building that is not square. Needs `style` (it draws the water). | `[{ "name": "bridge", "points": [[9, -24], [5, -42]], "w": 6.4, "color": "#a9a6a8" }]` |
| `spawn` | `[x, z]` | Where she starts. Must be walkable. Usually the sidewalk outside the main gate. | `[-40, 49]` |
| `exit` | `{ at, to, door }` | Interiors only. An "Exit" ring at `at`; stopping on it opens `to?at=<door>`, and that world starts her at the door of building `door`. | `{ "at": [0, 4], "to": "../scihigh/", "door": "canteen" }` |
| `patches` | array | Flat coloured rectangles on the ground: site base, roads, sidewalks, paths, lawns, courtyards. Drawn in order, each a hair above the previous one, so **list big ones first**. They never block. | see below |
| `buildings` | array | Every structure with walls or a roof. Solid unless `kind: "court"`. | see below |
| `fences` | array | Thin solid rectangles: boundary walls and fences. Split them around gates. | see below |
| `trees` | `[[x, z, scale], …]` | Single trees. Scale 1 ≈ 5 m tall. Never block (she walks through trunks). | `[[-75, -40, 1.2]]` |
| `treeRows` | array | Evenly spaced rows: `{ "from": [x, z], "to": [x, z], "step": metres }`. Scale cycles 0.9 / 1.02 / 1.14 for variety. | `{ "from": [64, -80], "to": [64, 44], "step": 5 }` |
| `houses` | `[[x, z, w, d, roofColour, face?], …]` | One-storey neighbour houses outside the site. Solid. The engine adds a lot, windows, a door with a step and a 5 m path on the `face` side (`n`, `s`, `e`, `w`; default `s`, set it toward the house's lane), and one yard tree. | `[-8, 66, 11, 9, "#5e7182", "n"]` |

Colours are `"#rrggbb"` strings. Every shape with the same colour is merged into one draw call, so reuse exact colour strings across the world.

## Patch

```json
{ "name": "south road", "x": -13, "z": 54, "w": 174, "d": 8, "color": "#5f6267" }
```

| key | meaning |
|-----|---------|
| `name` | Human label, for you and the next agent. Not drawn. |
| `x`, `z` | Centre. |
| `w`, `d` | Size along x and along z. |
| `color` | Fill colour. |

Usual order: site base (the campus dirt or lawn), roads, sidewalks, gate paths and walkways, courtyards, lawns. Up to about 60 patches is fine; each one adds 0.004 m of height, so 60 patches stay under 0.25 m.

## Building

```json
{ "id": "cream", "name": "Main Classroom Building", "x": -6, "z": 38, "w": 44, "d": 10, "floors": 3,
  "wall": "#efe2b8", "roof": "#3f8a4a", "door": [-6, 31.8], "sign": "SAN PABLO CITY SCIENCE INTEGRATED HIGH SCHOOL" }
```

| key | required | meaning |
|-----|----------|---------|
| `id` | yes | Unique, lowercase-hyphen. Used in error messages and by the verify script. |
| `name` | yes | What the HUD shows at the door. Use the name on the real sign when there is one. |
| `kind` | no | Which builder draws it. Default `"block"`. Engine kinds: `block`, `court`. A world adds its own through `runWorld({ builders })`. An unknown kind fails loudly at load. |
| `x`, `z`, `w`, `d` | yes | The footprint rectangle (centre and size). This rectangle is also what blocks walking, so match the real walls, not the roof overhang. |
| `floors` | yes for `block` and landmarks | Storeys; height = floors × 3.2 m. Also used for the tap-target box (2 m taller); a landmark with a thin or low shape uses `0`, so it does not catch taps meant for the ground behind it. |
| `wall` | yes for `block` | Wall colour. |
| `roof` | yes for `block`, `court` | Roof colour. `block` draws a low gable along the long side with a 0.6 m overhang. |
| `door` | no | `[x, z]` of the door ring: 1–2 m in front of the real entrance, on free ground. Names the building in the HUD and makes it the target of taps on it. |
| `top`, `up` | no | Makes the building a floor she walks on, not a wall. `top` is a number for a flat floor (a landing, `3.2` = one storey up) or `[from, to]` for stairs rising toward `up` (`n` −z, `s` +z, `e` +x, `w` −x). Put solid railings (thin buildings, at least 0.3 m thick, or a 1 m walk square can slip past them) on every edge she must not step off; walking stays one flat map, so two walkable floors must never share the same x, z. ex: `"top": [0, 3.2], "up": "n"` |
| `enter` | no | The interior world to open when she stops on the door ring, relative to this page. ex: `"../scihigh-canteen/"`. Without it the HUD says "(rooms coming soon)". |
| `sign` | no | Text board on the +z face just under the roof (`block`). |
| other keys | no | Anything a landmark builder needs (`trim`, `sub`, …). Document them in that builder's docstring. |

### Kinds

- **`block`**: walls, a white slab line per floor, a window about every 3.2 m on every face and floor, a gable roof, an optional sign.
- **`court`**: an open covered court: a concrete floor, a basketball court, steel posts, two hoops and an 8 m roof. **Walkable** underneath. Needs `roof`.
- **landmark kinds**: hand-made, in `worlds/<slug>/landmarks.js` (see `landmark-builders.md`).

### Composite shapes

Build L-shapes, U-shapes and rings out of several rectangles (`ring-n`, `ring-sw`, `ring-se`, …) with the same colours. They may touch; they must not overlap (the verify script checks). Leave real gaps where people pass.

## Fence

```json
{ "x": 13, "z": 47, "w": 98, "d": 0.3 }
```

A thin rectangle: `d: 0.3` for a fence running along x, `w: 0.3` for one along z. The engine draws the SciHigh style (low mint wall, green pillars every 3 m, dark grill). Split a fence into two pieces around every gate, with a gap of at least 4 m. Walls of a different style are a job for `world-add-details`, not new schema here.

## Checks a good layout passes

Check the layout against the satellite crop:

- Every roof on the satellite has a building; every building has a roof on the satellite (or a reason, like newer Street View).
- Sizes match the scale bar within about 1 m; floor counts match Street View.
- Gates, passages and courtyard openings exist where the real ones are.
- The heart building's front faces +z.
- No patch is left floating over nothing; roads continue to the map edge.
