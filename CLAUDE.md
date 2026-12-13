# Power in Motion — PSP Experience Room (Elsewedy Electric)

Website about the real 70 m² PSP exhibition room (Building 19), with an interactive 3D room built in code.

## Files
- index.html — the scroll-story website: a silver slide switch (lever3d.js, three.js, front view: a black grip bar on a carriage that slides down a vertical slot, the slot filling with blue light; the SVG stays as a fallback) slid down by scrolling the hero powers the site on (body.on), then client → insight → idea → room plan → rationale → technology → dive (img/r_room.jpg grows from a card to full screen, then fades into the model) → the 3D room (#journey, one screen high: a bar with Start the tour, Previous / Next, a dot per stop and Whole room, plus one info card #x3card; above the bar three mode buttons (`#x3modes`): Stop by stop, Auto tour (room3d's walk along the route, Pause/Resume), Walk freely (first person, arrow keys or the on-screen pad; hides the bar and card); room3d's own list, sheet, plate and view buttons are hidden on this page; tapping a number or an exhibit keeps the bar in step through the `r3` select event; arrow keys step while the room is on screen; on touch screens the whole-room view turns OrbitControls off and sets the canvas to touch-action pan-y, so a swipe scrolls the page past the 3D instead of trapping it, and while a stop is open on a phone the mode switch is hidden so the card and the bar fit) → finale. Everything 3D stays on this page: index.html does not link to tour.html. Text motion: data-split word reveals, .neon flicker titles, scroll-lit insight words, kicker decode, marquee bands. Parallax via data-par, wheel smooth-scroll, Web Audio sound effects (no files, off until the Sound button). index.old.html is the previous version.
- tour.html — the client presentation: cover sheet (Start the tour / Look around), then the same simple controls as the website: a small title with Cover, an Options menu (plan view, white model, remove the middle wall, show the route), the same three mode buttons (Stop by stop, Auto tour, Walk freely; the cover also offers Walk freely), one bar at the bottom (Start the tour, ‹, Next, a dot per stop, Whole room) and the stop sheet on the right. The old left column, top bar, status strip and zoom are still in the HTML (room3d.js needs their buttons) but hidden. Has its own CSS (does not use room3d.css) and fills stop sheets through `window.PSP_panel`. `data-tour="1"` on #room3d turns on wheel zoom and pan.
- data.js — the experience data `window.PSP_X` (one row per stop: image, name, question, text, steps, 5D role, Quality role, pin x, pin y, zoom). Shared by both pages.
- room3d.js — the 3D room, shared by both pages; room3d.css styles its UI on index.html only. room3d.js sends `r3` events on #room3d and exposes `window.__r3` (setStyle, view, drawing, plan data) for the tour UI (three.js 0.160, local in lib/ via an importmap; no CDN, no build step).
- lever3d.js — the hero slide switch in 3D (brushed silver plate, vertical slot, black grip bar, blue lamp and slot light); reads window.LEVER.shown (0 OFF … 1 ON) and body.on from the page script, gives window.LEVER3D.spark() for the sparks.
- img/ — room.jpg + s01..s09.jpg renders, one per experience.

## Room plan (metres, x = east, z = south, ceiling 3.2)
- Floor: (0,0) (7,0) (7,2) (10.45,2) (10.45,7.35) (0,7.35). L-shape.
- Entry door on z=2 wall, x 8.2–9.8. Exit door on x=7 wall, z 0.2–1.8. Lobby outside x 7–11, z −1..2.
- Column x 2.4–3.3, z 3.15–3.65 (wrapped as the LED pillar). Middle wall z=3.65, x 3.3–7. West wall is glazing.

## Stops (journey order, from the "Power in Motion" concept PDF, Dec 2026)
1 Power switch kiosk (slim brushed-silver totem with a black glass screen: a power button that slides down a slot, "Slide down" → "Power on", drawn in `drawKiosk`) + screen on the x=7 wall · 2 Digital host (portrait screen, silver frame, east wall) · 3 Interactive walls: 3a the south wall (Generation / Transmission / Distribution, drawn live in `drawIW`), 3b the west wall panorama (img/p_pano.jpg) · 4 Projected light trail (smooth strands along `LINE`, ring at 6.35, 6.01) · 5 Electrical equipment and drawings (curved white bench x 3.70–6.71, z 3.76–4.46, glass cases + tablets, drawings on the divider) · 6 Turbine display round the column (x 2.02–3.48, z 2.97–3.88) · 7 Circular scale model (centre 2.8, 1.38, r 0.82, so the walk can pass between it and the turbine display; hydro, solar, wind sites in `SITES`; gold ring on the chosen one; glowing ceiling disc above) · 8 Project selection touchscreen (curved console centred 5.2, 1.44, leaving a walkway beside the model) · 9 Project screen on the north wall (x 1.3–6.9), showing img/p_hydro|p_solar|p_wind.jpg; the chosen project cycles every 6 s (`PROJ`, `projOn`).
No VR, no QR, no AR.

## Look (from the "Power in Motion" renders)
- Dark blue-grey polished floor, deep blue-grey walls, dark ceiling with silver ribs, blue light lines (`M.amber` and `M.amberSoft` are blue now; `M.copperMetal` is silver; `M.counter` is the white furniture, toned so it reads white under the spots).
- Screen images p_*.jpg are crops of the PDF renders; s02, s05, s06 are still used for the host, the drawings and the turbine.
- Clicking an exhibit raycasts it (`pickAt`), the camera steps up to it (`approach`, `CLOSE`, or `userData.face` for the west wall) and the HTML plate `#r3plate` opens beside it. Parts named on the plate: stop 5's three products, stop 3's two walls. On index.html the plate replaces the stop sheet; on tour.html the stop sheet is the label. Clicks pass through visitors (`noPick`) and fall back to the nearest stop number (`byPin`). Stop numbers and ENTRY/EXIT labels show only in the overview and plan.
- UI accent is blue (#3E9BFF / #8CC8FF) on dark glass in tour.html, the website's journey UI, the plate and the pins. The website hero keeps its brass lever.

## Rules
- Keep the 3D code-built (do not import a GLB). Keep it accurate to the plan.
- `glide(p)` (damped camera between stops, `VIA` holds detours round the middle wall) is kept in room3d.js but no page uses it now. Inside the room the camera may look up (maxPolarAngle 0.66π in focus mode).
- The ceiling art piece over the model (group `feat`, visible in every view except the plan and the white model): three stepped dark rings with light lines, round a disc of moving electric strands (a ShaderMaterial; custom shaders need the logdepthbuf chunks because the renderer uses a logarithmic depth buffer).
- Camera per stop is in `VIEWS`, hotspots in `HOT`. Overview `OVER`, top view `TOP`. Plan measurements in `DIMS`.
- Design option: the middle wall (and its 3 X-ray screens) can be removed with the tour's "Remove wall" button (`setMidWall`); the 2D plans in tour.html follow `wallOn`.
- First-person walk collides with `SEGS` (walls) and `OBST` (pillar, tables, plinths, totem); update them if the layout changes Visitors are added to `OBST` too, so keep the walk start (`startFP`) clear of them; a walker inside an obstacle may always move out. Arrow keys walk in Walk mode; in the tour, left/right arrows step through the stops otherwise.
- When a stop is open, the subject stays centred between the list and the panel (camera.setViewOffset).
- Test at 100% browser zoom on a ~1875 px wide screen. Things that look oversized are too big.
- Bump the `?v=` on the room3d.js, lever3d.js and data.js imports in index.html and tour.html when they change, so browsers drop their cached copy.
- Run: `python3 -m http.server 8765` in this folder, open http://localhost:8765
