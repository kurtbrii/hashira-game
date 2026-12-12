"""Build the {{NAME}} in Blender: the model in metres, the glTF export, and preview renders beside her.

{{WHY: which chapter and place; story/OUTLINE.md → {{SECTION}}; design sheet: design.md.}}
Blender's front is -Y and up is +Z; the export turns that into the game's +z front and +y up.

Called from: shell → uv run --python 3.11 --with bpy python characters/demons/{{SLUG}}/build.py
  → {{SLUG}}.json (via school/embed.py) and preview/front.png, side.png, game.png
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from _kit import *

HERE = os.path.dirname(os.path.abspath(__file__))
SLUG = os.path.basename(HERE)
HEIGHT = {{METRES}}  # the design sheet's height; check() fails if the model is more than 10 % off
P = {  # the design sheet's palette, one entry per colour; every colour is one more material
    # TODO: (palette from design.md) P
}


def build():
    """Build every named part the game reads, caller-first: legs, body, head, then the extras."""
    reset()
    legs()  # TODO: (legL, legR: pivot at the hip) legs
    # TODO: (body: everything that is not head, legs or an extra part) body
    # TODO: (head: everything above the neck; pivot at the neck) head
    # TODO: (extra parts from design.md: armL/armR, cloak, eye3, photo...) extras


build()
check(["body", "head", "legL", "legR"], HEIGHT)  # add every extra part name from design.md
export(os.path.join(HERE, SLUG + ".gltf"))
render_previews(os.path.join(HERE, "preview"))
