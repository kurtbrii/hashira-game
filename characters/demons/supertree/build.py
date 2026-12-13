"""Build the Supertree Demon in Blender: the model in metres, the glTF export, and preview renders beside her.

Chapter 2, Gardens by the Bay; story/OUTLINE.md → "Gardens by the Bay: the Supertree Demon"; design sheet: design.md.
It looks like a small Supertree at night: it has no legs, so two sets of roots crawl around the trunk instead.
Blender's front is -Y and up is +Z; the export turns that into the game's +z front and +y up.

Called from: shell → uv run --python 3.11 --with bpy python characters/demons/supertree/build.py
  → supertree.json (via school/embed.py) and preview/game.png
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from _kit import *

HERE = os.path.dirname(os.path.abspath(__file__))
SLUG = os.path.basename(HERE)
HEIGHT = 4.0
NECK = 2.2  # the height where the trunk ends and the funnel starts: the head's pivot; the slash aims here
TRUNK = [(0.5, 0), (0.4, 0.15), (0.3, 0.5), (0.24, 1.1), (0.22, 1.7), (0.25, 2.1), (0.28, NECK)]  # (radius, height), bottom to top
FUNNEL = [(0.28, NECK), (0.42, 2.4), (0.62, 2.65), (0.78, 2.95), (0.86, 3.25), (0.9, 3.5)]
BOWL = [(0.0, 2.5), (0.3, 2.6), (0.6, 2.95), (0.78, 3.3), (0.84, 3.5)]  # the lit inside of the funnel, which the game camera looks into
P = {  # design.md palette; every colour is one more material. The glow (emit) keeps it readable at night
    "trunk": dict(color="#8448d0", emit=0.3), "rod": dict(color="#b44cf5", emit=0.8), "tip": dict(color="#ff4fd0", emit=1.0),
    "funnel": dict(color="#a455f0", emit=0.6), "lit": dict(color="#ff9cf0", emit=0.5), "dark": dict(color="#2a1020"),
    "eye": dict(color="#ffd23f", emit=2.5), "vine": dict(color="#4f9a4a", emit=0.25), "leaf": dict(color="#9be07a", emit=0.35),
    "white": dict(color="#fffaf0", emit=0.4),
}


def build():
    """Build every named part the game reads, caller-first: roots, body, head."""
    reset()
    roots()
    body()
    head()


def head():
    """head: the whole canopy with its face. A lit funnel, glowing eyes, a jagged grin and forked rods; pivot at the neck."""
    with part("head", (0, 0, NECK)):
        lathe(FUNNEL, P["funnel"])
        lathe([FUNNEL[-1], *reversed(BOWL)], P["lit"])
        for sx in (-1, 1):
            eye(sx)
        mouth()
        for i in range(16):
            rod((i + 0.5) / 16 * math.tau, i % 2)


def eye(sx):
    """One angry eye on the funnel (sx = -1 left, 1 right): a dark slanted socket with a glowing yellow slit in it."""
    a = sx * 0.42
    turn = (0.35, sx * -0.45, a)  # lean with the funnel wall, slant the inner corner down, then turn around the trunk
    ball(on(FUNNEL, a, 3.14), (0.22, 0.07, 0.16), rot=turn, segments=14, rings=8, **P["dark"])
    ball(on(FUNNEL, a, 3.12, 0.05), (0.15, 0.05, 0.075), rot=turn, segments=12, rings=6, **P["eye"])


def mouth():
    """A wide jagged grin around the funnel: a dark crescent with white thorn teeth along both lips."""
    def lip(u, low):
        """A point on a lip; u goes from -1 (left corner) to 1 (right corner). ex: lip(0, True) → the middle of the lower lip"""
        return on(FUNNEL, u * 0.85, (2.44 if low else 2.76) + (0.5 if low else 0.18) * u * u, 0.03)
    us = [i / 6 - 1 for i in range(13)]
    mesh([lip(u, True) for u in us] + [lip(u, False) for u in us], [(i, i + 1, i + 14, i + 13) for i in range(12)], P["dark"])
    for low, spots in ((False, (-0.7, -0.42, -0.14, 0.14, 0.42, 0.7)), (True, (-0.5, -0.25, 0, 0.25, 0.5))):
        for u in spots:
            root, other = lip(u, low), lip(u, not low)
            tube([root, root.lerp(other, 0.6)], 0.045, P["white"], r2=0.0)


def rod(a, far):
    """One canopy rod at angle a: it climbs the funnel inside and outside, then forks twice as it spreads, like an
    upside-down umbrella. The four rods in front are short and have no outside half, so the face stays clear.
    ex: rod(0.2, 1)"""
    front = math.cos(a) > 0.6
    rim, rise = on(FUNNEL, a, 3.5, 0.02), 3.82 + far * 0.14
    out = 1.35 if front else 1.65 + far * 0.25
    tube([polar(a, r, z) for r, z in BOWL[1:]] + [rim], 0.022, P["rod"])
    if not front:
        tube([on(FUNNEL, a, z, 0.02) for z in (NECK, 2.4, 2.65, 2.95, 3.25)] + [rim], 0.025, P["rod"])
    for s in (-1, 1):
        fork = polar(a + s * 0.1, out * 0.7, 3.7)
        tube([rim, fork], 0.028, P["rod"], r2=0.022)
        for s2 in (-1, 1):
            b = a + s * 0.1 + s2 * 0.07
            tip = polar(b, out, rise - s * s2 * 0.06)
            tube([fork, tip], 0.022, P["tip"], r2=0.012)
            tube([fork.lerp(tip, 0.5), polar(b + s2 * 0.09, out - 0.08, rise - 0.12)], 0.018, P["tip"], r2=0.01)


def body():
    """body: the purple trunk in a lattice of lit rods, with flowering vines up from the ground; pivot (0, 0, 0)."""
    with part("body", (0, 0, 0)):
        lathe(TRUNK, P["trunk"])
        heights = [i / 8 * NECK for i in range(9)]
        for i in range(5):
            for way in (-1, 1):  # two ways around, so the rods cross like the real tree's frame
                tube([on(TRUNK, i / 5 * math.tau + way * z * 0.5, z, 0.01) for z in heights], 0.02, P["rod"])
        for i in range(3):
            vine(i / 3 * math.tau + 0.5)


def vine(a):
    """One vine from angle a on the ground, once around the trunk to the neck, with leaves and small flowers on it."""
    path = [on(TRUNK, a + i / 12 * math.tau, i / 12 * (NECK - 0.1), 0.03) for i in range(13)]
    tube(path, 0.045, P["vine"], r2=0.025)
    for i in range(28):  # thick at the foot of the trunk, thin near the neck; the golden ratio scatters them
        u, scatter = (i / 28) ** 1.4, i * 0.618 % 1 - 0.5
        at = on(TRUNK, a + u * math.tau + scatter * 0.9, 0.08 + u * (NECK - 0.2), 0.04)
        size = (0.075 + 0.04 * (i * 0.382 % 1)) * (1 - 0.4 * u)
        if i % 2:
            ball(at, (size,) * 3, segments=6, rings=4, **P["lit" if i % 4 == 1 else "white"])
        else:
            ball(at, (size * 1.6, size * 0.5, size * 0.8), rot=(0, scatter * 3, a + u * math.tau), segments=6, rings=4, **P["leaf"])


def roots():
    """rootsA and rootsB: every second root in each, so the game can twist them against each other to crawl.
    Both turn around the trunk's foot, whose wide base hides the joint."""
    for name, first in (("rootsA", 0), ("rootsB", 1)):
        with part(name, (0, 0, 0)):
            for i in range(first, 8, 2):
                root((i + 0.5) / 8 * math.tau, 1.4 if first else 1.2)


