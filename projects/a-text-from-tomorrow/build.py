from pathlib import Path
import json
import gzip
import numpy as np
import bpy
from mathutils import Vector

root = Path(__file__).resolve().parent

src = root / ".cache"
out = root / "exports/rebuilt-noah"
out.mkdir(parents=True, exist_ok=False)


def read(name):
    return json.loads((src / name).read_text())


verts = []
groups = {}
for line in (src / "base.obj").read_text().splitlines():
    if line.startswith("v "):
        verts.append(list(map(float, line.split()[1:])))
    if line.startswith("g "):
        g = line[2:]
        groups[g] = []
    if line.startswith("f "):
        groups[g].append([int(i.split("/")[0]) - 1 for i in line.split()[1:]])


def target(name):
    v = np.zeros_like(verts, dtype=float)
    for line in gzip.open(src / (name + ".target.gz"), "rt"):
        if line.startswith("#") or not line.strip():
            continue
        i, *d = line.split()
        v[int(i)] = list(map(float, d))
    return v / 10


v = np.array(verts) / 10 + target("caucasian-male-young")
n = max(map(max, groups["body"])) + 1
v[:, 1] -= v[:n, 1].min()
bones = read("rig.mixamo.json")["bones"]
weights = read("weights.mixamo.json")["weights"]


def center(g):
    return v[np.unique(np.array(groups[g]))].mean(axis=0)


bpy.ops.wm.read_factory_settings(use_empty=True)


def point(x):
    return (
        center(x["cube_name"])
        if x["strategy"] == "CUBE"
        else v[x["vertex_indices"]].mean(axis=0)
    )


def xyz(p):
    return Vector((p[0], -p[2], p[1]))


def name(k):
    return k.split(":")[-1]


bpy.ops.object.armature_add(enter_editmode=True)
rig = bpy.context.object
rig.name = "Noah"
ed = rig.data.edit_bones
ed.remove(ed[0])
for k, b in bones.items():
    bone = ed.new(name(k))
    bone.head = xyz(point(b["head"]))
    bone.tail = xyz(point(b["tail"]))
for k, b in bones.items():
    if b.get("parent"):
        ed[name(k)].parent = ed[name(b["parent"])]
bpy.ops.object.mode_set(mode="OBJECT")


# Sculpt larger orbital region and taper lower face, maintain eyelid morphs
def sculpt(a):
    x, y, z = a.T
    r = np.abs(x)
    eye = np.exp(-(((r - 0.031) / 0.026) ** 4) - ((y - 1.64) / 0.023) ** 4) * np.clip(
        (z - 0.1) / 0.03, 0, 1
    )
    return np.stack(
        [
            x
            + np.sign(x) * (r - 0.031) * 0.16 * eye
            - x * 0.068 * np.exp(-(((y - 1.55) / 0.055) ** 2)),
            y + (y - 1.64) * eye * 0.39,
            z + 0.002 * eye,
        ],
        axis=1,
    )


body = sculpt(v[:n])
mesh = bpy.data.meshes.new("Tailored")
mesh.from_pydata(list(map(xyz, body)), [], groups["body"])
mesh.update()
obj = bpy.data.objects.new("NoahBody", mesh)
bpy.context.collection.objects.link(obj)
obj.parent = rig
mod = obj.modifiers.new("Deform", "ARMATURE")
mod.object = rig
for k, values in weights.items():
    group = obj.vertex_groups.new(name=name(k))
    for i, w in values:
        if i < n:
            group.add([i], w, "REPLACE")
for i in range(3):
    mat = bpy.data.materials.new(["Skin", "Jersey", "Fleece"][i])
    mat.use_nodes = True
    mat.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = [
        0.59,
        0.89,
        0.94,
    ][i]
    mesh.materials.append(mat)


def garment(x, y, z):
    r = abs(x)
    if r > 0.23 and y < 1.283:
        return 0
    if y > 1.483 - 0.045 * np.clip((z - 0.01) / 0.08, 0, 1) and r < 0.097:
        return 0
    if y > 1.493:
        return 0
    if y > 0.951 + 0.012 * np.sin(x * 22):
        return 1
    return 2 if y > 0.112 else 0


regions = [set() for _ in body]
for face in mesh.polygons:
    face.use_smooth = True
    x, z, y = face.center
    idx = garment(x, y, -z)
    face.material_index = idx
    for i in face.vertices:
        regions[i].add(idx)
