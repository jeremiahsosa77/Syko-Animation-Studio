# Never Whistle at Night   /   Visual review 5.4

Extract the folder and open INDEX.html. Pause on a beat and switch A, B and C. Each acting reel lasts 18.57 s. The 15.77 s fourth clip tests story continuity separately. All are 540 × 960 at 30 fps with scratch audio. No master or full film.

## My recommendation

Choose C for the apartment. Noah's little smile drops away clearly. Mom's look past him holds the light in both eyes. The hard stripe across her glasses, deep violet halftones, copper key and narrow blue edge give this world a recognizable palette. Reduce the stripe on close-ups and keep the phone feed more natural. B has softer, more credible cheek movement. A is the least disruptive fallback.

A keeps both body and face rigs with new shadow casting, eye lines, hair follow-through, cloth motion and a closer view of the lighter grip. B keeps the bodies but replaces the heads with custom higher-density MPFB sculpts, 34 available facial shapes per actor, independent irises and lid, lip and brow controls. C reshapes B around the orbits and jaw and shades the moving surfaces in Three.js. No generated stills. Lighting plates compare the combined treatments, so the shader is not the only variable.

## Where the illusion breaks

The head joins below the jaw still show in some B and C angles. The glasses and brows need better tracking. Hair lines can shimmer. The smile reads more strongly than Noah's later fear. Mom's anger softens too quickly. Consonant closures, wrist bends and small finger intersections need work. Hair and cloth use local deformation, without collision simulation. Keep this at review quality.

Retain Three.js, the existing skeleton, hand targets and lighter timing. For the next approved pass, weld and weight the neck in Blender, sculpt paired corrective shapes for lip closure and angled lids, then export the approved motion to the same player. Use mocap as reference for weight shifts. Hand-key the pauses and grips. The prior Cycles test used a different subject setup, so no speed comparison is implied.

## Story lock

The familiar double ignition and exact final repeat, superstition, chancla interruption and impersonation ending stay as approved. The acting reel juxtaposes the lighter insert and doorway scene for comparison. It omits the intervening plot. No changes to the earlier film.

The test starts with 113 cached frames of lock coverage from the prior cut at 324 × 576. After relocking, he backs away. The shutter catches him with Mom's contact open. At frame 221 the photograph interrupts his thumb before dialing. No couch. The camera opens at 293. Design B leans closer behind the curls, with less facial fill and only a sliver of cheek visible. Black on the first knock. The lock angle jumps at the old/new cut, and the hush finger can get lost on dim displays. These shots use earlier body materials pending visual approval.

## Voices

Kokoro stays identical across looks. Its dry “Mijo” ends with a stray consonant. Try Supertonic 2 F4 for Mom again. The pause before “that was you” and the Spanish are promising, although some discarded takes dropped words. M2 sounds measured. KittenTTS 2 Nano is quick and clear, but switching Martha to Elena for Spanish breaks identity. Vincent sounds brisk. Same seven scripted lines, different pronunciation inputs and retakes. Local ONNX CPU synthesis. No voice approved.

## Cost and checks

On this RTX 4070 SUPER with 32 GB system RAM, studio capture of 510 frames took A 34.33 s, B 37.57 s, C 43.46 s. The 47-frame reply pickups added 7–8 s each. Call and selfie took 12.14 and 13.97 s for 180 frames each. At preview size budget about 2–3 minutes of capture per minute of similar footage before encoding. One GPU sample showed 3,053 MiB device-wide and 41% activity. Peak and minimum memory were not measured. No final-resolution extrapolation.

Chrome decoded all four clips in real time with zero reported drops. Checked sampled motion, cuts, stills, decoded dialogue, effects and all auditions. Audio was heard separately from the playback log. No live audience or physical phone test. FFmpeg decoded 557 frames per acting reel and 473 transition frames. Equal decoded acting mixes, zero measured audio lag against the corresponding WAVs and 13 intentional black frames. All 695 protected hashes matched.

Local project never-whistle-at-night-54. Studio timeline indexes test ranges including a separate streetlight reply pickup. See capture.py and reel.py for assembly. Ran studio validate, capture.py, reel.py, playback.py, plates.py, check.py and pack.py. See SOURCES.md for credits and licenses. Visual direction, creature visibility and voice selection remain open.
