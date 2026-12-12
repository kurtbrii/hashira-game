# Measuring a place from Google Maps

How to get real positions and sizes, in metres, out of the satellite view and Street View using the Chrome tools.

## Contents
1. Loading the browser tools
2. Opening the right view
3. Getting a measurable crop
4. Pixels to metres
5. Turning the frame to line up with the buildings
6. Heights, colours and details from Street View
7. Worked example (SciHigh)

## 1. Loading the browser tools

Load everything in one ToolSearch call: `tabs_context_mcp, navigate, computer, browser_batch, javascript_tool, read_console_messages`. Call `tabs_context_mcp` first and work in the tab group it gives you. Use `browser_batch` for navigate → wait → screenshot sequences: one round trip instead of three.

## 2. Opening the right view

| view | URL |
|------|-----|
| Satellite at a point | `https://www.google.com/maps/@LAT,LNG,ALTm/data=!3m1!1e3` (ALT in metres: 400 for the whole area, 130–200 for detail) |
| A place | the user's link, or `https://www.google.com/maps/search/<place name, town>` |
| Street View | the user's link; or click the yellow person icon onto a road |

- The `@lat,lng` in a place link is the *camera*, and the pin can sit 50 m from the buildings. Centre on the buildings themselves.
- Maps rewrites the altitude after loading (130 m becomes about 197 m). That's fine; read the scale bar on every screenshot rather than trusting the URL.
- Satellite tiles take 4–6 s; take a `wait` before the screenshot. A black or grey screenshot means it has not loaded yet.
- **Popups**: "Ask Maps", "Make plans", sign-in prompts. Close them with their ✕ or "Maybe later" before measuring. The left "This area" panel can stay but covers part of the map; pan so the site sits in the right two-thirds.
- **Panning**: a `left_click_drag` on the map works. **Scroll-to-zoom often does nothing** through the extension; change the altitude in the URL instead.
- Labels help you name buildings. If they cover roofs you need to measure, take a second shot with labels off (Layers → More → Labels).

## 3. Getting a measurable crop

Use the `computer` tool's `zoom` action on the site region, e.g. `region: [420, 80, 900, 560]`. It returns the region upscaled to 960 × 960 px: easy to read, and its pixels relate to the screen pixels by a fixed factor (here 2×). Save it with `save_to_disk: true` and copy it into `worlds/<slug>/reference/satellite.png`.

## 4. Pixels to metres

1. Find the scale bar at the bottom right (e.g. `20 m` above a short line). Measure the line's length in **screen** pixels from the full screenshot: e.g. 70 px for 20 m → 3.5 px/m on screen.
2. In a 2× zoom crop that becomes 7 px/m.
3. Pick an origin pixel in the crop: the middle of the site.
4. For each building, read its corners in crop pixels, then convert: `metres = (pixel − origin pixel) / pxPerMetre`.

Always measure the wall outline, not the shadow and not the roof overhang. Shadows fall to one side and make buildings look wider.

## 5. Turning the frame to line up with the buildings

Real sites are rarely north-up. Find the main building direction: pick a long, straight wall and read two points on it, `(x1, y1)` and `(x2, y2)` in crop pixels. Its angle is `θ = atan2(y2 − y1, x2 − x1)`. The frame's axes in the image are then:

```
x̂ = ( cos θ,  sin θ)     // along the main walls
ẑ = (−sin θ,  cos θ)     // across them
```

For a pixel offset `(dx, dy)` from the origin pixel:

```
x = (dx · x̂.x + dy · x̂.y) / pxPerMetre
z = (dx · ẑ.x + dy · ẑ.y) / pxPerMetre
```

Then flip the signs of x and/or z if needed so that the main road and the heart building's front end up on +z (the camera side). A building's `w` is its length along x̂ and its `d` along ẑ.

Sanity check: after converting, two parallel walls should have the same z (or x) within about 1 m. If they don't, your θ is off.

## 6. Heights, colours and details from Street View

- **Floors**: count the rows of windows. Height = floors × 3.2 m. A tall single-storey hall (gym, court) is about 6–8 m; use `floors: 2` for a block, or the court's fixed 8 m.
- **Colours**: describe the colour, then pick a hex a little less saturated than the photo. Photos in sun look brighter than paint. Reuse exact strings across buildings that share a paint.
- **Roofs**: gable or flat, and the colour. Blue, green and red metal roofs are common; pick the colour from the satellite, where roofs show truest.
- **Fences and gates**: where the gates are, how wide, what the fence looks like. These decide the walk design.
- **Signs**: copy the exact text for `sign` and for building names.
- **Street View dates** (bottom right, e.g. "Apr 2024") beat old satellite imagery. Write the date you used into the report.

## 7. Worked example (SciHigh)

- The scale bar and wall-angle readings were not saved, so the numbers in sections 4–5 are illustrations, not SciHigh's record. Write yours into the hand-over report so the next pass can check them.
- The frame was turned so the long walls run along x and the main road along +z.
- The ring building became five rectangles (`ring-n`, `ring-sw`, `ring-se`, `ring-w`, `ring-e`), 56 × 34 m overall with 8 m deep wings, and a 4 m passage left in the south wing (x −8 to −4).
- The satellite showed the ring under construction; Street View (April 2024) and the user's photos showed finished buildings, so those won.
- The Amante building (the heart) went at the north-east, front on +z facing an open lawn, with its door ring at the foot of its porch steps.
