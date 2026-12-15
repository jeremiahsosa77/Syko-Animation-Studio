---
name: lunar-animation
description: Develop and review Lunar Madness short-form Three.js animations, reusable scenes, cinematic rendering and campaign compliance.
---
# Production workflow
- Preserve 30 seconds, vertical 1080 × 1920, 30 fps, 900 clean frames. Keep audio, captions, dialogue, UI and watermarks out of exports.
- Use a strong visual hook in first two seconds, story/product demonstration, comedic payoff and optional cliffhanger.
- Dark cosmic fantasy, purple/silver exterior, warm interior, absurd nonviolent comedy.
- Use official Casita references and verify folding sequence; never imply actual lunar suitability. Use fictional framing and appropriate AI/ad disclosures at publication. Check original campaign brief before submission.
- Prefer licensed detailed GLTF assets, PBR materials, rigged movement and deliberate camera composition. Record asset sources and licenses. Never claim procedural approximations are accurate branded models.
- Keep playback, seeking and recording working. Test browser console, all shot boundaries, first two seconds, recording and export. Check for clipping, intersecting geometry, lighting and product visibility. Do not claim visual QA without rendering.
- Prioritize opening shot before polishing the full timeline. Keep source modular and preserve prior versions.

## V0.4 production and review

- Keep v02/ archival. Preserve the V0.3 checkpoint in the working directory. All seven scenes use one stage and one HDR pipeline. Follow src/story.js for shot starts in frames. The opening is a tease of the later delivery.
- Keep src/casita.js shared between the film and /?product. Compare the white shipping wrap, footprint, glazing, moving panel edges and kitchen against the official links in ASSET_LICENSES.md. Review the floor, long wall, two end walls and paired roof in sequence. Do a slow inspection of the hinge edges in the studio before bringing revisions into the film.
- Evaluate the rig, lighting, procedural effects, crowd and camera from absolute time. Restore every mutable transform when seeking. Preserve editable Blender sources for EVA and Freighter. Use /?comet for the optional original costume only.
- Follow README.txt to render opening04, product04 and full04. Render at n/30 for n from 0 through 899. Use --review for all whole seconds, first and last frames and both sides of every cut. Watch the suit/guardian eyelines, rock bed, hand contacts, package landing, overlapping edges, stair contact, sofa reaction and the warm house against the crowd. Keep branding in the scene.
- Run tools/check.py, open the new contact sheets, inspect individual 1080-wide frames and check motion between cuts. Repeat a playback, seek, loop and recording test with --record. Use the offline master for delivery. Rebuild and validate both archives with tools/package.py.
- Keep the publication credits for Poly and Solar System Scope with the work. Check the current brief, likeness and trademark permissions, AI and ad disclosure, and the accuracy of the product depiction before release.
