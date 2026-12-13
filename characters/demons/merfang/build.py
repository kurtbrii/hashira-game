"""Build the Merfang Demon in Blender: the model in metres, the glTF export, and a preview render beside her.

Chapter 2, the Merlion; story/OUTLINE.md → "Merlion: the Merfang Demon"; design sheet: design.md.
It is a cracked stone Merlion that stands on its own tail: it has no legs and no arms, so the game sweeps its tail instead.
Blender's front is -Y and up is +Z; the export turns that into the game's +z front and +y up.

Called from: shell → uv run --python 3.11 --with bpy python characters/demons/merfang/build.py
  → merfang.json (via school/embed.py) and preview/game.png
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from _kit import *

HERE = os.path.dirname(os.path.abspath(__file__))
SLUG = os.path.basename(HERE)
HEIGHT = 3.1
NECK = (0, 0, 2.0)  # the head's pivot; the slash aims here
FACE = Vector((0, -0.12, 2.55))  # the middle of the skull ball
SKULL = 0.42
# the spine of each skin: (x, y, z, radius) from the ground up, then from the body out to the fin
BODY = [(0, 0.12, 0.0, 0.36), (0, 0.16, 0.2, 0.38), (0, 0.14, 0.5, 0.37), (0, 0.04, 0.8, 0.42), (0, -0.08, 1.1, 0.5),
        (0, -0.14, 1.4, 0.54), (0, -0.1, 1.7, 0.49), (0, -0.03, 1.95, 0.41), (0, 0, 2.1, 0.3), (0, 0, 2.14, 0.01)]
TAIL = [(0, 0.2, 0.34, 0.33), (0.2, 0.46, 0.32, 0.31), (0.48, 0.56, 0.28, 0.27), (0.76, 0.44, 0.24, 0.22),
        (0.94, 0.2, 0.26, 0.17), (1.0, -0.04, 0.42, 0.13), (1.0, -0.14, 0.68, 0.09)]
P = {  # design.md palette; every colour is one more material. The faint glow keeps the stone readable at night
    "stone": dict(color="#dcd8cc", emit=0.12), "shade": dict(color="#8f9090", emit=0.08), "crack": dict(color="#4a4e55"),
    "fin": dict(color="#7fa3a8", emit=0.2), "eye": dict(color="#ff2a3a", emit=3.5), "mouth": dict(color="#2a1020"),
    "fang": dict(color="#fffaf0"), "throat": dict(color="#7fd8ff", emit=1.5),
}


def build():
    """Build every named part the game reads, caller-first: body, tail, head."""
    reset()
    body()
    tail()
    head()


def body():
    """body: the standing fish body in raised stone scales, with a fin down its back and cracks; pivot (0, 0, 0)."""
    with part("body", (0, 0, 0)):
        skin(BODY)
        scales(BODY, [0.45 + i * 0.6 for i in range(13)], 13, -0.85)
        ridge = [1.2 + i * 0.75 for i in range(8)]
        fin([on(BODY, s, math.pi, -0.03) for s in ridge], [on(BODY, s + 0.5, math.pi, 0.3) for s in ridge])
        for line in ([(6.4, -0.5), (5.9, -0.25), (5.4, -0.4), (4.9, -0.1), (4.3, -0.2), (3.8, 0.05)], [(4.9, -0.1), (4.6, 0.25), (4.1, 0.35)],
                     [(3.6, 0.9), (3.1, 0.65), (2.6, 0.8), (2.0, 0.5), (1.4, 0.6)], [(2.6, 0.8), (2.3, 1.15), (1.8, 1.2)]):
            tube([on(BODY, s, a, 0.065) for s, a in line], 0.024, P["crack"], r2=0.01)


def tail():
    """tail: it curls along the ground to its left and lifts a wide fin. The pivot is inside the body, which hides the joint."""
    with part("tail", (0, 0.1, 0.2)):
        skin(TAIL)
        scales(TAIL, [0.7 + i * 0.55 for i in range(9)], 9, 0.75)
        end = Vector(TAIL[-1][:3])
        spread = [math.radians(d) for d in (-80, -50, -20, 20, 50, 80)]
        fin([end + Vector((math.sin(a) * 0.06, 0, -0.04)) for a in spread],
            [end + Vector((math.sin(a) * 0.5, -0.05, math.cos(a) * 0.55 + 0.08)) for a in spread])


def head():
    """head: the lion's head with its open, fanged mouth, red eyes, ears and a mane of stone locks; pivot at the neck."""
    with part("head", NECK):
        ball(FACE, (SKULL,) * 3, **P["stone"])
        ball(FACE + Vector((0, 0.26, -0.05)), (0.42, 0.38, 0.46), segments=16, rings=10, **P["shade"])  # the mane's mass behind
        muzzle()
        for sx in (-1, 1):
            side_of_face(sx)
        mane()
        for line in ([(-0.12, 0.95), (-0.02, 0.8), (-0.1, 0.62), (0.02, 0.5)], [(0.75, 0.3), (0.62, 0.1), (0.78, -0.08), (0.66, -0.3)]):
            tube([FACE + Vector((math.sin(a) * math.cos(b), -math.cos(a) * math.cos(b), math.sin(b))) * (SKULL + 0.01) for a, b in line],
                 0.02, P["crack"], r2=0.01)


