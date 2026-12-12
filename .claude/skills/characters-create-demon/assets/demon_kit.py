"""Shared Blender helpers for every demon: the POC shapes, named parts, checks, glTF export and preview renders.

The shapes and materials are copied from school/build_cast.py, so demons match her and the POC demon.
That script cannot be imported: it rebuilds the whole cast and writes to a fixed path when it loads.

Called from: characters/demons/<slug>/build.py → from _kit import *
(copy this file to characters/demons/_kit.py on the first demon; later demons reuse it)
"""
import math, os, shutil, subprocess, sys, tempfile
from contextlib import contextmanager
import bpy
from mathutils import Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))  # the repo
HERO = os.path.join(ROOT, "school", "game", "hero.json")
HERO_SCALE = 0.85  # the game's scale for her model (school/game/index.html, characters/hero.js): about 1.54 m


def hexc(h):
    """Turn a "#rrggbb" sRGB string into Blender's linear RGB. ex: "#ffffff" → (1.0, 1.0, 1.0)"""
    h = h.lstrip("#")
    srgb = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((c + 0.055) / 1.055) ** 2.4 if c > 0.04045 else c / 12.92 for c in srgb)


_m = {}
def mat(color, rough=0.8, metal=0.0, emit=0.0):
    """One shared material per (colour, roughness, metal, glow). ex: mat("#ffd23f", emit=4.0) → glowing eye yellow"""
    k = (color, rough, metal, emit)
    if k in _m and _m[k].name in bpy.data.materials: return _m[k]
    m = bpy.data.materials.new("m_" + color.strip("#"))
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = (*hexc(color), 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*hexc(color), 1)
        b.inputs["Emission Strength"].default_value = emit
    _m[k] = m
    return m


def finish(o, color, smooth=True, bevel=0.0, **kw):
    """Give a new object its material, smooth shading and an optional bevel. Returns the object."""
    o.data.materials.append(mat(color, **kw))
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
    if bevel:
        bv = o.modifiers.new("b", "BEVEL"); bv.width = bevel; bv.segments = 3
    return o


def box(loc, size, color, bevel=0.03, rot=(0, 0, 0), **kw):
    """A box. ex: box((0, -0.08, 0.06), (0.24, 0.36, 0.12), "#463858") → a foot, 24 × 36 × 12 cm"""
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(o, color, smooth=False, bevel=bevel, **kw)


def ball(loc, scale, color, rot=(0, 0, 0), segments=24, rings=12, **kw):
    """A squashed sphere; scale is its three radii. 24 × 12 is ~530 triangles; use 12 × 6 for small bits."""
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=rings, radius=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.scale = scale
    return finish(o, color, **kw)


def cyl(loc, r, h, color, rot=(0, 0, 0), r2=None, verts=20, **kw):
    """A cylinder, or a cone when r2 is set (r2=0.0 gives a point: horns, claws, teeth)."""
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=loc, rotation=rot)
    else:
        bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r2, depth=h, location=loc, rotation=rot)
    return finish(bpy.context.active_object, color, **kw)


def torus(loc, R, r, color, rot=(0, 0, 0), **kw):
    """A ring. ex: torus((0, 0, 1.06), 0.17, 0.06, "#3d6fa8") → a bunched hood"""
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot)
    return finish(bpy.context.active_object, color, **kw)


def text(loc, body, size, color, rot=(math.pi / 2, 0, 0), depth=0.004, **kw):
    """Flat 3D letters as a mesh (no texture), facing -Y (the front) by default. ex: text((0, -0.3, 2.4), "0/100", 0.08, "#d8323c")"""
    bpy.ops.object.text_add(location=loc, rotation=rot)
    o = bpy.context.active_object
    o.data.body, o.data.size, o.data.extrude, o.data.align_x = body, size, depth, "CENTER"
    bpy.ops.object.convert(target="MESH")
    return finish(o, color, smooth=False, **kw)


def track(o, d):
    """Point an object's +Z along direction d (a Vector). Used to aim limbs and claws."""
    o.rotation_mode = "QUATERNION"; o.rotation_quaternion = d.normalized().to_track_quat("Z", "Y"); return o


def new_objs(before):
    """Objects made since the snapshot `before` (a set of names)."""
    return [o for o in bpy.data.objects if o.name not in before]


def group(objs, name, pivot):
    """Join objs (modifiers applied) into one object called name, whose origin is pivot (a joint)."""
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.convert(target="MESH")
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    if len(objs) > 1: bpy.ops.object.join()  # one object: nothing to join (Blender would warn "No mesh data to join")
    o = bpy.context.active_object; o.name = name
    bpy.context.scene.cursor.location = pivot
    bpy.ops.object.origin_set(type="ORIGIN_CURSOR")
    return o


@contextmanager
def part(name, pivot):
    """Everything made inside the `with` block becomes one named part that turns around pivot.

    ex: with part("head", (0, -0.08, 1.27)): ball(...); cyl(...)   → object "head", origin at the neck
    """
    before = set(o.name for o in bpy.data.objects)
    yield
    group(new_objs(before), name, pivot)


