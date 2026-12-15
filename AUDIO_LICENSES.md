# Lunar Madness V0.5 audio register

Checked 15 December 2026. The voices are local synthetic performances. There are no celebrity recordings, cloned reference voices, production-library effects, sampled songs or third-party music loops in this mix. No script or recording was sent to a speech service.

## Synthesis inputs

The [Kokoro-82M model card](https://huggingface.co/hexgrad/Kokoro-82M) lists Apache 2.0 for the weights and describes production use. The [voice list](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md) identifies the four male presets. The [ONNX weights](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/tree/main/onnx) and [corresponding voice repository](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/tree/main/voices) also carry Apache 2.0. I found no separate noncommercial condition on the four preset files.

| Input | Use | Published terms |
| --- | --- | --- |
| [Full-precision v1 ONNX graph](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/blob/main/onnx/model.onnx) and [tokenizer](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/blob/main/tokenizer.json) | Local inference with predicted timing exposed in memory | Apache 2.0 |
| [am_puck](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/blob/main/voices/am_puck.bin) | Astronaut 68% | Apache 2.0 |
| [am_fenrir](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/blob/main/voices/am_fenrir.bin) | Astronaut 32% | Apache 2.0 |
| [bm_george](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/blob/main/voices/bm_george.bin) | Grim 74% | Apache 2.0 |
| [bm_fable](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/blob/main/voices/bm_fable.bin) | Grim 26% | Apache 2.0 |

[Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0) permits commercial use and adaptation subject to its terms. The ZIPs contain the rendered performances and generation code. They exclude the model, voice binaries, tokenizer and third-party programs. If redistributing the model or derivatives separately, follow section 4, including providing the license, retaining relevant notices, noting modifications and carrying applicable NOTICE material. The generator pins revision 1939ad2a8e416c0acfeecc08a694d14ef25f2231 with SHA-256s in tools/models.py.

The model card lists Koniwa tnc and SIWIS in its training-data credits. See the [upstream data acknowledgments](https://huggingface.co/hexgrad/Kokoro-82M#creative-commons-attribution). No training clips are bundled. This review covers the published model and voice repository licenses. It does not independently establish training provenance, individual publicity rights, exclusivity, endorsement, or clearance for a particular ad. Follow the campaign's synthetic-media and sponsorship rules.

## Production tracks

| Files | Source and permissions |
| --- | --- |
| audio/lines/*.wav and audio/stems/dialogue.wav | Script supplied for this campaign. Blended Kokoro outputs with custom phonetics, delivery, editing and processing. |
| audio/stems/effects.wav | Original seeded synthesis in tools/sound.py. Sweeps, impact transients, resonators, servos, hinges, footsteps, radio taps, scratch, shrink, pottery, knocks and doorbell. |
| audio/stems/ambience.wav | Original synthesized space and room tones. |
| audio/stems/music.wav | Original composed chord progression, plucked phrase and ending chord synthesized for this episode. |
| audio/mix.wav and audio/H01.wav through H05.wav | Derived from the above production tracks. No separate third-party recording or song license was used. |

[ONNX Runtime](https://github.com/microsoft/onnxruntime), [ONNX](https://github.com/onnx/onnx), [SciPy](https://scipy.org/), [SoundFile](https://github.com/bastibe/python-soundfile), [FFmpeg](https://ffmpeg.org/) and optional [eSpeak NG](https://github.com/espeak-ng/espeak-ng) via [espeakng-loader](https://pypi.org/project/espeakng-loader/) run locally. eSpeak supplies draft pronunciation symbols only when no manual phonemes are provided. All final lines use manual phonemes. Install dependencies separately. Retain the visual credits in [ASSET_LICENSES.md](ASSET_LICENSES.md).

Suggested production credit when appropriate — Synthetic performances generated locally with Kokoro-82M. Original music and effects created for Lunar Madness.
