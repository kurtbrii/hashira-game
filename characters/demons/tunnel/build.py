"""Build the Tunnel Demon in Blender: the model in metres, the glTF export, and a preview render beside her.

Chapter 4, the Cu Chi Tunnels; story/OUTLINE.md → "Cu Chi Tunnels: the Tunnel Demon"; design sheet: design.md.
Its front leans down to slam the floor while the coil lies still, so the two are separate parts.
Blender's front is -Y and up is +Z; the export turns that into the game's +z front and +y up.

Called from: shell → uv run --python 3.11 --with bpy python characters/demons/tunnel/build.py
  → tunnel.json (via school/embed.py) and preview/game.png
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from _kit import *

HERE = os.path.dirname(os.path.abspath(__file__))
SLUG = os.path.basename(HERE)
HEIGHT = 3.4
STEP = 0.36  # metres between two body segments
WAIST = (0, 0.8, 0.5)  # where the reared front meets the coil; the front leans from here
NECK = (0, -0.5, 2.5)  # the head's pivot; the slash aims here
# control points (x, y, z, radius). FRONT goes down from the neck to the waist; COIL goes on around its left side to the tail.
# The coil stays within 2.2 m of the middle, because she lands about 2.5 m away after a slash
FRONT = [(0, -0.5, 2.6, 0.36), (0, -0.2, 2.1, 0.45), (0, 0.1, 1.5, 0.5), (0, 0.4, 0.95, 0.5), (*WAIST, 0.48)]
COIL = [(*WAIST, 0.48), (0.35, 1.2, 0.5, 0.46), (0.88, 1.12, 0.5, 0.44), (1.3, 0.6, 0.48, 0.41), (1.42, -0.15, 0.45, 0.37),
        (1.22, -0.88, 0.4, 0.31), (0.85, -1.4, 0.36, 0.22), (0.35, -1.65, 0.5, 0.08)]
P = {  # design.md palette; every colour is one more material
    "clay": dict(color="#a8492f"), "dark": dict(color="#5e2a20"), "dry": dict(color="#d08a5c"),
    "root": dict(color="#8a6a48"), "pale": dict(color="#cdb58a"), "claw": dict(color="#efe4cc", rough=0.5),
    "nose": dict(color="#d98282", rough=0.4), "mouth": dict(color="#2a1020"), "eye": dict(color="#ffd23f", emit=3.5),
}


def build():
    """Build every named part the game reads, caller-first: coil, body, head, arms, small front legs."""
    reset()
    coil()
    body()
    head()
    for name, sx in (("L", 1), ("R", -1)):
        arm("arm" + name, sx)
        front_legs("legs" + name, sx)
    front = bpy.data.objects["body"]
    bpy.context.view_layer.update()
    for name in ("head", "armL", "armR", "legsL", "legsR"):  # they follow when the front leans down
        o = bpy.data.objects[name]
        o.parent, o.matrix_parent_inverse = front, front.matrix_world.inverted()


def coil():
    """coil: the long body on the floor, a pair of legs on each segment, and roots on its back."""
    with part("coil", (0, 0, 0)):
        line = spine(COIL)
        segments(line)
        for c, along, side, back, r in line[1:-1]:
            for sx in (-1, 1):
                foot = c + side * sx * (r + 0.3) - along * 0.06
                leg(c + side * sx * r * 0.8, c + side * sx * (r + 0.2) + back * 0.12, Vector((foot.x, foot.y, 0)))
        for i in range(1, len(line) - 2, 2):
            root(line[i], 0.55 if i % 4 == 1 else 0.4, 0.5 if i % 4 == 1 else -0.5)


def body():
    """body: the reared front with dry clay belly plates and the tallest roots down its back; pivot at the waist."""
    with part("body", WAIST):
        line = spine(FRONT)
        segments(line)
        for c, along, side, back, r in line[1:-1]:
            o = ball(c - back * r * 0.72, (r * 0.62, r * 0.36, STEP * 0.46), segments=12, rings=8, **P["dry"])
            track(o, along)
        for i, tall in enumerate((0.75, 0.95, 0.85, 0.7, 0.55)):
            for lean in (-0.55, 0.55):
                root(line[i + 1], tall * (1 if lean * (-1) ** i > 0 else 0.7), lean)


def head():
    """head: a mole's head with a long snout, a pink nose, buck teeth, root whiskers and glowing eyes; pivot at the neck."""
    with part("head", NECK):
        ball((0, -0.72, 2.84), (0.5, 0.58, 0.46), **P["clay"])
        ball((0, -1.22, 2.72), (0.29, 0.5, 0.23), rot=(0.12, 0, 0), segments=20, rings=10, **P["clay"])  # snout
        ball((0, -1.1, 2.5), (0.2, 0.36, 0.1), rot=(0.2, 0, 0), segments=14, rings=8, **P["dry"])  # lower jaw
        ball((0, -1.18, 2.57), (0.2, 0.36, 0.1), rot=(0.12, 0, 0), segments=14, rings=8, **P["mouth"])
        ball((0, -1.72, 2.8), (0.15, 0.13, 0.12), segments=14, rings=8, **P["nose"])
        for sx in (-1, 1):
            side_of_face(sx)


