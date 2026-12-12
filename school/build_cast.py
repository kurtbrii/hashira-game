"""Build the game cast as GLBs: hero (her), me (the captive), demon. Legs are separate nodes for run animation."""
import bpy, math
from mathutils import Vector

def hexc(h):
    h = h.lstrip("#")
    srgb = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((c + 0.055) / 1.055) ** 2.4 if c > 0.04045 else c / 12.92 for c in srgb)

_m = {}
def mat(color, rough=0.8, metal=0.0, emit=0.0):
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
    o.data.materials.append(mat(color, **kw))
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
    if bevel:
        bv = o.modifiers.new("b", "BEVEL"); bv.width = bevel; bv.segments = 3
    return o

def box(loc, size, color, bevel=0.03, rot=(0, 0, 0), **kw):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(o, color, smooth=False, bevel=bevel, **kw)

def ball(loc, scale, color, rot=(0, 0, 0), **kw):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.scale = scale
    return finish(o, color, **kw)

def cyl(loc, r, h, color, rot=(0, 0, 0), r2=None, verts=20, **kw):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=loc, rotation=rot)
    else:
        bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r2, depth=h, location=loc, rotation=rot)
    return finish(bpy.context.active_object, color, **kw)

def torus(loc, R, r, color, rot=(0, 0, 0), **kw):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot)
    return finish(bpy.context.active_object, color, **kw)

def track(o, d):
    o.rotation_mode = "QUATERNION"; o.rotation_quaternion = d.normalized().to_track_quat("Z", "Y"); return o

def group(objs, name, pivot):
    """Join objs (modifiers applied) into one object whose origin is pivot."""
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.convert(target="MESH")
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.object.join()
    o = bpy.context.active_object; o.name = name
    bpy.context.scene.cursor.location = pivot
    bpy.ops.object.origin_set(type="ORIGIN_CURSOR")
    return o

def new_objs(before):
    return [o for o in bpy.data.objects if o.name not in before]

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _m.clear()

def export(path):
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLTF_SEPARATE", export_apply=True, export_yup=True)

def face(HZ, skin, eye="#2a1e2a", mouth="smile", fy=-0.285):
    for sx in (-1, 1):
        ball((sx * 0.12, fy, HZ - 0.03), (0.045, 0.02, 0.06), eye, rough=0.3)
        ball((sx * 0.105, fy - 0.015, HZ - 0.005), (0.014, 0.008, 0.014), "#ffffff", emit=1.0)
        ball((sx * 0.19, fy + 0.03, HZ - 0.11), (0.045, 0.015, 0.025), "#f2a39a")
    if mouth == "smile":
        torus((0, fy - 0.015, HZ - 0.11), 0.035, 0.009, "#9b4a45", rot=(math.pi / 2, 0, 0))
        box((0, fy - 0.025, HZ - 0.09), (0.09, 0.03, 0.04), skin, 0)
    else:  # worried 'o'
        cyl((0, fy - 0.02, HZ - 0.12), 0.028, 0.01, "#9b4a45", rot=(math.pi / 2, 0, 0))

def legs(pants, sock, shoe, wide=0.13):
    out = []
    for sx, name in ((-0.13, "legL"), (0.13, "legR")):
        before = set(o.name for o in bpy.data.objects)
        box((sx, -0.04, 0.05), (0.17, 0.3, 0.08), shoe, 0.03)
        cyl((sx, 0, 0.16), 0.08, 0.16, sock)
        cyl((sx, 0, 0.42), wide, 0.38, pants, r2=wide + 0.03)
        out.append(group(new_objs(before), name, (sx, 0, 0.6)))
    return out

