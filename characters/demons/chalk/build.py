"""Build the Chalk Demon in Blender: the model in metres, the glTF export, and preview renders beside her.

Chapter 1, Classroom Wing; story/OUTLINE.md → "The Chalk Demon"; design sheet: design.md.
It is built bent (2.8 m), as the outline has it bend to fit under the classroom ceiling.
Blender's front is -Y and up is +Z; the export turns that into the game's +z front and +y up.

Called from: shell → uv run --python 3.11 --with bpy python characters/demons/chalk/build.py
  → chalk.json (via school/embed.py) and preview/front.png, side.png, game.png
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from _kit import *

HERE = os.path.dirname(os.path.abspath(__file__))
SLUG = os.path.basename(HERE)
HEIGHT = 2.8  # bent; about 3.1 m upright, so it is taller than a 3.0 m classroom ceiling
HIP = Vector((0, 0, 1.4))
SPINE = Vector((0, -math.sin(math.radians(35)), math.cos(math.radians(35))))  # torso leans 35° forward
SHOULDER = HIP + SPINE * 1.05
NECK = HIP + SPINE * 1.2  # the head's pivot; the slash aims here
CHEST = Vector((0, -SPINE.z, SPINE.y))  # out of the chest (forward and down), at a right angle to the spine
P = {  # design.md palette; every colour is one more material
    "chalk": "#e6e1d3", "chalk_dk": "#b9b2a1", "slate": "#3b4a44", "navy": "#3e4a5e", "navy_dk": "#2c3544",
    "stick": "#f7f3ea", "red": "#e0213a", "card": "#f5f0e6", "lanyard": "#2f5d8a",
}


def build():
    """Build every named part the game reads, caller-first: legs, body, head."""
    reset()
    legs()
    body()
    head()


def head():
    """head: a long chalk ball hanging forward with no mouth, two glowing red rings for eyes, slate words
    scribbled where a face should be ("LATE" and "0/100"), and blackboard cracks; pivot at the neck."""
    c, r = NECK + Vector((0, -0.17, 0.17)), Vector((0.19, 0.18, 0.26))
    with part("head", NECK):
        ball(c, r, P["chalk"])
        for sx in (-1, 1):
            bpy.ops.mesh.primitive_torus_add(major_radius=0.055, minor_radius=0.014, major_segments=24, minor_segments=6,
                                             location=c + Vector((sx * 0.08, -0.165, 0.05)), rotation=(math.pi / 2, 0, 0))
            finish(bpy.context.active_object, P["red"], emit=3.0)  # the kit's torus() is 48 × 12: too many triangles here
        text(c + Vector((0, -0.165, -0.15)), "0/100", 0.075, P["slate"], depth=0.015)
        text(c + Vector((0, -0.145, 0.13)), "LATE", 0.07, P["slate"], rot=(math.pi / 2 - 0.5, 0, 0), depth=0.015)
        on = lambda *d: c + Vector(a * b for a, b in zip(Vector(d).normalized(), r))  # a point on the head's skin
        crack([on(0.5, -0.5, 0.7), on(0.65, -0.55, 0.45), on(0.6, -0.7, 0.2), on(0.8, -0.55, 0)])
        crack([on(-0.4, -0.6, 0.65), on(-0.6, -0.6, 0.5), on(-0.55, -0.75, 0.3)])


def body():
    """body: the bent torso in a torn blazer, two long arms with chalk-stick fingers, and the broken ID; pivot (0, 0, 0)."""
    with part("body", (0, 0, 0)):
        torso()
        for sx in (-1, 1):
            arm(sx)
        school_id()


def torso():
    """The torso in a torn navy blazer, leaning 35° forward from the hip, with a dirty shirt front and a thin chalk neck."""
    limb(HIP, SHOULDER, 0.19, P["navy"], r2=0.23, verts=16)
    ball(HIP, (0.2, 0.17, 0.12), P["navy_dk"], segments=16, rings=8)  # belt
    for sx in (-1, 1):
        ball(SHOULDER + Vector((sx * 0.2, 0, 0)), (0.1, 0.1, 0.09), P["navy"], segments=12, rings=6)
    for i in range(9):  # ragged blazer hem
        a = i / 9 * math.tau
        box(HIP + Vector((math.sin(a) * 0.19, math.cos(a) * 0.17, -0.08 - (i % 3) * 0.03)), (0.11, 0.03, 0.14), P["navy"], 0, rot=(0, 0, -a))
    box(SHOULDER - SPINE * 0.3 + CHEST * 0.205, (0.09, 0.02, 0.4), P["chalk_dk"], 0.01, rot=(math.radians(35), 0, 0))  # shirt front
    limb(SHOULDER, NECK + SPINE * 0.04, 0.06, P["chalk"])


def arm(sx):
    """One long arm (sx = -1 left, 1 right): a navy sleeve torn at the elbow, a bare cracked forearm, and a bony
    hand with four long fingers that end in sticks of chalk. The fingertips hang near its knees."""
    s, e, w = SHOULDER + Vector((sx * 0.22, 0, 0)), Vector((sx * 0.36, -0.78, 1.62)), Vector((sx * 0.42, -0.9, 0.98))
    limb(s, e, 0.07, P["navy"], r2=0.06)
    for i in range(4):  # torn sleeve end
        a = i / 4 * math.tau
        box(e + Vector((math.sin(a) * 0.06, math.cos(a) * 0.06, 0.02 - (i % 2) * 0.04)), (0.05, 0.02, 0.09), P["navy"], 0, rot=(0, 0, -a))
    ball(e, (0.055, 0.055, 0.055), P["chalk_dk"], segments=12, rings=6)
    limb(e, w, 0.045, P["chalk"])
    along = w - e
    crack([e + along * t + Vector((sx * dx, -0.045, 0)) for t, dx in ((0.2, 0.02), (0.45, -0.015), (0.7, 0.02))])
    ball(w, (0.07, 0.06, 0.08), P["chalk_dk"], segments=12, rings=6)
    for i in range(4):
        d = Vector((sx * 0.15 + (i - 1.5) * 0.14, -0.25, -1)).normalized()
        tip = w + d * 0.33
        limb(w + d * 0.04, tip, 0.02, P["chalk"], verts=8)
        limb(tip, tip + d * 0.13, 0.027, P["stick"], verts=8)  # the chalk stick at the end of the finger


def school_id():
    """The broken school ID: a blue lanyard from the neck, and a card in two pieces that hangs straight down
    in front of the bent chest. It stays on the body when the head flies."""
    top = Vector((0, -0.9, 1.98))
    for sx in (-1, 1):
        limb(SHOULDER + Vector((sx * 0.07, 0, 0)) + CHEST * 0.07 + SPINE * 0.06, top, 0.008, P["lanyard"], verts=6)
    box(top - Vector((0, 0, 0.045)), (0.11, 0.012, 0.075), P["card"], 0.005)
    box(top - Vector((0, 0, 0.02)), (0.112, 0.014, 0.02), P["lanyard"], 0)  # the card's blue top stripe
    box(top + Vector((0.018, -0.004, -0.14)), (0.11, 0.012, 0.07), P["card"], 0.005, rot=(0, 0.3, 0))  # the broken-off half


def crack(points):
    """A zigzag crack like an old blackboard: thin slate lines through points on the skin, half sunk in.
    ex: crack([Vector((0.3, -0.9, 1.5)), Vector((0.28, -0.92, 1.4))])"""
    for a, b in zip(points, points[1:]):
        limb(a, b, 0.011, P["slate"], verts=4)


def limb(a, b, r, color, r2=None, verts=10):
    """A cylinder (or cone, with r2 at b) from point a to point b. ex: limb(HIP, SHOULDER, 0.19, P["navy"], r2=0.23)"""
    return track(cyl((a + b) / 2, r, (b - a).length, color, r2=r2, verts=verts), b - a)


def legs():
    """legL and legR: long thin legs in torn trousers over bare chalk shins; pivot at each hip (1.4 m)."""
    for sx, name in ((-0.13, "legL"), (0.13, "legR")):
        with part(name, (sx, 0, 1.4)):
            cyl((sx, 0, 0.97), 0.075, 0.9, P["navy_dk"], r2=0.1, verts=12)  # trouser, wider at the hip
            for i in range(6):  # ragged trouser hem
                a = i / 6 * math.tau + 0.4
                box((sx + math.sin(a) * 0.07, math.cos(a) * 0.07, 0.5), (0.06, 0.03, 0.08 + (i % 2) * 0.05), P["navy_dk"], 0, rot=(0, 0, -a))
            cyl((sx, 0, 0.3), 0.045, 0.46, P["chalk"], verts=10)  # bare shin under the torn hem
            ball((sx, 0, 0.53), (0.06, 0.06, 0.05), P["chalk_dk"], segments=12, rings=6)  # knobbly knee
            box((sx, -0.08, 0.05), (0.12, 0.32, 0.1), P["navy_dk"], 0.03)  # old teacher's shoe


build()
check(["body", "head", "legL", "legR"], HEIGHT)
export(os.path.join(HERE, SLUG + ".gltf"))
render_previews(os.path.join(HERE, "preview"))
