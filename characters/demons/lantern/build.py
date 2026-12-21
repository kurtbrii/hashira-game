"""Build the Lantern Demon in Blender: the model in metres, the glTF export, and a preview render beside her.

Chapter 5, Shifen and Jiufen; story/OUTLINE.md → "Shifen and Jiufen: the Lantern Demon"; design sheet: design.md.
A sky lantern floats, so the paper starts 0.7 m above the ground; its fire hangs under it.
Blender's front is -Y and up is +Z; the export turns that into the game's +z front and +y up.

Called from: shell → uv run --python 3.11 --with bpy python characters/demons/lantern/build.py
  → lantern.json (via school/embed.py) and preview/game.png
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from _kit import *

HERE = os.path.dirname(os.path.abspath(__file__))
SLUG = os.path.basename(HERE)
HEIGHT = 3.5
BOTTOM, WAIST, TOP = 0.7, 2.1, 3.5  # the paper's bottom rim, the cut between body and head, the top
NECK = (0, 0, WAIST)  # the head's pivot; the slash aims here
P = {  # design.md palette; every colour is one more material
    "paper": dict(color="#d8453a", emit=0.35), "cream": dict(color="#f2e2b8", emit=0.25), "bamboo": dict(color="#8a6a3a"),
    "soot": dict(color="#3a2422"), "fire": dict(color="#ff8a3c", emit=3.0), "core": dict(color="#ffd27a", emit=4.0),
    "eye": dict(color="#ffd23f", emit=3.5), "mouth": dict(color="#2a1020"),
}


def build():
    """Build every named part the game reads, caller-first: body, head, then the two long paper arms."""
    reset()
    body()
    head()
    for name, sx in (("armL", 1), ("armR", -1)):
        arm(name, sx)


def radius(z):
    """The lantern's radius at height z: it widens toward the top like a real sky lantern. ex: radius(2.1) → 0.81"""
    return 0.6 + (z - BOTTOM) / (TOP - BOTTOM) * 0.42


def body():
    """body: the lower paper with bamboo ribs, burnt holes, torn flaps at the rim, and the fire that hangs below."""
    with part("body", (0, 0, 0)):
        lantern_piece(BOTTOM, WAIST, P["paper"])
        torus((0, 0, BOTTOM), radius(BOTTOM), 0.03, **P["bamboo"])
        for a, z in ((0.5, 1.3), (-2.4, 1.6), (2.6, 1.0)):
            hole(a, z, 0.2)
        for i, a in enumerate((-0.9, -0.3, 0.45, 1.3, 2.2, 3.5)):  # torn flaps droop from the rim
            r = radius(BOTTOM)
            low = BOTTOM - (0.35 if i % 2 else 0.5)
            mesh([(math.sin(a - 0.18) * r, -math.cos(a - 0.18) * r, BOTTOM), (math.sin(a + 0.18) * r, -math.cos(a + 0.18) * r, BOTTOM),
                  (math.sin(a + 0.05) * r * 1.05, -math.cos(a + 0.05) * r * 1.05, low)], [(0, 1, 2)], P["paper" if i % 2 else "cream"])
        box((0, 0, 0.42), (0.26, 0.26, 0.12), bevel=0.02, **P["soot"])  # the fuel block
        for a in (0.4, 2.0, 3.6, 5.2):
            r = radius(BOTTOM) * 0.95
            tube([(math.cos(a) * r, math.sin(a) * r, BOTTOM, 0.012), (math.cos(a) * 0.12, math.sin(a) * 0.12, 0.47, 0.012)], P["soot"])
        for x, y, tall, paint in ((0, 0, 0.55, "fire"), (0.08, -0.05, 0.38, "core"), (-0.09, 0.06, 0.4, "fire"), (0, 0.02, 0.3, "core")):
            cyl((x, y, 0.47 + tall / 2), 0.11 if paint == "fire" else 0.07, tall, r2=0.0, verts=8, **P[paint])


