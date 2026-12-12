"""Build the school island + finale island and export one GLB for the game."""
import os, math, random
os.environ["EXPORT"] = "1"
ns = {"__name__": "world"}
exec(open("/home/claude/school/build_school.py").read(), ns)
import bpy
box, cyl, blob, tree, lamp, bench, C, mat = (ns[k] for k in ("box", "cyl", "blob", "tree", "lamp", "bench", "C", "mat"))
random.seed(11)

# ---------- finale island: a quiet garden with one big blossom tree ----------
CX, CY, H2 = 24.3, -2.0, 6.0
box("island2", (CX, CY, -0.7), (2 * H2, 2 * H2, 1.4), C["stone_dk"], 0.08)
step = 1.0
for side in range(4):
    n = int(2 * H2 / step)
    for i in range(n):
        t = -H2 + step / 2 + i * step
        x, y = [(t, -H2), (H2, t), (t, H2), (-H2, t)][side]
        if side == 3 and -1.4 < t < 1.4:   # leave the bridge landing open
            continue
        h = 0.5 + random.uniform(-0.06, 0.06)
        col = random.choice([C["stone"], C["stone_dk"], C["tile2"]])
        box("edge2", (CX + x, CY + y, -0.3 + h), (step * 0.96, step * 0.96, h), col, 0.06)
box("grass2", (CX, CY, 0.0), (10.6, 10.6, 0.16), C["grass"], 0.05)
# stone path cross
for i in range(-5, 6):
    box("p2", (CX + i, CY, 0.06), (0.9, 1.6, 0.1), random.choice([C["tile1"], C["tile2"]]), 0.03)
for i in range(-4, 4):
    if i != 0:
        box("p3", (CX, CY + i, 0.06), (1.6, 0.9, 0.1), random.choice([C["tile1"], C["tile2"]]), 0.03)
# big blossom tree at the heart of the island
cyl("trunk_big", (CX, CY + 3.2, 1.3), 0.35, 2.6, C["trunk"], 10)
pinks = [ns["hexc"]("#f2b8c6"), ns["hexc"]("#eaa2b6"), ns["hexc"]("#f7cfd8")]
for dx, dy, dz, r in [(0, 0, 3.2, 1.6), (1.2, .3, 2.8, 1.1), (-1.2, .4, 2.8, 1.1), (.3, -1.0, 2.7, 1.0),
                      (-.4, 1.0, 2.9, 1.0), (0, 0, 4.1, 1.0), (1.0, -.6, 3.6, .8), (-1.0, -.4, 3.7, .8)]:
    blob("blossom", (CX + dx, CY + 3.2 + dy, dz), r, random.choice(pinks))
# fallen petals
for i in range(40):
    a = random.uniform(0, 6.28); r = random.uniform(0.5, 3.2)
    box("petal", (CX + math.cos(a) * r, CY + 3.0 + math.sin(a) * r * 0.8, 0.1), (0.12, 0.12, 0.02), random.choice(pinks), 0)
# stone lanterns
def stone_lantern(x, y):
    box("sl_base", (x, y, 0.2), (0.6, 0.6, 0.25), C["stone_dk"], 0.04)
    cyl("sl_post", (x, y, 0.65), 0.12, 0.7, C["stone"], 8)
    box("sl_box", (x, y, 1.15), (0.5, 0.5, 0.35), C["stone"], 0.03)
    o = box("sl_glow", (x, y, 1.15), (0.3, 0.52, 0.2), C["lamp"], 0)
    o.data.materials[0] = mat("lampglow", C["lamp"], 0.5, emit=3)
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.5, depth=0.35, location=(x, y, 1.5), rotation=(0, 0, math.pi / 4))
    bpy.context.active_object.data.materials.append(mat("sl_roof", C["stone_dk"]))
for dx, dy in ((-2.2, -2.2), (2.2, -2.2), (-2.2, 1.6), (2.2, 1.6)):
    stone_lantern(CX + dx, CY + dy)
bench(CX - 3.6, CY + 3.6, 0); bench(CX + 3.6, CY + 3.6, 0)
tree(CX + 4.3, CY - 4.2, 0.9); tree(CX - 4.4, CY - 4.0, 0.8, autumn=True)
tree(CX + 4.6, CY + 1.0, 0.8)

# ---------- strip what the game draws itself ----------
for o in list(bpy.data.objects):
    if o.type in ("LIGHT", "CAMERA") or o.name.startswith("Plane") or any(m and m.name.startswith("cloud") for m in getattr(o.data, "materials", [])):
        bpy.data.objects.remove(o, do_unlink=True)

# apply modifiers / convert text, then join into one mesh (one draw call, shared materials)
bpy.ops.object.select_all(action="SELECT")
bpy.context.view_layer.objects.active = [o for o in bpy.context.selected_objects if o.type == "MESH"][0]
bpy.ops.object.convert(target="MESH")
meshes = [o for o in bpy.data.objects if o.type == "MESH"]
bpy.ops.object.select_all(action="DESELECT")
for o in meshes:
    o.select_set(True)
bpy.context.view_layer.objects.active = meshes[0]
bpy.ops.object.join()
w = bpy.context.active_object
w.name = "world"
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
# merge duplicate materials by name prefix so the GLB stays small
bpy.ops.export_scene.gltf(filepath="/home/claude/school/game/world.gltf", export_format="GLTF_SEPARATE",
                          export_apply=True, export_yup=True)
print("EXPORTED", len(w.data.vertices), "verts", len(w.data.materials), "mats")
