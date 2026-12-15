# Lunar Madness V0.7 audio register

Checked 15 December 2026. The voices are local synthetic performances. There are no celebrity recordings, cloned reference voices, sampled songs or third-party music loops in this mix. No script or recording was sent to a speech service.

## Synthesis inputs

The [Kokoro-82M model card](https://huggingface.co/hexgrad/Kokoro-82M) lists Apache 2.0 for the weights and describes production use. The [voice list](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md) identifies the male presets used for casting and dialogue. The [ONNX weights](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/tree/main/onnx) and [corresponding voice repository](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/tree/main/voices) also carry Apache 2.0. I found no separate noncommercial condition on the eight preset files.

| Input | Use | Published terms |
| --- | --- | --- |
| [Full-precision v1 ONNX graph](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/blob/main/onnx/model.onnx) and [tokenizer](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/blob/main/tokenizer.json) | Local inference with predicted timing exposed in memory | Apache 2.0 |
| [am_puck](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/blob/main/voices/am_puck.bin) | Auditions and archival hooks | Apache 2.0 |
| [am_fenrir](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/blob/main/voices/am_fenrir.bin) | Auditions and archival hooks | Apache 2.0 |
| [am_echo](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/blob/main/voices/am_echo.bin) | Arc 59% | Apache 2.0 |
| [am_michael](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/blob/main/voices/am_michael.bin) | Arc 41% and auditions | Apache 2.0 |
| [am_eric](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/blob/main/voices/am_eric.bin) | Orbit audition | Apache 2.0 |
| [am_liam](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/blob/main/voices/am_liam.bin) | Quick and Beam auditions | Apache 2.0 |
| [bm_george](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/blob/main/voices/bm_george.bin) | Grim 74% | Apache 2.0 |
| [bm_fable](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/blob/main/voices/bm_fable.bin) | Grim 26% | Apache 2.0 |

[Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0) permits commercial use and adaptation subject to its terms. The ZIPs contain the rendered performances and generation code. They exclude the model, voice binaries, tokenizer and third-party programs. If redistributing the model or derivatives separately, follow section 4, including providing the license, retaining relevant notices, noting modifications and carrying applicable NOTICE material. The generator pins revision 1939ad2a8e416c0acfeecc08a694d14ef25f2231 with SHA-256s in tools/models.py.

The model card lists Koniwa tnc and SIWIS in its training-data credits. See the [upstream data acknowledgments](https://huggingface.co/hexgrad/Kokoro-82M#creative-commons-attribution). No training clips are bundled. This review covers the published model and voice repository licenses. It does not independently establish training provenance, individual publicity rights, exclusivity, endorsement, or clearance for a particular ad. Follow the campaign's synthetic-media and sponsorship rules.

## Auditions and reference audio

The [Roblox rant guide](https://ovideo.io/resources/how-to-make-roblox-rant-videos) and [short-form narrator guide](https://ovideo.io/resources/best-ai-voice-for-tiktok-and-shorts) describe Adam as a common tutorial reference and Liam as a faster social delivery. These are vendor observations with no verified market ranking. Casting used cadence and short answers as direction. All five auditions in audio/casting use the local presets above. No ElevenLabs audio, voice transfer, hosted TTS or celebrity voice was used. The profile names in tools/casting.py are local labels. The Kokoro preset am_liam comes from the Apache-licensed repository.

The supplied Faahhh-sound.mp4 contains four effects over 8.311 seconds. SHA-256 afbbb661072c2036be88c697eb1f0ff50d52bd7045ca4e8f5174d14fb7b810c9. The clip, metadata and source search yielded no verifiable grant covering commercial synchronization. Treat it as uncleared. It served only as an editorial reference for attack, pitch and echo. Neither the file nor any recording extracted from it is in either delivery. The V0.7 mix uses two CC0 recordings detailed below.

## V0.7 human vocal effects

- [Scream 2 by ihitokage](https://freesound.org/people/ihitokage/sounds/656065/) · [HQ preview](https://cdn.freesound.org/previews/656/656065_1675920-hq.mp3) · assets/656065.mp3. Trimmed onset, gain, pitch contour and short reflections. Used in A, B and C.
- [Male Scream by Guy110](https://freesound.org/people/Guy110/sounds/353189/) · [HQ preview](https://cdn.freesound.org/previews/353/353189_6157395-hq.mp3) · assets/353189.mp3. Short answer in C and both final masters.
- Both authors list [CC0](https://creativecommons.org/publicdomain/zero/1.0/), which permits commercial edits and reuse without mandatory attribution. Preserve these voluntary credits. This covers published copyright terms, with no independent performer releases verified. The opening consonant uses the existing Kokoro “Finally” take. No sample from the supplied montage is used.

## Production tracks

| Files | Source and permissions |
| --- | --- |
| audio/lines/*.wav and audio/stems/dialogue.wav | Script supplied for this campaign. Blended Kokoro outputs with custom phonetics, delivery, editing and processing. |
| audio/stems/effects.wav | CC0 vocals above and seeded synthesis in tools/sound.py. Sweeps, impact transients, resonators, servos, hinges, footsteps, radio taps, scratch, shrink, pottery, knocks and edited crowd shout. |
| audio/stems/ambience.wav | Original synthesized space and room tones. |
| audio/stems/music.wav | Original composed chord progression, plucked phrase and abrupt music stop synthesized for this episode. |
| audio/mix.wav and audio/H01.wav through H06.wav | Derived from the above production tracks. No separate third-party recording or song license was used. |

[ONNX Runtime](https://github.com/microsoft/onnxruntime), [ONNX](https://github.com/onnx/onnx), [SciPy](https://scipy.org/), [SoundFile](https://github.com/bastibe/python-soundfile), [FFmpeg](https://ffmpeg.org/) and optional [eSpeak NG](https://github.com/espeak-ng/espeak-ng) via [espeakng-loader](https://pypi.org/project/espeakng-loader/) run locally. eSpeak supplies draft pronunciation symbols only when no manual phonemes are provided. All final lines use manual phonemes. Install dependencies separately. Retain the visual credits in [ASSET_LICENSES.md](ASSET_LICENSES.md).

Suggested production credit when appropriate — Synthetic performances generated locally with Kokoro-82M. Original music and edited effects created for Lunar Madness.
