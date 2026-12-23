# Feature approaches

Accessed 2026-12-23. Tools: `gh search repos`, `gh` code search, WebSearch.
Repository queries: "windows phone tiles css", "metro tiles tilt javascript", "turnstile windows phone css", "tilt effect windows phone css" (no results); "winjs", "metro ui css", "windows phone toolkit" (results). Repository search matches names and descriptions, so unlabelled projects may be missed.

## Feature A: tilt press

- **Owner / task ID:** not supplied; coordinator to fill in. **Existing code inspected:** `css/tokens.css` only (current press style is an inset shadow).
- **Requirements:** every button animates on press; transform and opacity only; reduced motion; no dependency; works with keyboard.
- **Candidates:** Toolkit `TiltEffect.cs` [S23], metro-react-ui `TiltEffect.tsx` [S29], WinJS `pointerDown` [S27].

| Approach | Fit | Risk | Effort |
|---|---|---|---|
| 1. One delegated `pointerdown` listener sets two CSS variables; CSS does the transform | Authentic: the pressed point sinks | Must clear on `pointerup`, `pointercancel` and scroll start | Small |
| 2. CSS `:active` with a scale (WinJS uses .975, 167 ms) | Simple, no JS | Not a tilt | Smallest |
| 3. Pointer tracking per component (metro-react-ui) | Follows the finger | More listeners; `setPointerCapture` could interfere with scrolling (inference) | Medium |

**Recommendation:** 1, with 2 as the fallback for keyboard activation and no-JS. Implement independently.

```css
transform: perspective(600px) translateZ(var(--tz)) rotateX(var(--rx)) rotateY(var(--ry));
/* x, y = touch position 0..1 inside the element
   ry = (x - .5) * 17.2deg ; rx = (.5 - y) * 17.2deg
   tz = -25px * (1 - |x - .5| - |y - .5|) */
```

Signs were worked out from the source's direction, not tested in a browser. 600 px perspective is WinJS's value for turnstile, not a published tilt value. **Advice:** use about half the angle on wide tiles and full-width buttons, whose edges travel further. Return over 100 ms; the original 200 ms hold is optional and may feel slow.

**Validation:** press each corner and see that corner sink; scroll starting on a tile leaves nothing stuck; Enter and Space give feedback; reduced motion shows no rotation; the hit area stays at least 56 px.
**Research gate:** READY for Agent 11's comparison.

## Feature B: tile-to-page transition

- **Owner / task ID:** not supplied. **Existing code:** router not inspected.
- **Requirements:** tile opens into its screen; focus moves correctly; no delay to medical data; reduced motion; no dependency.
- **Candidates:** Toolkit Turnstile storyboards [S24], Toolkit feather effect [S26], WinJS turnstile and continuum [S27].

| Approach | Fit | Risk | Effort |
|---|---|---|---|
| 1. Turnstile on the incoming screen only: `rotateY(80deg)` to 0, left hinge, 350 ms | Recognisably Lumia; one element | Loses the exit half | Small |
| 2. Full turnstile: old out 250 ms, then new in 350 ms | Most authentic | 600 ms in sequence; two screens to manage | Medium |
| 3. Feathered tiles: 40-50 ms stagger, shared hinge | Signature Start-screen exit | Eight tiles add about 350 ms; many layers | Medium |
| 4. Continuum: page scales .5 to 1, title moves | Closest to "opens into" | Three moving parts | Medium-high |
| 5. View Transitions API, tile grows into the page | Literal "tile opens" | Not a WP effect; browser support not checked here | Medium |

**Recommendation:** 1 as the base, with a short exit (250 ms or less) only if it does not delay navigation. On Back, bring the screen in from `rotateY(-50deg)`. Render data at once and animate over it. For sheets, use slide up: 200 px, 350 ms in, 250 ms out.
**CSS signs:** WinJS uses +80 in and -50 out on forward. XAML shows the opposite signs.
**Validation:** rapid double taps, Back mid-animation, focus lands on the new heading, no horizontal scroll during rotation at 320 px, reduced motion swaps instantly, screen readers see one screen only.
**Research gate:** READY for Agent 11's comparison.

**Decision (both):** pending coordinator and worker. No attribution is needed if implemented independently; copying WinJS code would require its MIT notice.
