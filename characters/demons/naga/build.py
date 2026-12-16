"""Build the Naga Demon in Blender: the model in metres, the glTF export, and a preview render beside her.

Chapter 3, the Cruise; story/OUTLINE.md → "Cruise: the Naga Demon"; design sheet: design.md.
The game turns a demon to face her, but loops around a ship must not turn. So the neck and the coils are separate parts.
Blender's front is -Y and up is +Z; the export turns that into the game's +z front and +y up. z = 0 is the top deck.

Called from: shell → uv run --python 3.11 --with bpy python characters/demons/naga/build.py
  → naga.json (via school/embed.py) and preview/game.png
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from _kit import *

HERE = os.path.dirname(os.path.abspath(__file__))
SLUG = os.path.basename(HERE)
HEIGHT = 4.0
# the ship in worlds/th-cruise (18.6 m wide, its length runs along x). If it changes, change these two and run again
SIDE = 9.3 + 0.5  # half the hull's width, plus room for the coil
WATER = -4.3 - 0.6  # the water below the top deck; the coils end just under it
NECK = (0, -0.1, 2.9)  # the head's pivot; the slash aims here
# control points (x, y, z, radius). The neck rises out of the ring; the ring leads to the loop over the side
BODY = [(0, 0, 0.1, 0.42), (0, 0.12, 0.6, 0.44), (0, 0.32, 1.1, 0.42), (0, 0.4, 1.6, 0.4), (0, 0.28, 2.1, 0.36),
        (0, 0.08, 2.55, 0.31), (0, -0.1, 2.95, 0.28)]
RING = [(-math.cos(a) * r, math.sin(a) * r, 0.38, 0.38)
        for a, r in ((i / 8 * math.tau, 0.55 + 0.35 * min(1, i / 4)) for i in range(9))]
LOOP = [(-1.5, 1.2, 0.4, 0.4), (-2.5, 1.3, 0.43, 0.43), (-3.2, 0.2, 0.45, 0.45), (-3.4, -2, 0.45, 0.45), (-3.5, 0.9 - SIDE, 0.5, 0.45),
        (-3.5, -SIDE, 0.1, 0.45), (-3.6, -SIDE, -1.2, 0.45), (-4, -SIDE, WATER, 0.45)]
TAIL = [(-5, SIDE, WATER, 0.42), (-5.4, SIDE, -1.2, 0.38), (-5.5, SIDE, 0.1, 0.35), (-5.4, SIDE - 0.9, 0.45, 0.32),
        (-5.2, 3, 0.3, 0.26), (-4.8, 2.1, 0.5, 0.19), (-4.6, 1.8, 1.2, 0.1), (-4.8, 1.7, 1.7, 0.04)]
P = {  # design.md palette; every colour is one more material
    "scale": dict(color="#2b2745", rough=0.45), "belly": dict(color="#5a4a78"), "gold": dict(color="#d9a640", emit=0.3),
    "purple": dict(color="#9b4dff", emit=1.4), "pink": dict(color="#ff4fd8", emit=1.6), "eye": dict(color="#ffd23f", emit=3.5),
    "mouth": dict(color="#2a1020"), "fang": dict(color="#fffaf0"),
}


def build(strands):
    """Build every named part the game reads, caller-first: coils, body, head. ex: build([RING + LOOP, TAIL])"""
    reset()
    coils(strands)
    body()
    head()
    neck, skull = bpy.data.objects["body"], bpy.data.objects["head"]
    bpy.context.view_layer.update()
    skull.parent, skull.matrix_parent_inverse = neck, neck.matrix_world.inverted()  # the head follows when the neck leans in


def coils(strands):
    """coils: the ring on the deck, the loop over the ship's side, and the tail that comes up the other side."""
    with part("coils", (0, 0, 0)):
        for points in strands:
            line = spine(points, 0.4)
            skin(line, 12)
            scales(line, 9, 1.5)
        if TAIL in strands:
            end = Vector(TAIL[-1][:3])
            for x, z in ((-0.35, 0.35), (-0.1, 0.6), (0.2, 0.4)):
                flame([end - Vector((0, 0, 0.15)), end + Vector((x * 0.9, 0, z * 0.5)), end + Vector((x * 0.6, 0, z))], 0.1)


