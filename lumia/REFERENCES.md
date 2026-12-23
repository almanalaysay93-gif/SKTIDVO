# References

Agent 11, 2026-12-23. IDs are in research/SOURCE_LEDGER.md. "Tested" means this review's Chromium run (research/FEATURE_REVIEWS.md). Reference facts come from Agent 15's notes; the live metro-react-ui demo was not viewed.

## Steal
| What | Source |
|---|---|
| Four-column grid, one gutter everywhere, medium and wide tiles mixed on black | S1, S5 |
| Name bottom-left, plain white icon, large light number beside it | S2 |
| Wide tile for the "today" summary: one large line, smaller lines under it | S2 |
| Large, light, lowercase page title; size and weight make the hierarchy, not boxes | S8, S12 |
| Outlined buttons that fill when pressed | S17, S18 |
| The pressed point sinks: 17.2deg total, 25px push | S23; signs tested |
| New page swings in from the left hinge, 80deg to 0 in 350ms | S24, S27; tested |

## Beat
| Weakness | Source | Our answer |
|---|---|---|
| White on bright cyan is only 2.90:1 | S4, S5 | Darkened accents at 4.5:1 or better |
| Labels hidden behind "..." in the app bar | S20 | Labels always shown |
| Small, thin controls | S9 | 56px targets, 18px body text |
| Tilt pulls the edge away from the finger, so edge taps miss | S23 formula, tested in a browser | Reset on release, capture the mouse: 16 of 16 hits |
| Out-then-in page change takes 600ms | S24 | Data at once, incoming motion only |
| Web port tilts toward the viewer and reverses the turnstile sign | S29, by code reading | Correct signs, tested |

## Avoid
| Pattern | Source |
|---|---|
| Photos behind tile text | S6 |
| Empty strip at the right of the tiles | S7 |
| Rounded tile corners, shadows, gradients | S13; olton/metroui in research/REPOSITORIES.md |
| Flipping or live-rotating tiles | BUILD_BRIEF.md, decision 7 |
| Red, crimson, orange, amber or yellow as a section colour | ORCHESTRATOR.md, Decisions |
| Page returning from -50deg: wider than a 320px screen | S24; tested |
| Entrance motion on every render | css/views.css, css/layout.css; tested |
| Code from SniperGER/MetroUI: no licence found | research/REPOSITORIES.md |

## Questions for Grill Me
None. Discovery is closed.
