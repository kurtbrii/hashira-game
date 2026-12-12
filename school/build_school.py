"""Build a stylized isometric 'school island' diorama in Blender and render it."""
import bpy, math, random
from mathutils import Vector

random.seed(7)
OUT = "/home/claude/school/school_raw.png"

# ---------- reset ----------
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# ---------- materials ----------
_mats = {}
def mat(name, color, rough=0.85, emit=0.0, metal=0.0):
    key = (name, color)
    if key in _mats:
        return _mats[key]
    m = bpy.data.materials.new(name)
    try:
        m.use_nodes = True
    except Exception:
        pass
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    if emit:
        bsdf.inputs["Emission Color"].default_value = (*color, 1)
        bsdf.inputs["Emission Strength"].default_value = emit
    _mats[key] = m
    return m

def hexc(h):
    h = h.lstrip("#")
    srgb = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((c + 0.055) / 1.055) ** 2.4 if c > 0.04045 else c / 12.92 for c in srgb)

C = {
    "stone": hexc("#d9c7a8"), "stone_dk": hexc("#bfa98a"), "tile1": hexc("#e6d8bf"),
    "tile2": hexc("#dccbad"), "grass": hexc("#7fa34f"), "grass_dk": hexc("#6a8f42"),
    "water": hexc("#3f8f8c"), "wall": hexc("#f1e6d2"), "brick": hexc("#a8473a"),
    "brick_dk": hexc("#7e3229"), "roof": hexc("#5b6670"), "glass": hexc("#3e5f7a"),
    "frame": hexc("#fbf6ec"), "trunk": hexc("#6b4a33"), "leaf": hexc("#4f7d3a"),
    "leaf2": hexc("#5e8f44"), "autumn": hexc("#e0902a"), "autumn2": hexc("#d9622b"),
    "wood": hexc("#9a6a45"), "court": hexc("#4f7f6e"), "court_in": hexc("#c97b4a"),
    "line": hexc("#f7f3ea"), "metal": hexc("#3b3f44"), "gold": hexc("#e8b84a"),
    "flag": hexc("#c4433a"), "sign": hexc("#5a3424"), "lamp": hexc("#ffe2a8"),
    "white": hexc("#f5f0e6"), "blue": hexc("#2f5d8a"),
}

# ---------- helpers ----------
def box(name, loc, size, color, bevel=0.03, rough=0.85):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.active_object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(mat(name, color, rough))
    if bevel:
        b = o.modifiers.new("bevel", "BEVEL")
        b.width = bevel
        b.segments = 2
    return o

def cyl(name, loc, r, h, color, verts=16, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.data.materials.append(mat(name, color))
    return o

def blob(name, loc, r, color):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=r, location=loc)
    o = bpy.context.active_object
    o.name = name
    o.data.materials.append(mat(name, color, 0.9))
    # slight random squash for a hand-made feel
    o.scale = (1 + random.uniform(-.08, .08), 1 + random.uniform(-.08, .08), 0.9)
    return o

def tree(x, y, s=1.0, autumn=False):
    cyl("trunk", (x, y, 0.6 * s), 0.14 * s, 1.2 * s, C["trunk"], 8)
    cols = (C["autumn"], C["autumn2"]) if autumn else (C["leaf"], C["leaf2"])
    for dx, dy, dz, r in [(0, 0, 1.55, .75), (.4, .2, 1.3, .5), (-.35, .25, 1.35, .5),
                          (.1, -.35, 1.3, .5), (0, 0, 2.05, .5)]:
        blob("leaf", (x + dx * s, y + dy * s, dz * s), r * s, random.choice(cols))

def lamp(x, y):
    cyl("lamp_pole", (x, y, 0.9), 0.05, 1.8, C["metal"], 8)
    box("lamp_head", (x, y, 1.9), (0.22, 0.22, 0.25), C["lamp"], 0.02)
    o = bpy.context.active_object
    o.data.materials[0] = mat("lampglow", C["lamp"], 0.5, emit=3)

def bench(x, y, rot=0):
    g = []
    g.append(box("bench_seat", (0, 0, 0.42), (1.2, 0.4, 0.08), C["wood"], 0.01))
    g.append(box("bench_back", (0, 0.18, 0.7), (1.2, 0.06, 0.35), C["wood"], 0.01))
    for sx in (-0.5, 0.5):
        g.append(box("bench_leg", (sx, 0, 0.2), (0.06, 0.4, 0.4), C["metal"], 0))
    for o in g:
        v = Vector(o.location)
        v.rotate(__import__("mathutils").Euler((0, 0, rot)))
        o.location = (x + v.x, y + v.y, v.z)
        o.rotation_euler[2] = rot