colors = mesh.color_attributes.new(name="Tint", type="FLOAT_COLOR", domain="POINT")
norms = [np.array((pt.normal.x, pt.normal.z, -pt.normal.y)) for pt in mesh.vertices]
rng = np.random.default_rng(18)
for i, (x, y, z) in enumerate(body.copy()):
    r = abs(x)
    c = np.array([0.54, 0.291, 0.183])
    if y > 1.5:

        def fall(tx, ty, sx, sy):
            return np.exp(-(((r - tx) / sx) ** 2) - ((y - ty) / sy) ** 2) * np.clip(
                (z - 0.09) * 30, 0, 1
            )

        c *= (
            1
            - 0.29 * fall(0.032, 1.636, 0.024, 0.015)
            - 0.23 * fall(0.03, 1.658, 0.024, 0.007)
            - 0.32 * fall(0.02, 1.54, 0.053, 0.018)
        )
        c *= 1 - np.array([0.03, 0.23, 0.18]) * fall(0.044, 1.608, 0.025, 0.018)
        if (
            z > 0.09
            and y < 1.581
            and (y < 1.559 or r > 0.027 or (1.577 < y < 1.582 and r < 0.021))
        ):
            c *= rng.uniform(0.79, 0.96)
        if z > 0.131 and (r / 0.025) ** 2 + ((y - 1.569) / 0.009) ** 2 < 1:
            c *= np.array([0.78, 0.52, 0.54])
        if z < 0.144 and y < 1.58 and y > 1.564 and r < 0.014:
            c *= 0.3
        if z > 0.154 and abs(y - 1.589) < 0.0016 and 0.005 < r < 0.014:
            c *= 0.53
    if 1 in regions[i] or 2 in regions[i]:
        shirt = 1 in regions[i]
        cuff = len(regions[i]) > 1
        folds = np.sin(80 * y + 6 * np.sin(9 * x) + 13 * z) + 0.47 * np.sin(
            142 * y - 12 * x
        )
        if shirt:
            d = (
                0.011
                + 0.005 * folds * min(1, abs(y - 1.4) * 4)
                + 0.003 * np.cos(x * 90 + z * 32)
            )
            if r < 0.177 and y < 1.28:
                d += 0.012
            c = np.array([0.026, 0.029, 0.034])
        else:
            d = 0.021 + 0.004 * folds + 0.004 * np.sin(83 * x - 23 * z + 3 * y)
            if y < 0.16:
                d = 0.009
            c = np.array([0.235, 0.228, 0.225])
        if cuff:
            c *= 0.6
            d *= 0.87
        body[i] += norms[i] * d
        mesh.vertices[i].co = xyz(body[i])
    colors.data[i].color = (*c * rng.uniform(0.945, 1.055), 1)
obj.shape_key_add(name="Basis")
for key, parts in {
    "Jaw": ["mouth-open"],
    "Fear": ["mouth-depression"],
    "Blink": ["eye-left-closure", "eye-right-closure"],
    "Wide": ["eye-left-opened-up", "eye-right-opened-up"],
    "Brow": ["eyebrows-left-inner-up", "eyebrows-right-inner-up"],
}.items():
    shape = obj.shape_key_add(name=key)
    delta = sculpt((v + sum(target(part) for part in parts))[:n]) - sculpt(v[:n])
    for i in np.where(np.abs(delta).sum(axis=1) > 0)[0]:
        shape.data[i].co = xyz(body[i] + delta[i])
bpy.context.view_layer.objects.active = obj
# Smooth the garment boundaries while retaining independent shape keys.
for i, r in enumerate(regions):
    if len(r) < 2:
        continue
    x, y, z = body[i]
    y2 = y
    if y > 1.4:
        y2 = 1.475 - 0.048 * np.clip((z - 0.01) / 0.08, 0, 1)
    elif y > 1.2:
        y2 = 1.28 + 0.35 * (abs(x) - 0.3)
    elif y > 0.8:
        y2 = 0.948 + 0.006 * np.sin(x * 22)
    else:
        y2 = 0.117
    for shape in mesh.shape_keys.key_blocks:
        shape.data[i].co.z += 0.78 * (y2 - y)
mod.show_viewport = False
sub = obj.modifiers.new("Surface", "SUBSURF")
sub.levels = 1
deps = bpy.context.evaluated_depsgraph_get()
bpy.context.view_layer.update()
smooth = bpy.data.meshes.new_from_object(
    obj.evaluated_get(deps), preserve_all_data_layers=True, depsgraph=deps
)
keys = {}
for key in list(mesh.shape_keys.key_blocks)[1:]:
    key.value = 1
    bpy.context.view_layer.update()
    tmp = obj.evaluated_get(deps).data
    a = np.empty(len(tmp.vertices) * 3, dtype=np.float32)
    tmp.vertices.foreach_get("co", a)
    keys[key.name] = a
    key.value = 0
obj.modifiers.remove(sub)
mod.show_viewport = True
obj.data = smooth
obj.shape_key_add(name="Basis")
for key, a in keys.items():
    obj.shape_key_add(name=key).data.foreach_set("co", a)
bpy.ops.wm.save_as_mainfile(filepath=str(out / "Noah.blend"))
bpy.ops.export_scene.gltf(
    filepath=str(out / "Noah.glb"),
    export_animations=False,
    export_vertex_color="ACTIVE",
    export_all_vertex_colors=True,
    export_morph_normal=True,
)