def body():
    """body: the S-shaped neck with belly plates, a gold collar and gold spikes down its back; pivot on the deck."""
    with part("body", (0, 0, 0)):
        line = spine(BODY, 0.2)
        skin(line, 16)
        scales(line, 12, -1.6)
        for s in range(2, len(line) - 2):
            mesh([on(line, s + up, a, 0.09) for up in (0, 0.85) for a in (-0.6, -0.2, 0.2, 0.6)],
                 [(i, i + 1, i + 5, i + 4) for i in range(3)], P["belly"], smooth=False)
        for s in range(4, len(line) - 1, 2):
            flame([on(line, s, math.pi, -0.05), on(line, s + 0.4, math.pi, 0.2), on(line, s + 1.4, math.pi, 0.32)], 0.09)
        tube([on(line, len(line) - 3, i / 16 * math.tau, 0.07) for i in range(17)], 0.06, P["gold"], 0.06)


def head():
    """head: a long open snout with fangs and a forked tongue, amber eyes, and the gold crest of flames; pivot at the neck."""
    with part("head", NECK):
        ball((0, -0.25, 3.17), (0.34, 0.42, 0.29), **P["scale"])
        ball((0, -0.72, 3.2), (0.24, 0.46, 0.13), rot=(-0.08, 0, 0), segments=16, rings=10, **P["scale"])  # upper jaw
        ball((0, -0.6, 2.84), (0.2, 0.44, 0.08), rot=(0.28, 0, 0), segments=16, rings=10, **P["belly"])  # lower jaw
        ball((0, -0.5, 3.03), (0.19, 0.32, 0.15), segments=16, rings=10, **P["mouth"])
        tube([Vector((0, -0.6, 2.98)), Vector((0, -1.05, 2.93)), Vector((0, -1.25, 2.98))], 0.035, P["pink"], 0.025)
        for sx in (-1, 1):
            side_of_face(sx)
        crest()


def side_of_face(sx):
    """One side of the face (sx = -1 right, 1 left): eye, gold brow, nostril, fangs, tongue tip and the cheek flames."""
    ball((sx * 0.26, -0.5, 3.29), (0.07, 0.11, 0.075), rot=(0, 0, sx * 0.35), segments=12, rings=8, **P["eye"])
    ball((sx * 0.318, -0.565, 3.29), (0.02, 0.022, 0.068), rot=(0, 0, sx * 0.35), segments=8, rings=6, **P["mouth"])  # slit pupil
    flame([Vector((sx * 0.14, -0.78, 3.33)), Vector((sx * 0.27, -0.52, 3.41)), Vector((sx * 0.42, -0.15, 3.55))], 0.06)
    ball((sx * 0.1, -1.1, 3.3), (0.04, 0.05, 0.03), segments=8, rings=6, **P["pink"])
    for y, x, long in ((-1.03, 0.13, 0.28), (-0.85, 0.19, 0.12), (-0.7, 0.21, 0.1)):
        tube([Vector((sx * x, y, 3.15)), Vector((sx * x, y + 0.03, 3.13 - long))], 0.04, P["fang"], 0.0)
    tube([Vector((sx * 0.12, -0.93, 2.75)), Vector((sx * 0.12, -0.93, 2.93))], 0.035, P["fang"], 0.0)
    tube([Vector((0, -1.23, 2.97)), Vector((sx * 0.08, -1.4, 3.04))], 0.025, P["pink"], 0.0)
    for z, long in ((3.3, 0.6), (3.12, 0.5), (2.97, 0.36)):
        root = Vector((sx * 0.28, -0.12, z))
        flame([root, root + Vector((sx * long * 0.6, 0.12, 0)), root + Vector((sx * long * 0.8, 0.2, long * 0.55))], 0.09)


def crest():
    """The signature: a row of gold flames over the skull, the tallest in the middle, each with a pink flame in front."""
    for y, long in ((-0.5, 0.3), (-0.36, 0.48), (-0.2, 0.64), (0.0, 0.52), (0.14, 0.36)):
        root = Vector((0, y, 3.38 - max(0, y) * 0.8))
        flame([root, root + Vector((0, 0.16, long * 0.45)), root + Vector((0, 0.1, long))], 0.12)
    for sx in (-1, 1):
        root = Vector((sx * 0.16, -0.2, 3.36))
        flame([root, root + Vector((sx * 0.14, 0.12, 0.2)), root + Vector((sx * 0.1, 0.1, 0.46))], 0.1)
    ball((0, -0.62, 3.39), (0.06, 0.05, 0.08), segments=10, rings=6, **P["pink"])  # the jewel on its brow


def flame(points, r):
    """A gold flame: a smooth curve through points, r thick at the root and sharp at the tip. ex: flame([a, b, c], 0.12)"""
    tube([ring[0] for ring in spine([(*p, 1) for p in points], 0.1)], r, P["gold"], 0.0)


