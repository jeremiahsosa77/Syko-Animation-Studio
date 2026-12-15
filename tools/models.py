"""Fetch just the pinned Kokoro v1 weights for local synthesis."""

from pathlib import Path
import urllib.request, hashlib, shutil

root = Path(".production/kokoro")
repo = "https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/1939ad2a8e416c0acfeecc08a694d14ef25f2231/"
files = {
    "tokenizer.json": "77a02c8e164413299b4b4c403b14f8e0e1c1b727db4d46a09d6327b861060a34",
    "voices/am_puck.bin": "fcf73c989033e9233e0b98713eca600c8c74dcc1614b37009d5450ff4a2274a0",
    "voices/am_fenrir.bin": "c27989f741f7ee34d273a39d8a595cc0837d35f5ced9a29b7cc162614616df43",
    "voices/bm_george.bin": "c4b235a4c1f2cd3b939fed08b899ce9385638b763f7b73a59616c4fc9bd6c9bc",
    "voices/bm_fable.bin": "f889083196807b4adb15e9204252165f503b8d33d3982e681c52443c49d798f1",
    "onnx/model.onnx": "8fbea51ea711f2af382e88c833d9e288c6dc82ce5e98421ea61c058ce21a34cb",
}


def digest(p):
    with p.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()


if __name__ == "__main__":
    root.mkdir(parents=True, exist_ok=True)
    for k, v in files.items():
        p = root / Path(k).name
        if p.exists() and (not v or digest(p) == v):
            continue
        print("Fetching", k, flush=True)
        temp = p.with_suffix(".part")
        with urllib.request.urlopen(repo + k, timeout=90) as r, temp.open("wb") as f:
            shutil.copyfileobj(r, f)
        print(digest(temp), flush=True)
        if v and digest(temp) != v:
            raise ValueError(k)
        temp.replace(p)