def muzzle():
    """The wide open mouth where the statue spits its water: dark inside with a wet glow, fangs on both jaws."""
    ball((0, -0.5, 2.54), (0.25, 0.25, 0.12), segments=16, rings=10, **P["stone"])
    ball((0, -0.73, 2.61), (0.13, 0.06, 0.06), segments=12, rings=6, **P["crack"])  # nose
    ball((0, -0.46, 2.13), (0.21, 0.25, 0.08), rot=(0.2, 0, 0), segments=16, rings=10, **P["stone"])  # lower jaw
    ball((0, -0.42, 2.33), (0.24, 0.2, 0.19), segments=16, rings=10, **P["mouth"])
    ball((0, -0.56, 2.32), (0.11, 0.09, 0.09), segments=12, rings=6, **P["throat"])
    for x, y, long in ((-0.17, -0.62, 0.22), (0.17, -0.62, 0.22), (-0.06, -0.71, 0.1), (0.06, -0.71, 0.1)):
        tube([Vector((x, y, 2.49)), Vector((x, y - 0.02, 2.47 - long))], 0.04, P["fang"], r2=0.0)
    for x, y, long in ((-0.12, -0.64, 0.14), (0.12, -0.64, 0.14), (0, -0.68, 0.08)):
        tube([Vector((x, y, 2.16)), Vector((x, y - 0.02, 2.19 + long))], 0.035, P["fang"], r2=0.0)


def side_of_face(sx):
    """One side of the face (sx = -1 right, 1 left): a glowing eye in a dark socket, an angry brow, a cheek and a round ear."""
    ball((sx * 0.18, -0.47, 2.72), (0.11, 0.05, 0.075), rot=(0, sx * -0.35, sx * 0.35), segments=12, rings=6, **P["mouth"])
    ball((sx * 0.175, -0.505, 2.715), (0.075, 0.04, 0.045), rot=(0, sx * -0.35, sx * 0.35), segments=12, rings=6, **P["eye"])
    ball((sx * 0.19, -0.48, 2.81), (0.16, 0.08, 0.05), rot=(0, sx * -0.4, sx * 0.3), segments=12, rings=6, **P["stone"])
    ball((sx * 0.27, -0.38, 2.45), (0.14, 0.15, 0.15), segments=12, rings=8, **P["stone"])
    ball((sx * 0.31, -0.2, 2.9), (0.09, 0.05, 0.1), segments=12, rings=8, **P["stone"])
    ball((sx * 0.315, -0.235, 2.9), (0.05, 0.03, 0.06), segments=10, rings=6, **P["crack"])


def mane():
    """Three rings of thick curved locks around the face, light and dark in turn, each one longer toward the chest."""
    for count, y, reach, paint, half in ((14, -0.2, 0.32, "shade", 0), (14, -0.04, 0.44, "stone", 0.5), (14, 0.16, 0.48, "shade", 0)):
        for i in range(count):
            b = (i + half) / count * math.tau  # 0 is the top of the head
            out, low = Vector((math.sin(b), 0, math.cos(b))), 0.5 - 0.5 * math.cos(b)  # low: 0 at the top, 1 under the chin
            root = Vector((FACE.x, y, FACE.z - 0.02)) + out * 0.33
            long = reach * (0.55 + 0.6 * low)
            tube([root, root + out * long * 0.6 + Vector((0, 0.02, 0)), root + out * long + Vector((0.05 * math.cos(b), 0.16, -0.03))],
                 0.16, P[paint], r2=0.0)


