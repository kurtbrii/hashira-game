"""Build the Beast Demon in Blender: the model in metres, the glTF export, and a preview render beside her.

Chapter 3, the Zoo; story/OUTLINE.md → "Zoo: the Beast Demon"; design sheet: design.md.
A tiger, an elephant's trunk and a crocodile's tail sewn into one, so the body is made of hulls (tubes along a path)
whose skin can carry stripes, patches and stitches.
Blender's front is -Y and up is +Z; the export turns that into the game's +z front and +y up.

Called from: shell → uv run --python 3.11 --with bpy python characters/demons/beast/build.py
  → beast.json (via school/embed.py) and preview/game.png
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from _kit import *

HERE = os.path.dirname(os.path.abspath(__file__))
SLUG = os.path.basename(HERE)
HEIGHT = 2.6  # to the top of the cap, on four legs
NECK = Vector((0, -0.85, 1.85))  # the head's pivot; the slash aims here
FACE = Vector((0, -1.14, 2.02))  # the middle of the skull
P = {  # design.md palette; every colour is one more material
    "tiger": "#d9782d", "stripe": "#2f2320", "cream": "#efe0c4", "grey": "#8b8a92", "croc": "#5f7a45",
    "spike": "#3f5433", "seam": "#2a1020", "khaki": "#b9a06a", "brass": "#d9a640", "eye": "#ffd23f",
}


def build():
    """Build every named part the game reads, caller-first: legs, body, tail, keys, trunk, head."""
    reset()
    legs()
    body()
    tail()
    keys()
    trunk()
    head()


def head():
    """head: a wide tiger face with round ears, cream cheeks, fangs and glowing eyes, under a keeper's cap.
    Pivot at the neck. The trunk hangs from it, so it flies off with the head."""
    with part("head", NECK):
        ball(FACE, (0.46, 0.4, 0.4), P["tiger"])
        ball(FACE + Vector((0, -0.2, -0.3)), (0.26, 0.2, 0.1), P["seam"], segments=12, rings=6)  # open mouth
        ball(FACE + Vector((0, -0.16, -0.39)), (0.22, 0.18, 0.07), P["cream"], segments=12, rings=6)  # chin
        for sx in (-1, 1):
            ball(FACE + Vector((sx * 0.2, -0.3, -0.16)), (0.19, 0.15, 0.14), P["cream"], segments=12, rings=6)  # cheek
            cyl(FACE + Vector((sx * 0.24, -0.36, -0.34)), 0.045, 0.22, P["cream"], rot=(math.pi, 0, 0), r2=0.0, verts=8)  # fang
            ball(FACE + Vector((sx * 0.41, 0.02, 0.27)), (0.15, 0.07, 0.16), P["tiger"], segments=12, rings=6)  # ear
            ball(FACE + Vector((sx * 0.42, -0.045, 0.27)), (0.09, 0.03, 0.1), P["cream"], segments=12, rings=6)
            ball(FACE + Vector((sx * 0.24, -0.34, 0.06)), (0.1, 0.06, 0.07), P["eye"], segments=12, rings=6, emit=3.5)
            limb(FACE + Vector((sx * 0.13, -0.38, 0.12)), FACE + Vector((sx * 0.35, -0.27, 0.21)), 0.035, P["stripe"], r2=0.02, verts=6)  # angry brow
            for z, long in ((0.02, 0.16), (-0.1, 0.13)):  # cheek stripes
                a = FACE + Vector((sx * 0.45, -0.06, z))
                limb(a, a + Vector((sx * -0.06, -long, -0.02)), 0.035, P["stripe"], r2=0.0, verts=6)
        cap()


def cap():
    """The zookeeper's cap, a little crooked: dark band, flared khaki crown, dark peak, brass badge."""
    top, tilt = FACE + Vector((0, 0.03, 0.36)), (-0.12, 0.1, 0)
    cyl(top, 0.3, 0.12, P["stripe"], rot=tilt, verts=24)
    cyl(top + Vector((0.013, 0, 0.13)), 0.3, 0.14, P["khaki"], rot=tilt, r2=0.37, verts=24)
    ball(top + Vector((0.02, 0.02, 0.19)), (0.37, 0.37, 0.05), P["khaki"], rot=tilt, segments=16, rings=8)
    ball(top + Vector((0, -0.28, 0.0)), (0.25, 0.16, 0.03), P["stripe"], rot=(0.1, 0.1, 0), segments=16, rings=8)  # peak
    ball(top + Vector((0.01, -0.33, 0.14)), (0.075, 0.03, 0.085), P["brass"], segments=12, rings=6, metal=0.4)