# ---------- island ----------
S = 11.0  # half size
box("island", (0, 0, -0.7), (2 * S, 2 * S, 1.4), C["stone_dk"], 0.08)
# chunky edge stones (the 'carved block' look)
step = 1.1
for side in range(4):
    n = int(2 * S / step)
    for i in range(n):
        t = -S + step / 2 + i * step
        x, y = [(t, -S), (S, t), (t, S), (-S, t)][side]
        h = 0.5 + random.uniform(-0.06, 0.06)
        col = random.choice([C["stone"], C["stone_dk"], C["tile2"]])
        box("edge", (x, y, -0.05 + h / 2 - 0.25), (step * 0.96, step * 0.96, h), col, 0.06)

# grass areas
box("grass_back", (0, 6.3, 0.05), (20.6, 8.0, 0.2), C["grass"], 0.05)
box("grass_left", (-7.2, -4.5, 0.05), (6.2, 12.5, 0.2), C["grass"], 0.05)
# plaza tiles
for ix in range(-4, 10):
    for iy in range(-10, 2):
        x, y = -3.5 + (ix + 4) * 1.0, -9.7 + (iy + 10) * 1.0
        if x > 10.2 or y > 1.9:
            continue
        col = random.choice([C["tile1"], C["tile1"], C["tile2"]])
        box("tile", (x + 0.5, y + 0.5, 0.0), (0.96, 0.96, 0.12), col, 0.03)

# ---------- school building ----------
BX, BY = 0.0, 6.5          # center
W, D, H = 14.0, 4.6, 5.4   # width, depth, height (3 floors)
box("school_base", (BX, BY, 0.25), (W + 0.3, D + 0.3, 0.5), C["brick_dk"], 0.04)
box("school_body", (BX, BY, H / 2 + 0.3), (W, D, H), C["wall"], 0.05)
# brick bands between floors
for z in (2.0, 3.8, 5.6):
    box("band", (BX, BY, z), (W + 0.12, D + 0.12, 0.22), C["brick"], 0.03)
# roof slab + parapet + rooftop units
box("roof", (BX, BY, H + 0.45), (W + 0.3, D + 0.3, 0.3), C["roof"], 0.04)
box("roof_unit", (BX + 4.5, BY + 0.6, H + 0.95), (1.6, 1.2, 0.7), C["white"], 0.06)
box("roof_unit2", (BX - 5.0, BY + 0.8, H + 0.85), (1.0, 1.0, 0.5), C["blue"], 0.05)
cyl("water_tank", (BX - 3.0, BY + 1.0, H + 1.2), 0.55, 1.2, C["white"], 16)

# windows on the front (-y) face
front_y = BY - D / 2 - 0.02
for fz in (1.15, 2.95, 4.75):
    for wx in [-5.8, -4.3, -2.8, 2.8, 4.3, 5.8]:
        box("win_frame", (BX + wx, front_y, fz), (1.05, 0.08, 1.05), C["frame"], 0.01)
        box("win_glass", (BX + wx, front_y - 0.03, fz), (0.85, 0.06, 0.85), C["glass"], 0, rough=0.2)
# windows on right (+x) face
side_x = BX + W / 2 + 0.02
for fz in (1.15, 2.95, 4.75):
    for wy in [-1.1, 0.0, 1.1]:
        box("win_frame", (side_x, BY + wy, fz), (0.08, 0.85, 1.05), C["frame"], 0.01)
        box("win_glass", (side_x + 0.03, BY + wy, fz), (0.06, 0.65, 0.85), C["glass"], 0, rough=0.2)

# central entrance tower with clock
TX = BX
box("tower", (TX, BY - D / 2 - 0.4, 3.6), (3.2, 1.2, 7.2), C["brick"], 0.05)
box("tower_cap", (TX, BY - D / 2 - 0.4, 7.35), (3.5, 1.5, 0.3), C["roof"], 0.04)
bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=2.3, depth=1.4, location=(TX, BY - D / 2 - 0.4, 8.2),
                                rotation=(0, 0, math.pi / 4))
