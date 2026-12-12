# Landmark builders

A landmark builder hand-draws one building that the plain `block` can't show: the heart of the place. The reference is `addAmante` in `worlds/scihigh/landmarks.js`. Read it next to `worlds/scihigh/reference/amante-front.png` to see how the photo became boxes.

## When to write one

- **Yes**: the heart spot the user cares about, and any building whose silhouette is the point (a church with a bell tower, a fountain plaza, an arched gate).
- **No**: ordinary classroom blocks, houses, sheds. Use `block` with the right floors and colours; `world-add-details` will dress them.

One landmark, done well, beats five done roughly. The heart building is where the player will stop and look.

## The contract

```js
// worlds/<slug>/landmarks.js
import * as THREE from "three";
import { FLOOR, addSign, addFlagpole } from "../engine/build.js";

/** Docstring: what it is, which photo it follows, every layout key it reads, with ex: values. */
export function addFountainPlaza(kit, b) { ... }
```

```html
<!-- worlds/<slug>/index.html -->
import { addFountainPlaza } from "./landmarks.js";
runWorld({ builders: { fountain: addFountainPlaza } });
```

```json
// layout.json
{ "id": "plaza", "kind": "fountain", "name": "Rizal Plaza", "x": 0, "z": 0, "w": 24, "d": 24, "floors": 1, "door": [0, 14], ... }
```

- Draw only through `kit.box(x, y, z, w, h, d, colour)` and `kit.add(geometry, colour)`. The kit merges everything by colour, so a landmark costs a few draw calls, not hundreds.
- Text goes through `addSign(kit, text, x, y, z, width, { sub, bg, fg })`. It faces +z.
- Read sizes and colours from `b` (the layout entry), so the layout stays the place to tweak them. Put fixed proportions (porch depth, step count) in the builder as named constants.
- `b.x, b.z, b.w, b.d` is the solid footprint. Parts that stick out (porch, steps, flagpole) are drawn outside it and stay walkable, so she can stand on the porch.
- If you need an engine helper that isn't exported yet (`addRoof`, `addWindows`), export it from `build.js` in the same step that first uses it.

## Process: from photo to boxes

1. **Pick the photo** that shows the front and one side. Note the camera side: the front goes on +z.
2. **Masses**: split the building into big boxes: the main body, a wing, a tower, a porch. Estimate each from the satellite footprint (w, d) and from floor counts (3.2 m each). Write them down as a list before coding.
3. **Roof and top**: gable, flat with a parapet, or a fascia band. A band that overhangs the walls is 4 thin boxes around the top, not one slab (one slab hides the roof and reads as a lid).
4. **Openings**: window grids and doors, on the faces the camera sees (+z and +x) first. Frames are a box 0.2 m bigger than the glass, pushed 0.04 m less far out. Real windows are about 1.6–2.5 m wide; repeat every 3.1–3.2 m.
5. **Horizontal lines**: floor slabs, canopies, sills. These lines are what make a facade read at a distance.
6. **The entrance**: columns, steps (each 0.15 m high and 0.35 m deep), railings (0.05 m bars), the sign.
7. **Its own props**: the flagpole, planters, a seal, side vents: whatever is in the photo and makes it *that* building.
8. **Compare** a screenshot of the builder against the photo, at the same angle, and fix the biggest difference first. Repeat until someone who knows the place would recognise it.

## Worked example: the Amante building

| photo feature | how it was built |
|---------------|------------------|
| mint 2-storey body | one box `b.w × 2·FLOOR × b.d`, colour `b.wall` |
| deep green band around a flat roof | grey roof slab + 4 band boxes (0.5 m thick, 1.8 m tall), colour `b.trim` |
| porch on the left with two square columns | `addPortico`: fascia box, 2 column boxes 0.9 m square |
| sign on the porch fascia, two lines | `addSign(..., { sub: b.sub, bg: b.trim })` |
| balcony with a steel rail | a white slab at 1 floor + 3 rails + posts every 1.2 m |
| brown-framed window grid | frame box + glass box + one mullion cross, every 3.1 m |
| white canopy line between floors | one long thin box sticking out 1.2 m |
| planters with bushes along the front | brick box + icosahedron bushes every 1.1 m |
| flagpole in front | `addFlagpole` from the engine |

## Checklist

- [ ] The front faces +z and the building reads from the default camera.
- [ ] The footprint matches the satellite; the height matches the floor count.
- [ ] Every distinctive feature in the photo has a part.
- [ ] Colours come from the photo, slightly desaturated.
- [ ] Its `door` is at the foot of the entrance, walkable, and reachable (verify script).
- [ ] The docstring lists every layout key the builder reads, with `ex:` values.
