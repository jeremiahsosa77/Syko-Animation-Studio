# Animation Studio — Production Playbook V1.0

**Purpose:** Create original, entertaining short-form 3D animations with a repeatable, local-first production pipeline. Optimize for storytelling, quality, production time and Codex usage, not output volume alone.

## 1. Retrospective: Lunar Madness

The V0.7 review archive records a Three.js production with Blender assets, local Kokoro speech, indexed offline rendering, separate audio stems and subtitle files. The 30-second master was 1080×1920, 30 fps, 900 frames. V0.7 reused 629 unchanged frames and rendered 271 revised frames. The review archive included a browser screening room, contact sheets, voice auditions and alternate endings. The pilot portrait was approved in isolation but had limited side-view fidelity. Three synthesized/human-source composite ending alternatives still did not satisfy the creator, so the sound was removed for manual finishing. The uploaded editing export was 1920×1080, 30 fps, 30.016 seconds; the actual posted file has not been independently checked. The creator reports posting and submitting to the campaign; no audience performance data is available yet.

Lessons: approve story and art direction before building; separate audio/captions from picture; audition voices early; preview risky shots in isolation; reuse unchanged frames; validate the final edited file, not only the renderer output; avoid unauthorized celebrity endorsements and audio. The original story had a strong absurd premise but the 6-second unfolding and late reveal may have weakened retention. This remains a hypothesis pending analytics.

## 2. Roles and production gates

| Gate | Deliverable | Approval criterion |
|---|---|---|
| Concept | 5–10 pitches, shortlist | Strong premise, feasible assets, original and rights-safe |
| Script | Hook variants, dialogue, beat sheet | Clear without explanation; payoff and intermediate entertainment |
| Art direction | Character/environment stills, palette | Consistent distinctive visual language |
| Storyboard | Shot list, camera/framing, durations | Readable compositions and deliberate cuts |
| Animatic | Low-resolution timed shots plus scratch/final voices | Pacing, dialogue, action and punchline work before polish |
| Assets | Rigged characters, props, license manifest | Silhouette, expressions, movement tests, no clipping |
| Animation | Per-shot previews | Acting, anticipation, contact, camera continuity |
| Polish | Lighting, materials, effects, final mix | Cohesive appearance and audible speech |
| Final QA | Actual exported MP4, mobile review | No black bars, timing errors, audio clipping or unwanted text |
| Publication | Cover, caption, labels, rights check | Platform/campaign compliance verified |
| Analytics | 24h, 72h, 7d results | Identify one testable improvement |

ChatGPT: concept, writing, creative direction, critique. Codex: implement approved work and report evidence. Creator: approve assets, timing, sound, final export, rights and publishing.

## 3. Concept development

Generate 5–10 distinct concepts across comedy, horror, sci-fi, action, surreal and emotional genres. Prefer an instantly understood visual premise, escalating stakes, original characters, and a surprising but earned payoff. Score hook 20%, entertainment 20%, originality 15%, payoff 15%, shareability 15%, visual appeal 10%, feasibility 5%. Rate each 0–10, weight to 100; 80+ is a proposed greenlight, 65–79 refine, below 65 rethink. These are editorial heuristics, not empirical predictions.

Test 3–5 opening lines or images and 2–3 endings on paper or with cheap previews. Let the story determine runtime. Time the dialogue, pauses and payoff first. Set a positive integer frame count in project.json, with no universal duration cap. Retest audio and subtitles across minute boundaries. Example 25s beat sheet: 0–2 hook; 2–6 setup; 6–14 escalation; 14–21 climax; 21–25 payoff. Adjust to the genre; do not force a joke into a serious story. Avoid long exposition and unnecessary shots. Ensure the story makes sense without music and that key beats read visually without sound.

## 4. Technical architecture

Reuse the existing working project after auditing its complete source tree; review ZIPs are not necessarily full source. Three.js for fast stylized rendering; Blender for assets, optional higher-fidelity shots; Python for automation; local Kokoro for voices; FFmpeg for encoding and subtitles; Resolve for final editing; Git for snapshots. Work locally on Ryzen 7700X, RTX 4070 SUPER 12 GB, 32 GB RAM. Check licenses of software, models, voices and assets individually. Free tooling does not imply unrestricted asset rights.

Suggested studio structure (proposal, not an inventory of current repo):

```
animation-studio/
  engine/              # timeline, cameras, render, lighting, animation helpers
  library/             # approved reusable rigs, props, environments, audio
  tools/               # previews, voice synthesis, mixing, captions, QA
  templates/           # briefs, scripts, storyboards, shot manifests
  episodes/<id>/       # script, storyboard, assets, shots, audio, outputs
  docs/                # workflow, style guide, license policy, retrospectives
```