def trunk():
    """trunk: the elephant's trunk, sewn onto the tiger's face where its nose was; pivot at the seam."""
    rows = spline([(0, -1.38, 2.0, 0.2, 0.2), (0, -1.6, 1.88, 0.17, 0.17), (0, -1.74, 1.55, 0.14, 0.14), (0, -1.76, 1.15, 0.115, 0.115),
                   (0, -1.82, 0.83, 0.095, 0.095), (0, -2.02, 0.72, 0.085, 0.085), (0, -2.16, 0.86, 0.085, 0.085)], 5)
    rows = [(*r[:3], *(c * (1.05 if i % 2 else 0.97) for c in r[3:])) for i, r in enumerate(rows)]  # wrinkles
    with part("trunk", (0, -1.42, 2.0)):
        hull(rows, P["grey"], verts=14)
        ball(Vector(rows[-1][:3]), (0.05, 0.05, 0.02), P["seam"], segments=12, rings=6)  # nostril
        seam(rows, [(3, i / 18 * math.tau) for i in range(19)], across=1.1, every=2)


def body():
    """body: the tiger's barrel and neck with stripes, a cream belly, the sewn-on elephant patch, and the collar."""
    with part("body", (0, 0, 0)):
        rows = spline([(0, -0.98, 1.5, 0.2, 0.22), (0, -0.82, 1.5, 0.42, 0.46), (0, -0.4, 1.48, 0.52, 0.56), (0, 0.2, 1.42, 0.46, 0.46),
                       (0, 0.75, 1.42, 0.48, 0.5), (0, 1.1, 1.42, 0.36, 0.38), (0, 1.25, 1.42, 0.2, 0.22)], 4)
        hull(rows, P["tiger"], verts=20)
        decal(rows, [(4 + t * 16, math.pi, 1.0 * math.sin(math.pi * (0.1 + t * 0.8))) for t in steps(12)], P["cream"], along=True)  # belly
        for i, reach in ((6, 1.7), (8.5, 1.4), (11, 1.8), (13.5, 1.4), (16, 1.8), (18.5, 1.5)):
            for sx in (-1, 1):
                if sx == 1 and 8 < i < 14: continue  # the elephant patch is here
                decal(rows, [(i + 0.5 * math.sin(t * 5), sx * t * reach, 0.5 * (1 - t) + 0.04) for t in steps(9)], P["stripe"])
        edge = [(11 + 2.9 * math.cos(b), 1.25 + 0.62 * math.sin(b)) for b in (j / 20 * math.tau for j in range(21))]
        decal(rows, [(11, 1.25 - 0.62 * math.cos(b), 2.9 * math.sin(b)) for b in (t * math.pi for t in steps(10))], P["grey"])
        seam(rows, edge, across=None, every=2)
        neck = spline([(0, -0.4, 1.62, 0.4, 0.42), (0, -0.72, 1.8, 0.35, 0.36), (0, -1.0, 1.98, 0.3, 0.3)], 4)
        hull(neck, P["tiger"], verts=20)
        ring((0, -0.79, 1.83), 0.36, 0.045, P["stripe"], rot=(math.radians(57), 0, 0), verts=24)  # the collar


def tail():
    """tail: the crocodile's thick tail, sewn onto the rump, with two rows of back spikes that meet near the tip."""
    rows = spline([(0, 1.0, 1.45, 0.33, 0.33), (0, 1.4, 1.36, 0.32, 0.3), (0, 1.85, 1.02, 0.26, 0.25), (0, 2.3, 0.62, 0.19, 0.2),
                   (0, 2.75, 0.4, 0.12, 0.14), (0, 3.15, 0.42, 0.04, 0.06)], 4)
    with part("tail", (0, 1.15, 1.42)):
        hull(rows, P["croc"], verts=16)
        for i in range(5, 20):
            spread = 0.5 if i < 14 else 0
            for a in {-spread, spread}:
                foot, size = skin(rows, i, a), 0.22 - i * 0.006
                track(cyl(foot, size * 0.4, size, P["spike"], r2=0.0, verts=4), foot - Vector(rows[i][:3]) + Vector((0, 0.05, 0)))
        seam(rows, [(3.4, i / 24 * math.tau) for i in range(25)], across=0.6, every=2)


