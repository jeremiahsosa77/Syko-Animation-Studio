"""Blender 4.3 asset build. Uncrewed underslung cargo hauler for later layout."""

import bpy
from pathlib import Path
from math import sin, cos, pi

bpy.ops.wm.read_factory_settings(use_empty=True)


def finish(name, color, metal, rough):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1)
    m.metallic = metal
    m.roughness = rough
    return m


enamel = finish("Shell", (0.71, 0.76, 0.79), 0.26, 0.34)
carbon = finish("Carbon", (0.021, 0.029, 0.042), 0.53, 0.45)
steel = finish("Aluminium", (0.31, 0.36, 0.43), 0.76, 0.27)
visor = finish("Sensors", (0.024, 0.082, 0.13), 0.8, 0.113)
signal = finish("Dock orange", (0.97, 0.114, 0.027), 0.16, 0.38)


def build(name, material, verts, faces, bevel):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    data.update()
    ob = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(ob)
    data.materials.append(material)
    if bevel:
        edge = ob.modifiers.new("Machined edge", "BEVEL")
        edge.width = bevel
        edge.segments = 3
        ob.modifiers.new("Averaged normals", "WEIGHTED_NORMAL")
    return ob


def hull(mat, x, sections, name="Fairing", radius=0.03):
    # Lateral frames have a hard chine, a narrow roof and a bevel at the keel.
    vertices = []
    for y, z, w, h in sections:
        vertices.extend(
            (x + a * w, y, z + b * h)
            for a, b in [
                (-0.75, -1),
                (0.75, -1),
                (1, -0.52),
                (1, 0.39),
                (0.67, 1),
                (-0.67, 1),
                (-1, 0.39),
                (-1, -0.52),
            ]
        )
    faces = [list(range(8)), list(reversed(range(len(vertices) - 8, len(vertices))))]
    for j in range(0, len(vertices) - 8, 8):
        for i in range(8):
            k = (i + 1) % 8
            faces.append([j + i, j + i + 8, j + k + 8, j + k])
    return build(name, mat, vertices, faces, radius)


def motor(mat, x, y, profile):
    vertices = []
    faces = []
    for j, (z, r) in enumerate(profile):
        for i in range(48):
            a = 2 * pi * i / 48
            vertices.append((x + r * cos(a), y + r * sin(a), z))
            if j:
                p = 48 * (j - 1) + i
                q = 48 * (j - 1) + (i + 1) % 48
                faces.append([p, q, q + 48, p + 48])
    return build("Lift duct", mat, vertices, faces, 0.009)


hull(
    carbon,
    0,
    [
        (-4.3, 0.32, 0.84, 0.26),
        (-3, 0.51, 1.7, 0.49),
        (2.8, 0.48, 1.65, 0.44),
        (3.94, 0.52, 1.2, 0.24),
    ],
)
hull(
    enamel,
    0,
    [
        (-4.44, 0.58, 0.8, 0.21),
        (-3.4, 0.94, 1.54, 0.51),
        (-1.7, 1.1, 1.62, 0.74),
        (2.97, 1.04, 1.51, 0.61),
        (3.8, 0.83, 1.26, 0.33),
    ],
)
hull(
    visor,
    0,
    [(-4.38, 0.78, 0.83, 0.14), (-3.53, 1.26, 1.34, 0.21), (-2.76, 1.42, 1.31, 0.16)],
    "Navigation",
)
for k in range(13):
    t = -1.03 + k * 0.235
    hull(
        steel,
        0,
        [(t, 1.787, 0.96, 0.09), (t + 0.119, 1.77, 0.96, 0.09)],
        "Cooling fin",
        0.016,
    )
for side in [-1, 1]:
    x = side * 2.55
    hull(
        carbon,
        x,
        [
            (-3.63, 0.41, 0.49, 0.36),
            (-2.4, 0.58, 0.7, 0.56),
            (2.77, 0.58, 0.71, 0.55),
            (3.53, 0.46, 0.57, 0.4),
        ],
    )
    hull(
        enamel,
        x,
        [
            (-1.24, 0.69, 0.7, 0.58),
            (-0.92, 0.7, 0.81, 0.69),
            (0.88, 0.7, 0.81, 0.69),
            (1.27, 0.69, 0.7, 0.58),
        ],
    )
    for j in [-1, 1]:
        y = 2.29 * j
        hull(
            steel,
            side * 1.56,
            [(y - 0.61, 0.64, 1.25, 0.29), (y + 0.61, 0.64, 1.25, 0.29)],
            "Spar",
        )
        hull(signal, x, [(y - 0.78, 0.6, 0.79, 0.59), (y - 0.61, 0.6, 0.79, 0.59)])
        motor(
            carbon,
            x,
            y,
            [
                (-0.63, 0.73),
                (-0.3, 0.52),
                (0.12, 0.51),
                (0.23, 0.69),
                (1.14, 0.7),
                (1.42, 0.55),
                (1.42, 0),
            ],
        )
        motor(
            steel,
            x,
            y,
            [
                (-0.59, 0.75),
                (-0.51, 0.745),
                (-0.49, 0.68),
                (-0.32, 0.55),
                (-0.29, 0.57),
                (-0.18, 0.56),
            ],
        )
        motor(
            enamel,
            x,
            y,
            [(0.06, 0.69), (0.18, 0.88), (1.16, 0.88), (1.38, 0.69), (1.38, 0.58)],
        )
        motor(signal, x, y, [(0.81, 0.887), (0.98, 0.887)])
        motor(steel, x, y, [(1.42, 0.54), (1.54, 0.48), (1.54, 0.36), (1.42, 0.36)])
        for i in range(7):
            t = y - 0.5 + i * 0.145
            hull(
                steel,
                side * 3.41,
                [(t, 0.51, 0.068, 0.21), (t + 0.065, 0.51, 0.068, 0.21)],
                "Louver",
                0.009,
            )
        hull(
            steel,
            side * 1.19,
            [(y - 0.32, -0.04, 0.21, 0.25), (y + 0.32, -0.04, 0.21, 0.25)],
            "Cargo latch",
        )
bpy.ops.wm.save_as_mainfile(filepath=str(Path("assets/Freighter.blend").resolve()))
bpy.ops.export_scene.gltf(
    filepath=str(Path("assets/Freighter.glb").resolve()), export_format="GLB"
)
