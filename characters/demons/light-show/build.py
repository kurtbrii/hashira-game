"""Build the Light Show Demon in Blender: the model in metres, the glTF export, and a preview render beside her.

Chapter 2, Marina Bay; story/OUTLINE.md → "Marina Bay: the Light Show Demon"; design sheet: design.md.
It is a walking Marina Bay Sands of neon tubes: three towers (two legs and the body) under the boat-shaped roof deck.
Blender's front is -Y and up is +Z; the export turns that into the game's +z front and +y up.

Called from: shell → uv run --python 3.11 --with bpy python characters/demons/light-show/build.py
  → light-show.json (via school/embed.py) and preview/game.png
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from _kit import *

HERE = os.path.dirname(os.path.abspath(__file__))
SLUG = os.path.basename(HERE)
HEIGHT = 3.6
NECK = (0, 0, 2.8)  # the head's pivot; the slash aims here
P = {  # design.md palette; every colour is one more material
    "frame": dict(color="#1a1430"), "purple": dict(color="#a04dff", emit=1.8), "blue": dict(color="#2fa8ff", emit=1.8),
    "pink": dict(color="#ff4fd8", emit=2.5), "eye": dict(color="#fff7c8", emit=3.5), "spot": dict(color="#fff3b0", emit=0.8),
}


def build():
    """Build every named part the game reads, caller-first: body, bulbs, head, legs, spotlight patches."""
    reset()
    body()
    bulbs()
    head()
    for name, sx in (("legL", 1), ("legR", -1)):
        leg(name, sx)
    for name, sx in (("spotL", 1), ("spotR", -1)):
        spot(name, sx)


def body():
    """body: the middle tower, the roof deck as its shoulders, and two thin tube arms; pivot (0, 0, 0)."""
    with part("body", (0, 0, 0)):
        tower(0, 1.45, 2.55, 0.62, 0.4)
        ball((0, 0, 2.66), (1.28, 0.34, 0.14), **P["frame"])  # the deck
        for z, width, paint in ((2.66, 0.35, "blue"), (2.57, 0.27, "purple")):  # two neon rims along the deck's front
            rim = [Vector((x, -width * math.sqrt(1 - (x / 1.3) ** 2), z)) for x in (-1.24, -0.9, -0.45, 0, 0.45, 0.9, 1.24)]
            for a, b in zip(rim, rim[1:]):
                rod(a, b, 0.035, paint)
        for sx in (-1, 1):
            arm(sx)


def bulbs():
    """bulb1 to bulb4: the bulbs on the deck, each its own part, because they fall off after hit 4."""
    for i, x in enumerate((-1.0, -0.65, 0.65, 1.0), 1):
        with part(f"bulb{i}", (x, -0.02, 2.81)):
            ball((x, -0.02, 2.81), (0.07,) * 3, segments=10, rings=6, **P["pink"])


def arm(sx):
    """One long thin arm from the end of the deck (sx = -1 right, 1 left) to a bulb hand with three tube claws."""
    shoulder, elbow, hand = Vector((sx * 1.05, 0, 2.6)), Vector((sx * 1.34, -0.04, 1.9)), Vector((sx * 1.3, -0.2, 1.2))
    rod(shoulder, elbow, 0.07, "purple")
    rod(elbow, hand, 0.06, "blue")
    for joint in (shoulder, elbow, hand):
        ball(joint, (0.11,) * 3, segments=12, rings=6, **P["frame"])
    for x in (-0.11, 0, 0.11):
        rod(hand, hand + Vector((x, -0.08, -0.3)), 0.03, "pink")


def head():
    """head: a dark stage box with two spotlight eyes, a zigzag neon mouth and a bulb on top; pivot at the neck."""
    with part("head", NECK):
        box((0, 0, 3.18), (0.82, 0.6, 0.68), bevel=0.1, **P["frame"])
        for sx in (-1, 1):
            cyl((sx * 0.2, -0.33, 3.27), 0.18, 0.14, rot=(math.pi / 2, 0, 0), **P["frame"])  # the lamp's drum
            torus((sx * 0.2, -0.4, 3.27), 0.17, 0.028, rot=(math.pi / 2, 0, 0), **P["purple"])
            ball((sx * 0.2, -0.4, 3.27), (0.13, 0.04, 0.13), segments=16, rings=8, **P["eye"])
        mouth = [Vector((-0.28 + i * 0.093, -0.33, 3.0 - (i % 2) * 0.09)) for i in range(7)]
        for a, b in zip(mouth, mouth[1:]):
            rod(a, b, 0.022, "pink")
        rod(Vector((0, 0, 3.5)), Vector((0, 0, 3.6)), 0.025, "blue")
        ball((0, 0, 3.63), (0.08,) * 3, segments=10, rings=6, **P["pink"])


def leg(name, sx):
    """One leg tower and its foot (sx = 1 left, -1 right); pivot at the hip."""
    with part(name, (sx * 0.4, 0, 1.5)):
        tower(sx * 0.4, 0.14, 1.55, 0.44, 0.38)
        box((sx * 0.42, -0.08, 0.08), (0.52, 0.66, 0.16), bevel=0.05, **P["frame"])
        rod(Vector((sx * 0.18, -0.42, 0.08)), Vector((sx * 0.66, -0.42, 0.08)), 0.035, "blue")


def tower(x, low, high, width, depth):
    """A dark hotel tower from z = low to z = high with neon floors and edges. ex: tower(0, 1.45, 2.55, 0.62, 0.4)"""
    box((x, 0, (low + high) / 2), (width, depth, high - low), **P["frame"])
    for side in (-1, 1):
        rod(Vector((x + side * width / 2, -depth / 2, low)), Vector((x + side * width / 2, -depth / 2, high)), 0.035, "purple")
    floors = int((high - low) / 0.22)
    for i in range(floors):
        z = low + 0.16 + i * 0.22
        rod(Vector((x - width * 0.34, -depth / 2 - 0.01, z)), Vector((x + width * 0.34, -depth / 2 - 0.01, z)), 0.022, "blue")


def rod(a, b, r, paint):
    """A neon tube from point a to point b. ex: rod(Vector((0, 0, 0)), Vector((0, 0, 1)), 0.03, "blue")"""
    track(cyl((a + b) / 2, r, (b - a).length, verts=8, **P[paint]), b - a)


def spot(name, sx):
    """The patch of light one eye throws on the ground. Its pivot is the demon's middle, so a turn sweeps it."""
    with part(name, (0, 0, 0)):
        cyl((sx * 0.65, -1.7, 0.05), 0.42, 0.01, verts=24, **P["spot"])


build()
check(["body", "head", "legL", "legR", "spotL", "spotR"], HEIGHT)
export(os.path.join(HERE, SLUG + ".gltf"))
render_previews(os.path.join(HERE, "preview"))
