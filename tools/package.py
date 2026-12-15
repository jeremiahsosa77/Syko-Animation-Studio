"""Bundle the working show and a smaller review set. Run from project root."""

import re
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED, ZIP_STORED
from sequence import reviews, hooks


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
        Path(f)
        for f in [
            "README.txt",
            "PROGRESS.md",
            "ASSET_LICENSES.md",
            "AUDIO_LICENSES.md",
            "renders/comet05/sheet.jpg",
            "renders/hooks.jpg",
            "renders/full05/contact.jpg",
            "renders/full05/encoded.jpg",
            "renders/full05/Lunar-Madness-v05.mp4",
            "audio/transcript.srt",
            "audio/transcript.json",
            "audio/timeline.json",
        ]
    }
    for id in hooks:
        shared.add(Path("renders") / id / (id + ".mp4"))
        for ext in [".srt", ".json"]:
            shared.add(Path("audio") / (id + ext))
    pack("REVIEW.zip", shared)
    project = shared | three_files() | png("full05", reviews)
    project.update(
        Path(f)
        for f in [
            "film.js",
            "index.html",
            "package.json",
            "package-lock.json",
            "requirements.txt",
            ".gitignore",
            ".agents/skills/lunar-animation/SKILL.md",
            "renders/full05/film.mp4",
        ]
    )
    for id in hooks:
        project.add(Path("renders") / id / "film.mp4")
        project.update(png(id, [0, 21, 40, 57, 74, 89]))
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
    pack("Lunar-Madness-v05.zip", project)
