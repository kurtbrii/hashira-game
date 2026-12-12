"""Build the Shutter Demon in Blender: the model in metres, the glTF export, and preview renders beside her.

The main villain: it steals Brii in the green building and drops one memory photo per country fight.
story/OUTLINE.md → "The Shutter Demon (look, for the image later)"; design sheet: design.md.
Blender's front is -Y and up is +Z; the export turns that into the game's +z front and +y up.

Called from: shell → uv run --python 3.11 --with bpy python characters/demons/shutter/build.py
  → shutter.json (via school/embed.py) and preview/front.png, side.png, game.png
"""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from _kit import *

HERE = os.path.dirname(os.path.abspath(__file__))
SLUG = os.path.basename(HERE)
HEIGHT = 5.0  # horn tips; OUTLINE: "about 5 m, about three times J's height"
P = {  # 12 colours = 12 materials (the boss budget)
    "ash": "#8b8783", "ash_dk": "#55514f", "black": "#2b2327", "bone": "#efe4cc",
    "red": "#e0213a", "white": "#fff8ee", "paper": "#f5f0e6",
    "sg": "#c4433a", "th": "#4f7fa8", "vn": "#e0b04a", "tw": "#6a8f42", "leather": "#7a5236",
}
NECK = (0, -0.35, 3.7)
SHOULDER = (0, 0.1, 3.45)


def build():
    """Build every named part the game reads, caller-first: legs, body, head, then the extras."""
    reset()
    legs()
    body()
    head()
    eye3()
    cloak()


def cloak():
    """cloak: a cape of plain photo cards over its back and sides, wider at the hem; pivot at the shoulders.

    Each card is a coloured box in a slightly larger paper-white box (the border). Never a real photo:
    the memory photos stay in story/photos/ and the story runtime shows them.
    """
    rnd = random.Random(7)  # fixed seed: the same "random" card angles every build
    colors = [P["sg"], P["th"], P["vn"], P["tw"]]
    with part("cloak", SHOULDER):
        for row in range(15):
            u = row / 14  # 0 at the shoulders, 1 at the hem
            z, rx, ry, yc = 3.55 - 2.75 * u, 1.12 + 0.4 * u, 0.78 + 0.45 * u, 0.1 + 0.1 * u
            n = int(14 + 6 * u)
            for i in range(n):
                a = math.radians(-100 + 200 * (i + 0.5 * (row % 2)) / n)  # from the left side over the back to the right
                loc = (rx * math.sin(a), yc + ry * math.cos(a), z)
                rot = (0.16 + rnd.uniform(-0.1, 0.1 + 0.25 * u), rnd.uniform(-0.3, 0.3), -a)  # flap, roll, face out
                box(loc, (0.3, 0.012, 0.23), P["paper"], 0.0, rot=rot)
                box(loc, (0.25, 0.02, 0.18), rnd.choice(colors), 0.0, rot=rot)


def eye3():
    """eye3: the third eye on the forehead, shut, with white light leaking from the slit; it flies with the head.

    Its own part, so the flash art and the story runtime can light it white before the flash.
    """
    c = (0, -0.83, 4.47)
    with part("eye3", c):
        ball(c, (0.08, 0.04, 0.09), P["white"], emit=4.0)
        for sz in (1, -1):  # upper and lower lid, a 2.4 cm slit between them
            ball((0, -0.85, 4.47 + sz * 0.062), (0.1, 0.035, 0.05), P["ash_dk"], segments=12, rings=6)
    e, h = bpy.data.objects["eye3"], bpy.data.objects["head"]
    e.parent = h; e.matrix_parent_inverse = h.matrix_world.inverted()


def head():
    """head: everything above the neck: skull, wide toothed jaw, two red eyes, a brow and two curved black horns."""
    with part("head", NECK):
        ball((0, -0.45, 4.12), (0.52, 0.48, 0.5), P["ash"])          # skull
        ball((0, -0.6, 3.9), (0.5, 0.38, 0.28), P["ash"])            # wide jaw
        ball((0, -0.94, 3.92), (0.38, 0.06, 0.11), P["black"])       # mouth
        for i in range(9):  # upper teeth point down, lower teeth point up, along the jaw's front curve
            x = -0.3 + i * 0.075
            y = -0.6 - 0.38 * math.sqrt(1 - (x / 0.5) ** 2) - 0.01
            cyl((x, y, 3.98), 0.032, 0.12, P["bone"], r2=0.0, rot=(math.pi, 0, 0), verts=6)
            cyl((x + 0.037, y, 3.86), 0.028, 0.1, P["bone"], r2=0.0, verts=6)
        ball((0, -0.86, 4.33), (0.42, 0.11, 0.07), P["ash_dk"])      # brow ridge
        for sx in (-1, 1):
            ball((sx * 0.2, -0.89, 4.22), (0.09, 0.035, 0.055), P["red"], rot=(0, 0, -sx * 0.3), emit=4.0)
            base, bend, tip = Vector((sx * 0.33, -0.35, 4.45)), Vector((sx * 0.64, -0.3, 4.75)), Vector((sx * 0.56, -0.45, 5.0))
            limb(base, bend, 0.13, 0.08, P["black"])  # horn: two cones make the curve, out then up and forward
            limb(bend, tip, 0.085, 0.0, P["black"])


