# Lunar Madness V0.4 · 14 December 2026

[Film](renders/full04/film.mp4) · [Opening](renders/opening04/film.mp4) · [Casita demonstration](renders/product04/film.mp4) · [Shot review](renders/full04/contact.jpg) · [Product review](renders/product04/contact.jpg) · [Optional Comet costume](renders/comet/sheet.jpg)

## Continuity and authorship

Reviewed the V0.3 player, Blender generators, local assets, render scripts, original skill, documentation, stills and exports. The first discontinuity was the switch to the prototype at frame 90. Delivery obstructed the house, the interior was hard to read and the ending faded before the joke had time to land. Preserved the pre-edit checkpoint in checkpoint-v03.zip in the working folder, along with the prior movies. The original v02 directory is archival only.

The new film uses the same rigged EVA, guardian, terrain, Earth, material library, HDR stage, shadows and color pipeline throughout. The editable EVA and Freighter Blender sources and their GLBs remain together in assets. Added procedural suit controls and details, expressive eye and head poses, a body with articulated arms, claws and feet, a two-joint arm solve for the mug and a reduced mesh derived from the guardian for the crowd. A seeded layout places 294 animated roommates on the ridge. Framing and occlusion deliberately hide some of them.

## Edit

| Seconds | Frames | Action |
| --- | --- | --- |
| 0–3 | 0–89 | Cold open previews the white transport package beside the EVA suit. A face resolves against Earth. |
| 3–7 | 90–209 | The guardian leans in and blinks. Reverse on the astronaut stepping, recoiling and looking down. |
| 7–11 | 210–329 | The enormous head lifts off a tiny pillow. The plaid blanket, claw and answering gesture reveal the problem. |
| 11–15 | 330–449 | The Freighter lowers the wrapped unit, kicks up dust, releases its load and climbs out. |
| 15–22 | 450–659 | Deck lowers, long wall rises, end walls pivot out in turn and roof unfolds. Warm lighting comes up. |
| 22–26 | 660–779 | A violet spiral accompanies the shrink. The guardian turns, climbs through the door and settles with a star mug after a kitchen insert. |
| 26–30 | 780–899 | Eyes snap open. Cut outside the window and pull back to reveal the waiting crowd. Hold on the lit house. |

## Casita design decisions

The same procedural model drives the studio and film. The [official specifications](https://gcdn.boxabl.com/CASITA-SPECIFICATIONS-2024.pdf), [Studio photographs](https://www.boxabl.com/learn-more/casita-studio), [presentation drawings](https://gcdn.boxabl.com/documents/technical/plan-sets/BXB-000009%20Presentation%20Set.pdf) and [installation manual](https://gcdn.boxabl.com/documents/technical/plan-sets/BXB-000009%20Install%20Manual.pdf) informed proportions, apertures, transport and motion. The build targets the nominal 19-foot-square Studio. The white wrap includes an artistic allowance around the folded envelope. The requested glazed entry differs from the solid door in the reference photos. The window frames, seam treatment, entrance steps, lighting, hardware, branding and furniture are interpretations.

Reviewed independent wrapped, open, transitional and interior renders. The movie cuts past unwrapping and staging furniture. The model uses linked hinges, with the floor and long-wall pivots offset to clear the deck. Real installation requires equipment, support, site preparation and finishing work that this seven-second transformation omits. This is a fictional lunar comedy. There is no engineering validation of the mechanism or lunar suitability.

## Render review

- Used actual Chrome renders for the isolated product, scene layouts, revisions, opening and all 19 shots. Checked 60 full-resolution masters covering every whole second, both sides of the 18 internal cuts and the last frame. Frame labels appear only on review boards.
- Moved a foreground obstruction, revised the delivery framing, corrected the wall pivot, changed the mug from a floating prop to a two-handed pose, added an explicit kitchen shot and tuned the stair targets. Replaced the crowd's plain silhouettes with sampled chest, arm and foot geometry on a rising rim. Checked the fast window pullback at successive frames.
- Playwright tested looping, replay, pause, seek and recording. One 30-second real-time WebM contained 887 frames. Offline export uses indexed PNGs. No shader, page or HTTP errors appeared in the final render sessions.
- A strict repeat test across separate browser launches caught a one-level difference in two color channels at two pixels on frame 615. Re-rendered the roof shot through the ending together. All ten out-of-order repeat checks passed on the final run. Preserve repeat checks for future edits. Different browser or GPU runs can vary at raster edges.
- FFmpeg checks frame count, duration, dimensions, fps, audio absence and black frames. Verified 1080 × 1920 at 30 fps with 900, 90 and 420 silent frames for full, opening and product respectively. The independent opening and first 90 film PNGs matched byte for byte. Use README.txt to reproduce.

## Before publication

- The full version is for creative and brand review. Validate the specific Studio option, entry glazing, proportions, wrap and sequence with BOXABL. No manufacturer CAD, formal campaign approval or independent clearance study was supplied.
- The cold open previews a later delivery. Perspective and guardian scale change across the rock-bed cut for comedy. The brief kitchen insert, mug grip, suit cuffs and stair contacts merit a final slow-motion review. Foot and finger contacts use keyed approximations. The tiny bed communicates long-term discomfort visually without specifying an age in years.
- The default EVA is fictional. Comet is an optional original turquoise and star costume. There is no celebrity or existing franchise character. Check whether the campaign requires a separately cleared recognizable character.
- Confirm campaign rules, suit markings, brand use and appropriate AI and advertising disclosures before posting. Include the Poly and Solar System Scope credits and license links in [ASSET_LICENSES.md](ASSET_LICENSES.md) alongside the film. The master has no captions, watermark, voice or music.
