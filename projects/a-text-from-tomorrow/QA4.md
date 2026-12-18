# Phase 4 | QA evidence

## Visual review

I ran the isolated interaction clips continuously in local headless Chrome before assembling the full cut. I inspected time-ordered canvas captures from playback, including consecutive frames of the grasp, stride, bolt rotation, stalled wrist and focus pull. The playback was muted. I reviewed the recorded images, without a direct live view of the player. The playback logs and image sequences remain local.

The tests exposed a hand covering the sender, a phone blocking the bolt, a light flare across the back, and a forearm crossing the final message. I moved the pickup to the edge, lowered the held phone at the lock, raised the hall lights, adjusted foot swing and completed the next lift earlier. After revision, replay of the final-message test captured 122 of 122 callbacks without a dropped frame.

The full cut also ran end to end in Chrome. All 780 playback callbacks were recorded in order with zero reported drops. I inspected the playback sequence at ten-frame intervals, the individual action previews, both sides of the edit points, the shadow crossing, the loop boundary, the comparison near frame 719 and the five larger stills. I could read the sender, dates and messages at reduced display size. The two glints remain separate near the ear. The shadow dims the wall behind the curls and clears before his eyes reopen.

## Automated checks

- Project validation passed. No edits to timeline.json, script.md, cast, base assets, engine or caption machinery. All registered asset SHA-256 checks passed. The studio recaptured range and scene endpoints out of order. An early discrepancy at 59 led to single-sample WebGL and CPU-readable canvas textures for S01. Final repeat checks passed.
- The review decodes as 540 by 960, H.264, 30 fps, 780 frames, 26.000 seconds. No persistent border was detected. Only 750 through 779 are black. The side-by-side file decodes to 780 frames at 720 by 640.
- The 48 kHz stereo AAC decoded to 1,248,000 samples per channel. Cross-correlation against the existing scratch bus measured zero samples of lag in each channel. Peak absolute decoded sample was 0.813. This was a sample check, not a loudness or true-peak certification.
- All five interaction clips decoded to their expected frame counts with zero measured sample lag against the corresponding scratch sections. Pickup has 95 frames, Hall 53, Bolt 57, Trapped 122 and Reveal 126.
- The original dialogue, effects and rain stems sum to within 0.00000012 of the scratch WAV. Dialogue activity above 0.006 amplitude falls in 101-134 and 183-220 inclusive. Effects have energy on the knock frames 20, 33 and 46, lock stops 389 and 397, failed release accents 592, 602 and 613, and the motor lead-in at 774. No music.
- No listening sign-off, physical phone screening or platform overlay test. Review with sound on a phone before authorizing polish.

## Remaining artistic and technical limits

The pickup is a tight insert. The angle changes from the stylized opening macro to the room handset, and their surface reflections differ. The grip is posed with bone targets. Finger pads can crowd the lock and the thumb joint looks angular during the reverse effort. Contact and cloth are approximate, with no collision simulation. The rapid corner can still show some foot drift and shoulder distortion. The lean toward the door suggests forehead contact without showing the actual contact plane.

Speech uses timed jaw and mouth cues rather than phoneme-specific lip shapes. Hair clusters, eyelid seams and the mouth corners still read as stylized at close range. The Entity's bent neck and gaze are controlled poses. Depth of field uses separate blurred layers and can soften fine edges. These are approval items, and the pass does not establish final visual parity with the concept art.
