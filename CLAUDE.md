# POWER ON — PSP Experience Room (Elsewedy Electric)

Website about the real 70 m² PSP exhibition room (Building 19), with an interactive 3D room built in code.

## Files
- index.html — the scroll-story website: a brass lever (lever3d.js, three.js, front view; the SVG stays as a fallback) pulled by scrolling the hero powers the site on (body.on), then client → insight → idea → rationale → room plan → journey in 3D (#room3d pinned inside #journey; scroll position calls __r3.select per stop, overview before, top view after; window.PSP_panel draws the stop sheet) → technology → finale. Text motion: data-split word reveals, .neon flicker titles, scroll-lit insight words, kicker decode, marquee bands. Parallax via data-par, wheel smooth-scroll, Web Audio sound effects (no files, off until the Sound button). index.old.html is the previous version.
- tour.html — the client presentation: cover sheet, title block, journey list, live key plan, stop sheets, view modes (overview, plan, guided tour, walk through) and render styles (lit room, white model). Has its own CSS (does not use room3d.css) and fills stop sheets through `window.PSP_panel`. `data-tour="1"` on #room3d turns on wheel zoom and pan.
- data.js — the experience data `window.PSP_X` (one row per stop: image, name, question, text, steps, 5D role, Quality role, pin x, pin y, zoom). Shared by both pages.
- room3d.js — the 3D room, shared by both pages; room3d.css styles its UI on index.html only. room3d.js sends `r3` events on #room3d and exposes `window.__r3` (setStyle, view, drawing, plan data) for the tour UI (three.js 0.160, local in lib/ via an importmap; no CDN, no build step).
- lever3d.js — the hero switch in 3D; reads window.LEVER.shown (0 OFF … 1 ON) and body.on from the page script, gives window.LEVER3D.spark() for the sparks.
- img/ — room.jpg + s01..s09.jpg renders, one per experience.

## Room plan (metres, x = east, z = south, ceiling 3.2)
- Floor: (0,0) (7,0) (7,2) (10.45,2) (10.45,7.35) (0,7.35). L-shape.
- Entry door on z=2 wall, x 8.2–9.8. Exit door on x=7 wall, z 0.2–1.8. Lobby outside x 7–11, z −1..2.
- Column x 2.4–3.3, z 3.15–3.65 (wrapped as the LED pillar). Middle wall z=3.65, x 3.3–7. West wall is glazing.

## Stops (journey order)
1 POWER ON totem + big screen · 2 AI host · 3 journey wall (south, 9.6 m) · 4 power line in floor · 5 smart objects (transformer, switchgear, breaker) · 6 LED pillar · 7 Living Grid model (synced with 9) · 8 project map table + map wall · 9 city wall.
No VR, no QR, no AR.

## Look (from the client's renders, Dec 2026)
- Dark polished stone floor (`stone()` canvas over the Reflector), warm taupe plaster walls with a shadow-gap skirting and a copper light line, recessed downlights and linear slots in a dark ceiling, frameless LED screens, copper door frames and copper floor line (`M.amber` is copper now).
- West wall: the glazing is lined with a copper parametric wave wall (fins + backlit wave).
- Stop 5 is a gallery setting: a low off-white platform (x 3.8–6.7, z 3.77–4.79) with three matte plinths of different heights (`P5`: transformer 0.85 m back left, switchgear 0.55 m front centre, breaker 1.0 m back right), a small label screen set in each plinth front and a spotlight over each. Stop 7's model sits in a glass case with a touch kiosk at its south-east end. Scale figures (`person`) are plain matte with no faces. No label stands (`lectern` is kept but not placed).
- Clicking an exhibit raycasts it (`pickAt`), the camera steps up to it (`approach`, `CLOSE`) and the HTML museum plate `#r3plate` opens beside it. Stop 5's three objects are named on the plate. On index.html the plate replaces the stop sheet; on tour.html the stop sheet is the label and the plate stays hidden. Clicks pass through visitors (`noPick`), reach wall screens behind their wall, pick the floor power line, and fall back to the nearest stop number (`byPin`). Stop numbers and ENTRY/EXIT labels show only in the overview and plan.

## Rules
- Keep the 3D code-built (do not import a GLB). Keep it accurate to the plan.
- Camera per stop is in `VIEWS`, hotspots in `HOT`. Overview `OVER`, top view `TOP`. Plan measurements in `DIMS`.
- Design option: the middle wall (and its 3 X-ray screens) can be removed with the tour's "Remove wall" button (`setMidWall`); the 2D plans in tour.html follow `wallOn`.
- First-person walk collides with `SEGS` (walls) and `OBST` (pillar, tables, plinths, totem); update them if the layout changes.
- When a stop is open, the subject stays centred between the list and the panel (camera.setViewOffset).
- Test at 100% browser zoom on a ~1875 px wide screen. Things that look oversized are too big.
- Run: `python3 -m http.server 8765` in this folder, open http://localhost:8765
