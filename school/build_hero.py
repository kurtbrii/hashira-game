"""Original chibi swordswoman built from primitives in Blender."""
import bpy, math
from mathutils import Vector

OUT = "/home/claude/school/hero_raw.png"
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

def hexc(h):
    h = h.lstrip("#")
    srgb = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((c + 0.055) / 1.055) ** 2.4 if c > 0.04045 else c / 12.92 for c in srgb)

_m = {}
def mat(color, rough=0.8, metal=0.0, emit=0.0):
    k = (color, rough, metal, emit)
    if k in _m: return _m[k]
    m = bpy.data.materials.new("m")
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
        bpy.ops.object.shade_smooth()
    if bevel:
        bv = o.modifiers.new("b", "BEVEL"); bv.width = bevel; bv.segments = 3
    return o

def box(loc, size, color, bevel=0.03, rot=(0, 0, 0), **kw):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(o, color, smooth=False, bevel=bevel, **kw)

def ball(loc, scale, color, **kw):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=1, location=loc)
    o = bpy.context.active_object; o.scale = scale
    return finish(o, color, **kw)

def cyl(loc, r, h, color, rot=(0, 0, 0), r2=None, verts=24, **kw):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=loc, rotation=rot)
    else:
        bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r2, depth=h, location=loc, rotation=rot)
    o = bpy.context.active_object
    return finish(o, color, **kw)

P = {
    "skin": "#f6d3b8", "blush": "#f2a39a", "hair": "#1d1a1f", "hair_hi": "#3a3238",
    "uniform": "#2b2a3d", "pants": "#33324a", "jacket": "#8a5a3b", "jacket_dk": "#6b432b",
    "trim": "#e9d7b5", "belt": "#efe9dc", "ribbon": "#c0392b", "sandal": "#3a2a22",
    "sock": "#f4efe6", "eye": "#2a1e2a", "blade": "#dfe7ee", "gold": "#d9a640",
    "wrap": "#7a1f24", "sheath": "#1f1a1c",
}

# ---- feet & legs (wide hakama-style pants) ----
for sx in (-0.13, 0.13):
    box((sx, -0.04, 0.05), (0.17, 0.3, 0.08), P["sandal"], 0.03)
    cyl((sx, 0, 0.16), 0.08, 0.16, P["sock"])
    cyl((sx, 0, 0.42), 0.13, 0.38, P["pants"], r2=0.16)

# ---- torso ----
cyl((0, 0, 0.82), 0.22, 0.48, P["uniform"], r2=0.19)
cyl((0, 0, 0.66), 0.235, 0.08, P["belt"], rough=0.5)
box((0, -0.235, 0.66), (0.09, 0.02, 0.07), P["gold"], 0.01, metal=0.8, rough=0.3)
cyl((0, 0, 1.08), 0.09, 0.08, P["uniform"])  # collar

# ---- haori jacket (brown, open front, long) ----
# back panel + side panels that flare outward toward the hem
cyl((0, 0.03, 0.72), 0.25, 0.78, P["jacket"], r2=0.33, verts=32)
jk = bpy.context.active_object
jk.scale = (1.0, 0.92, 1.0); jk.rotation_euler = (0, math.pi, 0)  # wide at bottom
# cut the open front by covering with uniform panel slightly in front
box((0, -0.215, 0.86), (0.15, 0.04, 0.38), P["uniform"], 0.02)
# lapels
for sx in (-1, 1):
    box((sx * 0.105, -0.225, 0.8), (0.05, 0.03, 0.62), P["trim"], 0.015)
# hem trim
cyl((0, 0.03, 0.345), 0.335, 0.05, P["trim"], verts=32)
bpy.context.active_object.scale = (1.0, 0.92, 1.0)

# ---- arms in wide, rounded sleeves ----
def sleeve(shoulder, hand):
    sh, hd = Vector(shoulder), Vector(hand)
    d = (hd - sh); L = d.length; mid = (sh + hd) / 2
    q = d.normalized().to_track_quat("Z", "Y")
    bpy.ops.mesh.primitive_cone_add(vertices=32, radius1=0.15, radius2=0.1, depth=L, location=mid)
    o = bpy.context.active_object; o.rotation_mode = "QUATERNION"; o.rotation_quaternion = q
    # cone radius1 is at -Z end: flip so wide end is at the hand (flared haori sleeve)
    o.rotation_quaternion = (-d).normalized().to_track_quat("Z", "Y")
    finish(o, P["jacket"], bevel=0.02)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.14, minor_radius=0.025, location=hd - d.normalized() * 0.02)
    t = bpy.context.active_object; t.rotation_mode = "QUATERNION"; t.rotation_quaternion = q
    finish(t, P["trim"])
    ball(tuple(hd + d.normalized() * 0.04), (0.07, 0.07, 0.07), P["skin"])
    return hd + d.normalized() * 0.04
sleeve((-0.25, 0.02, 1.0), (-0.36, -0.02, 0.66))
hand = sleeve((0.25, 0.0, 1.0), (0.4, -0.22, 0.8))

# ---- katana: held out to her right, blade forward and up, away from the face ----
dirv = Vector((0.85, -0.2, 0.5)).normalized()
q = dirv.to_track_quat("Z", "Y")
def along(obj):
    obj.rotation_mode = "QUATERNION"; obj.rotation_quaternion = q; return obj
