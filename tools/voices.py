"""Direct Kokoro inference. Expose the existing per-token duration tensor for caption cues."""

import json
import sys
from pathlib import Path

sys.path.insert(0, ".production")
from models import root
import numpy as np
import onnx
import onnxruntime as ort
import soundfile as sf
from scipy import signal

dest = Path("audio/lines")


def lunar_config():
    return json.loads(Path("audio/timeline.json").read_text(encoding="utf8"))


config = lunar_config() if __name__ == "__main__" else {}
vocab = json.loads((root / "tokenizer.json").read_text(encoding="utf8"))["model"][
    "vocab"
]


def session():
    model = onnx.load(root / "model.onnx")
    node = next(n for n in model.graph.node if n.output[0] == "/encoder/Clip_output_0")
    model.graph.output.append(
        onnx.helper.make_tensor_value_info(
            node.output[0], onnx.TensorProto.FLOAT, [1, None]
        )
    )
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = 5
    return ort.InferenceSession(
        model.SerializeToString(), opts, providers=["CPUExecutionProvider"]
    )


def generate(engine, line, commit=True, profiles=None):
    name = line["id"]
    voice = ((config or lunar_config())["voices"] if profiles is None else profiles)[
        line["speaker"]
    ]
    from english import phones as pronounce

    phones = line.get("phones") or pronounce(line, legacy=profiles is None)
    if not 0 < len(phones) <= 510:
        raise ValueError(f"Split {name} into shorter clauses")
    if any(p not in vocab for p in phones):
        raise ValueError(f"Supply manual phones for {name}: {ascii(phones)}")
    tokens = [vocab[p] for p in phones]
    style = sum(
        np.fromfile(root / (k + ".bin"), np.float32).reshape(-1, 256)[len(tokens) - 1]
        * v
        for k, v in voice["styles"].items()
    )
    wave, d = engine.run(
        None,
        dict(
            input_ids=np.array([[0, *tokens, 0]], np.int64),
            style=style.reshape(1, 256),
            speed=np.array([line["speed"]], np.float32),
        ),
    )
    rate = voice["rate"]
    a = signal.resample_poly(wave.ravel(), 2000, round(rate * 1000))
    dur = d.ravel() * len(a) / d.sum()
    active = np.flatnonzero(abs(a) > 0.006 * max(abs(a)))
    lo = max(0, active[0] - 830)
    hi = min(len(a), active[-1] + 1500)
    a = a[lo:hi]
    if "cut" in line:
        a = a[: round(line["cut"] * 48000)]
    if "lift" in line:
        # A brief rising question contour in the last syllable.
        x = np.arange(len(a))
        delta = np.clip((x / len(a) - 0.47) / 0.43, 0, 1)
        read = np.cumsum(1 + delta**2 * line["lift"])
        dur = np.diff(
            np.interp(np.r_[0, dur.cumsum() - lo], read, x, left=-lo, right=len(x)) + lo
        )
        a = np.interp(read[read < len(x)], x, a)
    if "tail" in line:
        a = a[: round(line["tail"] * 48000)]
    a[:360] *= np.linspace(0, 1, 360)
    a[-1650:] *= np.linspace(1, 0, 1650)
    a *= 0.72 / max(abs(a))

    words = line["text"].split()
    groups = phones.split()
    if "10,000" in words:
        ix = words.index("10,000")
        groups[ix : ix + 2] = [" ".join(groups[ix : ix + 2])]
    assert len(words) == len(groups)
    edges = []
    i = 1
    for word, ph in zip(words, groups):
        start = max(0, round(dur[:i].sum()) - lo)
        last = i + len(ph.rstrip(".,!?"))
        end = min(len(a), round(dur[:last].sum()) - lo)
        edges.append(dict(word=word, start=int(start), end=int(end)))
        i += len(ph) + 1
    edges[0]["start"] = 0
    edges[-1]["end"] = len(a)
    if not commit:
        return a, edges
    if "punch" in line:
        # Replace the end of a sentence with a separately acted take.
        edit = line["punch"]
        split = round(edit["split"] * 48000)
        gap = round(edit["gap"] * 48000)
        num = edit["keep"]
        b, rest = generate(
            engine, dict(line, phones=edit["phones"], text=" ".join(words[num:])), False
        )
        a = a[:split]
        a[-1100:] *= np.linspace(1, 0, 1100)
        a = np.r_[a, np.zeros(gap), b]
        edges = edges[:num]
        edges[-1]["end"] = split
        edges.extend(
            dict(
                word=w["word"],
                start=w["start"] + split + gap,
                end=w["end"] + split + gap,
            )
            for w in rest
        )
    sf.write(dest / (name + ".wav"), a, 48000, "PCM_24")
    print(
        name,
        round(len(a) / 48000, 3),
        "seconds",
        line["frame"] / 30,
        "to",
        round(line["frame"] / 30 + len(a) / 48000, 3),
        [(w["word"], round(w["start"] / 48000, 2)) for w in edges],
        flush=True,
    )
    (dest / (name + ".json")).write_text(
        json.dumps(dict(samples=len(a), words=edges), indent=2)
    )


if __name__ == "__main__":
    dest.mkdir(parents=True, exist_ok=True)
    engine = session()
    for line in config["hooks"] + config["lines"]:
        if (
            len(sys.argv) == 1
            and (line in config["lines"] or line["id"] == config["active"])
        ) or line["id"] in sys.argv[1:]:
            generate(engine, line)