# =====================================================================  HERO
def build_hero():
    reset()
    P = {"skin": "#f6d3b8", "hair": "#1d1a1f", "uniform": "#2b2a3d", "pants": "#33324a",
         "jacket": "#8a5a3b", "trim": "#e9d7b5", "belt": "#efe9dc", "ribbon": "#c0392b",
         "sandal": "#3a2a22", "sock": "#f4efe6", "blade": "#dfe7ee", "gold": "#d9a640",
         "wrap": "#7a1f24", "sheath": "#1f1a1c"}
    legs(P["pants"], P["sock"], P["sandal"])
    before = set(o.name for o in bpy.data.objects)
    cyl((0, 0, 0.82), 0.22, 0.48, P["uniform"], r2=0.19)
    cyl((0, 0, 0.66), 0.235, 0.08, P["belt"], rough=0.5)
    box((0, -0.235, 0.66), (0.09, 0.02, 0.07), P["gold"], 0.01, metal=0.8, rough=0.3)
    cyl((0, 0, 1.08), 0.09, 0.08, P["uniform"])
    jk = cyl((0, 0.03, 0.72), 0.25, 0.78, P["jacket"], r2=0.33, verts=32)
    jk.scale = (1.0, 0.92, 1.0); jk.rotation_euler = (0, math.pi, 0)
    box((0, -0.215, 0.86), (0.15, 0.04, 0.38), P["uniform"], 0.02)
    for sx in (-1, 1):
        box((sx * 0.105, -0.225, 0.8), (0.05, 0.03, 0.62), P["trim"], 0.015)
    t = cyl((0, 0.03, 0.345), 0.335, 0.05, P["trim"], verts=32); t.scale = (1.0, 0.92, 1.0)

    def sleeve(shoulder, hand):
        sh, hd = Vector(shoulder), Vector(hand); d = hd - sh
        o = cyl(tuple((sh + hd) / 2), 0.15, d.length, P["jacket"], r2=0.1, verts=24)
        track(o, -d)
        track(torus(tuple(hd - d.normalized() * 0.02), 0.14, 0.025, P["trim"]), d)
        tip = hd + d.normalized() * 0.04
        ball(tuple(tip), (0.07, 0.07, 0.07), P["skin"])
        return tip
    sleeve((-0.25, 0.02, 1.0), (-0.36, -0.02, 0.66))
    hand = sleeve((0.25, 0.0, 1.0), (0.4, -0.22, 0.8))
    dv = Vector((0.85, -0.2, 0.5)).normalized()
    track(cyl(tuple(hand - dv * 0.06), 0.032, 0.26, P["wrap"]), dv)
    track(cyl(tuple(hand - dv * 0.2), 0.04, 0.03, P["gold"], metal=0.9, rough=0.25), dv)
    track(cyl(tuple(hand + dv * 0.09), 0.085, 0.025, P["gold"], metal=0.9, rough=0.25), dv)
    base = hand + dv * 0.1; L = 0.95
    track(box(tuple(base + dv * L / 2), (0.018, 0.055, L), P["blade"], 0.006, metal=0.95, rough=0.15), dv)
    track(cyl(tuple(base + dv * (L + 0.04)), 0.03, 0.09, P["blade"], r2=0.0, verts=4, metal=0.95, rough=0.15), dv)
    q = dv.to_track_quat("Z", "Y")
    track(box(tuple(base + dv * L / 2 + q @ Vector((0, -0.03, 0))), (0.01, 0.012, L * 0.95), "#a8e6ff", 0, emit=2.5), dv)
    cyl((-0.27, 0.12, 0.62), 0.035, 0.95, P["sheath"], rot=(math.radians(70), 0, math.radians(15)), rough=0.4)
    HZ = 1.42
    ball((0, 0, HZ), (0.34, 0.31, 0.32), P["skin"])
    face(HZ, P["skin"])
    ball((0, 0.04, HZ + 0.06), (0.37, 0.34, 0.33), P["hair"], rough=0.55)
    for sx in (-0.14, 0.0, 0.14):
        ball((sx, -0.24, HZ + 0.17), (0.14, 0.08, 0.1), P["hair"], rough=0.55)
    for sx in (-1, 1):
        ball((sx * 0.3, -0.12, HZ - 0.08), (0.07, 0.07, 0.2), P["hair"], rough=0.55)
    ball((0, 0.27, HZ + 0.22), (0.09, 0.09, 0.09), P["ribbon"])
    for sx in (-1, 1):
        ball((sx * 0.11, 0.3, HZ + 0.25), (0.1, 0.035, 0.06), P["ribbon"])
    ball((0, 0.4, HZ + 0.02), (0.12, 0.12, 0.3), P["hair"], rot=(math.radians(-25), 0, 0), rough=0.55)
    ball((0, 0.47, HZ - 0.26), (0.08, 0.08, 0.16), P["hair"], rough=0.55)
    group(new_objs(before), "body", (0, 0, 0))
    export("/home/claude/school/game/hero.gltf")

