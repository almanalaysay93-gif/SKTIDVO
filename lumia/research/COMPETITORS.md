# Visual references

Not market competitors: the request is about a visual style, so these are look references. Accessed 2026-12-23. IDs refer to SOURCE_LEDGER.md.

| Reference | Fit | Strength | Friction for this app | Mobile evidence | Use | Confidence |
|---|---|---|---|---|---|---|
| WP8 Start screen [S5] | The target era | Exact tile grid on black, mixed sizes | Bright cyan with white text is only 2.90:1 | Phone screenshot, 240 x 400 | Adopt grid, darken colours | High on layout; low resolution |
| Microsoft tile sizing diagrams [S2, S3] | Tile anatomy | Dimensioned text, icon, count | Written for app icons, not health data | Official drawings | Adopt | High |
| Microsoft theme sample page [S9] | Inner screens | Header, controls, app bar together | Small, and controls are thin for elderly users | Official drawing | Adapt with 56 px targets | High |
| WP8.1 Start [S6] | Later variant | Shows dense layout | Photo behind text harms reading | Phone screenshot | Avoid the photo effect | High |
| WP7 Start [S7] | Earlier variant | Large, clear tiles; count beside icon | Wastes the right strip | Phone screenshot | Borrow count style only | High |
| metro-react-ui showcase, https://metro-ui-demo.fajstudio.me/ [S29] | Live web version | Tiles, pivot, tilt, app bar in a browser | One developer's reading of the style | URL returned 200; **not viewed in a browser** | Agent 11 to inspect at 390 and 1440 | Medium |

Best three for Agent 11:
1. Microsoft tile guidelines [S2]. Question: does our tile anatomy match at 320 px with Cebuano and Tagalog names?
2. Windows Phone Toolkit source [S23, S24]. Question: which transition suits tile-to-screen on low-end phones?
3. metro-react-ui [S29]. Question: where does it depart from sources 1 and 2?