def root(a, reach):
    """One root: it leaves the trunk, bends up like a spider's knee, then creeps along the ground to `reach` metres.
    ex: root(0.4, 1.4)"""
    path = [polar(a, 0.2, 0.3), polar(a, 0.5, 0.42), polar(a + 0.08, 0.78, 0.3), polar(a + 0.2, 0.98, 0.07),
            polar(a + 0.12, 1.2 * reach / 1.4, 0.05), polar(a - 0.05, reach, 0.03)]
    tube(path, 0.14, P["trunk"], r2=0.03)
    for foot, z in ((path[1], 0.1), (path[2], 0.08)):  # thorns on the knee
        tube([foot, foot + Vector((foot.x * 0.12, foot.y * 0.12, z + 0.14))], 0.05, P["tip"], r2=0.0)


def polar(a, r, z):
    """A point r metres from the middle at angle a (0 = the front, positive = its left) and height z. ex: polar(0, 1, 2) → (0, -1, 2)"""
    return Vector((math.sin(a) * r, -math.cos(a) * r, z))


def on(profile, a, z, out=0.0):
    """A point on the skin of TRUNK or FUNNEL at angle a and height z, `out` metres off it. ex: on(FUNNEL, 0, 3.25) → (0, -0.87, 3.25)"""
    for (r0, z0), (r1, z1) in zip(profile, profile[1:]):
        if z <= z1:
            break
    return polar(a, r0 + (r1 - r0) * (z - z0) / (z1 - z0) + out, z)


def lathe(profile, paint, sides=24):
    """Turn (radius, height) pairs around the trunk's axis into a smooth skin. Up the list faces out; down the list faces in.
    ex: lathe(TRUNK, P["trunk"])"""
    rings = [polar(j / sides * math.tau, r, z) for r, z in profile for j in range(sides)]
    faces = [(i + j, i + (j + 1) % sides, i + sides + (j + 1) % sides, i + sides + j)
             for i in range(0, sides * (len(profile) - 1), sides) for j in range(sides)]
    mesh(rings, faces, paint)


def mesh(points, faces, paint):
    """One object from points and the faces between them. ex: mesh([p0, p1, p2], [(0, 1, 2)], P["dark"])"""
    data = bpy.data.meshes.new("mesh")
    data.from_pydata(points, [], faces)
    o = bpy.data.objects.new("mesh", data)
    bpy.context.scene.collection.objects.link(o)
    finish(o, **paint)


def tube(points, r, paint, r2=None):
    """A thin six-sided tube through points, r thick at the start and r2 at the end (0.0 gives a thorn).
    ex: tube([a, b, c], 0.14, P["trunk"], r2=0.03)"""
    data = bpy.data.curves.new("tube", "CURVE")
    data.dimensions, data.bevel_depth, data.bevel_resolution = "3D", r, 1
    line = data.splines.new("POLY")
    line.points.add(len(points) - 1)
    end = 1 if r2 is None else r2 / r
    for i, (point, p) in enumerate(zip(line.points, points)):
        point.co, point.radius = (*p, 1), 1 + (end - 1) * i / (len(points) - 1)
    o = bpy.data.objects.new("tube", data)
    bpy.context.scene.collection.objects.link(o)
    finish(o, smooth=False, **paint)  # a curve has no polygons to smooth; its line is smooth already


build()
check(["body", "head", "rootsA", "rootsB"], HEIGHT)
export(os.path.join(HERE, SLUG + ".gltf"))
render_previews(os.path.join(HERE, "preview"))
