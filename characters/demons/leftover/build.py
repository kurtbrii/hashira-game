"""Build the Leftover Demon in Blender: the model in metres, the glTF export, and preview renders beside her.

Chapter 1, Canteen: 15 of these mini demons run at J. story/OUTLINE.md → "The Leftover Demons"; design sheet: design.md.
Blender's front is -Y and up is +Z; the export turns that into the game's +z front and +y up.

Called from: shell → uv run --python 3.11 --with bpy python characters/demons/leftover/build.py
  → leftover.json (via school/embed.py) and preview/front.png, side.png, game.png
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from _kit import *

HERE = os.path.dirname(os.path.abspath(__file__))
SLUG = os.path.basename(HERE)
HEIGHT = 0.75  # half her 1.54 m; check() fails if the model is more than 10 % off
P = {  # 6 colours = 6 materials (mini budget ≤ 6)
    "stew": "#7a5530",    # main: old gravy brown, much darker than the canteen tiles
    "mouth": "#2a1020",   # POC mouth
    "rice": "#efe4cc",    # POC bone: rice clumps and teeth
    "noodle": "#d9a845",  # noodles and spilled pineapple juice
    "tray": "#4f7f6e",    # plastic food tray (POC court green)
    "eye": "#ffd23f",     # POC oni eye, glows
}
NECK = (0, -0.02, 0.42)


def build():
    """Build every named part the game reads, caller-first: legs, body, head."""
    reset()
    legs()
    body()
    head()


def head():
    """head: a round lump with a big hungry mouth, two small glowing eyes and rice on top; pivot at the neck."""
    with part("head", NECK):
        ball((0, -0.04, 0.56), (0.26, 0.23, 0.19), P["stew"], segments=20, rings=10)
        ball((0, -0.23, 0.52), (0.18, 0.06, 0.085), P["mouth"], segments=12, rings=6)
        for i in range(5):  # upper teeth point down, lower teeth point up
            cyl((-0.12 + i * 0.06, -0.27, 0.585), 0.022, 0.05, P["rice"], r2=0.0, rot=(math.pi, 0, 0), verts=6)
        for i in range(4):
            cyl((-0.09 + i * 0.06, -0.27, 0.455), 0.02, 0.045, P["rice"], r2=0.0, verts=6)
        for sx in (-1, 1):
            ball((sx * 0.09, -0.215, 0.66), (0.035, 0.02, 0.03), P["eye"], segments=8, rings=4, emit=4.0)
        for at in ((-0.08, -0.02, 0.73), (0.06, 0.02, 0.74), (0.14, -0.08, 0.69)):
            ball(at, (0.06, 0.05, 0.04), P["rice"], segments=8, rings=4)


def body():
    """body: a round food blob with stubby arms, rice clumps, noodles and juice drips, and a food tray on its back."""
    with part("body", (0, 0, 0)):
        ball((0, 0.02, 0.32), (0.3, 0.27, 0.25), P["stew"], segments=20, rings=10)
        for sx in (-1, 1):  # stubby arms reaching forward
            ball((sx * 0.3, -0.06, 0.3), (0.07, 0.07, 0.09), P["stew"], segments=10, rings=5)
            ball((sx * 0.33, -0.14, 0.24), (0.05, 0.05, 0.05), P["stew"], segments=10, rings=5)
        for at in ((-0.17, -0.17, 0.42), (0.2, -0.17, 0.25), (-0.24, -0.08, 0.2), (0.25, 0, 0.45), (-0.05, -0.2, 0.18)):
            ball(at, (0.05, 0.04, 0.04), P["rice"], segments=8, rings=4)
        for x, tilt in ((-0.08, 0.15), (0.05, -0.1), (0.13, 0.2)):  # noodles hang down the front
            cyl((x, -0.245, 0.37), 0.016, 0.22, P["noodle"], rot=(0, tilt, 0), verts=6)
        for at in ((0.1, -0.25, 0.28), (-0.13, -0.22, 0.24)):  # spilled juice drips
            ball(at, (0.025, 0.02, 0.05), P["noodle"], segments=8, rings=4)
        c, s = math.cos(-0.3), math.sin(-0.3)  # the tray leans back 17°
        on_tray = lambda dx, dy, dz: (dx, 0.3 + dy * c - dz * s, 0.36 + dy * s + dz * c)
        box(on_tray(0, 0, 0), (0.52, 0.035, 0.4), P["tray"], 0.012, rot=(-0.3, 0, 0))
        for at, size in (((0, 0.03, 0.19), (0.52, 0.03, 0.025)), ((0, 0.03, -0.19), (0.52, 0.03, 0.025)),  # rim
                         ((-0.25, 0.03, 0), (0.025, 0.03, 0.4)), ((0.25, 0.03, 0), (0.025, 0.03, 0.4)),
                         ((0, 0.03, 0.04), (0.5, 0.03, 0.02)), ((0.08, 0.03, -0.075), (0.02, 0.03, 0.23))):  # compartments
            box(on_tray(*at), size, P["tray"], 0, rot=(-0.3, 0, 0))


def legs():
    """legL and legR: two short stubby legs with round feet; pivot at each hip (0.16 m)."""
    for sx, name in ((-0.13, "legL"), (0.13, "legR")):
        with part(name, (sx, 0, 0.16)):
            cyl((sx, 0, 0.1), 0.065, 0.14, P["stew"], r2=0.08, verts=10)
            ball((sx, -0.04, 0.035), (0.08, 0.11, 0.045), P["stew"], segments=12, rings=6)


build()
check(["body", "head", "legL", "legR"], HEIGHT)
export(os.path.join(HERE, SLUG + ".gltf"))
render_previews(os.path.join(HERE, "preview"))
