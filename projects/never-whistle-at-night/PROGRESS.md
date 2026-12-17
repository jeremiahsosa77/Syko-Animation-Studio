# Never Whistle at Night
## Phase 5.0 • Narrative and audio review • 16 December 2026

Extract the archive and open INDEX.html or play Story.mp4 directly. Watch once before reading the screenplay. Story.srt is an optional sidecar for a compatible player. The 73-second cut is still in preproduction.

### What to decide

1. After one viewing, what brought the visitor inside? What did it want Noah to do with the photographs? If the second answer is unclear, try holding the reflected eyes through the last note before adding any more explanation.
2. Does the first glimpse make you curious, or give away the courtyard sighting? Does the time jump on the abandoned phone read as an unanswered call?
3. Compare Noah C with A and B, then Mom B with A and C. Decide whether to keep the provisional pair, the three-note phrase, the 1.2 seconds of silence and the final reply. Compare Stereo with Clean at the same level before choosing music.

### Editorial choices

The rule is an invitation in this family's story. Noah tries to prove he has outgrown it. Each reply crosses a barrier he trusts, from the courtyard to the stairwell, the closed door and finally his ear. The shadow crossing the threshold carries the invitation indoors. A shutter takes over from the whistle. The photographs bait him into checking a reflection. Mom's warning arrives too late to stop him. The last reply changes sides, leaving the visitor's location open.

The opening briefly borrows a moment from later in the story. The narration leaves Noah's fate open. The first photo uses the observer angle from the previous film. The ending gets nine seconds so we can read the missed call and hear Mom finish. The onscreen minute advances to skip the remaining rings. We hear Mom's side of the voicemail as it records.

### What is on screen

| File | Picture | Review focus |
| --- | --- | --- |
| Story.mp4 | 288 × 512, 2,190 frames at 30 fps | All ten scenes with synchronized sound |
| Opening.mp4 | 540 × 960, 0–165 | First 5.5 seconds through the blinds and reverse |
| Answer.mp4 | 540 × 960, 390–840 | Window, reply, streetlight and latch |
| Attack.mp4 | 540 × 960, 1680–2190 | Hush, imitation, attack, call and final reply |
| Boards.jpg | 30 sampled frames | Read across each row with STORYBOARD.md |

Frame ends are exclusive. The higher-resolution tests use rendered motion at 30 fps. S02, S05 and S06 hold rendered poses for up to five frames. The proposed landing cut at 957 appears at 960 in the animatic. S07 and S08 retime the original silent footage. The threshold shadow is an animated matte. The landing shadow, window and bolt contact, body reactions, facial geometry and phone fall need further work. The drop implies impact through camera motion. No finished stunt, lip sync, master or release is included.

### Sound and review evidence

The soundtrack was assembled before the complete picture. Six dry voice reels, five whistle WAVs and three full-length sound cuts are included. Listen at a comfortable level. Phone is a mono speaker simulation. Clean omits the temporary original music. The 19 aligned stereo WAV stems, uncompressed mixes and individual reads remain local in exports/screening and audio/auditions/screen01. See CUES.md for offsets. The three requested TikTok sounds and two other tracks were auditioned from public previews and excluded from the mix. Sound rights and trend evidence are limited as detailed in SOUND.md.

**Listening and picture inspection.** I listened to all six reels, the decoded story in overlapping mono sections, selected stereo passages and the speaker simulation. The courtyard repeat initially lost definition. The revised answer keeps the short middle note distinct. The quiet denial and breath texture still sound synthetic in places. The strongest contrast is the abrupt loss of room sound before the whistle at the ear. I inspected frames sampled from continuous muted playback, cut boundaries and the boards. I did not watch and listen simultaneously in a continuous screening, test a physical handset or headphones, or screen for an unfamiliar audience. The reference-film study uses published descriptions and other linked sources. I did not watch those films through.

**Automated checks.** Continuous Chrome playback recorded 2,190 frames and zero dropped frames. Full decodes of the four MP4s matched the planned dimensions, frame counts and black intervals. Correlation with the source mix measured zero sample lag on both channels of each cut. The 19 stems summed within 0.0000006 of the PCM mix. All five variants retained the three pitches within 3 Hz of target. Frames 1784–1820 are digitally silent in the source. Encoded story loudness measured −22.1 LUFS integrated and −2.0 dBTP. Stereo, Phone and Clean measured −22.1, −22.0 and −22.1 LUFS respectively. These are review levels. RUNTIME.md covers the four passing regression tests and remaining cache and memory considerations. No measurement establishes whether the scare works.

### Preservation and reproduction

Local checkpoint d66d637 preserves the Phase 4.6 project. Prior review archives and four earlier video exports are checked by SHA-256 against the local snapshot. Existing work in A Text From Tomorrow was left in place. The new story, rigs copied for review, camera work, script, audio and rights records live in projects/never-whistle-at-night. The only shared changes are the timing contract, SRT formatting, regression tests and related guidance. No remote push.

Commands run from the repository root included `python tools/test_studio.py -v`, `python tools/studio.py never-whistle-at-night validate` and `python tools/studio.py never-whistle-at-night audition --take screen01`. Project scripts ran with Python from that same root, using the project path as a prefix. The stages were profiles.py, common.py, score.py, picture.py draft with selected frames, picture.py render, picture.py assemble, playback.py Story and verify.py pack. Run `python projects/never-whistle-at-night/verify.py` without pack to repeat local checks. For revisions, allocate fresh audition, cache, screening and archive names before writing. The assembly step reuses existing picture encodes by name.

**Gate open.** Story, timing, casting, sound and the ending require creator approval before final animation.