def keys():
    """keys: a big brass ring with four old keys, fanned out so the trunk does not hide them; pivot at the collar."""
    hook = Vector((0, -1.06, 1.5))
    with part("keys", hook):
        ring(hook + Vector((0, -0.02, -0.17)), 0.17, 0.022, P["brass"], metal=0.4)
        for a in (-1.05, -0.4, 0.4, 1.05):
            d, side = Vector((math.sin(a), 0, -math.cos(a))), Vector((math.cos(a), 0, math.sin(a)))
            top = hook + Vector((0, -0.04, -0.17)) + d * 0.2
            ring(top, 0.055, 0.018, P["brass"], verts=10, metal=0.4)
            limb(top + d * 0.05, top + d * 0.3, 0.02, P["brass"], verts=6, metal=0.4)
            for along in (0.22, 0.29):
                limb(top + d * along, top + d * along + side * 0.08, 0.018, P["brass"], verts=4, metal=0.4)


def legs():
    """legL, legR (front) and backL, backR: thick striped tiger legs with clawed paws; pivot at each shoulder or hip."""
    front = [(-0.5, 1.45, 0.2, 0.3), (-0.5, 0.95, 0.19, 0.21), (-0.53, 0.5, 0.145, 0.155), (-0.5, 0.12, 0.15, 0.16)]
    back = [(0.72, 1.45, 0.2, 0.38), (0.68, 1.0, 0.22, 0.31), (0.92, 0.55, 0.135, 0.15), (0.82, 0.12, 0.14, 0.15)]
    for name, sx, path in (("legL", -1, front), ("legR", 1, front), ("backL", -1, back), ("backR", 1, back)):
        x, (y, _, _, _) = sx * 0.38, path[-1]
        with part(name, (x, path[0][0], 1.3)):
            rows = spline([(x, *p) for p in path], 4)
            hull(rows, P["tiger"], verts=12)
            for i in (3, 5, 7, 9):
                decal(rows, [(i, sx * (0.5 + t * 2.2), 0.3 * math.sin(math.pi * t) + 0.02) for t in steps(5)], P["stripe"])
            ball((x, y - 0.1, 0.12), (0.2, 0.27, 0.12), P["tiger"], segments=16, rings=8)
            for dx in (-0.11, 0, 0.11):
                cyl((x + dx, y - 0.38, 0.07), 0.04, 0.16, P["cream"], rot=(math.radians(105), 0, 0), r2=0.0, verts=6)


def ring(loc, R, r, color, rot=(math.pi / 2, 0, 0), verts=20, **kw):
    """A light ring that faces the front; the kit's torus() has 1 152 triangles. ex: ring(top, 0.055, 0.018, P["brass"])"""
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=verts, minor_segments=5, location=loc, rotation=rot)
    return finish(bpy.context.active_object, color, **kw)


def steps(n):
    """n + 1 even steps from 0 to 1. ex: steps(2) → [0.0, 0.5, 1.0]"""
    return [i / n for i in range(n + 1)]


def spline(ctrl, n):
    """Smooth rows through control rows (Catmull-Rom), n rows per gap.
    Args: ctrl: (x, y, z, half width, half height) each. ex: [(0, 1, 1.4, 0.3, 0.3), (0, 2, 1, 0.1, 0.1)]
    Returns: the rows; row k * n is control row k."""
    ends = [ctrl[0], *ctrl, ctrl[-1]]
    rows = [tuple(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)
                  for a, b, c, d in zip(*ends[k:k + 4])) for k in range(len(ctrl) - 1) for t in steps(n)[:-1]]
    return rows + [tuple(ctrl[-1])]