Use declarative shot IDs and durations, explicit fps, deterministic seeds, asset version hashes, and per-shot cache keys. Only rebuild affected frames and downstream outputs. Keep scene-specific logic out of the engine. Avoid a big rewrite before the next story. Validate shared utilities across at least two different concepts before generalizing further.

## 5. Visual quality standard

Approve a hero still and expression/pose sheet first. Use reference boards for aesthetic direction, not unauthorized copying. Prioritize silhouette, expressive posing, eye direction, anticipation, follow-through, believable foot/hand contact, intentional lens/framing, separation of subject from background, contrast, and a consistent palette. Inspect side views only when used in shots. Preview at phone size. Use effects purposefully. Do not confuse more polygons, particles or motion with better storytelling.

## 6. Audio and captions

Cast 3–5 voice samples for key roles before final animation; approve delivery and line duration. Keep dialogue, ambience, music and effects on separate 48 kHz WAV stems. Use original or appropriately licensed effects; do not spend repeated development cycles trying to recreate a meme sound when a cleared alternative or manual edit is preferable. Music is optional. Check speech intelligibility on headphones and phone speakers. Target roughly -16 to -14 LUFS integrated for short-form mixes as a starting point, with true peak at or below -1 dBTP; listen rather than chasing numbers. Export word-timed SRT, dialogue SRT, styled ASS and clean video. Check tiny subtitle intervals, readability, spelling, safe margins and synchronization. Confirm captions are not covered by posting UI.

## 7. Rendering and delivery

Use low-resolution 360×640 or 540×960 previews before final 1080×1920 at 30 fps. Frame count = seconds × fps. Render deterministic frames or shots; cache unchanged shots; avoid browser screen capture for final when offline export is available. Export H.264 MP4 with AAC audio, clean and captioned variants, plus stems and subtitles. For Resolve choose a vertical timeline and matching export settings; verify the actual final file using ffprobe and visual review, including no baked-in black bars. Watch the full video on a phone. Keep a small review package separate from the complete source backup.

## 8. Codex usage policy

Use available low reasoning for mechanical tasks, medium for scene work, high for genuinely difficult debugging or architecture. These are relative recommendations, not verified token savings. One task per prompt; include scope, allowed files, protected behavior, budget, acceptance tests and required output. Ask for a short plan only if complexity warrants it. Avoid full re-renders and repeated large ZIPs; use per-shot previews and concise reports. Reserve final quota for export and fixes. Keep a working Git checkpoint before significant edits. Don't claim completion without actual tests.

### Implementation prompt template

```
Read the production playbook and current episode brief, then inspect only relevant source files.
Goal: [one task].
Scope: [shots/files]. Preserve: [approved behavior].
Acceptance criteria: [observable results].
Use existing assets/tools and cached frames. Do not rewrite unrelated code.
Generate only the smallest preview required for approval. Do not full-render unless explicitly requested.
Report changed files, tests, preview paths, blockers and next action. Stop at this gate.
```

## 9. Quality assurance checklist

- [ ] Hook understandable in first two seconds; premise and payoff clear.
- [ ] Character design, expressions, movement and lighting approved.
- [ ] No broken geometry, floating props or unintended clipping.
- [ ] Dialogue intelligible; effects timed; no unwanted audio or captions.
- [ ] All rights and platform disclosures reviewed; campaign rules if applicable.
- [ ] Final MP4 is 1080×1920, 30 fps, correct duration, no black bars.
- [ ] Actual edited export watched on phone; captions within visible area.
- [ ] Captioned and clean masters, SRT/ASS, audio stems and source backed up.
- [ ] Cover, caption and posting settings approved.

## 10. Analytics feedback loop

Record account, post URL, date, concept, genre, duration, hook, version, production hours, Codex usage if available, views, average watch time, completion, retention curve, likes, comments, shares, saves, follows and eligible campaign metrics at 24h/72h/7d. Calculate average watch percentage = average watch seconds / duration × 100; share rate = shares / views × 100; follower conversion = attributed follows / views × 100. Do not assume one post establishes causality; compare several similar posts and test one primary variable where practical. Review comments for confusion and emotional reactions. Keep weak-performing posts as learning data. Audience feedback from Lunar Madness is still pending.

## 11. Next production objective

Make a standalone original short unrelated to BOXABL, with a strong early visual hook, one or two main characters, one principal environment, and a compact story. Aim for 15–25 seconds as an experiment, not a fixed requirement. Reuse technical infrastructure but choose visual style for the story. Track time and quality; establish a repeatable baseline before aiming for daily production. No guarantee of virality.
