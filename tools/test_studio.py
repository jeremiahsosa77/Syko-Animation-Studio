"""Small synthetic studio smoke tests and read-only Lunar regression."""

import json
from pathlib import Path
import tempfile
import unittest
import studio as st
from studio import np, sf


class Foundation(unittest.TestCase):
    def test_lunar(self):
        from sequence import cuts, data
        from check import decoded, check_audio

        self.assertEqual(data["frames"], 900)
        self.assertEqual((cuts[0], cuts[-1]), (0, 900))
        for line in Path("assets/SHA256SUMS").read_text().splitlines():
            sha, name = line.split(maxsplit=1)
            self.assertEqual(st.digest(Path("assets") / name), sha, name)
        final = Path("renders/full10/Lunar-Madness-v10.mp4")
        if final.exists():
            decoded(final, 900)
            check_audio(final, "mix", 900)

    def test_bad_intervals(self):
        for start, end in [(1, 5), (0, 4), (0, 6), (0, 5.0)]:
            with self.assertRaises(ValueError):
                st.intervals([dict(start=start, end=end)], 5, True)

    def test_pipeline(self):
        for fps in (25, 30):
            with self.subTest(fps=fps):
                self.pipeline(fps)

    def pipeline(self, fps):
        with tempfile.TemporaryDirectory(dir="projects") as tmp:
            root = Path(tmp).resolve().relative_to(Path.cwd())

            def save(name, data):
                f = root / name
                f.parent.mkdir(parents=True, exist_ok=True)
                f.write_text(json.dumps(data))

            config = dict(
                title="Test",
                stage="approved",
                frames=15,
                fps=fps,
                width=360,
                height=640,
            )
            save("project.json", config)
            save("timeline.json", [dict(id="test", start=0, end=15)])
            save("captions/events.json", [dict(text="QA", start=2, end=11)])
            save("licenses.json", {})
            st.Project(root, audition_only=True)
            with self.assertRaisesRegex(ValueError, "Missing"):
                st.Project(root)
            (root / "scenes").mkdir()
            (root / "scenes/test.js").write_text("""
            import {Color} from "three"
            export function create({canvas}) {
              if (!new Color().isColor) throw Error("Missing Three.js")
              const c = canvas.getContext('2d')
              return {draw(i) {
                c.fillStyle = 'rgb('+ (40+i) +',80,120)'
                c.fillRect(0,0,canvas.width,canvas.height)
              }}
            }""")
            (root / "audio/stems").mkdir(parents=True)
            licenses = {}
            for stem in st.STEMS:
                name = "audio/stems/" + stem + ".wav"
                samples = np.zeros((15 * 48000 // fps, 2))
                if stem == "effects":
                    samples[:, 0] = samples[:, 1] = 0.1 * np.sin(
                        np.arange(len(samples)) ** 2 * 0.00001
                    )
                sf.write(root / name, samples, 48000)
                licenses[name] = dict(
                    source="test",
                    license="original",
                    credit="unit test",
                    approved=True,
                    sha256=st.digest(root / name),
                )
            save("licenses.json", {})
            with self.assertRaisesRegex(ValueError, "rights"):
                st.Project(root)
            save("licenses.json", licenses)
            p = st.Project(root)
            paths = st.render(p, range(15), p.size, False)
            st.sheet(paths, 0, root / "sheet.jpg")
            st.deliver(p, root)
            save("captions/events.json", [dict(text="OK", start=1, end=5)])
            self.assertEqual(
                paths, [path for _, _, path in st.Project(root).cache(p.size)]
            )
            revision = root / "revision"
            revision.mkdir()
            from unittest.mock import patch

            with patch.object(
                st, "encode", side_effect=AssertionError("Unnecessary encode")
            ):
                st.deliver(st.Project(root), revision)
            code = root / "scenes/test.js"
            original = code.read_bytes()
            code.write_bytes(original + b" ")
            self.assertNotEqual(paths[0], next(p.cache(p.size))[2])
            code.write_bytes(original)
            paths[1].write_bytes(b"bad")
            self.assertFalse(st.valid(paths[1], p.size))
            with self.assertRaisesRegex(ValueError, "incompatible"):
                st.deliver(p, root)
            code.write_bytes(
                original.replace(b"40+i", b"40+(this.counter=(this.counter||0)+1)")
            )
            with self.assertRaisesRegex(ValueError, "Repeat mismatch"):
                st.render(p, range(3), p.size, False)
            self.assertFalse(st.valid(next(p.cache(p.size))[2], p.size))
            config.update(frames=fps * 30 + 1)
            save("project.json", config)
            with self.assertRaises(ValueError):
                st.Project(root)


if __name__ == "__main__":
    unittest.main()