def spine(points, step):
    """A smooth line through control points, cut into even steps, with a frame at each ring that never twists.
    Returns: (centre, side, front, radius) per ring. ex: spine(BODY, 0.2)[0] → (0, 0, 0.1), (1, 0, 0), (0, -1, 0), 0.42"""
    p = [Vector(q) for q in (points[0], *points, points[-1])]
    fine = [0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u ** 2 + (3 * b - a - 3 * c + d) * u ** 3)  # Catmull-Rom
            for a, b, c, d in zip(p, p[1:], p[2:], p[3:]) for u in (i / 20 for i in range(20))]
    rings, gone = [fine[0]], 0.0
    for before, after in zip(fine, fine[1:]):
        gone += (after - before).xyz.length
        if gone >= step:
            rings.append(after)
            gone = 0.0
    rings.append(p[-1])
    frames, side = [], Vector((1, 0, 0))
    for i, ring in enumerate(rings):
        along = (rings[min(i + 1, len(rings) - 1)] - rings[max(i - 1, 0)]).xyz.normalized()
        side = (side - along * side.dot(along)).normalized()
        frames.append((ring.xyz, side, side.cross(along), ring.w))
    return frames


def on(line, s, a, out=0.0):
    """A point on a skin at ring s (may be between two rings) and angle a (0 = the front of the neck), `out` metres off it.
    ex: on(spine(BODY, 0.2), 4.5, 0) → the belly, halfway from ring 4 to ring 5"""
    s = min(max(s, 0), len(line) - 1)
    i = min(int(s), len(line) - 2)
    low, high = (c + (side * math.sin(a) + front * math.cos(a)) * (r + out) for c, side, front, r in line[i:i + 2])
    return low.lerp(high, s - i)


def skin(line, sides):
    """The glowing skin under the scales; it shows in the gaps between them. ex: skin(spine(TAIL, 0.4), 12)"""
    points = [on(line, i, j / sides * math.tau) for i in range(len(line)) for j in range(sides)]
    mesh(points, [(i + j, i + (j + 1) % sides, i + sides + (j + 1) % sides, i + sides + j)
                  for i in range(0, sides * (len(line) - 1), sides) for j in range(sides)], P["purple"])


def scales(line, count, long):
    """Rows of raised, pointed dark scales, one row per ring; every eleventh one glows pink.
    Args: count: scales in a row. ex: 12. long: a scale's length in rings; negative points back down the line. ex: -1.6"""
    paints = {"scale": ([], []), "pink": ([], [])}
    for k in range(len(line)):
        for j in range(count):
            points, faces = paints["pink" if (k * count + j) % 11 == 4 else "scale"]
            a, w, n = (j + k % 2 / 2) / count * math.tau, math.pi / count * 0.9, len(points)
            out = min(0.07, line[k][3] * 0.16)  # flatter where the tail is thin
            points += [on(line, k, a - w, 0.01), on(line, k + long * 0.5, a - w, out * 0.5), on(line, k + long, a, out),
                       on(line, k + long * 0.5, a + w, out * 0.5), on(line, k, a + w, 0.01), on(line, k + long * 0.5, a, out)]
            turn = 1 if long < 0 else -1  # the faces look outward both ways
            faces += [(n + i, n + (i + 1) % 5, n + 5)[::turn] for i in range(5)]
    for name, (points, faces) in paints.items():
        mesh(points, faces, P[name])  # smooth scales share their points: half the file size


def mesh(points, faces, paint, smooth=True):
    """One object from points and the faces between them. ex: mesh([p0, p1, p2], [(0, 1, 2)], P["gold"])"""
    data = bpy.data.meshes.new("mesh")
    data.from_pydata(points, [], faces)
    o = bpy.data.objects.new("mesh", data)
    bpy.context.scene.collection.objects.link(o)
    finish(o, smooth=smooth, **paint)


def tube(points, r, paint, r2):
    """A six-sided tube through points, r thick at the start and r2 at the end (0.0 gives a fang or a flame).
    ex: tube([a, b], 0.04, P["fang"], 0.0)"""
    data = bpy.data.curves.new("tube", "CURVE")
    data.dimensions, data.bevel_depth, data.bevel_resolution = "3D", r, 1
    line = data.splines.new("POLY")
    line.points.add(len(points) - 1)
    for i, (point, p) in enumerate(zip(line.points, points)):
        point.co, point.radius = (*p, 1), 1 + (r2 / r - 1) * i / (len(points) - 1)
    o = bpy.data.objects.new("tube", data)
    bpy.context.scene.collection.objects.link(o)
    finish(o, smooth=False, **paint)  # a curve has no polygons to smooth; its line is smooth already


build([RING + LOOP, TAIL])
check(["body", "head", "coils"], HEIGHT)
export(os.path.join(HERE, SLUG + ".gltf"))
build([RING])  # the preview frames the whole model, so it leaves out the 20 m loops
render_previews(os.path.join(HERE, "preview"))
