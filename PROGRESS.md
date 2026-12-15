# Lunar Madness V0.5 · 15 December 2026

[Full episode](renders/full05/Lunar-Madness-v05.mp4) · [Cut review](renders/full05/contact.jpg) · [Hook comparison](renders/hooks.jpg) · [Transcript](audio/transcript.srt)

**Publication blocker — recognizable character.** The default astronaut and Grim are original characters. The optional Comet design is also original. Confirm whether these qualify under the current Clip Farm × BOXABL brief or obtain an approved campaign character and permission to use it. No submission, posting or celebrity endorsement has occurred.

## What changed

Checkpoint 5ed51df preserves V0.4 in local Git. The workspace retains Lunar-Madness-v04.zip, prior renders and REVIEW-v04.zip. Compared source and asset files to the V0.4 package, decoded its 900 frames and reviewed the stills and film contact sheets. The old delivery took four seconds while the close reaction on the couch passed in about 1.6 seconds. The edit now spends 2.6 seconds on delivery and holds Grim on the couch for about 2.73 seconds before cutting outside the window.

The director maps new frame numbers to existing choreography. The EVA and Freighter Blender files, GLBs, guardian meshes, rocks, textures, shared HDR lighting, grading and 4-sample rendering remain in place. Updated the white finish, glazing at grazing angles, edge seals, roof flashing, foundation channel and step nosings. Compared the Casita against the [Studio gallery](https://www.boxabl.com/learn-more/casita-studio), [elevations](https://gcdn.boxabl.com/documents/technical/plan-sets/BXB-000009%20Presentation%20Set.pdf) and [assembly manual](https://gcdn.boxabl.com/documents/technical/plan-sets/BXB-000009%20Install%20Manual.pdf). The nominal square footprint and deck, long wall, end walls and roof sequence remain.

## Cast for future episodes

- **Grim** has layered horns, purple eyes, a stone shell and a star mug. He speaks like an ancient being delivering a solemn prophecy about lumbar support. He values domestic comforts above cosmic power. Keep him harmless. Play his complaints straight, with stillness before a blink and a small head tilt instead of a broad grin.
- **Astronaut** wears a white EVA suit with rescue-orange accents and a mirrored gold visor. He treats first contact like a routine delivery. Keep the radio light and the answers short. The timing of his glance carries the setup.
- [Comet costume test](renders/comet05/sheet.jpg) draws on retro Saturday-morning space serials. A swept amber fin, turquoise casing and star-shaped earpieces repeat the mug motif. The costume remains a review option. Neither character uses a celebrity likeness or cloned voice.

## Timing decisions

| Time | Beat |
| --- | --- |
| 0–3.00 | H01 cold open. Push into Grim's eyes after “boss” and hold for a blink. |
| 3.00–7.27 | Grim lowers his head and leans into “suffered.” Reverse to a helmet tilt on “what?” |
| 7.27–11.40 | Scratch, crushed pillow and protesting spring. A pause separates the reveal from “Lower back pain.” Grim winces. The astronaut nods on “Say less.” |
| 11.40–14.00 | Cargo descent, touchdown and release. The opening was a flash-forward. |
| 14.00–21.00 | Seven seconds of uninterrupted product action. Servo and latch transients follow each hinge. Warm lights come on. |
| 21.00–25.03 | Shrink, steps, kitchen and mug. “Finally. Civilization.” A triple knock interrupts the first quiet moment. |
| 25.03–30.00 | Grim snaps awake. A separately acted second phrase follows “Oh.” Pull back on the final question. The impact lands as the roommates rise. A small doorbell ends the scene. |

One episode uses [H01](renders/H01/H01.mp4). The alternate three-second previews are [H02 bed](renders/H02/H02.mp4), [H03 first contact](renders/H03/H03.mp4), [H04 delivery](renders/H04/H04.mp4) and [H05 matchup](renders/H05/H05.mp4). No other full versions were generated for posting.

## Sound and QA

- Two preset blends run locally on CPU. Auditioned alternate takes and corrected trailing consonants, a question inflection and the pause between Grim's final phrases. Music and effects are original synthesis. Speech automatically lowers the other tracks. The opening and hook previews have individual sound designs.
- Captured the seven scenes and 65 full-resolution review frames at every whole second, both sides of 19 internal cuts and the last frame. Reviewed the rock reveal, stair steps, glass, mug grip, gaze, cut points, hook comparisons and final pullback. A tight opening crop originally cut through the wordmark. The revised insert isolates the eyes after the wide product shot.
- All ten out-of-order full export checks passed. The 90 independent H01 PNGs matched the full-film opening. No page, shader or HTTP errors were reported during final rendering. GPU or driver changes can cause minor pixel differences.
- FFmpeg decoded the clean picture and synchronized episode at 1080 × 1920, 30 fps, 900 frames, 30.000 seconds. Each hook is 90 frames. Picture packet hashes match between clean and sound versions. AAC decoded with zero measured sample lag against the WAV on all six exports. The episode measured −15.21 LUFS integrated and −2.46 dBTP after encoding. The four 24-bit stems sum to the WAV within quantization tolerance. Inspected the encoded picture, listened to the mix and checked the revised final exchange after encoding.
- Chrome Playwright exercised playback, pause, replay, looping, seeking and recording. The real-time WebM test recorded stereo Opus and 834 video frames under load. Use the offline master for delivery. The browser capture is a convenience preview.
- [SRT](audio/transcript.srt) and [JSON](audio/transcript.json) use the final take lengths. Word boundaries are derived from Kokoro's per-token duration estimates, adjusted for trimming and retakes. Check these against speech before adding word-level captions. No captions are burned in.

## Remaining review

This is a fictional AI-assisted comedy. The Casita interpretation includes a glazed entry, staged furnishings and an accelerated installation. It omits field equipment and site work. The reference photos include a solid entry. Confirm product finish, branded presentation and campaign permissions before release. The animation makes no claim of lunar suitability. Hand and stair contact, scale changes and the rapid kitchen insert are stylized. No engineering validation or audience-retention testing has been performed.

Carry the required Poly and Solar System Scope credits from [visual licenses](ASSET_LICENSES.md) and check [audio provenance](AUDIO_LICENSES.md), ad disclosure and AI labeling before publication. See [README](README.txt) for playback and reproduction.
