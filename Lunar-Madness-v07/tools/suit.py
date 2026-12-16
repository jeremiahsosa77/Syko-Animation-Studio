"""Blender 4.3: refit Poly's CC BY astronaut, skin the pressure suit, export the rig."""

import bpy as b
from math import sin, cos, pi
from pathlib import Path
from mathutils import Vector

b.ops.wm.read_factory_settings(use_empty=True)
b.ops.import_scene.gltf(filepath=str(Path("assets/Poly.glb").resolve()))
suit = b.data.objects["node-0"]
suit.name = "PressureSuit"
suit.parent = None


def activate(o):
    b.ops.object.select_all(action="DESELECT")
    b.context.view_layer.objects.active = o
    o.select_set(True)


activate(suit)
b.ops.object.mode_set(mode="EDIT")
b.ops.mesh.select_all(action="SELECT")
b.ops.mesh.remove_doubles(threshold=0.0001)
b.ops.mesh.separate(type="LOOSE")
b.ops.object.mode_set(mode="OBJECT")
b.context.view_layer.update()
for obj in list(b.data.objects):
    if obj.type != "MESH" or obj == suit:
        continue
    if len(obj.data.vertices) in (34, 89):
        b.data.objects.remove(obj, do_unlink=True)
activate(suit)
for obj in b.data.objects:
    if obj.type == "MESH":
        obj.select_set(True)
b.ops.object.join()
for p in suit.data.polygons:
    p.use_smooth = True
sub = suit.modifiers.new("Pressure", "SUBSURF")
sub.levels = 2
b.ops.object.modifier_apply(modifier=sub.name)
for v in suit.data.vertices:
    x, y, z = v.co
    if z < 0.85 or (abs(x) > 0.33 and z < 1.47):
        ripple = 0.005 * sin(83 * z + sin(21 * x + 11 * y) * 1.8) + 0.0025 * sin(
            149 * z + 27 * y
        )
        v.co += v.normal * ripple * min(1, max(0, (z - 0.17) * 9))


def material(name, color, metal=0, rough=0.5):
    m = b.data.materials.new(name)
    m.diffuse_color = (*color, 1)
    m.metallic = metal
    m.roughness = rough
    return m


ivory = material("Ceramic", (0.79, 0.8, 0.76), 0.18, 0.36)
rubber = material("Gaskets", (0.014, 0.019, 0.026), 0.22)
alu = material("Titanium", (0.24, 0.28, 0.32), 0.82, 0.29)
amber = material("Rescue orange", (0.94, 0.135, 0.015), 0.27, 0.36)
gold = material("Visor", (0.93, 0.47, 0.095), 0.965, 0.105)
lamp = material("Beacon", (1, 0.68, 0.22))
b.ops.object.armature_add(enter_editmode=True)
rig = b.context.object
rig.name = "EVA"
bones = rig.data.edit_bones
bones.remove(bones[0])


def bone(name, start, end, parent=None):
    v = bones.new(name)
    v.head = start
    v.tail = end
    if parent:
        v.parent = bones[parent]


bone("Hips", (0, 0, 0.8), (0, 0, 1))
bone("Spine", (0, 0, 1), (0, 0, 1.52), "Hips")
bone("Helmet", (0, -0.1, 1.54), (0, -0.1, 1.96), "Spine")
for i, side in [(-1, "L"), (1, "R")]:
    bone("Arm" + side, (i * 0.31, -0.1, 1.47), (i * 0.43, -0.1, 1.15), "Spine")
    bone("Elbow" + side, (i * 0.43, -0.1, 1.15), (i * 0.48, -0.1, 0.84), "Arm" + side)
    bone("Thigh" + side, (i * 0.155, -0.08, 0.82), (i * 0.16, -0.09, 0.48), "Hips")
    bone(
        "Shin" + side, (i * 0.16, -0.09, 0.48), (i * 0.16, -0.09, 0.08), "Thigh" + side
    )
b.ops.object.mode_set(mode="OBJECT")


def bind(o, part):
    o.parent = rig
    if part:
        o.vertex_groups.new(name=part).add(
            list(range(len(o.data.vertices))), 1, "REPLACE"
        )
    o.modifiers.new("Skin", "ARMATURE").object = rig


bind(suit, None)
groups = {v.name: suit.vertex_groups.new(name=v.name) for v in rig.data.bones}
for v in suit.data.vertices:
    x, y, z = v.co
    side = "L" if x < 0 else "R"

    def split(a, c, f):
        w = min(1, max(0, f))
        if w > 0:
            groups[a].add([v.index], w, "REPLACE")
        if w < 1:
            groups[c].add([v.index], 1 - w, "REPLACE")

    if abs(x) > 0.31 and z > 0.63:
        if z > 1.33:
            split("Arm" + side, "Spine", (abs(x) - 0.31) * 10)
        else:
            split("Arm" + side, "Elbow" + side, (z - 1.08) * 7)
    elif z < 0.72:
        split("Thigh" + side, "Shin" + side, (z - 0.39) * 6)
    elif z < 0.92:
        split("Hips", "Thigh" + side, (z - 0.72) * 5)
    else:
        split("Spine", "Hips", (z - 0.92) * 4)


