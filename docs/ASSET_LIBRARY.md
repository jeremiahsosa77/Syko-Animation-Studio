# Asset library

Use this index for discovery. Keep source files in place. Check provenance and intended use for each new project before copying any material.

| Candidate | Source and constraints |
| --- | --- |
| Surface maps, HDR and rocks | See the Poly Haven entries in [the visual register](../ASSET_LICENSES.md). Preserve original file hashes and modification notes. |
| EVA and Earth | Poly astronaut derivative and Solar System Scope maps have attribution requirements recorded in the visual register. |
| Type, audio and speech | Check Barlow font terms, individual recordings, model and voice provenance in [visual](../ASSET_LICENSES.md) and [audio](../AUDIO_LICENSES.md) records. Keep reference-only audio out of mixes. |
| Character, portrait, branded props, script and campaign cues | Lunar-specific. Do not inherit them. Build original designs and obtain project-specific approvals. |

For each project file under assets/ or audio/ except cast configuration, auditions and directory markers, key licenses.json by relative path with forward slashes. Record source, license, credit, modifications, evidence, approval and exact SHA-256. Use meaningful credit notes even for original work. Include all contributors, model terms, performances and music permissions in derived stem records. Compute hashes with `(Get-FileHash -Algorithm SHA256 PATH).Hash.ToLowerInvariant()`. Approval is a creator decision. The validator checks records and hashes, never legal sufficiency.
