# Repositories

Read as data on 2026-12-23. Nothing was run, installed or copied. None may become a dependency.

| | winjs/winjs | fangeles02/metro-react-ui | SniperGER/MetroUI |
|---|---|---|---|
| URL | https://github.com/winjs/winjs | https://github.com/fangeles02/metro-react-ui | https://github.com/SniperGER/MetroUI |
| Inspected ref | `b9e0b33f76c57caac941c9b1885bf69443320b1c` | `86a5c4503f57fea2a3eeda756812bded3d379a50` | `b3c92fe3d64eb6d75492eb85a333cc63be9c6434` |
| Stack | Plain JS, LESS | React, TypeScript, CSS | Plain JS, LESS |
| Licence | MIT (`License.txt`, Microsoft) | MIT | **None detected: inspiration only** |
| Maintenance | Last push 2020-05-13; 4,111 stars | Last push 2026-10-11; 2 stars; AI-assisted | Last push 2015-07-03; 30 stars |
| Mechanism | CSS `perspective(600px) rotateY()` with per-element origins, so all items share one hinge 40 px left of the screen; 50 ms stagger. Press is a plain scale to .975 in 167 ms | Pointer position sets inline `perspective(600px) rotateX/rotateY/translateZ`; 100 ms transition; keyframe turnstile | Tiles sized in percent: small `(100% - 30px)/4`, medium `(100% - 10px)/2`, wide 100% |
| Cost | Large library | Needs React | jQuery-like custom core |
| Verdict | **Adapt the idea**: shared hinge, correct CSS signs | **Adapt the idea**: pointer tilt. Avoid its details below | **Avoid code**; the percent grid agrees with our own derivation |

Defects seen in metro-react-ui (by reading, not running): tilt uses `translateZ(+25px)`, which moves the tile toward the viewer, while Microsoft's pushes it away; its turnstile keeps XAML's negative angle, the opposite sign to WinJS.

Primary reference, not a web project: https://github.com/microsoftarchive/WindowsPhoneToolkit at `4e4fd5d36c769c004f7ccc7daf78a5ffb8ef18df`, Ms-PL, archived. Use it for numbers, not code.

Also seen: olton/metroui (MIT, active, `32eb608d16e01afd39231579f0aff8620ef1f68e`). Its tiles are Windows 8 desktop sizes with 6 px rounded corners, so it is a poor match.