def reset():
    """Start from an empty scene."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _m.clear()


def check(required, height=None):
    """Fail loudly if a named part is missing; print the size, the triangle count and headR for demon.js.

    Args: required: part names the game reads. ex: ["body", "head", "legL", "legR"]
          height: the design height in metres; fails if the model is more than 10 % off. ex: 3.0
    Returns: (height in metres, triangles). ex: (2.98, 7400)
    """
    names = {o.name for o in bpy.data.objects}
    missing = [n for n in required if n not in names]
    if missing: raise SystemExit(f"missing parts: {missing} (have {sorted(names)})")
    dg = bpy.context.evaluated_depsgraph_get()
    tris, top = 0, 0.0
    for o in bpy.data.objects:
        if o.type != "MESH": continue
        e = o.evaluated_get(dg)
        tris += sum(len(p.vertices) - 2 for p in e.data.polygons)
        top = max(top, max((e.matrix_world @ Vector(c)).z for c in e.bound_box))
    head = bpy.data.objects["head"]
    hz = [(head.matrix_world @ Vector(c)).z for c in head.bound_box]
    print(f"height {top:.2f} m ({top / 1.54:.2f} × her 1.54 m), {tris} triangles, {len(bpy.data.materials)} materials, "
          f"headR {(max(hz) - min(hz)) / 2:.2f} m")
    if height and abs(top - height) > 0.1 * height: raise SystemExit(f"height {top:.2f} m, design says {height} m")
    return top, tris


def export(path):
    """Write the scene as <path>.gltf + .bin, then embed the .bin into <slug>.json with school/embed.py.

    ex: export(".../characters/demons/chalk/chalk.gltf") → chalk.json next to it
    """
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLTF_SEPARATE", export_apply=True, export_yup=True)
    folder, name = os.path.split(os.path.splitext(path)[0])
    subprocess.run([sys.executable, os.path.join(ROOT, "school", "embed.py"), name], cwd=folder, check=True)


def render_previews(out_dir, size=900):
    """Render front, side and game-view PNGs with her model beside the demon for scale. Call after export().

    The camera is orthographic like the game; "game" uses the game's camera direction.
    Returns: the PNG paths. ex: [".../preview/front.png", ".../preview/side.png", ".../preview/game.png"]
    """
    os.makedirs(out_dir, exist_ok=True)
    demon_objs = [o for o in bpy.data.objects if o.type == "MESH"]
    lo = min(min((o.matrix_world @ Vector(c)).x for c in o.bound_box) for o in demon_objs)
    top = max(max((o.matrix_world @ Vector(c)).z for c in o.bound_box) for o in demon_objs)
    tmp = os.path.join(tempfile.mkdtemp(), "hero.gltf"); shutil.copy(HERO, tmp)  # the importer wants .gltf
    before = set(o.name for o in bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=tmp)
    her = bpy.data.objects.new("her", None); bpy.context.scene.collection.objects.link(her)
    for o in new_objs(before):
        if o.parent is None and o is not her: o.parent = her  # scale her as one piece from the ground, not each leg from its hip
    her.scale = (HERO_SCALE,) * 3; her.location.x = lo - 1.6  # her sword reaches 1.2 m to her right
    scene = bpy.context.scene
    bpy.ops.object.light_add(type="SUN", rotation=(math.radians(50), math.radians(10), math.radians(-35)))
    sun = bpy.context.active_object; sun.data.energy = 3.4; sun.data.color = (1.0, 0.95, 0.86)
    scene.world = bpy.data.worlds.new("w"); scene.world.use_nodes = True
    scene.world.node_tree.nodes["Background"].inputs["Color"].default_value = (*hexc("#cfe0dc"), 1)
    scene.render.engine = "CYCLES"; scene.cycles.samples = 32; scene.cycles.use_denoising = True
    scene.render.resolution_x = scene.render.resolution_y = size
    try:
        scene.view_settings.view_transform = "AgX"; scene.view_settings.look = "AgX - Punchy"
    except TypeError:
        pass
    bpy.ops.object.camera_add(); cam = bpy.context.active_object; scene.camera = cam
    cam.data.type = "ORTHO"; cam.data.ortho_scale = max(3.0, top * 1.35); cam.data.clip_end = 500
    aim = Vector(((lo - 1.6) / 2, 0, top / 2))
    views = {"front": Vector((0, -1, 0)), "side": Vector((1, 0, 0)), "game": Vector((0.522, -0.668, 0.53))}  # game: three.js CAM_DIR
    out = []
    for name, d in views.items():
        cam.location = aim + d.normalized() * 60
        track(cam, d)
        scene.render.filepath = os.path.join(out_dir, name + ".png")
        bpy.ops.render.render(write_still=True)
        out.append(scene.render.filepath)
    print("previews:", *out)
    return out