def body():
    """body: a hunched gorilla torso, two long arms that reach the ground, and the travel trunk on its back."""
    with part("body", (0, 0, 0)):
        ball((0, -0.05, 2.75), (1.0, 0.75, 1.0), P["ash"])     # chest, hunched forward
        ball((0, 0.0, 1.6), (0.7, 0.55, 0.5), P["ash_dk"])     # hips
        cyl((0, -0.28, 3.68), 0.3, 0.4, P["ash"])               # neck
        for sx in (-1, 1):
            ball((sx * 0.95, 0.05, 3.35), (0.38, 0.38, 0.36), P["ash"])  # shoulder
            arm(sx)
        trunk()


def arm(sx):
    """One long, thin arm from the shoulder to a hand on the ground, with four long claws. sx: -1 left, 1 right."""
    shoulder, elbow, wrist = Vector((sx * 1.0, 0.05, 3.3)), Vector((sx * 1.4, -0.2, 2.0)), Vector((sx * 1.45, -0.5, 0.42))
    limb(shoulder, elbow, 0.17, 0.14, P["ash"])
    limb(elbow, wrist, 0.14, 0.12, P["ash"])
    ball(elbow, (0.17, 0.17, 0.17), P["ash"], segments=12, rings=6)
    ball((sx * 1.45, -0.62, 0.24), (0.24, 0.3, 0.2), P["ash_dk"])  # knuckles on the ground
    for cx in (-0.15, -0.05, 0.05, 0.15):
        c = cyl((sx * 1.45 + cx, -1.0, 0.13), 0.05, 0.45, P["bone"], r2=0.0, verts=8)
        track(c, Vector((0, -1, -0.3)))


def trunk():
    """An old travel trunk strapped high on its back, with one sticker per country: a plain coloured card and its name."""
    x, y, z, w, d, h = 0, 1.15, 3.2, 1.3, 0.7, 1.0  # front face at y 0.8: strapped over the cloak's top cards
    box((x, y, z), (w, d, h), P["leather"], 0.04)
    for sx in (-0.35, 0.35):  # two straps over the top
        box((sx, y, z), (0.1, d + 0.04, h + 0.04), P["black"], 0.01)
    for name, color, n, along, up in (  # n: the face it sits on; along, up: its place on that face
        ("SINGAPORE", "sg", (1, 0), 0.0, 0.15), ("THAILAND", "th", (-1, 0), 0.0, -0.1),
        ("VIETNAM", "vn", (0, 1), 0.3, 0.2), ("TAIWAN", "tw", (0, 1), -0.3, -0.2),
    ):
        nx, ny = n
        c = Vector((x + nx * (w / 2 + 0.01) - ny * along, y + ny * (d / 2 + 0.01) + nx * along, z + up))
        box(c, (0.02 if nx else 0.52, 0.02 if ny else 0.52, 0.3), P[color], 0.0)
        text(c + Vector((nx, ny, 0)) * 0.012 + Vector((0, 0, -0.03)), name, 0.08, P["paper"],
             rot=(math.pi / 2, 0, math.atan2(nx, -ny)))  # turns the letters from facing -Y to facing n


def limb(a, b, r_a, r_b, color):
    """A tapered cylinder from point a (radius r_a) to point b (radius r_b). ex: limb(shoulder, elbow, 0.17, 0.14, "#8b8783")"""
    track(cyl((a + b) / 2, r_b, (b - a).length, color, r2=r_a, verts=12), a - b)  # +Z (the r2 end) points at a


def legs():
    """legL and legR: short, thick gorilla legs with wide feet; pivot at each hip (1.35 m)."""
    for sx, name in ((-0.42, "legL"), (0.42, "legR")):
        with part(name, (sx, 0, 1.35)):
            cyl((sx, 0, 0.78), 0.19, 1.15, P["ash_dk"], r2=0.27, rot=(0.12, 0, 0))  # narrow shin (bottom) to a thick thigh (top)
            box((sx, -0.14, 0.1), (0.4, 0.62, 0.2), P["ash_dk"], 0.06)
            for cx in (-0.12, 0, 0.12):  # toe claws
                cyl((sx + cx, -0.5, 0.06), 0.045, 0.16, P["bone"], r2=0.0, rot=(math.pi / 2, 0, 0), verts=8)


build()
check(["body", "head", "legL", "legR", "eye3", "cloak"], HEIGHT)
export(os.path.join(HERE, SLUG + ".gltf"))
render_previews(os.path.join(HERE, "preview"))