def head():
    """head: the upper paper with angry glowing eyes and a wide burning mouth, a burnt hole and a torn top; pivot at the waist."""
    with part("head", NECK):
        lantern_piece(WAIST, TOP, P["paper"])
        torus((0, 0, WAIST), radius(WAIST), 0.02, **P["bamboo"])
        ball((0, 0, TOP - 0.02), (radius(TOP), radius(TOP), 0.28), segments=16, rings=8, **P["paper"])  # the closed, rounded top
        front = radius(2.45) * math.cos(math.pi / 8) + 0.04  # just in front of the flat front face and its ribs
        ball((0, -front, 2.45), (0.44, 0.06, 0.24), segments=16, rings=8, **P["soot"])  # the burnt mouth
        ball((0, -front - 0.02, 2.45), (0.36, 0.05, 0.17), segments=16, rings=8, **P["fire"])
        ball((0, -front - 0.03, 2.43), (0.22, 0.04, 0.09), segments=12, rings=6, **P["core"])
        for x in (-0.3, -0.15, 0, 0.15, 0.3):  # flames lick up over the lip
            tall = 0.28 - abs(x) * 0.4
            cyl((x, -front - 0.06, 2.6 + tall / 2), 0.06, tall, r2=0.0, verts=6, **P["fire"])
        for x in (-0.24, -0.08, 0.08, 0.24):  # ragged paper teeth
            cyl((x, -front - 0.05, 2.66), 0.05, 0.12, rot=(math.pi, 0, 0), r2=0.0, verts=4, **P["cream"])
        eye_face = radius(2.95) * math.cos(math.pi / 8) + 0.04
        for sx in (-1, 1):
            ball((sx * 0.3, -eye_face - 0.02, 2.95), (0.16, 0.05, 0.12), segments=16, rings=8, **P["eye"])
            ball((sx * 0.3, -eye_face - 0.06, 2.95), (0.035, 0.02, 0.1), segments=8, rings=6, **P["mouth"])  # slit pupil
            tube([(sx * 0.12, -eye_face - 0.05, 3.06, 0.02), (sx * 0.3, -eye_face - 0.05, 3.13, 0.045), (sx * 0.46, -eye_face - 0.04, 3.17, 0.015)],
                 P["soot"])  # angry brow
        hole(2.8, 2.9, 0.22)
        for a in (-1.1, 0.9, 2.4):  # the torn top: paper points stick up past the rim
            r = radius(TOP)
            mesh([(math.sin(a - 0.2) * r, -math.cos(a - 0.2) * r, TOP), (math.sin(a + 0.2) * r, -math.cos(a + 0.2) * r, TOP),
                  (math.sin(a) * r * 0.9, -math.cos(a) * r * 0.9, TOP + 0.0)], [(0, 1, 2)], P["cream"])


def lantern_piece(low, high, paint):
    """One band of the eight-sided paper lantern between two heights, with a bamboo rib on each corner. ex: lantern_piece(0.7, 2.1, P["paper"])"""
    cyl((0, 0, (low + high) / 2), radius(low), high - low, rot=(0, 0, math.pi / 8), r2=radius(high), verts=8, **paint)
    for i in range(8):
        a = i / 8 * math.tau
        tube([(math.cos(a) * radius(low), math.sin(a) * radius(low), low, 0.012),
              (math.cos(a) * radius(high), math.sin(a) * radius(high), high, 0.012)], P["bamboo"])


def hole(a, z, size):
    """A burnt hole on the paper at angle a (0 = the front) and height z: dark soot with a glowing edge. ex: hole(0.5, 1.3, 0.2)"""
    r = radius(z) * math.cos(math.pi / 8)
    out = Vector((math.sin(a), -math.cos(a), 0))
    ball((*(out * (r + 0.005)).xy, z), (size * 1.15, 0.03, size * 0.95), rot=(0, 0, a), segments=12, rings=6, **P["fire"])
    ball((*(out * (r + 0.02)).xy, z), (size, 0.03, size * 0.8), rot=(0, 0, a), segments=12, rings=6, **P["soot"])