def side_of_face(sx):
    """One side of the face (sx = 1 left, -1 right): eye, brow, cheek, buck tooth and whiskers."""
    ball((sx * 0.29, -1.12, 3.0), (0.1, 0.08, 0.1), segments=12, rings=8, **P["eye"])
    limb(Vector((sx * 0.14, -1.17, 3.06)), Vector((sx * 0.4, -0.98, 3.17)), 0.07, P["dark"], 0.05)
    ball((sx * 0.36, -0.98, 2.64), (0.18, 0.24, 0.16), segments=12, rings=8, **P["dry"])
    box((sx * 0.055, -1.52, 2.52), (0.09, 0.05, 0.2), bevel=0, **P["claw"])
    for y, z, up in ((-1.46, 2.74, 0.16), (-1.36, 2.68, -0.02), (-1.26, 2.62, -0.2)):
        a = Vector((sx * 0.2, y, z))
        b = a + Vector((sx * 0.32, -0.06, up))
        limb(a, b, 0.028, P["pale"], 0.02)
        limb(b, b + Vector((sx * 0.26, 0.08, up * 0.4 - 0.1)), 0.02, P["pale"])


def arm(name, sx):
    """One arm, the signature: a thick forelimb that ends in a shovel hand with five flat claws; pivot at the shoulder."""
    shoulder, elbow, wrist = Vector((sx * 0.38, -0.2, 2.0)), Vector((sx * 0.88, -0.4, 1.62)), Vector((sx * 0.86, -0.95, 1.66))
    with part(name, shoulder):
        ball(shoulder, (0.26, 0.26, 0.26), segments=14, rings=8, **P["clay"])
        limb(shoulder, elbow, 0.2, P["dark"], 0.17)
        ball(elbow, (0.2, 0.2, 0.2), segments=12, rings=8, **P["clay"])
        limb(elbow, wrist, 0.17, P["dark"], 0.2)
        ball(wrist + Vector((0, -0.1, 0)), (0.38, 0.3, 0.17), rot=(0.3, 0, 0), segments=16, rings=8, **P["clay"])
        for i in range(-2, 3):
            out = Vector((math.sin(i * 0.34), -math.cos(i * 0.34), -0.28))
            o = track(cyl(wrist + Vector((0, -0.08, 0)) + out * 0.48, 0.15, 0.5, r2=0.06, verts=8, **P["claw"]), out)
            o.scale = (1, 0.5, 1)  # flat, like a spade


