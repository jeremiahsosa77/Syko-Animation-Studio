"""Bundle the working show and a smaller review set. Run from project root."""

import re
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED, ZIP_STORED
from check import reviews, demo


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
            "renders/comet/sheet.jpg",
        ]
    }
    for folder in ("full04", "opening04", "product04"):
        for name in ("film.mp4", "contact.jpg"):
            shared.add(Path("renders") / folder / name)
    pack(
        "REVIEW.zip",
        shared
        | png("full04", [0, 150, 300, 390, 540, 659, 780, 899])
        | png("product04", [135, 385]),
    )
    project = (
        shared
        | three_files()
        | png("full04", reviews)
        | png("product04", demo)
        | png("opening04", [0, 45, 89])
    )
    project.update(
        Path(f)
        for f in [
            "film.js",
            "index.html",
            "package.json",
            "package-lock.json",
            ".gitignore",
            ".agents/skills/lunar-animation/SKILL.md",
        ]
    )
    for folder, pattern in [
        ("tools", "*.py"),
        ("src", "*.js"),
        ("assets", "**/*"),
        ("v02", "*"),
        ("renders/full04", "*.jpg"),
    ]:
        project.update(
            p
            for p in Path(folder).glob(pattern)
            if p.is_file() and p.suffix != ".blend1"
        )
    pack("Lunar-Madness-v04.zip", project)