def arm(name, sx):
    """One long paper arm (sx = 1 left, -1 right): a wide torn strip that curls out and down, ending in three paper fingers.
    ex: arm("armL", 1)"""
    shoulder = (sx * 0.82, -0.05, 1.85)
    with part(name, shoulder):
        line = smooth([shoulder, (sx * 1.45, -0.2, 2.15), (sx * 2.05, -0.35, 1.55), (sx * 2.15, -0.45, 0.75), (sx * 1.95, -0.55, 0.35)], 8)
        ribbon(line, 0.42, 0.26, P["cream"])
        end, before = line[-1], line[-2]
        for spread, long in ((-0.35, 0.45), (0, 0.6), (0.35, 0.42)):
            d = (end - before).normalized()
            d = Vector((d.x + spread * sx * 0.6, d.y - 0.15, d.z + abs(spread) * 0.3)).normalized()
            ribbon([end, end + d * long * 0.5, end + d * long], 0.1, 0.0, P["cream"])
        ribbon(smooth([(sx * 1.0, -0.12, 1.95), (sx * 1.6, -0.25, 2.02), (sx * 2.0, -0.38, 1.4)], 6), 0.08, 0.04, P["paper"])  # a red stripe


def smooth(points, n):
    """A smooth line through control points, n points per span (Catmull-Rom). ex: smooth([a, b, c], 8) → 17 Vectors"""
    p = [Vector(q) for q in (points[0], *points, points[-1])]
    line = [0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u ** 2 + (3 * b - a - 3 * c + d) * u ** 3)
            for a, b, c, d in zip(p, p[1:], p[2:], p[3:]) for u in (i / n for i in range(n))]
    return line + [p[-1]]


def ribbon(line, w0, w1, paint):
    """A flat paper strip along a line that faces the front, w0 wide at the start and w1 at the end. ex: ribbon(line, 0.42, 0.26, P["cream"])"""
    points = []
    for i, c in enumerate(line):
        along = (line[min(i + 1, len(line) - 1)] - line[max(i - 1, 0)]).normalized()
        side = along.cross(Vector((0, -1, 0))).normalized()
        w = (w0 + (w1 - w0) * i / (len(line) - 1)) / 2
        points += [c + side * w, c - side * w]
    mesh(points, [(i, i + 1, i + 3, i + 2) for i in range(0, len(points) - 2, 2)], paint)


def tube(points, paint):
    """A smooth, round, closed tube through (x, y, z, radius) points. ex: tube([(0, 0, 0, 0.2), (0, 0, 1, 0.01)], P["soot"])"""
    data = bpy.data.curves.new("tube", "CURVE")
    data.dimensions, data.bevel_depth, data.bevel_resolution, data.resolution_u, data.use_fill_caps = "3D", 1, 1, 4, True
    line = data.splines.new("BEZIER")
    line.bezier_points.add(len(points) - 1)
    for p, (x, y, z, r) in zip(line.bezier_points, points):
        p.co, p.radius, p.handle_left_type, p.handle_right_type = (x, y, z), r, "AUTO", "AUTO"
    o = bpy.data.objects.new("tube", data)
    bpy.context.scene.collection.objects.link(o)
    finish(o, smooth=False, **paint)


def mesh(points, faces, paint):
    """One flat-shaded object from points and the faces between them. ex: mesh([p0, p1, p2], [(0, 1, 2)], P["cream"])"""
    data = bpy.data.meshes.new("mesh")
    data.from_pydata([tuple(p) for p in points], [], faces)
    o = bpy.data.objects.new("mesh", data)
    bpy.context.scene.collection.objects.link(o)
    finish(o, smooth=False, **paint)


build()
check(["body", "head", "armL", "armR"], HEIGHT)
export(os.path.join(HERE, SLUG + ".gltf"))
render_previews(os.path.join(HERE, "preview"), span=2.0)