o = bpy.context.active_object; o.scale = (1.0, 0.55, 1); o.data.materials.append(mat("tower_roof", C["roof"]))
cyl("clock", (TX, BY - D / 2 - 1.03, 6.1), 0.75, 0.08, C["white"], 32, rot=(math.pi / 2, 0, 0))
cyl("clock_rim", (TX, BY - D / 2 - 1.01, 6.1), 0.85, 0.06, C["gold"], 32, rot=(math.pi / 2, 0, 0))
box("hand1", (TX, BY - D / 2 - 1.09, 6.3), (0.06, 0.02, 0.45), C["metal"], 0)
box("hand2", (TX + 0.15, BY - D / 2 - 1.09, 6.1), (0.35, 0.02, 0.06), C["metal"], 0)
# door + awning + steps
box("door", (TX, BY - D / 2 - 1.02, 1.2), (1.6, 0.06, 2.0), C["glass"], 0.01, rough=0.2)
box("door_frame", (TX, BY - D / 2 - 1.0, 1.25), (1.9, 0.05, 2.2), C["frame"], 0.01)
box("awning", (TX, BY - D / 2 - 1.5, 2.5), (2.6, 1.2, 0.15), C["white"], 0.04)
for i in range(3):
    box("step", (TX, BY - D / 2 - 1.3 - i * 0.35, 0.35 - i * 0.12), (2.6, 0.4, 0.15), C["stone"], 0.02)
# tower windows
for fz in (2.95, 4.75):
    box("twin", (TX, BY - D / 2 - 1.02, fz), (0.9, 0.06, 0.9), C["glass"], 0.01, rough=0.2)

# school name sign (text)
box("sign_board", (-6.5, -6.8, 1.0), (4.6, 0.35, 1.3), C["sign"], 0.05)
for sx in (-8.6, -4.4):
    box("sign_post", (sx, -6.8, 0.7), (0.3, 0.45, 1.6), C["brick_dk"], 0.03)
bpy.ops.object.text_add(location=(-6.5, -7.0, 0.82), rotation=(math.pi / 2, 0, 0))
t = bpy.context.active_object
t.data.body = "OUR SCHOOL"
t.data.align_x = "CENTER"
t.data.size = 0.62
t.data.extrude = 0.03
t.data.materials.append(mat("sign_text", C["gold"], 0.4))

# flagpole
FX, FY = -5.6, -3.4
cyl("flagpole", (FX, FY, 3.5), 0.06, 7.0, C["white"], 8)
cyl("flagtop", (FX, FY, 7.05), 0.12, 0.12, C["gold"], 12)
box("flag", (FX + 0.6, FY, 6.4), (1.15, 0.04, 0.75), C["flag"], 0.01)
cyl("flag_base", (FX, FY, 0.2), 0.45, 0.3, C["stone_dk"], 12)

# basketball court (front-right)
box("court", (6.6, -5.6, 0.1), (6.2, 7.2, 0.06), C["court"], 0.02)
box("court_in", (6.6, -5.6, 0.12), (5.2, 6.2, 0.04), C["court_in"], 0)
for yy in (-5.6,):
    box("midline", (6.6, yy, 0.15), (5.2, 0.07, 0.02), C["line"], 0)
cyl("circle", (6.6, -5.6, 0.14), 0.8, 0.02, C["line"], 24)
cyl("circle_in", (6.6, -5.6, 0.15), 0.7, 0.02, C["court_in"], 24)
for hy, d in ((-2.4, 1), (-8.8, -1)):
    cyl("hoop_pole", (6.6, hy + 0.3 * d, 1.3), 0.06, 2.6, C["metal"], 8)
    box("backboard", (6.6, hy, 2.5), (1.0, 0.06, 0.65), C["white"], 0.01)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.22, minor_radius=0.025, location=(6.6, hy - 0.3 * d, 2.25))
    bpy.context.active_object.data.materials.append(mat("rim", C["flag"]))

# trees, benches, lamps
tree(-8.5, 7.5, 1.3); tree(8.8, 7.0, 1.2, autumn=True); tree(-8.0, -1.5, 1.1)
tree(-6.0, 2.0, 0.9, autumn=True); tree(-9.0, -8.8, 0.9); tree(9.3, 2.2, 0.9)
bench(-3.0, -2.6, 0); bench(-3.0, -5.6, 0)
lamp(-1.4, -1.2); lamp(1.6, -8.2); lamp(-5.0, -8.0)
# planters
for px in (-2.2, 2.2):
    box("planter", (px, BY - D / 2 - 1.9, 0.35), (0.7, 0.7, 0.5), C["brick"], 0.04)
    blob("bush", (px, BY - D / 2 - 1.9, 0.85), 0.42, C["leaf2"])
# bike rack + bikes-ish
for i in range(4):
    bpy.ops.mesh.primitive_torus_add(major_radius=0.28, minor_radius=0.03,
                                     location=(-6.6 + i * 0.6, 3.1, 0.45), rotation=(math.pi / 2, 0, math.pi / 2))
    bpy.context.active_object.data.materials.append(mat("rack", C["metal"]))

