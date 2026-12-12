"""Build Brii, J's partner, as a Hashira in Blender: the model in metres, the glTF export, and preview renders beside her.

Brii follows J through every world. The POC's "me" model wears a hoodie with his arms up (the demon carries him),
so it cannot walk beside her as a fellow Hashira. Shapes and numbers copy J's build_hero (school/build_cast.py), so the two match.
Blender's front is -Y and up is +Z; the export turns that into the game's +z front and +y up.

Called from: shell → uv run --python 3.11 --with bpy python characters/brii/build.py
  → brii.json (via school/embed.py) and preview/front.png, side.png, game.png
"""
import math, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "demons"))
from _kit import *

HERE = os.path.dirname(os.path.abspath(__file__))
HEIGHT = 1.65  # about 10 cm taller than her 1.54 m (proposal); check() fails if the model is more than 10 % off
SHRINK = 0.85  # J is built in POC units and shown at 0.85 (characters/hero.js); Brii is built the same way, then shrunk once
P = {
    "skin": "#f1c9a8", "hair": "#2a1d16",                       # the POC "me" colours
    "uniform": "#2b2a3d", "pants": "#33324a", "belt": "#efe9dc",  # J's Hashira uniform
    "vest": "#3d6fa8", "trim": "#8fb8e0",                         # his blue vest (the POC hoodie blue), lighter blue trim
    "sandal": "#3a2a22", "sock": "#f4efe6",
    "sheath": "#1f1a1c", "wrap": "#1f3a5f", "gold": "#d9a640",
    "eye": "#2a1e2a", "blush": "#f2a39a", "mouth": "#9b4a45",
}


def build():
    """Build every named part the game reads, caller-first: legs, body, head. Then shrink to game metres."""
    reset()
    legs()
    body()
    head()
    shrink()


def legs():
    """legL and legR: sandal, sock and uniform pants, like J's but 6 cm longer; pivot at each hip (0.66 POC units)."""
    for sx, name in ((-0.13, "legL"), (0.13, "legR")):
        with part(name, (sx, 0, 0.66)):
            box((sx, -0.04, 0.05), (0.17, 0.3, 0.08), P["sandal"], 0.03)
            cyl((sx, 0, 0.17), 0.08, 0.18, P["sock"])
            cyl((sx, 0, 0.46), 0.13, 0.44, P["pants"], r2=0.16)


def body():
    """body: J's torso and belt, an open sleeveless blue vest, arms at his sides and a sheathed sword on the hip."""
    with part("body", (0, 0, 0)):
        cyl((0, 0, 0.9), 0.23, 0.52, P["uniform"], r2=0.2)
        cyl((0, 0, 0.72), 0.24, 0.08, P["belt"], rough=0.5)
        box((0, -0.245, 0.72), (0.09, 0.02, 0.07), P["gold"], 0.01, metal=0.8, rough=0.3)
        cyl((0, 0, 1.18), 0.09, 0.08, P["uniform"])
        vest = cyl((0, 0.02, 0.88), 0.24, 0.5, P["vest"], r2=0.29, rot=(0, math.pi, 0), verts=32)  # flipped: flares at the hem
        vest.scale = (1.0, 0.92, 1.0)
        box((0, -0.235, 0.9), (0.14, 0.04, 0.44), P["uniform"], 0.02)  # the open front shows the uniform
        for sx in (-1, 1):
            box((sx * 0.095, -0.245, 0.88), (0.045, 0.03, 0.48), P["trim"], 0.015)
            ball((sx * 0.21, 0.02, 1.12), (0.11, 0.12, 0.06), P["vest"])  # vest shoulders
        hem = cyl((0, 0.02, 0.645), 0.295, 0.04, P["trim"], verts=32)
        hem.scale = (1.0, 0.92, 1.0)
        for sx in (-1, 1):
            arm(Vector((sx * 0.27, 0.02, 1.1)), Vector((sx * 0.33, -0.01, 0.76)))
        sword()


