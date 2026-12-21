"""Build the Rock Queen Demon in Blender: the model in metres, the glTF export, and a preview render beside her.

Chapter 5, Yehliu; story/OUTLINE.md → "Yehliu: the Rock Queen Demon"; design sheet: design.md.
Blender's front is -Y and up is +Z; the export turns that into the game's +z front and +y up.

Called from: shell → uv run --python 3.11 --with bpy python characters/demons/rock-queen/build.py
  → rock-queen.json (via school/embed.py) and preview/game.png
"""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from _kit import *

HERE = os.path.dirname(os.path.abspath(__file__))
SLUG = os.path.basename(HERE)
HEIGHT = 3.2
NECK = (0, -0.06, 2.35)  # the head's pivot, at the top of the thin neck; the slash aims here
# control points (x, y, z, radius): the trunk rises from the rock base and narrows into the delicate neck
TRUNK = [(0, 0, 0.3, 0.72), (0, 0.03, 0.9, 0.6), (0, 0, 1.4, 0.52), (0, -0.02, 1.72, 0.3)]
NECK_LINE = [(0, -0.02, 1.7, 0.2), (0, -0.05, 2.05, 0.11), (0, -0.06, 2.4, 0.12)]
P = {  # design.md palette; every colour is one more material
    "sand": dict(color="#c8a46a"), "band": dict(color="#8a6a48"), "pit": dict(color="#5e4a36"),
    "crown": dict(color="#7d7468", rough=0.5), "moss": dict(color="#6f9a7a"), "eye": dict(color="#ffd23f", emit=3.5),
    "mouth": dict(color="#2a1020"), "teeth": dict(color="#fffaf0"),
}
random.seed(7)  # the same honeycomb pits on every build


def build():
    """Build every named part the game reads, caller-first: body, head, then the two mushroom-rock arms."""
    reset()
    body()
    head()
    for name, sx in (("armL", 1), ("armR", -1)):
        arm(name, sx)


def body():
    """body: the rock base with sea moss, the layered sandstone trunk, the shoulders and the thin neck; pivot on the ground."""
    with part("body", (0, 0, 0)):
        ball((0, 0, 0.12), (1.25, 1.1, 0.42), **P["band"])  # the rock base
        for x, y in ((0.85, -0.5), (-0.95, -0.2), (0.3, -0.95), (-0.5, 0.8), (0.9, 0.55)):
            ball((x, y, 0.36), (0.26, 0.22, 0.08), segments=12, rings=6, **P["moss"])
        tube(TRUNK, P["sand"])
        for z, r in ((0.7, 0.66), (1.1, 0.58), (1.45, 0.5)):  # the sandstone layers
            ball((0, 0.02, z), (r, r, 0.05), segments=24, rings=6, **P["band"])
        ball((0, 0, 1.62), (0.68, 0.42, 0.24), **P["sand"])  # shoulders
        tube(NECK_LINE, P["sand"])
        for _ in range(28):
            a, z = random.uniform(0, math.tau), random.uniform(0.45, 1.6)
            r = 0.72 - (z - 0.3) * 0.18 - 0.04  # sunk into the skin, so only a dark dimple shows
            pit((math.cos(a) * r, math.sin(a) * r, z), random.uniform(0.05, 0.09))