# pier on the left
for i in range(5):
    box("plank", (-S - 0.5 - i * 0.55, -3.0, -0.25), (0.5, 2.0, 0.1), C["wood"], 0.01)
for py in (-3.9, -2.1):
    for px in (-S - 1.0, -S - 2.6):
        cyl("post", (px, py, -0.5), 0.09, 1.0, C["trunk"], 8)
# arched stone bridge: one solid mesh, U-shaped cross-section swept along an arch
def bridge(x0, yc, L, rise, N=32):
    sec = [(-1.35,-0.35),(1.35,-0.35),(1.35,0.55),(1.08,0.55),(1.08,0.0),(-1.08,0.0),(-1.08,0.55),(-1.35,0.55)]
    verts, faces = [], []
    for i in range(N + 1):
        t = i / N
        x = x0 + t * L
        z = 0.05 + math.sin(t * math.pi) * rise
        for (yy, zz) in sec:
            verts.append((x, yc + yy, z + zz))
    m = len(sec)
    for i in range(N):
        for k in range(m):
            a1 = i * m + k; a2 = i * m + (k + 1) % m
            faces.append((a1, a2, a2 + m, a1 + m))
    faces.append(tuple(range(m))[::-1]); faces.append(tuple(range(N * m, N * m + m)))
    me = bpy.data.meshes.new("bridge"); me.from_pydata(verts, [], faces); me.update()
    o = bpy.data.objects.new("bridge", me); bpy.context.collection.objects.link(o)
    o.data.materials.append(mat("bridge", C["stone"]))
    bv = o.modifiers.new("bevel", "BEVEL"); bv.width = 0.03; bv.segments = 2
    # stone posts along the walls
    for j in range(5):
        t = j / 4
        for by in (-1.22, 1.22):
            box("bridge_post", (x0 + t * L, yc + by, 0.05 + math.sin(t * math.pi) * rise + 0.75), (0.34, 0.34, 0.45), C["tile2"], 0.04)
bridge(S - 0.2, -2.0, 7.5, 0.7)

# floating clouds
def cloud(x, y, z, s=1.0):
    for dx, dy, dz, r in [(0,0,0,.9),(.9,.2,-.1,.7),(-.8,.1,-.15,.65),(.3,.6,.1,.6),(1.6,.3,-.25,.45)]:
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r*s, location=(x+dx*s, y+dy*s, z+dz*s), segments=16, ring_count=10)
        o = bpy.context.active_object
        o.scale = (1, 1, 0.7)
        bpy.ops.object.shade_smooth()
        o.data.materials.append(mat("cloud", (0.95, 0.94, 0.9), 1.0))
cloud(-16, 6, 9, 1.3); cloud(14, 14, 10, 1.1); cloud(-10, -16, 8, 1.0); cloud(-20, -6, 7, 0.9)

# ---------- water ----------
bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, -0.55))
w = bpy.context.active_object
w.data.materials.append(mat("water", hexc("#4a9792"), 0.3))

# ---------- light & world ----------
bpy.ops.object.light_add(type="SUN", rotation=(math.radians(50), math.radians(10), math.radians(-35)))
sun = bpy.context.active_object
sun.data.energy = 3.4
sun.data.angle = math.radians(6)
sun.data.color = (1.0, 0.95, 0.86)

world = bpy.data.worlds.new("World")
scene.world = world
try:
    world.use_nodes = True
except Exception:
    pass
bg = world.node_tree.nodes.get("Background")
bg.inputs["Color"].default_value = (*hexc("#cfe0dc"), 1)
bg.inputs["Strength"].default_value = 0.9

# ---------- camera (orthographic isometric) ----------
bpy.ops.object.camera_add()
cam = bpy.context.active_object
cam.data.type = "ORTHO"
cam.data.ortho_scale = 36
cam.rotation_euler = (math.radians(58), 0, math.radians(38))
direction = Vector((0, 0, 1))
direction.rotate(cam.rotation_euler)
cam.location = Vector((2.5, -1.0, 2.5)) + direction * 60
cam.data.clip_end = 300
scene.camera = cam

# ---------- render settings ----------
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 96
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 4
scene.render.resolution_x = 1600
scene.render.resolution_y = 1100
scene.render.filepath = OUT
try:
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Punchy"
except Exception:
    pass
import os
if not os.environ.get("EXPORT"):
    bpy.ops.wm.save_as_mainfile(filepath="/home/claude/school/school.blend")
    bpy.ops.render.render(write_still=True)
    print("DONE", OUT)
