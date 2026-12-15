# Lunar Madness V0.6 · 15 December 2026

[Offline screening room](REVIEW.html) · [Captioned](renders/full06/Lunar-Madness-v06.mp4) · [Clean](renders/full06/Lunar-Madness-v06-clean.mp4) · [Shot board](renders/full06/contact.jpg) · [All words](renders/full06/words.jpg)

**Internal release candidate.** See [campaign checklist](CAMPAIGN_CHECKLIST.md) for the recognizable-character hold, radio call clearance, disclosure and credits. No upload. V0.5 is preserved in local commit 1e41ce0, Lunar-Madness-v05.zip and REVIEW-v05.zip. The earlier production log is available with that checkpoint.

## Edit decisions

| Picture time | Action |
| --- | --- |
| 0.00–2.00 | H06 opens mid-call with the astronaut, wrapped home and Grim in a flash-forward. A push into Grim's eyes hits on “problem.” |
| 2.00–6.07 | Grim lowers his head. An astronaut reverse shot and delayed helmet tilt carry “Suffered from what?” |
| 6.07–9.33 | Scratch into a plaid blanket and tiny pillow on a rock. Grim points and winces. The astronaut nods. |
| 9.33–11.97 | Pip banks the freighter in a 41-frame cockpit insert. A matching tilt introduces the cargo descent. The pilot is an original flight robot. The verbal call stays in the hook. A public figure cameo was omitted because no visual source was supplied. |
| 11.97–14.50 | “You brought me a box?” Grim leans over the wrap, blinks and waits. The astronaut says “Watch.” |
| 14.50–21.57 | Floor, long wall, ends and roof deploy with servo sweeps and latch hits. Lights warm up. Grim gives a short “Oh.” The facade has new seams, sill edges and roof joint hardware. |
| 21.57–25.67 | Shrink, steps, kitchen and the star mug. “Finally. Civilization.” Three knocks interrupt the pause. |
| 25.67–30.00 | “Oh, I have roommates.” Music stops at 27.631 s. The window pullback starts at 27.700. An original synthesized shout starts at 28.947 as the first eyes emerge around 29 s. The crowd contains 294 placed instances, some occluded. Cut directly from frame 899 with no black tail. |

## Casting and sound

[Audition reel](audio/casting/All-five.wav) plays Glide, Quick, Orbit, Arc and Beam. Glide was measured, Quick had a sharp ending that needed a trim, Orbit was lighter, and Beam had a bouncier final word. **04 Arc** had the clearest smooth call and a compact, dry “Watch.” The mix adds light radio processing. Grim retains his V0.5 voice blend. Trimmed his standalone “Oh” to remove an unwanted consonant. Only the four stems in audio/stems contribute to the mix. See [audio sources](AUDIO_LICENSES.md) for voice research, terms and the excluded reference.

## Evidence and remaining limits

- Viewed the encoded shots across all seven scenes, including every second, cut pairs, all 33 words, step and mug contacts, and the final crowd. The review set includes 70 selected source PNGs, with additional encoded reveal frames on the board. The revised reaction shot brings Grim over the package. The letters stay readable without caption overlap. Brief entry crops show only part of the facade. Hand contact, walking, rapid assembly and the indoor cutaway remain stylized.
- Compared the facade and deployment with the [Studio gallery](https://www.boxabl.com/learn-more/casita-studio) and [installation manual](https://gcdn.boxabl.com/documents/technical/plan-sets/BXB-000009%20Install%20Manual.pdf). The glazed door, staging and wrap are artistic choices. Site preparation and real rigging are omitted. See [visual sources](ASSET_LICENSES.md).
- Decoded all three H.264 streams at 1080 × 1920, 30 fps, 900 frames, 30.000 s. The clean picture packets match the silent master. AAC packets match between both sound versions. Listened through the final encoded audio. Measured −15.21 LUFS integrated, −2.21 dBTP and zero sample lag against the 48 kHz master. Verified stem summation and silence in the music stem after the final phrase.
- Compared both decodes for all 900 frames. Text appears on the intended 443 frames. The 33 display ranges use model-predicted timings rounded to frames with a three-frame minimum. The shortest articles remain fast. A real device and posting UI check is still pending.
- The first replay check flagged four unequal PNG files. An independent repeat showed differences of at most one level on three channel values per image. The final reverse-seek test matched 13 of 14 frames exactly. Frame 684 differed by one level on one channel. The test reports the delta and fails above one level or 32 channel values. No browser, shader or HTTP errors in the final run.
- Chrome passed loop, play, replay, pause, seek and WebM recording. The live capture yielded 865 frames over 30 seconds under load. Use the indexed MP4 for release. The offline review page passed edition switching, audition playback, mutual pause and scene jumps in local Chrome.
- No audience retention metrics, endorsement, engineering certification or campaign clearance are claimed. [Reproduction instructions](README.txt)