def skin(rows, i, a, lift=0.0):
    """A point on a hull's skin. Args: i: the row, may be a fraction. ex: 3.5. a: the angle around it: 0 is the back (top),
    + turns toward +x, pi is the belly. lift: metres out from the skin. ex: 0.02"""
    k = min(max(int(i), 0), len(rows) - 2)
    x, y, z, w, h = (p + (q - p) * (i - k) for p, q in zip(rows[k], rows[k + 1]))
    lo, hi = rows[max(round(i) - 1, 0)], rows[min(round(i) + 1, len(rows) - 1)]
    run = Vector((0, hi[1] - lo[1], hi[2] - lo[2])).normalized()
    return Vector((x, y, z)) + Vector((math.sin(a) * (w + lift), 0, 0)) + Vector((0, -run.z, run.y)) * math.cos(a) * (h + lift)


def mesh(points, faces, color):
    """A smooth mesh from points and faces. ex: mesh([Vector(...), ...], [(0, 1, 2, 3)], P["tiger"])"""
    data = bpy.data.meshes.new("skin"); data.from_pydata(points, [], faces)
    o = bpy.data.objects.new("skin", data); bpy.context.scene.collection.objects.link(o)
    return finish(o, color)


def hull(rows, color, verts):
    """A closed tube through the rows: the body, the neck, a leg, the trunk or the tail."""
    quads = [(r * verts + v, r * verts + (v + 1) % verts, (r + 1) * verts + (v + 1) % verts, (r + 1) * verts + v)
             for r in range(len(rows) - 1) for v in range(verts)]
    last = (len(rows) - 1) * verts
    return mesh([skin(rows, r, v / verts * math.tau) for r in range(len(rows)) for v in range(verts)],
                quads + [tuple(reversed(range(verts))), tuple(range(last, last + verts))], color)


def decal(rows, spine, color, along=False):
    """Coloured hide that lies on a hull: a stripe, the belly or the patch.
    Args: spine: (row, angle, half width) each; the width runs along the rows, or around the hull when along is True.
          ex: [(6, 0.0, 0.5), (6, 1.7, 0.04)] → a stripe from the back down to a point on the side"""
    points = [skin(rows, i + (0 if along else w * s), a + (w * s if along else 0), 0.02) for i, a, w in spine for s in (-1, -0.5, 0, 0.5, 1)]
    return mesh(points, [(r * 5 + c, r * 5 + c + 1, r * 5 + c + 6, r * 5 + c + 5) for r in range(len(spine) - 1) for c in range(4)], color)


def seam(rows, path, across, every):
    """A dark seam along (row, angle) points, with fat cream cross-stitches over it.
    Args: across: half a stitch in rows, for a seam around the hull. ex: 0.6. None: the stitches follow the patch's edge.
          every: one stitch per this many points. ex: 2"""
    at = [skin(rows, i, a, 0.02) for i, a in path]
    for p, q in zip(at, at[1:]): limb(p, q, 0.022, P["seam"], verts=4)
    for j in range(0, len(path) - 1, every):
        i, a = path[j]
        if across is None:  # out from the patch's middle
            out = (at[j] - sum(at[:-1], Vector()) / (len(at) - 1)).normalized() * 0.09
            side = (at[j + 1] - at[j]).normalized() * 0.04
            ends = [(at[j] - out - side, at[j] + out + side), (at[j] - out + side, at[j] + out - side)]
        else:
            ends = [(skin(rows, i - across, a - s, 0.035), skin(rows, i + across, a + s, 0.035)) for s in (-0.13, 0.13)]
        for p, q in ends: limb(p, q, 0.018, P["cream"], verts=4)


def limb(a, b, r, color, r2=None, verts=10, **kw):
    """A cylinder (or cone, with r2 at b) from point a to point b. ex: limb(top, tip, 0.02, P["brass"])"""
    return track(cyl((a + b) / 2, r, (b - a).length, color, r2=r2, verts=verts, **kw), b - a)


build()
trunk_, head_ = bpy.data.objects["trunk"], bpy.data.objects["head"]
trunk_.parent = head_; trunk_.matrix_parent_inverse = head_.matrix_world.inverted()  # it flies off with the head
check(["body", "head", "trunk", "legL", "legR", "backL", "backR", "tail", "keys"], HEIGHT)
export(os.path.join(HERE, SLUG + ".gltf"))
render_previews(os.path.join(HERE, "preview"), span=2.4)