def front_legs(name, sx):
    """The small legs on one side of the reared front; they wriggle as one part. ex: front_legs("legsL", 1)"""
    line = spine(FRONT)
    with part(name, (sx * 0.3, 0.2, 1.2)):
        for c, along, side, back, r in line[3:-1]:
            hip, knee = c + side * sx * r * 0.8, c + side * sx * (r + 0.22) - back * 0.1
            leg(hip, knee, knee + side * sx * 0.06 - back * 0.34 + along * 0.12)


def segments(line):
    """The centipede's body: one fat clay ball for each ring, with dark clay in the gaps. ex: segments(spine(COIL))"""
    for (c, along, _, _, r), after in zip(line, [*line[1:], None]):
        track(ball(c, (r, r, STEP * 0.6), segments=14, rings=8, **P["clay"]), along)
        if after: limb(c, after[0], r * 0.86, P["dark"], after[4] * 0.86, verts=10)


def leg(hip, knee, foot):
    """One jointed centipede leg: up and out to the knee, then down to a sharp foot. All three are Vectors."""
    limb(hip, knee, 0.07, P["dark"], 0.055)
    limb(knee, foot, 0.06, P["dark"])


def root(ring, tall, lean):
    """A crooked root that grows out of the back at one ring, with a pale tip and a side branch.
    Args: ring: ex: spine(COIL)[3]. tall: metres. ex: 0.55. lean: to the left (+) or right (-). ex: -0.5"""
    c, along, side, back, r = ring
    a = c + back * r * 0.8 + side * lean * r
    b = a + (back + side * lean * 0.9) * tall * 0.45
    d = b + (back * 0.9 - side * lean * 0.5 - along * 0.5) * tall * 0.35
    limb(a, b, 0.095, P["root"], 0.065)
    limb(b, d, 0.068, P["root"], 0.04)
    limb(d, d + (back * 0.6 + side * lean) * tall * 0.3, 0.042, P["pale"])
    limb(b, b + (back * 0.4 + side * lean * 1.6 + along * 0.4) * tall * 0.35, 0.045, P["pale"])


def spine(points):
    """A smooth line through control points, cut into steps of STEP.
    Returns: (centre, along, side, back, radius) per ring. ex: spine(COIL)[0] → (0, 0.8, 0.5), ..., 0.48"""
    p = [Vector(q) for q in (points[0], *points, points[-1])]
    fine = [0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u ** 2 + (3 * b - a - 3 * c + d) * u ** 3)  # Catmull-Rom
            for a, b, c, d in zip(p, p[1:], p[2:], p[3:]) for u in (i / 20 for i in range(20))]
    rings, gone = [fine[0]], 0.0
    for before, after in zip(fine, fine[1:]):
        gone += (after - before).xyz.length
        if gone >= STEP:
            rings.append(after)
            gone = 0.0
    rings.append(p[-1])
    frames = []
    for i, ring in enumerate(rings):
        along = (rings[min(i + 1, len(rings) - 1)] - rings[max(i - 1, 0)]).xyz.normalized()
        side = along.cross(Vector((0, 0, 1))).normalized()  # the line never runs straight up, so this is never zero
        frames.append((ring.xyz, along, side, side.cross(along), ring.w))
    return frames


def limb(a, b, r, paint, r2=0.0, verts=6):
    """A cone from a to b: r thick at a, r2 at b (0.0 gives a point). ex: limb(hip, knee, 0.07, P["dark"], 0.055)"""
    track(cyl((a + b) / 2, r, (b - a).length, r2=r2, verts=verts, **paint), b - a)


build()
check(["body", "coil", "head", "armL", "armR", "legsL", "legsR"], HEIGHT)
reach = max((o.matrix_world @ v.co).xy.length for o in bpy.data.objects for v in o.data.vertices)
print(f"footprint {reach:.2f} m from the middle")
export(os.path.join(HERE, SLUG + ".gltf"))
render_previews(os.path.join(HERE, "preview"), span=2.4)