def head():
    """head: the Queen's Head profile, a face with glowing eyes and the high bun behind, under a ring of stone crown points."""
    with part("head", NECK):
        ball((0, -0.12, 2.62), (0.27, 0.32, 0.3), **P["sand"])  # face
        ball((0, 0.2, 2.8), (0.3, 0.3, 0.33), **P["sand"])  # the bun, high at the back like the real rock
        ball((0, 0.2, 2.8), (0.31, 0.31, 0.04), segments=24, rings=6, **P["band"])
        for sx in (-1, 1):
            ball((sx * 0.11, -0.4, 2.7), (0.06, 0.04, 0.045), segments=12, rings=8, **P["eye"])
            ball((sx * 0.112, -0.435, 2.7), (0.015, 0.012, 0.04), segments=8, rings=6, **P["mouth"])  # slit pupil
            tube([(sx * 0.04, -0.42, 2.78, 0.012), (sx * 0.12, -0.43, 2.8, 0.025), (sx * 0.19, -0.39, 2.77, 0.01)], P["band"])  # brow
        ball((0, -0.42, 2.5), (0.1, 0.04, 0.035), segments=12, rings=6, **P["mouth"])
        for x in (-0.06, 0, 0.06):
            cyl((x, -0.445, 2.525), 0.014, 0.05, rot=(math.pi, 0, 0), r2=0.0, verts=6, **P["teeth"])
        for i in range(9):  # the crown: a ring of stone points on the bun, the front ones tallest
            a = i / 9 * math.tau
            tall = 0.16 + 0.1 * max(0, -math.sin(a))
            cyl((math.cos(a) * 0.22, 0.12 + math.sin(a) * 0.22, 3.02 + tall / 2), 0.07, tall, r2=0.0, verts=6, **P["crown"])
        torus((0, 0.12, 3.02), 0.23, 0.05, **P["crown"])
        pit((0.2, 0.3, 2.95), 0.05)
        pit((-0.24, 0.28, 2.7), 0.06)


def arm(name, sx):
    """One arm (sx = 1 left, -1 right) from the shoulder down to a mushroom-rock fist: a thin stalk under a wide pitted cap.
    ex: arm("armL", 1)"""
    shoulder = (sx * 0.58, 0, 1.65)
    with part(name, shoulder):
        tube([(*shoulder, 0.22), (sx * 0.95, -0.15, 1.3, 0.17), (sx * 1.1, -0.35, 0.95, 0.13)], P["sand"])
        tube([(sx * 1.1, -0.35, 0.98, 0.11), (sx * 1.13, -0.4, 0.86, 0.08), (sx * 1.16, -0.44, 0.74, 0.11)], P["band"])  # the pinched stalk
        ball((sx * 1.17, -0.44, 0.52), (0.44, 0.44, 0.3), **P["sand"])  # the cap, wider than the stalk like a real mushroom rock
        ball((sx * 1.17, -0.44, 0.6), (0.46, 0.46, 0.07), segments=24, rings=6, **P["band"])  # its dark rim
        ball((sx * 1.17, -0.44, 0.27), (0.3, 0.3, 0.08), segments=16, rings=6, **P["band"])  # the knuckle face it punches with
        for i in range(7):
            a = i / 7 * math.tau
            pit((sx * 1.17 + math.cos(a) * 0.38, -0.44 + math.sin(a) * 0.38, 0.45), 0.06)


def pit(loc, r):
    """One dark honeycomb pit the sea cut into the sandstone. ex: pit((0.6, 0, 1.0), 0.06)"""
    ball(loc, (r, r, r * 0.8), segments=8, rings=4, **P["pit"])


def tube(points, paint):
    """A smooth, round, closed tube through (x, y, z, radius) points. ex: tube([(0, 0, 0, 0.2), (0, 0, 1, 0.01)], P["sand"])"""
    data = bpy.data.curves.new("tube", "CURVE")
    data.dimensions, data.bevel_depth, data.bevel_resolution, data.resolution_u, data.use_fill_caps = "3D", 1, 3, 6, True
    line = data.splines.new("BEZIER")
    line.bezier_points.add(len(points) - 1)
    for p, (x, y, z, r) in zip(line.bezier_points, points):
        p.co, p.radius, p.handle_left_type, p.handle_right_type = (x, y, z), r, "AUTO", "AUTO"
    o = bpy.data.objects.new("tube", data)
    bpy.context.scene.collection.objects.link(o)
    finish(o, smooth=False, **paint)  # smooth shading is set once the curve is a mesh
    data.splines[0].use_smooth = True


build()
check(["body", "head", "armL", "armR"], HEIGHT)
export(os.path.join(HERE, SLUG + ".gltf"))
render_previews(os.path.join(HERE, "preview"), span=1.6)
