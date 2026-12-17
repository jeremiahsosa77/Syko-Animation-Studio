# Never Whistle at Night • 5.1
### Cinematic quality and storytelling review

Extract the complete ZIP and open INDEX.html. Start with Story.mp4. The first viewing is the useful one. Afterward, ask what made the door alarming, why Mom came over and where the last photograph was taken. If someone thinks Mom took the picture, revisit the last point of view before animating further.

## Editorial recommendation

Keep **Hook B** for the next review. In five seconds we get Noah, the family rule and an impossible answer. Searching the alley gives the eye a separate job. A spends more time establishing a shared belief. It has a more intimate opening window but takes seven seconds. C has the most interesting wording and exposes the visitor and lamp failure early. The first response loses some surprise.

The double shift gives Noah a reason to dismiss the door. A second, careless whistle gives his mother a count. Her first line establishes that she can see the balcony. The joke is how far she got in one slipper. No swing, impact gag or musical wink. The same framing marks return outside the glass so the viewer can recognize who took both pictures.

**Most successful to my eye** • The warm window to streetlight move, the matching lock angles, the hand interrupted by knocking and the photo containing both people. The closer daylight-colored phone feed makes a useful change after the warm room.

**Most uncertain** • The seven-second approach and phone conversation could lose impatient viewers. Mom may read as a posed game character during the frontal hold. The abrupt cut forward after her line assumes she has stepped inside. The retrieved phone and her move across the room are omitted. The three-note reply and identical shutter carry much of the logic, especially without captions. No audience or retention claims.

## Review files

| File | Runtime and picture | Purpose |
| --- | --- | --- |
| Story.mp4 and Clean.mp4 | 90 s • 2,700 frames • 324 × 576 | Identical H.264 picture. Stereo AAC with the original suspense layer or without music. |
| HookA / HookB / HookC | 7 / 5 / 5.5 s • 360 × 640 | Three requested narration tests. B is the opening of Story. |
| Balcony.mp4 | 11 s • 540 × 960 | First-person quality study, frames 840 through 1169. |
| Knock.mp4 | 24 s • 540 × 960 | From the interrupted reach to black. The lead-in uses enlarged 324 and 360 wide picture. Mom and the exterior are rendered at 540 wide, with editorial crops on the slipper. |
| Listening.m4a, CB.wav, DD.wav | Full soundtrack and two dry reels | Compare speech and pause placement with the picture off. |
| Boards.jpg and Environments.jpg | Rendered frames | Shot map and adjacent Phase 5.0 / 5.1 views. |
| Story.srt | Dialogue and narration | Optional sidecar for Story or Clean in a local player. Unstyled. No automatic captions in the offline player. |

## Work and constraints

- Checkpoint 335c90a preserves the previous project and shared runtime. The new project is projects/never-whistle-at-night-51. A hash snapshot covered 220 prior files including existing review archives, the Phase 5.0 source, auditions and screening exports. Prior productions and pre-existing unrelated edits remain in place. No studio engine changes or remote push.
- Built and listened to the balcony study before extending the new staging. A wide first pass made the Entity pop into an empty space. The finished move discovers an already stationary body, tilts the head, tightens the framing and removes the figure when the lamp goes out. The initial 330-frame 540-wide capture took 21.43 s including scene load and repeat checks. Refining the last 183 frames took 11.71 s. These are local wall times. No GPU attribution or comparative speed claim.
- Three.js produced the required readable silhouette, lens move, rain, surface variation and projected shadow for this test. I retained it. No new Blender benchmark was triggered. The viewer can see the full figure briefly. Glossy puddles, traffic, grain and mist are approximations. The walls repeat in places. This is a review look, with room for local texture detail, contact shadows and more natural light falloff.
- CMU walking motion drives camera sway. It does not solve the stair foot placements. Some steps still sound regular. The living room uses its earlier base geometry. A dedicated entry set handles the contact inserts. Door details and the TV may differ in the distant phone views. The new lock framing avoids the door crossing the camera. The falling screen carries the last rendered selfie. Its fall, fingers at the bolt, lighter grip, lamp reflection and cigarette are blocked approximations. No final smoke simulation.
- Mom is a new skinned character with head and arm controls, sleeve and torso shaping, glasses and hair. Her mouth follows the dialogue energy with authored blinks and hand emphasis. Full facial articulation, cloth movement, sandal grasp and natural weight transfer need attention. Noah's grip and eyes reuse the existing rig. Creature articulation reuses the prior mesh and close-up facial treatment. A real two-character render at the shutter supplies the final phone photograph. All footage uses rendered scene assets.
- The mix and all casting are provisional. The two auditions are close in timbre. The quiet admission of exhaustion, the short question at the door and breath layers still sound synthetic. No final mastering or clearance for third-party music.

## Review evidence

I inspected boards, both sides of cuts, the lock and drop corrections, the benchmark and frames from real-time muted playback. I listened separately to the original mix, the revised decoded story in sections, the hooks, both cast reels, the balcony stereo clip and the door recordings. Listening was separate from picture review. I did not conduct a continuous combined sound-and-picture screening, physical phone or headphone test, independent audience screening, or complete playback of the reference films. The music-free track was checked numerically.

The revised Chrome playback reported 2,700 frames, 2,700 observed callbacks and zero dropped frames. FFmpeg decoded all seven MP4s. All matched their planned frame counts at 30 fps and aligned to their source audio in each channel at zero sample lag. Only the intended last 11 frames are black in the story and ending. The two complete streams have the same video SHA-256. Summing the 24 stems reproduced the mix within 0.00000084. The pre-whistle silence is exact in PCM. Measurements do not establish whether the joke or scare works.

## Production trail

Git status and scoped local commit, then `python tools/studio.py never-whistle-at-night-51 validate` and Kokoro `audition --take balcony` with reads.json as the original cast configuration. The later `--take pickups` uses audio/cast.json. From the repository root prefix each project script with `python projects/never-whistle-at-night-51/`. The source scripts record input acquisition, family.py builds the weighted character and gait data, and edit.py test and save invoke the existing project renderer. sound.py bench built the first synchronized test. sound.py full, cut.py, verify.py and playback.py Story built and checked the edit. verify.py pack writes an exclusive archive. roomcheck.py tests the extracted player. The render folders and widths are recorded in cut.py, edit.py and the table above. Use a fresh take and output names for future work. The packed room uses relative paths.

**Approval needed** • Opening choice, length, outdoor visual direction, voice pair, pause before the imitation, Mom's delivery and the cliffhanger. The next investment should follow those decisions. No full-resolution master, release or final animation approval.
