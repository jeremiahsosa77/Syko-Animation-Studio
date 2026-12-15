"""Bundle the working show and a smaller review set. Run from project root."""

import re
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED, ZIP_STORED
from sequence import reviews


def three_files():
    """Follow the imports in these specific r170 modules and keep their license."""
    three = Path("node_modules/three")
    addons = three / "examples/jsm"
    result = {
        three / "LICENSE",
        three / "package.json",
        three / "build/three.module.js",
    }
    stack = [Path("film.js"), *Path("src").glob("*.js")]
    while stack:
        file = stack.pop()
        source = file.read_text(encoding="utf8")
        for imp in re.findall(r"""from\s+['"]([^'"]+\.js)['"]""", source):
            if imp.startswith("three/addons/"):
                dep = addons / imp[len("three/addons/") :]
            elif file.is_relative_to(three) and imp.startswith("."):
                dep = (file.parent / imp).resolve().relative_to(Path.cwd())
            else:
                continue
            if dep not in result:
                result.add(dep)
                stack.append(dep)
    return result


def pack(target, files):
    for file in files:
        if not file.is_file():
            raise FileNotFoundError(file)
    with ZipFile(target, "w", compresslevel=5) as z:
        for file in sorted(files):
            z.write(
                file,
                file.as_posix(),
                compress_type=ZIP_STORED
                if file.suffix in {".png", ".jpg", ".mp4"}
                else ZIP_DEFLATED,
            )
    with ZipFile(target) as z:
        assert z.testzip() is None
        print(
            target,
            len(z.namelist()),
            "files",
            round(Path(target).stat().st_size / 1e6, 1),
            "MB CRC OK",
        )


def png(folder, frames):
    return {Path("renders") / folder / f"{f:04}.png" for f in frames}


if __name__ == "__main__":
    shared = {
        Path(p)
        for p in [
            "README.txt",
            "renders/portrait07/0045.png",
            "renders/full07/cockpit.mp4",
            "PROGRESS.md",
            "CAMPAIGN_CHECKLIST.md",
            "ASSET_LICENSES.md",
            "AUDIO_LICENSES.md",
            ".agents/skills/lunar-animation/SKILL.md",
            "assets/barlow/OFL.txt",
            "renders/full07/contact.jpg",
            "renders/full07/encoded.jpg",
            "renders/full07/words.jpg",
            "renders/full07/Lunar-Madness-v07.mp4",
            "renders/full07/Lunar-Madness-v07-clean.mp4",
            "audio/transcript.srt",
            "audio/transcript.json",
            "audio/timeline.json",
            "audio/words.srt",
            "audio/captions.json",
            "audio/captions.ass",
            "REVIEW.html",
        ]
    }
    for folder in ["audio/endings", "audio/casting", "audio/stems"]:
        shared.update(Path(folder).glob("*.wav"))
    assert len(list(Path("audio/casting").glob("0*.wav"))) == 5
    assert len(list(Path("audio/stems").glob("*.wav"))) == 4
    pack("REVIEW.zip", shared)
    project = shared | three_files() | png("full07", reviews)
    project.update(
        Path(p)
        for p in [
            "film.js",
            "index.html",
            "package.json",
            "package-lock.json",
            "requirements.txt",
            ".gitignore",
            "renders/full07/film.mp4",
        ]
    )
    for folder, pattern in [
        ("tools", "*.py"),
        ("src", "*.js"),
        ("audio", "**/*"),
        ("assets", "**/*"),
        ("v02", "*"),
    ]:
        project.update(
            p
            for p in Path(folder).glob(pattern)
            if p.is_file() and p.suffix != ".blend1"
        )
    pack("Lunar-Madness-v07.zip", project)
