# Don't Turn Around | Phase 4.5

**Creative decision pending.** Start with Opening.mp4, then Reveal.mp4. These are separate tests. The six seconds between them exist only in STORYBOARD.md. The older Phase 4 cut was rejected and remains archived.

## Why this version

The earlier cut asked the audience to follow a warning, a voice and a lock before the danger made sense. Here the viewer sees where the first photo was taken. The second photo measures the remaining distance in inches. The hand finally reaches the lens. Noah only has to look at the screen.

The new staging puts the couch across from the hall, with the rain window behind Noah. The phone photograph, striped lamp and light under the door establish the room twice. The empty hallway is a false lead. The second shutter comes from behind. The selfie view crops Noah to one eye and leaves room for a face. Its focus box gives the viewer a reason to search the darkness.

## Hook decision

| Test | Clarity and curiosity | Tension and feasibility |
| --- | --- | --- |
| A | Fastest read on mute. The viewer may need the hallway shot to understand who is pictured. | Simplest insert. Risks looking like a conventional text-message story. |
| B | **Recommended.** The audience sees the photographer's view, then recognizes it on the phone. The cut makes the viewer briefly complicit. | Strongest spatial clue. Both angles use the same set. The warning has 39 frames before the two-second boundary. |
| C | The flash grabs attention immediately and the lamp ties the room to the picture. Its source is less clear. | One exposure pulse. Cheap to render, but it gives away the shutter before establishing the person being watched. |

A useful first-view test is to show the opening once without the title or a summary. Ask where the second photo came from and what the viewer noticed at Noah's shoulder. If the answer is unclear, revise the framing before extending the film. No audience retention or fear response has been measured.

## Creature and sound

Creature.jpg compares the actual Phase 4 camera with two rendered selfie frames. The existing rigged surface now has recessed sockets, a compressed jaw, asymmetrical furrows, sparse strands and small wet highlights. The head leans before the hand enters. The hand is a separate articulated close-up mesh. The second photo uses posed fingertip geometry. The arm connection stays outside the shot.

The original sound pass uses generated rain, filtered breath, short mechanical impulses, early reflections and a low-frequency swell. The shutter has two distinct strikes. Stereo timing and level differences suggest a source to the right. Headphones and room playback can localize that sound differently. No dialogue, score or external recordings. Separate WAV layers and silent renders remain local.

## Review evidence and limits

- All five clips are 540 by 960, 30 fps, H.264 with 48 kHz stereo AAC. The three hooks are 60 frames apiece, the opening is 240 and the reveal is 150. The last 20 frames of the reveal cut to black. Both channels of each decode measured zero samples of lag against the WAV. Decoded peaks stayed below 0.50.
- The studio repeated range endpoints. Chrome played each test continuously with zero reported drops. I inspected playback captures, including consecutive frames around the shutter and reach, and decoded stills at reduced size. I listened to mono decodes of all five clips. I did not verify stereo localization by ear or screen on a physical phone.
- The synthetic breath has a processed quality. The hand can still read as separate finger forms near the lens. The eye performance is intentionally small. Grain, dark sockets and the tiny fingertips in photo two need a phone check. The camera flip, complete loop and story comprehension across the missing middle have not been tested.
- This is a visual and sound test. The creator still needs to choose a hook and judge whether the threat is understandable and unsettling enough to continue.

## Local production record

The isolated project is projects/dont-turn-around. Before editing, a CRC-checked snapshot of the prior project and REVIEW-PHASE4.zip was saved to .cache/phase4-local.zip inside the new project. All 290 entries were verified byte-for-byte against their originals. Derived caches are excluded. Existing studio code and previous project files were preserved.

The project copies Noah.glb, presence35.bin and selected local Three.js modules from A Text From Tomorrow. Noah derives from the MakeHuman Community MPFB data under CC0 1.0. The entity and procedural changes are studio work. See licenses.json and the original project's SOURCES.md for hashes and the pinned source. No new downloaded assets, AI plates, paid services or Blender integration. The photographs are native renders of the occupied set. Camera graphics and typography are drawn locally.

From the repository root the main commands are python tools/studio.py dont-turn-around validate, then python projects/dont-turn-around/proof.py picture, sound.py and check.py pack using the same project path. Use fresh output names for another take. The package writer refuses an existing ZIP. No full 19-second cut was rendered.