def arm(shoulder, hand):
    """One uniform sleeve from shoulder to hand, a trim cuff and a round hand (J's sleeve, without the sword).

    Args: shoulder, hand: the sleeve's two ends in POC units. ex: Vector((-0.27, 0.02, 1.1)), Vector((-0.33, -0.01, 0.76))
    """
    d = hand - shoulder
    track(cyl(tuple((shoulder + hand) / 2), 0.1, d.length, P["uniform"], r2=0.08, verts=20), -d)
    track(torus(tuple(hand - d.normalized() * 0.02), 0.09, 0.02, P["trim"]), d)
    ball(tuple(hand + d.normalized() * 0.04), (0.07, 0.07, 0.07), P["skin"])


def sword():
    """A katana in its sheath through the belt on his right hip, hilt forward and up (J's sheath: same side, same angle)."""
    centre = Vector((-0.3, 0.1, 0.7))
    d = Vector((math.sin(math.radians(15)) * math.sin(math.radians(70)),  # the sheath's axis after J's rot (70°, 0, 15°)
                -math.cos(math.radians(15)) * math.sin(math.radians(70)), math.cos(math.radians(70))))
    cyl(tuple(centre), 0.035, 0.95, P["sheath"], rot=(math.radians(70), 0, math.radians(15)), rough=0.4)
    track(cyl(tuple(centre + d * 0.49), 0.07, 0.02, P["gold"], metal=0.9, rough=0.25), d)
    track(cyl(tuple(centre + d * 0.63), 0.03, 0.26, P["wrap"]), d)


def head():
    """head: J's round head and smiling face, with short dark hair (bangs, short sides, no ribbon); pivot at the neck."""
    hz, fy = 1.52, -0.285  # head centre height and face depth, J's numbers raised 10 cm
    with part("head", (0, 0, 1.2)):
        ball((0, 0, hz), (0.34, 0.31, 0.32), P["skin"])
        for sx in (-1, 1):
            ball((sx * 0.12, fy, hz - 0.03), (0.045, 0.02, 0.06), P["eye"], rough=0.3)
            ball((sx * 0.105, fy - 0.015, hz - 0.005), (0.014, 0.008, 0.014), "#ffffff", emit=1.0)
            ball((sx * 0.19, fy + 0.03, hz - 0.11), (0.045, 0.015, 0.025), P["blush"])
        torus((0, fy - 0.015, hz - 0.11), 0.035, 0.009, P["mouth"], rot=(math.pi / 2, 0, 0))
        box((0, fy - 0.025, hz - 0.09), (0.09, 0.03, 0.04), P["skin"], 0)  # hides the ring's top half: a smile
        ball((0, 0.05, hz + 0.08), (0.35, 0.32, 0.3), P["hair"], rough=0.6)
        for sx in (-0.13, 0.0, 0.13):
            ball((sx, -0.22, hz + 0.19), (0.12, 0.08, 0.08), P["hair"], rough=0.6)
        for sx in (-1, 1):
            ball((sx * 0.3, -0.06, hz + 0.02), (0.07, 0.08, 0.12), P["hair"], rough=0.6)
        ball((0, 0.22, hz - 0.02), (0.28, 0.12, 0.22), P["hair"], rough=0.6)


def shrink():
    """Scale every part by SHRINK around the ground centre, so 1 unit = 1 m and the game shows him at scale 1.

    Each part's origin (a hip or the neck) moves with it, so the joints stay in place.
    ex: the hips go from 0.66 to 0.56 m; the hair top from about 1.90 to 1.62 m.
    """
    for o in bpy.data.objects:
        o.location *= SHRINK
        o.scale *= SHRINK
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)


build()
check(["body", "head", "legL", "legR"], HEIGHT)
export(os.path.join(HERE, "brii.gltf"))
render_previews(os.path.join(HERE, "preview"))