along(cyl(tuple(hand - dirv * 0.06), 0.032, 0.26, P["wrap"]))
along(cyl(tuple(hand - dirv * 0.2), 0.04, 0.03, P["gold"], metal=0.9, rough=0.25))
along(cyl(tuple(hand + dirv * 0.09), 0.085, 0.025, P["gold"], metal=0.9, rough=0.25))
blade_len = 0.95
base = hand + dirv * 0.1
along(box(tuple(base + dirv * blade_len / 2), (0.018, 0.055, blade_len), P["blade"], 0.006, metal=0.95, rough=0.15))
along(cyl(tuple(base + dirv * (blade_len + 0.04)), 0.03, 0.09, P["blade"], r2=0.0, verts=4, metal=0.95, rough=0.15))
side = dirv.cross(Vector((0, 0, 1))).normalized()
along(box(tuple(base + dirv * blade_len / 2 + q @ Vector((0, -0.03, 0))), (0.01, 0.012, blade_len * 0.95), "#a8e6ff", 0, emit=2.5))

# ---- sheath on the left hip ----
cyl((-0.27, 0.12, 0.62), 0.035, 0.95, P["sheath"], rot=(math.radians(70), 0, math.radians(15)), rough=0.4)

# ---- head ----
HZ = 1.42
ball((0, 0, HZ), (0.34, 0.31, 0.32), P["skin"])
# eyes, highlights, blush, small smile
for sx in (-1, 1):
    ball((sx * 0.12, -0.285, HZ - 0.03), (0.045, 0.02, 0.06), P["eye"], rough=0.3)
    ball((sx * 0.105, -0.3, HZ - 0.005), (0.014, 0.008, 0.014), "#ffffff", emit=1.0)
    ball((sx * 0.19, -0.255, HZ - 0.11), (0.045, 0.015, 0.025), P["blush"])
bpy.ops.mesh.primitive_torus_add(major_radius=0.035, minor_radius=0.009, location=(0, -0.3, HZ - 0.11), rotation=(math.pi/2,0,0))
finish(bpy.context.active_object, "#9b4a45")
box((0, -0.31, HZ - 0.09), (0.09, 0.03, 0.04), P["skin"], 0)

# ---- hair: black, side bangs, high ponytail with red ribbon ----
ball((0, 0.04, HZ + 0.06), (0.37, 0.34, 0.33), P["hair"], rough=0.55)
# bangs
for sx, rz in ((-0.14, 0.25), (0.0, 0.0), (0.14, -0.25)):
    ball((sx, -0.24, HZ + 0.17), (0.14, 0.08, 0.1), P["hair"], rough=0.55)
# side locks
for sx in (-1, 1):
    ball((sx * 0.3, -0.12, HZ - 0.08), (0.07, 0.07, 0.2), P["hair"], rough=0.55)
# ponytail
ball((0, 0.27, HZ + 0.22), (0.09, 0.09, 0.09), P["ribbon"])
for sx in (-1, 1):
    ball((sx * 0.11, 0.3, HZ + 0.25), (0.1, 0.035, 0.06), P["ribbon"])
ball((0, 0.4, HZ + 0.02), (0.12, 0.12, 0.3), P["hair"], rough=0.55)
bpy.context.active_object.rotation_euler = (math.radians(-25), 0, 0)
ball((0, 0.47, HZ - 0.26), (0.08, 0.08, 0.16), P["hair"], rough=0.55)
# hair highlight
ball((-0.12, -0.12, HZ + 0.3), (0.12, 0.05, 0.03), P["hair_hi"], rough=0.3)

# ---- little stone tile to stand on ----
box((0, 0, -0.08), (1.6, 1.6, 0.16), "#dccbad", 0.04)

# ---- light, world, camera ----
bpy.ops.object.light_add(type="SUN", rotation=(math.radians(50), math.radians(10), math.radians(-35)))
s = bpy.context.active_object; s.data.energy = 3.2; s.data.angle = math.radians(8)
s.data.color = (1, 0.95, 0.87)
w = bpy.data.worlds.new("W"); scene.world = w
w.node_tree.nodes["Background"].inputs["Color"].default_value = (*hexc("#e8ddc9"), 1)
w.node_tree.nodes["Background"].inputs["Strength"].default_value = 1.0

def render(path, rot_z, ortho=2.6):
    bpy.ops.object.camera_add()
    cam = bpy.context.active_object
    cam.data.type = "ORTHO"; cam.data.ortho_scale = ortho
    cam.rotation_euler = (math.radians(72), 0, math.radians(rot_z))
    d = Vector((0, 0, 1)); d.rotate(cam.rotation_euler)
    cam.location = Vector((0, 0, 0.85)) + d * 10
    scene.camera = cam
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)

scene.render.engine = "CYCLES"; scene.cycles.device = "CPU"
scene.cycles.samples = 64; scene.cycles.use_denoising = True
scene.render.resolution_x = 900; scene.render.resolution_y = 1100
scene.view_settings.view_transform = "AgX"
bpy.ops.wm.save_as_mainfile(filepath="/home/claude/school/hero.blend")
render("/home/claude/school/hero_front.png", 20)
render("/home/claude/school/hero_side.png", 120)
print("DONE")
