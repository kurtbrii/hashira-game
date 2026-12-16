"""Build the Catfish Demon in Blender: the model in metres, the glTF export, and a preview render beside her.

Chapter 4, the Mekong River; story/OUTLINE.md → "Mekong River: the Catfish Demon"; design sheet: design.md.
Blender's front is -Y and up is +Z; the export turns that into the game's +z front and +y up.

Called from: shell → uv run --python 3.11 --with bpy python characters/demons/catfish/build.py
  → catfish.json (via school/embed.py) and preview/game.png
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from _kit import *
from mathutils import Euler, Matrix  # loads only after bpy, which _kit imports

HERE = os.path.dirname(os.path.abspath(__file__))
SLUG = os.path.basename(HERE)
HEIGHT = 3.0
NECK = (0, -0.15, 2.15)  # the head's pivot; the slash aims here
# control points (x, y, z, radius): down from the neck to the ground, then the tail curls behind
SPINE = [(0, -0.15, 2.25, 0.55), (0, 0.02, 1.7, 0.66), (0, 0.18, 1.15, 0.73), (0, 0.45, 0.66, 0.66), (0, 0.95, 0.45, 0.45)]
TAIL = [(0, 0.95, 0.45, 0.45), (0.35, 1.45, 0.33, 0.32), (0.95, 1.65, 0.23, 0.22), (1.5, 1.4, 0.18, 0.13)]
P = {  # design.md palette; every colour is one more material
    "mud": dict(color="#6b5236", rough=0.45), "back": dict(color="#3a2c22", rough=0.45), "belly": dict(color="#c9b48a"),
    "wet": dict(color="#8a6a3f", rough=0.2), "wood": dict(color="#a0522d"), "darkwood": dict(color="#5a3320"),
    "eye": dict(color="#ffd23f", emit=3.5), "mouth": dict(color="#2a1020"), "teeth": dict(color="#fffaf0"),
}


def build():
    """Build every named part the game reads, caller-first: body, tail, head, then the two long whiskers."""
    reset()
    body()
    tail()
    head()
    for name, sx in (("whiskerL", 1), ("whiskerR", -1)):
        whisker(name, sx)
    bpy.context.view_layer.update()
    skull = bpy.data.objects["head"]
    for name in ("whiskerL", "whiskerR"):  # the whiskers fly with the cut head
        o = bpy.data.objects[name]
        o.parent, o.matrix_parent_inverse = skull, skull.matrix_world.inverted()


def body():
    """body: the raised front with a pale belly, two thick side fins it stands on, and the boat; pivot on the ground."""
    with part("body", (0, 0, 0)):
        tube(SPINE, P["mud"])
        tube([(x, y - r * 0.3, z, r * 0.78) for x, y, z, r in SPINE[:4]], P["belly"])
        tube([(x, y + r * 0.35, z, r * 0.72) for x, y, z, r in SPINE], P["back"])
        for sx in (-1, 1):
            side_fin(sx)
        for loc, size in (((0.6, -0.15, 1.5), 0.16), ((-0.62, 0.1, 1.05), 0.2), ((0.45, -0.3, 0.8), 0.13), ((-0.4, 0.8, 0.8), 0.15)):
            ball(loc, (size, size, size * 1.4), segments=10, rings=6, **P["wet"])  # mud clumps
        boat()


def side_fin(sx):
    """One side fin (sx = -1 right, 1 left): a wide webbed fan from its flank to the ground, with a spine on each point."""
    root = Vector((sx * 0.55, 0.0, 1.35))
    tips = [Vector((sx * x, y, z)) for x, y, z in ((0.95, -0.8, 0.05), (1.4, -0.55, 0.06), (1.75, -0.1, 0.12), (1.7, 0.45, 0.35))]
    web = [root, Vector((sx * 0.5, 0.2, 0.7))]  # the fin's root runs down the flank
    for a, b in zip(tips, tips[1:]):
        web += [a, a.lerp(b, 0.5).lerp(root, 0.22)]  # a notch between two spines
    web.append(tips[-1])
    mesh(web, [(1, i, i + 1) for i in range(2, len(web) - 1)] + [(0, 1, 2)], P["back"])
    for tip in tips:
        tube([(*root, 0.13), (*(root.lerp(tip, 0.55) + Vector((0, 0, 0.14))), 0.07), (*tip, 0.015)], P["mud"])


def boat():
    """The signature: the back half is snapped off a wooden boat, stuck crooked across its back, with a broken mast."""
    turn = Matrix.Translation((0.05, 0.85, 2.1)) @ Euler((0.3, -0.25, 0.08)).to_matrix().to_4x4() @ Matrix.Scale(1.2, 4)
    width = lambda x: max(0.04, 0.55 * (1 - (max(0, -x) / 1.45) ** 2))  # pointed bow toward -x
    for k in range(6):  # six planks around the hull, each snapped at its own length
        end = (0.95, 1.4, 1.05, 1.3, 0.85, 1.2)[k]
        xs = [-1.45 + (end + 1.45) * i / 8 for i in range(9)]
        points = [turn @ Vector((x, width(x) * math.sin(a), 0.2 - 0.48 * math.cos(a)))
                  for x in xs for a in ((k - 3) / 3 * 1.5, (k - 2.06) / 3 * 1.5)]
        mesh(points, [(i, i + 2, i + 3, i + 1) for i in range(0, 16, 2)], P["wood" if k % 2 else "darkwood"])
    for sx in (-1, 1):  # the rails
        tube([(*(turn @ Vector((x, sx * width(x), 0.17))), 0.055) for x in (-1.45, -0.9, -0.2, 0.5, 0.9 + sx * 0.2)], P["darkwood"])
    tube([(*(turn @ Vector(p)), r) for p, r in (((-0.55, 0.05, -0.2), 0.08), ((-0.7, 0.12, 0.55), 0.07), ((-0.72, 0.13, 0.9), 0.02))],
         P["wood"])  # snapped mast
    for x, y in ((1.15, -0.3), (1.2, 0.25)):  # splinters
        tube([(*(turn @ Vector((x - 0.35, y, 0.0))), 0.05), (*(turn @ Vector((x + 0.2, y * 1.3, 0.1))), 0.005)], P["wood"])


def tail():
    """tail: the thin end that curls behind it, with a forked tail fin; it flicks around its root."""
    with part("tail", TAIL[0][:3]):
        tube(TAIL, P["mud"])
        tube([(x, y, z + r * 0.35, r * 0.72) for x, y, z, r in TAIL], P["back"])
        for tip in ((2.0, 0.95, 0.6), (2.15, 1.25, 0.06)):
            tube([(1.45, 1.42, 0.18, 0.12), ((1.45 + tip[0]) / 2, (1.42 + tip[1]) / 2 + 0.05, (0.18 + tip[2]) / 2, 0.1),
                  (*tip, 0.008)], P["back"])


def head():
    """head: wide and flat, a huge toothy mouth, small glowing eyes on top, four short chin whiskers; pivot at the neck."""
    with part("head", NECK):
        ball((0, -0.35, 2.53), (0.86, 0.66, 0.37), **P["mud"])
        ball((0, -0.18, 2.66), (0.66, 0.56, 0.29), **P["back"])
        ball((0, -0.78, 2.46), (0.72, 0.36, 0.15), **P["mud"])  # upper lip
        ball((0, -0.74, 2.3), (0.62, 0.32, 0.12), **P["mouth"])
        ball((0, -0.7, 2.13), (0.66, 0.4, 0.13), **P["belly"])  # lower jaw
        for i in range(-4, 5):
            x, y = i * 0.13, -1.09 + (i * 0.13) ** 2 * 0.55
            cyl((x, y, 2.33), 0.032, 0.13, rot=(math.pi, 0, 0), r2=0.0, verts=8, **P["teeth"])
            cyl((x + 0.06, y + 0.03, 2.25), 0.028, 0.1, r2=0.0, verts=8, **P["teeth"])
        for sx in (-1, 1):
            ball((sx * 0.5, -0.75, 2.71), (0.12, 0.1, 0.1), segments=16, rings=10, **P["eye"])
            ball((sx * 0.51, -0.845, 2.71), (0.03, 0.02, 0.075), segments=8, rings=6, **P["mouth"])  # slit pupil
            tube([(sx * 0.3, -0.83, 2.83, 0.035), (sx * 0.55, -0.82, 2.88, 0.08), (sx * 0.74, -0.6, 2.84, 0.02)], P["back"])  # brow
            ball((sx * 0.2, -1.1, 2.5), (0.04, 0.035, 0.03), segments=8, rings=6, **P["mouth"])  # nostril
            for x, long in ((0.18, 0.5), (0.45, 0.4)):
                tube([(sx * x, -0.95, 2.1, 0.045), (sx * x * 1.3, -1.12, 2.1 - long * 0.6, 0.028),
                      (sx * x * 1.7, -1.1, 2.1 - long, 0.006)], P["back"])


def whisker(name, sx):
    """One long whisker from the corner of the mouth, out and drooping. ex: whisker("whiskerL", 1)"""
    root = (sx * 0.66, -0.8, 2.4)
    with part(name, root):
        tube([(*root, 0.085), (sx * 1.3, -1.15, 2.6, 0.065), (sx * 1.9, -1.05, 2.3, 0.045), (sx * 2.15, -0.8, 1.75, 0.028),
              (sx * 2.35, -0.85, 1.45, 0.006)], P["back"])


def tube(points, paint):
    """A smooth, round, closed tube through (x, y, z, radius) points. ex: tube([(0, 0, 0, 0.2), (0, 0, 1, 0.01)], P["mud"])"""
    data = bpy.data.curves.new("tube", "CURVE")
    data.dimensions, data.bevel_depth, data.bevel_resolution, data.resolution_u, data.use_fill_caps = "3D", 1, 2, 6, True
    line = data.splines.new("BEZIER")
    line.bezier_points.add(len(points) - 1)
    for p, (x, y, z, r) in zip(line.bezier_points, points):
        p.co, p.radius, p.handle_left_type, p.handle_right_type = (x, y, z), r, "AUTO", "AUTO"
    o = bpy.data.objects.new("tube", data)
    bpy.context.scene.collection.objects.link(o)
    finish(o, smooth=False, **paint)  # smooth shading is set once the curve is a mesh
    data.splines[0].use_smooth = True


def mesh(points, faces, paint):
    """One flat-shaded object from points and the faces between them. ex: mesh([p0, p1, p2], [(0, 1, 2)], P["wood"])"""
    data = bpy.data.meshes.new("mesh")
    data.from_pydata(points, [], faces)
    o = bpy.data.objects.new("mesh", data)
    bpy.context.scene.collection.objects.link(o)
    finish(o, smooth=False, **paint)


build()
check(["body", "head", "tail", "whiskerL", "whiskerR"], HEIGHT)
export(os.path.join(HERE, SLUG + ".gltf"))
render_previews(os.path.join(HERE, "preview"), span=2.4)
