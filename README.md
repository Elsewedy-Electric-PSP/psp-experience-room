# Power in Motion — PSP Experience Room

Website and interactive 3D tour of the PSP experience room (Elsewedy Electric, Building 19).

- `index.html` — the scroll-story website (opens on the brass power lever, then the 3D journey)
- `tour.html` — the client presentation of the 3D room

Static site, no build step. three.js is included in `lib/`. To run locally: `python -m http.server 8765` in this folder, then open http://localhost:8765
