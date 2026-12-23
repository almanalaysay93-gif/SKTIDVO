# Source ledger

All accessed 2026-12-23. MS = `https://learn.microsoft.com/en-us/previous-versions/windows/apps/`. TK = `https://github.com/microsoftarchive/WindowsPhoneToolkit/blob/4e4fd5d36c769c004f7ccc7daf78a5ffb8ef18df/`. Microsoft docs, images and screenshots are reference only; nothing was copied into the repo.

| ID | Source | Evidence | Type and limits |
|---|---|---|---|
| S1 | MS`hh202948(v=vs.105)` | WXGA tile sizes | Fact, official. Gutter, margin and 480 values are derived |
| S2 | MS`jj662924(v=vs.105)` and its sizing image | Iconic tile layout, icon boxes, 19/13 px gaps | Fact, official; image viewed. It draws small as 158, table says 159 |
| S3 | MS`jj662925(v=vs.105)` and its sizing image | Flip tile text inset, 59 px count circle | Fact, official; image viewed |
| S4 | MS`ff402557(v=vs.105)`, image MS`images/hh202878.themes_concept_accentcolors(en-us,vs.105).png` | 20 accent names, RGB, hex | Fact, official; table exists only as an image. Pink row inconsistent |
| S5 | https://en.wikipedia.org/wiki/File:Windows_Phone_8_StartScreen.png | 240 x 400 WP8 Start; pixel-measured | Observation at half scale; fair-use image |
| S6 | https://en.wikipedia.org/wiki/File:WP8.1_Start_Screen.png | Six-column WP8.1 Start | Observation; fair use |
| S7 | https://en.wikipedia.org/wiki/File:WP7_screenshot.webp ; https://www.windowscentral.com/microsoft-announces-new-start-screen-windows-phone-8 | WP7 layout; WP8 removed the right-hand strip | Observation; press |
| S8 | MS`ff769552(v=vs.105)` | Font names, sizes, text styles, 3 px border, 12 px margins | Fact, official |
| S9 | MS`images/hh202878.ux_interactions_themes_01(en-us,vs.105).png` | Page header, checkbox, radio, app bar picture | Observation, official image |
| S10 | https://github.com/qt/qtdeclarative/blob/61a231bd831bff697a2878720ec2e4fdfcf78f25/src/quickcontrols/doc/src/qtquickcontrols-universal.qdoc | Taupe `#87794E`; 18 of the 20 S4 hexes match | Secondary. Its Cobalt is `#3E65FF`, not the WP value; it omits Sienna |
| S11 | https://github.com/duchuule/snes8x/blob/a01b2d0a41de1209b3c19e19ca3f5013f1a8d4ea/WP8Snes9x/WP8Snes9x/DarkTheme.xaml | Dark theme values, pivot opacity .4, pivot 72, panorama 66 | Secondary: an app's theme file that appears to be the SDK theme. Its sizes match S8 |
| S12 | https://learn.microsoft.com/en-us/archive/blogs/africaapps/uxui-guidelines-for-windows-phone-8 | Margins, 12 px rhythm, headings, tilt on lists, no back buttons | Microsoft staff blog, not a specification |
| S13 | MS`jj662929(v=vs.105)`; S12 | Tile design guidance; no rounded corners | Official / staff blog |
| S14 | https://learn.microsoft.com/en-us/typography/font-list/selawik | Purpose, OFL 1.1, weights, Latin coverage | Fact, official |
| S15 | https://github.com/microsoft/Selawik at `89362e84731d1f5777fa078fd4d5ebbd339e4378`, release 1.01 | Known issues; WOFF2 names and sizes from the archive listing | Fact. Fonts not installed or rendered |
| S16 | https://github.com/google/fonts/tree/main/ofl/opensans , https://github.com/google/fonts/tree/main/ofl/sourcesans3 , https://fonts.google.com/metadata/fonts | OFL text, weights | Fact. Resemblance to Segoe is judgement |
| S17 | https://github.com/yangzhongke/Windows-Phone-Emulator/blob/6766c7a1cbfcd6ed2fa5c36ced0581c5c1fd4e50/Microsoft.Phone/System.Windows.xaml | WP7-style button inversion, text box, slider | Secondary copy of control templates; licence not checked, read only |
| S18 | https://github.com/BelledonneCommunications/linphone-wp/blob/d5cb8348f7498cae764283c060ba9166e4c69176/Linphone/App.xaml | WP8 button: accent fill on press | Secondary; a second app (ScottIsAFool/InTwo) has the same template |
| S19 | TK`Microsoft.Phone.Controls.Toolkit.WP8/Themes/Generic.xaml`, TK`Microsoft.Phone.Controls.Toolkit.WP7/Themes/Generic.xaml`, TK`Microsoft.Phone.Controls.Toolkit/CustomMessageBox/CustomMessageBox.cs` | Toggle, dialog, busy dots | Fact for the Toolkit controls; the OS versions may differ |
| S20 | MS`ff431813(v=vs.105)` | App bar 72 px, lowercase menu, ellipsis | Fact, official |
| S21 | MS`ff431806(v=vs.105)` | Icon 48/26 px, system-drawn circle | Fact, official |
| S22 | MS`jj662938(v=vs.105)` | Toast duration, accent, contents | Fact, official |
| S23 | TK`Microsoft.Phone.Controls.Toolkit/Effects/TiltEffect.cs` | Tilt constants and formula, commented "Shell values" | Fact, Ms-PL source read |
| S24 | TK`Microsoft.Phone.Controls.Toolkit/Transitions/Storyboards/` (Turnstile*, Swivel*, Slide*) | Angles, times, ExponentialEase 6 | Fact. Swivel-out uses exponent 15; slide-down-out uses ease-out |
| S25 | https://visuallylocated.azurewebsites.net/post/2013/12/16/Creating-simple-page-transitions-using-Storyboards-Turnstile-transition.aspx | Hinge at left edge, 350 ms | Developer blog; its angles are 75/-90 |
| S26 | TK`Microsoft.Phone.Controls.Toolkit/Effects/TurnstileFeatherEffect.cs` | Stagger delays | Fact |
| S27 | https://github.com/winjs/winjs/blob/b9e0b33f76c57caac941c9b1885bf69443320b1c/src/js/WinJS/Animations.js | CSS turnstile, slide, continuum | Fact, Microsoft MIT source |
| S28 | MS`hh202871(v=vs.105)` | Motion principles, easing types | Fact, official; gives no durations |
| S29 | https://github.com/fangeles02/metro-react-ui at `86a5c4503f57fea2a3eeda756812bded3d379a50` | Modern web port | Secondary; README says 100% AI-assisted |

Failed or empty: CodeProject and marcofranssen.nl colour articles (no content), Stack Overflow and blogs.windows.com (403), Wikimedia Commons search (busy).