def finish(o, m, part):
    o.name = m.name
    o.data.materials.append(m)
    bind(o, part)


def case(m, pos, dims, r=0.008, part="Spine"):
    b.ops.mesh.primitive_cube_add(size=1, location=pos)
    o = b.context.object
    o.dimensions = dims
    b.ops.object.transform_apply(location=False, rotation=False, scale=True)
    mod = o.modifiers.new("Milled edges", "BEVEL")
    mod.width = r
    mod.segments = 3
    o.modifiers.new("Normals", "WEIGHTED_NORMAL")
    finish(o, m, part)


def orb(m, pos, dims, part="Helmet"):
    b.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=40, location=pos)
    o = b.context.object
    o.scale = dims
    b.ops.object.shade_smooth()
    finish(o, m, part)


def hose(m, pts, r, part="Spine"):
    curve = b.data.curves.new("Feed", "CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = r
    curve.bevel_resolution = 3
    spline = curve.splines.new("NURBS")
    spline.points.add(len(pts) - 1)
    for a, p in zip(spline.points, pts):
        a.co = (*p, 1)
    spline.use_endpoint_u = True
    o = b.data.objects.new("Line", curve)
    b.context.collection.objects.link(o)
    activate(o)
    b.ops.object.convert(target="MESH")
    finish(o, m, part)


orb(ivory, (0, -0.103, 1.769), (0.244, 0.255, 0.253))
orb(rubber, (0, -0.193, 1.776), (0.239, 0.235, 0.23))
orb(alu, (0, -0.207, 1.776), (0.234, 0.234, 0.222))
orb(gold, (0, -0.222, 1.776), (0.229, 0.236, 0.211))
for h, r, m in [(1.558, 0.021, rubber), (1.577, 0.014, alu), (1.596, 0.009, amber)]:
    hose(
        m,
        [(0.222 * cos(a * 0.1), -0.104 + 0.222 * sin(a * 0.1), h) for a in range(66)],
        r,
    )
case(rubber, (0, 0.203, 1.324), (0.586, 0.35, 0.827), 0.06)
case(ivory, (0, 0.267, 1.343), (0.57, 0.298, 0.783), 0.055)
case(alu, (0, 0.417, 1.331), (0.509, 0.044, 0.69), 0.02)
case(ivory, (0, 0.439, 1.429), (0.494, 0.066, 0.461), 0.028)
case(amber, (0, 0.476, 1.54), (0.49, 0.01, 0.053))
case(rubber, (0, 0.462, 1.115), (0.435, 0.053, 0.157), 0.012)
for k in range(6):
    case(alu, (0, 0.491, 1.055 + 0.022 * k), (0.396, 0.016, 0.009), 0.003)
for i in [-1, 1]:
    case(alu, (i * 0.242, -0.101, 1.76), (0.032, 0.139, 0.171), 0.015, "Helmet")
    case(ivory, (i * 0.264, -0.113, 1.765), (0.032, 0.127, 0.134), 0.012, "Helmet")
    case(lamp, (i * 0.263, -0.179, 1.791), (0.032, 0.012, 0.036), 0.004, "Helmet")
    case(alu, (i * 0.19, 0.473, 1.342), (0.033, 0.022, 0.197))
    for j in range(4):
        case(rubber, (i * 0.253, 0.396, 1.07 + j * 0.17), (0.057, 0.054, 0.029))
    case(amber, (i * 0.292, 0.238, 1.472), (0.032, 0.257, 0.078))
    hose(
        rubber,
        [
            (i * x, y, z)
            for x, y, z in [
                (0.218, 0.326, 0.99),
                (0.26, 0.31, 0.81),
                (0.354, 0.21, 0.8),
                (0.35, -0.26, 0.83),
                (0.24, -0.32, 1.08),
            ]
        ],
        0.037,
    )
    hose(
        alu,
        [
            (i * x, y, z)
            for x, y, z in [
                (0.15, 0.3, 0.97),
                (0.172, 0.33, 0.77),
                (0.31, 0.1, 0.72),
                (0.32, -0.29, 0.83),
                (0.21, -0.32, 0.98),
            ]
        ],
        0.019,
    )
case(rubber, (-0.204, 0.238, 1.838), (0.02, 0.02, 0.301))
case(amber, (-0.204, 0.238, 1.98), (0.022, 0.022, 0.042))
# Articulated boot gaiters, ribs, cuffs, rigid mission insignia and backpack fittings.
for s, side in [(-1, "L"), (1, "R")]:
    lower = "Shin" + side
    upper = "Thigh" + side
    arm = "Arm" + side
    wrist = "Elbow" + side
    case(rubber, (s * 0.165, -0.072, 0.041), (0.199, 0.367, 0.071), 0.031, lower)
    case(ivory, (s * 0.165, -0.08, 0.087), (0.195, 0.33, 0.076), 0.035, lower)
    for j in range(6):
        case(
            alu,
            (s * 0.165, -0.21 + j * 0.057, 0.028),
            (0.207, 0.034, 0.03),
            0.005,
            lower,
        )
    for z, r, m in [
        (0.124, 0.011, alu),
        (0.161, 0.014, rubber),
        (0.189, 0.008, amber),
        (0.28, 0.011, alu),
        (0.31, 0.009, ivory),
        (0.34, 0.009, ivory),
        (0.37, 0.009, ivory),
    ]:
        hose(
            m,
            [
                (
                    s * 0.165 + 0.097 * cos(a * 0.1),
                    min(0, 0.193 - z) * 0.36
                    + (0.101 if z < 0.2 else 0.12) * sin(a * 0.1),
                    z,
                )
                for a in range(66)
            ],
            r,
            lower,
        )
    case(alu, (s * 0.261, -0.011, 0.213), (0.036, 0.105, 0.143), 0.016, lower)
    case(rubber, (s * 0.276, -0.012, 0.214), (0.016, 0.082, 0.098), 0.006, lower)
    case(ivory, (s * 0.154, -0.178, 0.457), (0.19, 0.078, 0.169), 0.038, lower)
    case(alu, (s * 0.25, -0.092, 0.455), (0.06, 0.122, 0.116), 0.024, lower)
    case(amber, (s * 0.281, -0.091, 0.455), (0.011, 0.066, 0.056), 0.005, lower)
    case(ivory, (s * 0.276, -0.086, 0.666), (0.079, 0.21, 0.18), 0.024, upper)
    case(alu, (s * 0.315, -0.086, 0.704), (0.013, 0.18, 0.024), 0.006, upper)
    case(rubber, (s * 0.416, -0.013, 1.389), (0.048, 0.177, 0.149), 0.023, arm)
    case(amber, (s * 0.441, -0.014, 1.402), (0.014, 0.144, 0.078), 0.007, arm)
    for j in range(3):
        case(
            ivory,
            (s * 0.452, -0.056 + 0.04 * j, 1.401),
            (0.009, 0.014, 0.043),
            0.004,
            arm,
        )
    for j in range(3):
        hose(
            [rubber, amber, alu][j],
            [
                (
                    s * 0.477 + 0.084 * cos(a * 0.1),
                    -0.074 + 0.096 * sin(a * 0.1),
                    0.97 + j * 0.022,
                )
                for a in range(66)
            ],
            0.014,
            wrist,
        )
    for j in range(6):
        case(alu, (s * 0.296, 0.25, 1.19 + j * 0.03), (0.024, 0.168, 0.012), 0.004)
    case(ivory, (s * 0.287, 0.244, 1.556), (0.03, 0.178, 0.068), 0.006)
    for j in range(4):
        case(rubber, (s * 0.304, 0.188 + 0.038 * j, 1.559), (0.009, 0.02, 0.037), 0.002)
    case(alu, (s * 0.292, 0.236, 1.075), (0.045, 0.133, 0.105), 0.014)
    case(lamp, (s * 0.316, 0.23, 1.086), (0.013, 0.077, 0.024), 0.004)
case(rubber, (0, 0.48, 1.381), (0.235, 0.016, 0.115), 0.008)
for j in range(5):
    case(
        lamp if j == 0 else alu,
        (-0.08 + j * 0.04, 0.492, 1.381),
        (0.019, 0.012, 0.055),
        0.004,
    )
# Bake hardware in rig space and consolidate material batches.
for o in list(b.context.scene.objects):
    if o.type != "MESH" or o == suit:
        continue
    activate(o)
    for mod in list(o.modifiers):
        if mod.type != "ARMATURE":
            b.ops.object.modifier_apply(modifier=mod.name)
activate(suit)
for o in b.context.scene.objects:
    if o.type == "MESH":
        o.select_set(True)
b.ops.object.join()
b.ops.wm.save_as_mainfile(filepath=str(Path("assets/EVA.blend").resolve()))
b.ops.export_scene.gltf(
    filepath=str(Path("assets/EVA.glb").resolve()),
    export_format="GLB",
    export_animations=False,
)
