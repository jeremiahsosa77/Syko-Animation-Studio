from edit import *
import gzip

src = prev.parent / "a-text-from-tomorrow/.cache"


def target(name):
    v = np.zeros_like(verts, dtype=float)
    for line in gzip.open(work / (name + ".target.gz"), "rt"):
        if line.startswith("#") or not line.strip():
            continue
        i, *d = line.split()
        v[int(i)] = list(map(float, d))
    return v / 10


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
n = max(map(max, groups["body"])) + 1
v = (
    np.array(verts) / 10
    + 0.60 * target("caucasian-female-young")
    + 0.40 * target("caucasian-female-old")
)
v[:, 1] -= v[:n, 1].min()


def center(g):
    return v[np.unique(np.array(groups[g]))].mean(0)


def point(k):
    return (
        center(k["cube_name"])
        if k["strategy"] == "CUBE"
        else v[k["vertex_indices"]].mean(0)
    )


bones = st.read(src / "rig.mixamo.json")["bones"]
weights = st.read(src / "weights.mixamo.json")["weights"]
heads = {k.split(":")[1]: point(rec["head"]) for k, rec in bones.items()}
for k in ["Head", "Neck", "LeftHand", "LeftArm", "LeftForeArm", "Hips"]:
    print(k, heads[k])
for g in groups:
    if "eye" in g or "mouth" in g:
        print(g, center(g))
print(v[:n].max(0), n)
print(list(weights.items())[0][1][:2])

# Build a dressed skinned study for the two upper-body framings.
ids = list(heads)
vs = [[] for i in range(n)]
for key, items in weights.items():
    for i, a in items:
        if i < n:
            vs[i].append((a, ids.index(key.split(":")[1])))
uv = np.array([(sorted(s, reverse=True) + [(0.0, 0)] * 4)[:4] for s in vs])
wts = uv[:, :, 0]
wts /= wts.sum(1)[:, None]
v = v[:n]
x, y, z = v.T
a = abs(x)
cloth = (
    y < 1.35 - 0.075 * np.exp(-((x / 0.09) ** 2)) * np.clip((z - 0.04) * 15, 0, 1)
) & ((a < 0.387) | (y < 0.79))
lips = (abs(y - 1.432) < 0.006) & (z > 0.129) & (a < 0.021)
hair = (y > 1.53 - 0.19 * np.clip((0.115 - z) * 9, 0, 1)) & (y > 1.392) & (z < 0.132)
color = np.select(
    [hair[:, None], lips[:, None], (cloth & (y < 0.776))[:, None], cloth[:, None]],
    [
        [0.023, 0.013, 0.012],
        [0.31, 0.052, 0.045],
        [0.026, 0.026, 0.042],
        [0.37, 0.047, 0.046],
    ],
    default=[0.59, 0.278, 0.163],
)
color[cloth] *= (
    0.82 + 0.1 * np.sin(94 * y[cloth] + z[cloth] * 22) + 0.072 * np.sin(x[cloth] * 230)
)[:, None]
v[:, 2] += cloth * (0.008 + np.sin(y * 79 + x * 7) * 0.0035) * np.sign(z - 0.037)
v[:, 0] += cloth * (0.007 + np.sin(y * 42 + z * 11) * 0.002) * np.sign(x)
# Continuous sweater front eases from the sternum into a looser waist.
face = (y > 0.8) & (y < 1.28) & (a < 0.18) & (z > 0.047)
v[face, 2] = np.maximum(
    v[face, 2],
    0.171
    - 0.053 * (a[face] / 0.18) ** 2
    - 0.06 * np.clip((y[face] - 1.17) / 0.11, 0, 1)
    - 0.03 * np.clip((1 - y[face]) / 0.2, 0, 1)
    + 0.002 * np.sin(y[face] * 94),
)
quads = np.array(groups["body"])
q = quads[:, [0, 1, 2, 2, 3, 0]].flatten()
data = np.hstack([v, color, uv[:, :, 1], wts])
assert np.all(np.isfinite(data))
(p / "assets/Mother.bin").write_bytes(
    data.astype("<f4").tobytes() + q.astype("<u2").tobytes()
)
root = [
    list(map(float, l.split()[1:]))
    for l in (work / "07_01.amc").read_text().splitlines()
    if l.startswith("root ")
]
walk = np.array(root)[60:188:4, :]
from scipy.signal import detrend

motion = detrend(walk, axis=0)
motion[:, 2] = np.linspace(0, 1, len(walk), endpoint=False) + motion[:, 2] * 0.025
motion[:, 0] *= 0.036
motion[:, 1] *= 0.031
motion[:, 3:] *= 0.0021
(p / "shared/anatomy.js").write_text(
    "export const N="
    + str(n)
    + ", bones="
    + json.dumps(
        [
            [key, (b.get("parent") or "").split(":")[-1], heads[key].tolist()]
            for key, b in zip(ids, bones.values())
        ]
    )
    + ",walk="
    + json.dumps(motion.round(5).tolist())
    + ";\n"
)
lic = st.read(p / "licenses.json")
lic["assets/Mother.bin"] = dict(
    source="https://github.com/makehumancommunity/mpfb2/tree/232321450cb8f1090efb30dd70465c6749dc94d6/src/mpfb/data",
    credit="MakeHuman Community and Syko",
    license="CC0 source, original wardrobe and rig adaptation",
    approved=False,
    sha256=st.digest(p / "assets/Mother.bin"),
)
(p / "licenses.json").write_text(json.dumps(lic, indent=2))
scenes = st.read(p / "timeline.json")
for s in scenes:
    if s["id"] in ("S12", "S13") and "assets/Mother.bin" not in s["assets"]:
        s["assets"].append("assets/Mother.bin")
(p / "timeline.json").write_text(json.dumps(scenes, indent=2))
print([heads[x].round(3) for x in ids if "RightHandIndex" in x])
