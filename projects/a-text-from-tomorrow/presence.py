"""Create a watertight rest surface. The runtime binds it to the existing joint hierarchy."""

import bpy, numpy as np
from pathlib import Path
from mathutils import Vector
from math import sin, cos, pi

bpy.ops.wm.read_factory_settings(use_empty=True)
pts = []
faces = []


def sweep(rows):
    n = 32
    start = len(pts)
    for i, (y, x, z, w, d) in enumerate(rows):
        for j in range(n):
            a = 2 * pi * j / n
            pts.append((x + w * cos(a), -(z + d * sin(a)), y))
            u = start + i * n + j
            v = start + i * n + (j + 1) % n
            if i:
                faces.append((u - n, u, v, v - n))
    faces.append(tuple(start + j for j in range(n)))
    faces.append(tuple(len(pts) - 1 - j for j in range(n)))


sweep(
    [
        (1.005, 0, 0, 0.048, 0.048),
        (1.095, 0, 0, 0.127, 0.077),
        (1.21, 0, -0.004, 0.103, 0.07),
        (1.4, 0, 0, 0.079, 0.062),
        (1.58, 0, 0.012, 0.124, 0.086),
        (1.67, 0, 0.014, 0.144, 0.091),
        (1.76, 0, 0.014, 0.155, 0.08),
        (1.805, 0, 0.017, 0.174, 0.069),
        (1.843, 0, 0.019, 0.144, 0.06),
        (1.882, 0, 0.03, 0.073, 0.055),
        (1.916, 0, 0.048, 0.047, 0.048),
        (1.968, 0, 0.049, 0.039, 0.042),
        (2.04, 0, 0.05, 0.036, 0.04),
        (2.119, 0, 0.087, 0.045, 0.05),
        (2.19, 0, 0.117, 0.064, 0.063),
    ]
)
sweep(
    [
        (2.168 - 0.166 * cos(a), 0, 0.121 + 0.024 * cos(a), 0.105 * r, 0.117 * r)
        for a in np.linspace(0.025, pi - 0.025, 48)
        for r in [sin(a) * (0.87 - 0.24 * cos(a))]
    ]
)
for s in [-1, 1]:
    sweep(
        [
            (y, s * x, z, w, d)
            for y, x, z, w, d in [
                (0.766, 0.198, 0.014, 0.025, 0.016),
                (0.81, 0.199, 0.014, 0.034, 0.018),
                (0.86, 0.2, 0.008, 0.019, 0.019),
                (1.05, 0.204, -0.004, 0.026, 0.03),
                (1.19, 0.204, -0.01, 0.034, 0.034),
                (1.308, 0.198, 0.004, 0.027, 0.03),
                (1.39, 0.2, 0.012, 0.03, 0.034),
                (1.60, 0.204, 0.02, 0.037, 0.042),
                (1.717, 0.194, 0.027, 0.043, 0.047),
                (1.795, 0.169, 0.027, 0.054, 0.054),
                (1.837, 0.144, 0.028, 0.042, 0.038),
                (1.856, 0.106, 0.027, 0.03, 0.027),
            ]
        ]
    )
    for j in range(-2, 3):
        sweep(
            [
                (0.627 + 0.021 * abs(j), 0.198 * s + j * 0.017, 0.045, 0.004, 0.004),
                (0.695, 0.198 * s + j * 0.017, 0.017, 0.006, 0.006),
                (0.75, 0.198 * s + j * 0.014, 0.007, 0.007, 0.007),
                (0.795, 0.198 * s + j * 0.011, 0.015, 0.008, 0.01),
            ]
        )
    sweep(
        [
            (y, s * x, z, w, d)
            for y, x, z, w, d in [
                (0.018, 0.086, 0.018, 0.032, 0.038),
                (0.078, 0.086, 0.001, 0.023, 0.024),
                (0.23, 0.085, -0.005, 0.03, 0.037),
                (0.395, 0.089, -0.006, 0.042, 0.045),
                (0.49, 0.086, 0.01, 0.033, 0.037),
                (0.547, 0.086, 0.02, 0.035, 0.042),
                (0.65, 0.089, 0.018, 0.039, 0.04),
                (0.88, 0.08, 0.004, 0.056, 0.062),
                (1.022, 0.072, 0.001, 0.061, 0.07),
                (1.095, 0.065, 0, 0.064, 0.073),
                (1.185, 0.047, 0, 0.038, 0.044),
            ]
        ]
    )
    sweep(
        [
            (0.004, 0.086 * s, 0.062, 0.034, 0.09),
            (0.033, 0.086 * s, 0.063, 0.041, 0.099),
            (0.058, 0.086 * s, 0.03, 0.033, 0.056),
            (0.083, 0.086 * s, 0.003, 0.022, 0.024),
        ]
    )
m = bpy.data.meshes.new("Presence")
m.from_pydata(pts, [], faces)
o = bpy.data.objects.new("Presence", m)
bpy.context.collection.objects.link(o)
bpy.context.view_layer.objects.active = o
o.select_set(True)
m.remesh_voxel_size = 0.005
bpy.ops.object.voxel_remesh()
for typ, kwargs in [
    ("SMOOTH", dict(factor=0.74, iterations=6)),
    ("DECIMATE", dict(ratio=0.24)),
    ("TRIANGULATE", {}),
]:
    mod = o.modifiers.new(typ, typ)
    for k, v in kwargs.items():
        setattr(mod, k, v)
    bpy.ops.object.modifier_apply(modifier=mod.name)
m = o.data
v = np.array([(p.co.x, p.co.z, -p.co.y) for p in m.vertices], dtype="<f4")
f = np.array([list(p.vertices) for p in m.polygons], dtype="<u4")
print(v.shape, f.shape)
with Path(__file__).with_name("assets").joinpath("presence35.bin").open("xb") as fp:
    fp.write(len(v).to_bytes(4, "little"))
    fp.write(v.tobytes())
    fp.write(f.tobytes())
