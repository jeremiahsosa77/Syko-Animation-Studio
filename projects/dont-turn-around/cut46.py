"""From the studio root. Render only changed ranges and mux independently."""

from proof import root, out as exports, st, Frames, grid
import sys

out = exports / "phase46"
out.mkdir(exist_ok=True)
size = (540, 960)
p = st.Project(root)
assert p.frames == 510 and p.size == size and p.fps == 30
alternate = st.Project(root)
for shot in alternate.scenes:
    if shot["start"] >= 300:
        shot["tilt"] = True


def sample(keys, project=p, name="checks.jpg", w=270):
    grid(
        st.render(project, Frames(keys), size, False),
        keys,
        w,
        min(4, len(keys)),
        out / name,
    )


def picture():
    # Phase 4.5 used this cache for Opening B. Reuse the unchanged phone insert
    # only if independent boundary and interior renders match it byte for byte.
    cache = (
        root
        / ".cache"
        / "04e2cec93fd2a7f1e0a39e98484163a1ebbc86d56b57fdf746adef2999ef87d1"
    )
    old = [cache / f"{i:04}.png" for i in range(21, 78)]
    keys = [21, 40, 59, 60, 77]
    use = all(st.valid(f, size) for f in old) and all(
        st.digest(path) == st.digest(old[i - 21])
        for i, path in zip(keys, st.render(p, Frames(keys), size, False))
    )
    print("Hook B insert reuse", use, flush=True)
    paths = st.render(p, range(21), size, False)
    paths += old if use else st.render(p, range(21, 78), size, False)
    for a, b in [(78, 120), (120, 210), (210, 300), (300, 420), (420, 510)]:
        print(a, b, flush=True)
        paths += st.render(p, range(a, b), size, False)
    assert len(paths) == 510
    if not (out / "Silent.mp4").exists():
        st.encode(paths, 30, out / "Silent.mp4")
    print("Tilt comparison", flush=True)
    # The tilt only changes pixels during frames 321-489.
    tilt = (
        paths[300:321]
        + st.render(alternate, range(321, 490), size, False)
        + paths[490:]
    )
    if not (out / "Tilt-silent.mp4").exists():
        st.encode(tilt, 30, out / "Tilt-silent.mp4")


if __name__ == "__main__":
    mode = sys.argv[1]
    if mode == "sample":
        sample(list(map(int, sys.argv[2:])))
    elif mode == "picture":
        picture()
    elif mode == "look":
        sample([320, 355, 388, 403, 425, 441, 473, 488], w=342)
        sample([355, 389, 414, 441], alternate, "tilt.jpg", 300)

    elif mode == "sound":
        if (out / "Dont-Turn-Around.mp4").exists():
            raise SystemExit("Choose a fresh take directory before remixing.")
        sys.path.insert(0, str(root.resolve()))
        from sound import scene

        x = scene("Review", 510, 4601, take=out)
        print(abs(x).max(), x.std())
        assert abs(x).max() < 0.96
        st.sf.write(out / "Mix.wav", x, 48000, subtype="PCM_24")
    elif mode == "mux":
        for src, name, start in [
            ("Silent", "Dont-Turn-Around", 0),
            ("Tilt-silent", "Tilt", 10),
        ]:
            st.media(
                "-i",
                out / (src + ".mp4"),
                "-ss",
                str(start),
                "-i",
                out / "Mix.wav",
                "-map",
                "0:v",
                "-map",
                "1:a",
                "-c:v",
                "copy",
                "-c:a",
                "aac",
                "-b:a",
                "224k",
                "-movflags",
                "+faststart",
                out / (name + ".mp4"),
            )