# =====================================================================  ME (captive)
def build_me():
    reset()
    P = {"skin": "#f1c9a8", "hair": "#2a1d16", "hoodie": "#3d6fa8", "tee": "#f4f1ea",
         "jeans": "#2f3f5c", "shoe": "#f0ece4", "sock": "#e7e2d8"}
    legs(P["jeans"], P["sock"], P["shoe"], 0.1)
    before = set(o.name for o in bpy.data.objects)
    cyl((0, 0, 0.82), 0.23, 0.5, P["hoodie"], r2=0.21)
    box((0, -0.2, 0.9), (0.14, 0.06, 0.3), P["tee"], 0.02)
    torus((0, 0.02, 1.06), 0.17, 0.06, P["hoodie"])           # hood bunched at neck
    box((0, -0.215, 0.72), (0.26, 0.03, 0.12), "#335f92", 0.02)  # pocket
    for sx in (-1, 1):  # arms raised (being carried, waving for help)
        a = cyl((sx * 0.3, 0, 1.1), 0.075, 0.4, P["hoodie"], rot=(0, sx * math.radians(-35), 0))
        ball((sx * 0.42, 0, 1.28), (0.07, 0.07, 0.07), P["skin"])
    HZ = 1.42
    ball((0, 0, HZ), (0.33, 0.3, 0.31), P["skin"])
    face(HZ, P["skin"], mouth="o")
    ball((0, 0.05, HZ + 0.09), (0.35, 0.32, 0.27), P["hair"], rough=0.6)
    for sx in (-0.12, 0.02, 0.15):
        ball((sx, -0.22, HZ + 0.2), (0.12, 0.08, 0.07), P["hair"], rough=0.6)
    group(new_objs(before), "body", (0, 0, 0))
    export("/home/claude/school/game/me.gltf")

# =====================================================================  DEMON (original oni)
def build_demon():
    reset()
    P = {"skin": "#5b4a6e", "skin_dk": "#463858", "horn": "#efe4cc", "eye": "#ffd23f",
         "cloth": "#7c2430", "claw": "#efe4cc", "teeth": "#fffaf0", "mouth": "#2a1020"}
    out = []
    for sx, name in ((-0.2, "legL"), (0.2, "legR")):
        before = set(o.name for o in bpy.data.objects)
        cyl((sx, 0, 0.32), 0.12, 0.5, P["skin_dk"], r2=0.16)
        box((sx, -0.08, 0.06), (0.24, 0.36, 0.12), P["skin_dk"], 0.04)
        for cx in (-0.07, 0, 0.07):
            cyl((sx + cx, -0.27, 0.06), 0.03, 0.08, P["claw"], r2=0.0, rot=(math.pi / 2, 0, 0), verts=8)
        group(new_objs(before), name, (sx, 0, 0.6))
    before = set(o.name for o in bpy.data.objects)
    ball((0, 0.02, 1.0), (0.46, 0.4, 0.5), P["skin"])          # big hunched torso
    ball((0, -0.12, 0.95), (0.34, 0.3, 0.36), "#6a5880")        # belly
    cyl((0, 0, 0.62), 0.42, 0.28, P["cloth"], r2=0.36)          # ragged waist cloth
    for i in range(10):
        a = i / 10 * 6.283
        box((math.sin(a) * 0.4, math.cos(a) * 0.36, 0.44), (0.16, 0.06, 0.16), P["cloth"], 0.01, rot=(0, 0, -a))
    for sx in (-1, 1):   # long arms with claws
        cyl((sx * 0.52, -0.05, 0.85), 0.1, 0.65, P["skin"], r2=0.13, rot=(0, sx * math.radians(12), 0))
        ball((sx * 0.6, -0.08, 0.5), (0.13, 0.13, 0.12), P["skin_dk"])
        for cx in (-0.06, 0.0, 0.06):
            cyl((sx * 0.6 + cx, -0.18, 0.42), 0.025, 0.12, P["claw"], r2=0.0, rot=(math.radians(150), 0, 0), verts=8)
    group(new_objs(before), "body", (0, 0, 0))
    # head is its own object (pivot at the neck) so the finishing slash can send it flying
    before = set(o.name for o in bpy.data.objects)
    HZ = 1.55
    ball((0, -0.08, HZ), (0.33, 0.3, 0.3), P["skin"])
    for sx in (-1, 1):
        o = cyl((sx * 0.18, -0.05, HZ + 0.32), 0.07, 0.34, P["horn"], r2=0.0, rot=(0, sx * math.radians(-25), 0), verts=10)
        ball((sx * 0.13, -0.35, HZ + 0.03), (0.07, 0.03, 0.05), P["eye"], emit=4.0)
        box((sx * 0.13, -0.37, HZ + 0.11), (0.14, 0.03, 0.03), P["skin_dk"], 0, rot=(0, sx * math.radians(-20), 0))
    box((0, -0.35, HZ - 0.13), (0.3, 0.04, 0.1), P["mouth"], 0.02)
    for i in range(5):
        cyl((-0.11 + i * 0.055, -0.375, HZ - 0.1), 0.022, 0.05, P["teeth"], r2=0.0, rot=(math.pi, 0, 0), verts=6)
    group(new_objs(before), "head", (0, -0.08, HZ - 0.28))
    export("/home/claude/school/game/demon.gltf")

build_hero(); build_me(); build_demon()
print("CAST DONE")
