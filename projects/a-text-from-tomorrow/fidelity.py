from pathlib import Path
import sys, base64, time, json

sys.path.insert(0, "tools")

from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright

root = Path("projects/a-text-from-tomorrow")
out = root / "exports/fidelity"
bench = root / ".cache/bench"
names = "Portrait Confused Frightened Relieved Body Presence Profile Eyes Reveal Apartment Arm".split()


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def run(ids, mode):
    out.mkdir(exist_ok=True, parents=True)
    bench.mkdir(exist_ok=True, parents=True)
    with (
        ThreadingHTTPServer(("127.0.0.1", 0), Quiet) as server,
        sync_playwright() as pw,
    ):
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(channel="chrome", args=["--enable-gpu"])
        page = browser.new_page()
        page.on("pageerror", lambda e: print("error", e))
        page.on("console", lambda m: print(m.text[:300]) if m.type == "error" else None)
        page.goto(f"http://127.0.0.1:{server.server_port}/tools/stage.html")
        prev = None
        results = {}
        for i in ids:
            size = (
                ([1440, 810] if i == 9 else [720, 1080])
                if mode != "draft"
                else ([960, 540] if i == 9 else [420, 640])
            )
            if size != prev:
                t = time.perf_counter()
                page.evaluate(
                    "o=>window.loadScene(o)",
                    dict(
                        base="/" + root.as_posix() + "/",
                        scene=dict(id="fidelity", start=0, end=11, mode=mode),
                        fps=30,
                        size=size,
                        look={},
                    ),
                )
                print(
                    "load",
                    time.perf_counter() - t,
                    page.evaluate("bench.gpu"),
                    flush=True,
                )
                prev = size

            def frame(index):
                start = time.perf_counter()
                data = base64.b64decode(page.evaluate("i=>film.renderFrame(i)", index))
                return data, round(time.perf_counter() - start, 3)

            data, t = frame(i)
            name = names[i] + ("Plate" if mode == "plates" else "")
            dest = (bench if mode in ("draft", "check", "plates") else out) / (
                name + ".png"
            )
            dest.write_bytes(data)
            print(name, t, flush=True)
            results[name] = {"seconds": t, "size": size}
            if mode in ("compare", "check") and i in [0, 8]:
                repeats = [frame(i) for _ in range(3)]
                results[name]["warm"] = [s for _, s in repeats]
                results[name]["identical"] = all(d == data for d, _ in repeats)
                assert results[name]["identical"], name
                if mode == "check":
                    assert (out / (name + ".png")).read_bytes() == data, name
                    print(
                        page.evaluate("""()=>{
       const rigs={}
       bench.world.traverseVisible(o=>{
         if(!o.isSkinnedMesh)return
         const bones=o.skeleton.bones
         const fingers=bones.filter(b=>/Hand(Index|Middle|Ring|Pinky|Thumb)[123]$/.test(b.name))
         if(o.name==='Skin'&&(bones.length!==52||fingers.length!==30||o.morphTargetInfluences.length!==5))throw Error(o.name)
         if(!o.skeleton.boneMatrices.every(Number.isFinite))throw Error('Invalid bone')
         rigs[o.name]=[bones.length,fingers.length]
       })
       return rigs
     }""")
                    )
                    continue
                page.evaluate(
                    "async ()=>await (await import('/projects/a-text-from-tomorrow/shared/snapshot.js')).snapshot(bench)"
                )
                with (bench / (name + ".glb")).open("wb") as fp:
                    for j in range(page.evaluate("window.parts.length")):
                        fp.write(
                            base64.b64decode(page.evaluate("j=>window.parts[j]", j))
                        )
                (bench / (name + ".json")).write_text(
                    json.dumps(page.evaluate("window.meta"))
                )
        if mode == "compare":
            (bench / "timings.json").write_text(json.dumps(results, indent=2))
        browser.close()
        server.shutdown()


if __name__ == "__main__":
    run(list(map(int, sys.argv[2:])), sys.argv[1])
