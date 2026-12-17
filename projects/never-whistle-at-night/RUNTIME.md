# Long-form regression record

**Result** • All four tests in python tools/test_studio.py -v passed locally. The run took 15.067 seconds. The preview contract now accepts any positive integer frame count. Existing aspect ratio, integer fps up to 60, permissions, preview and final gates still apply.

| Check | Evidence |
| --- | --- |
| Longer project | 2,190 frames at 30 fps, 3,504,000 samples per channel. Indexed render on either side of frame 1,800 and the last frame. |
| Subtitle rollover | 59.967 s to 60.033 s writes 00:00:59,967 to 00:01:00,033. The last cue ends at 00:01:13,000. A separate 25 fps configuration covers 00:59:59,960 to 01:00:00,040 without rendering an hour. |
| Cache behavior | Out-of-order repeat checks during capture. Repeating a partial selection left the cached PNG modification times intact. Changing just scene B preserved scene A's path and invalidated B. Bad image and nondeterministic renderer tests still fail as expected. |
| Input validation | Rejects zero, negative, fractional and Boolean frame counts. Missing sources, invalid intervals and missing rights records are covered by the suite. |
| Existing projects | The studio validated A Text From Tomorrow at 780, Don't Turn Around at 510 and Never Whistle at Night at 2,190. Synthetic 25 and 30 fps delivery tests check caption changes without picture re-encoding and compare decoded audio. |
| Lunar regression | Read-only master verification, 900 frames at 30 fps. Existing checks reported AAC lag zero, -17.04 LUFS and -4.13 dBTP. No legacy writers ran. |
| Complete long preview | All four review encodes were decoded. The long film is 73.000 seconds, 2,190 frames and 3,504,000 decoded stereo sample pairs. Both channels of every clip aligned to their source ranges at zero sample lag. |

The redundant duration ceiling was removed in tools/studio.py. Its SRT formatter now carries hours, minutes and seconds after rounding to milliseconds. No changes to the rendering algorithm, stage, encoder or legacy Lunar timing. The existing conservative cache hashes studio.py, so this code change can cause a one-time cache miss for older sources. Stored frames are preserved. The old picture was reused directly in this edit. Full verification still buffers small decoded frames and audio in memory. Very long projects remain subject to disk and memory availability.

The repository playbook, identical Downloads copy, active project instructions, architecture contract and production checklist now use story-driven timing. The historical Lunar specification remains 30 seconds.