def ring_point(spine, i, a, out=0.0):
    """A point on ring i of a skin at angle a (0 = the front of the body, the top of the lying tail), `out` metres off it.
    ex: ring_point(BODY, 0, 0) → (0, -0.36, 0)"""
    centre, before, after = (Vector(spine[j][:3]) for j in (i, max(i - 1, 0), min(i + 1, len(spine) - 1)))
    along = (after - before).normalized()
    side = Vector((1, 0, 0)) if abs(along.x) < 0.01 else along.cross(Vector((0, 0, 1))).normalized()
    return centre + (side * math.sin(a) + side.cross(along) * math.cos(a)) * (spine[i][3] + out)


def on(spine, s, a, out=0.0):
    """A point on a skin between two rings. ex: on(BODY, 4.5, 0) → the belly, halfway from ring 4 to ring 5"""
    i = min(int(s), len(spine) - 2)
    return ring_point(spine, i, a, out).lerp(ring_point(spine, i + 1, a, out), s - i)


def skin(spine, sides=18):
    """The smooth skin around a spine. It is the shaded stone, so the gaps between the scales look deep. ex: skin(TAIL)"""
    points = [ring_point(spine, i, j / sides * math.tau) for i in range(len(spine)) for j in range(sides)]
    mesh(points, [(i + j, i + (j + 1) % sides, i + sides + (j + 1) % sides, i + sides + j)
                  for i in range(0, sides * (len(spine) - 1), sides) for j in range(sides)], P["shade"])


def scales(spine, rows, count, long):
    """Rows of raised, pointed scales; every ninth one fell off. long: the scale's length along the spine (negative points down).
    ex: scales(BODY, [0.45, 1.05], 13, -0.85)"""
    points, faces = [], []
    for k, s in enumerate(rows):
        for j in range(count):
            if (k * count + j) % 9 == 4:
                continue
            a, w, n = (j + k % 2 / 2) / count * math.tau, math.pi / count * 0.96, len(points)
            top, mid, tip = (min(max(s + long * u, 0), len(spine) - 1.05) for u in (-0.2, 0.35, 0.8))
            points += [on(spine, top, a - w), on(spine, mid, a - w, 0.03), on(spine, tip, a, 0.06),
                       on(spine, mid, a + w, 0.03), on(spine, top, a + w), on(spine, mid, a, 0.07)]
            faces += [(n + i, n + (i + 1) % 5, n + 5) for i in range(5)]
    mesh(points, faces, P["stone"], smooth=False)


def fin(roots, tips):
    """A fin: one stone spike from each root to its tip, and a thin web that dips between the tips.
    ex: fin([a0, a1], [b0, b1])"""
    n = len(roots)
    dips = [(tips[i] + tips[i + 1]) / 2 * 0.7 + (roots[i] + roots[i + 1]) / 2 * 0.3 for i in range(n - 1)]
    mesh([*roots, *tips, *dips], [f for i in range(n - 1) for f in
         ((i, n + i, 2 * n + i), (i, 2 * n + i, i + 1), (i + 1, 2 * n + i, n + i + 1))], P["fin"], smooth=False)
    for root, tip in zip(roots, tips):
        tube([root, tip], 0.035, P["stone"], r2=0.01)


def mesh(points, faces, paint, smooth=True):
    """One object from points and the faces between them. ex: mesh([p0, p1, p2], [(0, 1, 2)], P["fin"])"""
    data = bpy.data.meshes.new("mesh")
    data.from_pydata(points, [], faces)
    o = bpy.data.objects.new("mesh", data)
    bpy.context.scene.collection.objects.link(o)
    finish(o, smooth=smooth, **paint)


def tube(points, r, paint, r2):
    """A six-sided tube through points, r thick at the start and r2 at the end (0.0 gives a fang or a lock of the mane).
    ex: tube([a, b], 0.04, P["fang"], r2=0.0)"""
    data = bpy.data.curves.new("tube", "CURVE")
    data.dimensions, data.bevel_depth, data.bevel_resolution = "3D", r, 1
    line = data.splines.new("POLY")
    line.points.add(len(points) - 1)
    for i, (point, p) in enumerate(zip(line.points, points)):
        point.co, point.radius = (*p, 1), 1 + (r2 / r - 1) * i / (len(points) - 1)
    o = bpy.data.objects.new("tube", data)
    bpy.context.scene.collection.objects.link(o)
    finish(o, smooth=False, **paint)  # a curve has no polygons to smooth; its line is smooth already


build()
check(["body", "head", "tail"], HEIGHT)
export(os.path.join(HERE, SLUG + ".gltf"))
render_previews(os.path.join(HERE, "preview"))
