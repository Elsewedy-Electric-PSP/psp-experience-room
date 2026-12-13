import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { S, liveTex, PROG, updateLive, playAll } from './content.js?v=21';

// Room built from the architect's plan, in metres. x = east, z = south, y = up.
// L-shape: upper bay 7.0 x 3.65, lower bay 10.45 x 3.7, entry nook 3.45 x 1.65, clear height 3.2.
const X = window.PSP_X;
const $ = id => document.getElementById(id);
const host = $('room3d'), wrap = $('r3c');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const H = 3.2, T = 0.15;
const TOUR = host.dataset.tour === '1'; // full-screen tour page: wheel zoom, pan, no render images in the panel

// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', logarithmicDepthBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
wrap.appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color('#05070A');
scene.fog = new THREE.Fog('#05070A', 24, 44);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.4;

const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
const C = new THREE.Vector3(5.4, 0, 3.8);
camera.position.set(17, 15, 19);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.copy(C);
Object.assign(controls, { enableDamping: true, dampingFactor: 0.08, enableZoom: TOUR, enablePan: TOUR, screenSpacePanning: false, minDistance: 1.2, maxDistance: 34, zoomSpeed: 0.8, maxPolarAngle: Math.PI * 0.48, rotateSpeed: 0.6, autoRotateSpeed: 0.35 });
const TMIN = new THREE.Vector3(-1, 0, -1.5), TMAX = new THREE.Vector3(11.5, 3, 8.5); // keep panning on the room

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.55, 0.5, 0.95);
composer.addPass(bloom);
composer.addPass(new OutputPass());

// ---------- materials ----------
const col = (r, g, b) => new THREE.Color(r, g, b);
const M = {
  wall: new THREE.MeshStandardMaterial({ color: '#2a3449', roughness: 0.5, metalness: 0.25 }), // deep blue-grey wall panels
  copperMetal: new THREE.MeshStandardMaterial({ color: '#c9d1db', roughness: 0.22, metalness: 1 }), // brushed silver trims (name kept)
  counter: new THREE.MeshStandardMaterial({ color: '#9ea9b8', roughness: 0.24, metalness: 0.1 }), // gloss white furniture (reads white under the spots)
  counterTop: new THREE.MeshStandardMaterial({ color: '#b4bdca', roughness: 0.16, metalness: 0.1 }),
  plinth: new THREE.MeshStandardMaterial({ color: '#8f8a83', roughness: 0.95, metalness: 0 }), // gallery plinths and platform: matte off-white
  walnut: new THREE.MeshStandardMaterial({ color: '#3a271a', roughness: 0.55, metalness: 0 }),
  person: new THREE.MeshStandardMaterial({ color: '#b9b2a7', roughness: 0.92 }),  // architectural scale figures: plain matte, no faces
  person2: new THREE.MeshStandardMaterial({ color: '#a9a296', roughness: 0.92 }),
  skin: new THREE.MeshStandardMaterial({ color: '#d8d3ca', roughness: 0.92 }),
  wallTop: new THREE.MeshStandardMaterial({ color: '#3a4558', roughness: 0.6 }),
  ceil: new THREE.MeshStandardMaterial({ color: '#070a11', roughness: 0.6, envMapIntensity: 0.12, side: THREE.DoubleSide, transparent: true }),
  dark: new THREE.MeshStandardMaterial({ color: '#101419', roughness: 0.35, metalness: 0.55 }),
  bezel: new THREE.MeshStandardMaterial({ color: '#050608', roughness: 0.4, metalness: 0.6 }),
  brass: new THREE.MeshStandardMaterial({ color: '#b08a4a', roughness: 0.3, metalness: 1 }),
  steel: new THREE.MeshStandardMaterial({ color: '#8b949c', roughness: 0.38, metalness: 0.85 }),
  paint: new THREE.MeshStandardMaterial({ color: '#8e979e', roughness: 0.45, metalness: 0.35 }),
  porcelain: new THREE.MeshStandardMaterial({ color: '#6b3b27', roughness: 0.3, metalness: 0.1 }),
  model: new THREE.MeshStandardMaterial({ color: '#bdb8ae', roughness: 0.6, metalness: 0.05 }),
  glass: new THREE.MeshPhysicalMaterial({ color: '#7fa6bd', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.09, depthWrite: false }),
  blind: new THREE.MeshStandardMaterial({ color: '#2a3138', roughness: 0.7 }),
  amber: new THREE.MeshBasicMaterial({ color: col(0.4, 1.25, 2.9), toneMapped: false }), // blue light lines (name kept)
  amberSoft: new THREE.MeshBasicMaterial({ color: col(0.2, 0.62, 1.5), toneMapped: false }),
  gold: new THREE.MeshBasicMaterial({ color: col(2.8, 1.9, 0.5), toneMapped: false }), // the project ring on the model
  blue: new THREE.MeshBasicMaterial({ color: col(0.35, 1.25, 2.4), toneMapped: false }),
  green: new THREE.MeshBasicMaterial({ color: col(0.45, 2.1, 0.8), toneMapped: false }),
  slot: new THREE.MeshBasicMaterial({ color: col(1.45, 1.55, 1.75), toneMapped: false }),
  water: new THREE.MeshStandardMaterial({ color: '#0f5a86', roughness: 0.1, metalness: 0.3, emissive: '#06304a' }),
  city: new THREE.MeshStandardMaterial({ color: '#6d6a64', roughness: 0.6, emissive: new THREE.Color('#ff9a2e'), emissiveIntensity: 0 }),
};
const lambda = (fn) => fn();
function box(w, h, d, mat, x, y, z, parent = scene) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); parent.add(m); return m; }
function cyl(rt, rb, h, mat, x, y, z, parent = scene, seg = 20) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(x, y, z); parent.add(m); return m; }

// ---------- textures ----------
const loader = new THREE.TextureLoader();
const IMGS = {}, CLONES = {};
let need = true;
function tex(name, crop) {
  if (!IMGS[name]) { CLONES[name] = []; IMGS[name] = loader.load('img/' + name + '.jpg', () => CLONES[name].forEach(t => t.needsUpdate = true)); }
  const t = new THREE.Texture(); t.source = IMGS[name].source;
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const [x, y, w, h] = crop; t.repeat.set(w, h); t.offset.set(x, 1 - y - h);
  CLONES[name].push(t); return t;
}
const screenMat = (name, crop, k = 1) => new THREE.MeshBasicMaterial({ map: tex(name, crop), toneMapped: false, color: new THREE.Color(k, k, k), transparent: true });

// ---------- floor (reflective polished concrete) ----------
const PLAN = [[0, 0], [7, 0], [7, 2], [10.45, 2], [10.45, 7.35], [0, 7.35]];
const shp = () => new THREE.Shape(PLAN.map(([x, z]) => new THREE.Vector2(x, -z)));
const mirror = new Reflector(new THREE.ShapeGeometry(shp()), { textureWidth: 1024, textureHeight: 1024, color: 0xa9b8d2, clipBias: 0.003 });
function stone() { // polished dark stone, 1.2 m slabs with soft veins; 1024 px = 2.4 m
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'), R = (a, b) => a + Math.random() * (b - a);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { x.fillStyle = `hsl(${R(214, 222)},${R(14, 20)}%,${R(15, 18)}%)`; x.fillRect(i * 512, j * 512, 512, 512); }
  for (let v = 0; v < 22; v++) { // veins
    x.strokeStyle = `rgba(${R(110, 140)},${R(140, 170)},${R(190, 230)},${R(0.04, 0.12)})`; x.lineWidth = R(0.6, 2.4); x.beginPath();
    let px = R(0, 1024), py = R(0, 1024); x.moveTo(px, py); for (let k = 0; k < 8; k++) { px += R(-40, 140); py += R(-90, 90); x.lineTo(px, py); } x.stroke();
  }
  x.strokeStyle = 'rgba(0,0,0,.55)'; x.lineWidth = 2; [0, 512, 1024].forEach(v => { x.beginPath(); x.moveTo(v, 0); x.lineTo(v, 1024); x.moveTo(0, v); x.lineTo(1024, v); x.stroke(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 2.4, 1 / 2.4); t.anisotropy = 8; return t;
}
mirror.rotation.x = -Math.PI / 2; // (the mirror floor is no longer added: its reflection looked noisy)
const floorTop = new THREE.Mesh(new THREE.ShapeGeometry(shp()), new THREE.MeshStandardMaterial({ map: stone(), roughness: 0.42, metalness: 0, envMapIntensity: 0.35 }));
floorTop.rotation.x = -Math.PI / 2; floorTop.position.y = 0.003; scene.add(floorTop);
if (false) { // (old tile joints, replaced by the parquet)
  const pts = [];
  for (let x = 1.2; x < 10.45; x += 1.2) { const z0 = x < 7 ? 0 : 2; pts.push(x, 0.005, z0, x, 0.005, 7.35); }
  for (let z = 1.2; z < 7.35; z += 1.2) { const x1 = z < 2 ? 7 : 10.45; pts.push(0, 0.005, z, x1, 0.005, z); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  scene.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#1b232b', transparent: true, opacity: 0.7 })));
}
const lobby = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 3.0), new THREE.MeshStandardMaterial({ color: '#1d2433', roughness: 0.45, metalness: 0.1 }));
lobby.rotation.x = -Math.PI / 2; lobby.position.set(9.15, 0, 0.5); scene.add(lobby);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), new THREE.MeshStandardMaterial({ color: '#06080b', roughness: 1 }));
ground.rotation.x = -Math.PI / 2; ground.position.set(5, -0.05, 4); scene.add(ground);
const gh = new THREE.GridHelper(70, 70, '#0f151b', '#0c1116'); gh.position.set(5, -0.04, 4); scene.add(gh);

// ---------- walls ----------
const WALLS = [ // x1,z1,x2,z2, inner normal, two-sided
  [0, 0, 0, 7.35, 1, 0], [0, 0, 7, 0, 0, 1], [7, 0, 7, 0.2, -1, 0], [7, 2, 8.2, 2, 0, 1], [9.8, 2, 10.45, 2, 0, 1],
  [10.45, 2, 10.45, 7.35, -1, 0], [0, 7.35, 10.45, 7.35, 0, -1],
  [3.3, 3.65, 7, 3.65, 0, 0, 1], [7, 1.8, 7, 3.65, 0, 0, 1]];
const walls = WALLS.map((w, i) => {
  const [x1, z1, x2, z2, nx, nz, two] = w;
  const len = Math.hypot(x2 - x1, z2 - z1);
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.BoxGeometry(len + (two ? 0 : T), 1, T), [M.wall, M.wall, M.wallTop, M.wall, M.wall, M.wall]);
  g.add(m);
  g.position.set((x1 + x2) / 2 - nx * T / 2, 0, (z1 + z2) / 2 - nz * T / 2);
  g.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
  scene.add(g);
  // LED cove line on top of each wall (amber outside, blue on the inner walls)
  const cove = new THREE.Mesh(new THREE.BoxGeometry(len, 0.025, 0.035), two ? M.blue : M.amberSoft); g.add(cove);
  const sides = two ? [1, -1] : [nz || -nx]; // local z of the inner face(s)
  sides.forEach(sg => { box(len, 0.06, 0.03, M.bezel, 0, 0.03, sg * (T / 2 + 0.015), g); box(len, 0.012, 0.012, M.amberSoft, 0, 0.066, sg * (T / 2 + 0.024), g); }); // shadow-gap skirting with a copper light line
  const crowns = null;
  const o = { g, m, cove, crowns, nx, nz, two: !!two, eps: i * 0.002, h: H, ht: H, low: false, screens: [] };
  setWallH(o, H); return o;
});
function setWallH(o, h) { const hh = h + o.eps; o.m.scale.y = hh; o.m.position.y = hh / 2; o.cove.position.y = hh + 0.014; if (o.crowns) o.crowns.forEach(c => { c.position.y = hh - 0.14; c.visible = hh > 2.4; }); }
function wallFor(nx, nz, x, z) { return walls.find(w => !w.two && w.nx === nx && w.nz === nz && Math.abs((nx ? w.g.position.x + nx * T / 2 : w.g.position.z + nz * T / 2) - (nx ? x : z)) < 0.3); }

// ---------- ceiling with linear light slots ----------
const ceil = new THREE.Group(); scene.add(ceil);
const feat = new THREE.Group(); scene.add(feat); // the ceiling art piece over the model: shown in every view, even when the ceiling is cut away
const cm = new THREE.Mesh(new THREE.ShapeGeometry(shp()), M.ceil); cm.rotation.x = -Math.PI / 2; cm.position.y = H; ceil.add(cm);
[[0.5, 6.5, 1.0], [0.5, 6.5, 2.7], [0.6, 10.0, 4.55], [0.6, 10.0, 6.45], [7.6, 10.0, 2.85]].forEach(([a, b, z]) => box(b - a, 0.02, 0.05, M.slot, (a + b) / 2, H - 0.012, z, ceil));
for (let x = 1.0; x < 10.2; x += 1.6) for (const z of [3.2, 5.5]) { const d = cyl(0.05, 0.05, 0.006, M.slot, x, H - 0.006, z, ceil, 20); d.userData.noPick = true; } // recessed downlights
[[0.8, 6.2], [5.0, 6.2]].forEach(([a, b]) => { const d = cyl(0.05, 0.05, 0.006, M.slot, a, H - 0.006, 0.6, ceil, 20); const e = cyl(0.05, 0.05, 0.006, M.slot, b, H - 0.006, 0.6, ceil, 20); void d; void e; });
{ // silver ribs across the dark ceiling, broken around the light disc over the scale model
  for (let z = 0.35; z < 7.2; z += 0.42) { const x1 = z < 2 ? 6.9 : 10.3; const near = Math.abs(z - 1.46) < 1.4;
    (near ? [[0.1, 1.38], [4.22, x1]] : [[0.1, x1]]).forEach(([a, b]) => { const r = box(b - a, 0.05, 0.045, M.copperMetal, (a + b) / 2, H - 0.05, z, ceil); r.userData.noPick = true; }); }
  // the feature over the scale model: stepped rings, each with a light line on its lower edge, round a disc of moving electric light
  const FX = 2.8, FZ = 1.38, ringM = new THREE.MeshStandardMaterial({ color: '#08101d', metalness: 0.35, roughness: 0.4, envMapIntensity: 0.08, side: THREE.DoubleSide });
  const edgeM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.22, 0.7, 1.6), toneMapped: false });
  [[1.34, 0.0, 0.1], [1.2, 0.1, 0.1], [1.07, 0.2, 0.1]].forEach(([r, y0, h]) => { // radius, drop from the ceiling, height
    const band = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 96, 1, true), ringM); band.position.set(FX, H - y0 - h / 2, FZ); band.userData.noPick = true; feat.add(band);
    const lip = new THREE.Mesh(new THREE.RingGeometry(r - 0.14, r, 96), ringM); lip.rotation.x = Math.PI / 2; lip.position.set(FX, H - y0 - h, FZ); lip.userData.noPick = true; feat.add(lip);
    const glow = new THREE.Mesh(new THREE.TorusGeometry(r, 0.008, 8, 160), edgeM); glow.rotation.x = Math.PI / 2; glow.position.set(FX, H - y0 - h, FZ); glow.userData.noPick = true; feat.add(glow);
  });
  const plasma = new THREE.ShaderMaterial({ toneMapped: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, k: { value: 1 } },
    vertexShader: '#include <common>\n#include <logdepthbuf_pars_vertex>\nvarying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);\n#include <logdepthbuf_vertex>\n}',
    fragmentShader: `#include <logdepthbuf_pars_fragment>
      varying vec2 vUv; uniform float t; uniform float k;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a * n(p); p = p * 2.03 + 7.1; a *= 0.5; } return v; }
      float strand(vec2 p, float s){ float f = fbm(p + vec2(fbm(p * 0.7 + s + t * 0.06), fbm(p * 0.7 - s - t * 0.05)) * 1.6); return pow(1.0 - abs(f * 2.0 - 1.0), 70.0); }
      void main(){ vec2 c = vUv - 0.5; float r = length(c) * 2.0;
        vec2 p = c * 3.4;
        float l = strand(p, 0.0) + 0.7 * strand(p * 1.3 + 3.0, 4.0) + 0.45 * strand(p * 2.1 - 5.0, 9.0);
        float sparks = step(0.9965, h(floor(vUv * 220.0) + floor(t * 3.0))) * 0.8;
        vec3 base = mix(vec3(0.015, 0.06, 0.18), vec3(0.005, 0.02, 0.07), r);
        vec3 col = base + vec3(0.2, 0.6, 1.3) * l * 1.5 + vec3(0.5, 0.8, 1.1) * sparks * 0.6;
        col += vec3(0.15, 0.45, 1.0) * smoothstep(0.88, 1.0, r) * 0.7; // bright rim
        gl_FragColor = vec4(col * k, 1.0);
        #include <logdepthbuf_fragment>
      }` });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1.0, 96), plasma); disc.rotation.x = Math.PI / 2; disc.position.set(FX, H - 0.32, FZ); disc.userData.noPick = true; feat.add(disc);
  feat.userData.plasma = plasma;
  const pl = new THREE.PointLight('#5aaeff', 1.2, 4.0, 2); pl.position.set(FX, H - 0.6, FZ); feat.add(pl); feat.userData.pl = pl;
}
ceil.visible = false;

// ---------- screens (frameless LED with a thin black bezel) ----------
const groups = {}; const addTo = (id, o) => { (groups[id] = groups[id] || []).push(o); return o; };
const fades = [];
function screen(id, cx, cz, nx, nz, w, y0, y1, img, crop, k = 1) {
  const h = y1 - y0, g = new THREE.Group();
  g.position.set(cx + nx * 0.035, (y0 + y1) / 2, cz + nz * 0.035); g.rotation.y = Math.atan2(nx, nz); scene.add(g);
  box(w + 0.03, h + 0.03, 0.05, M.bezel, 0, 0, -0.027, g);
  const fw = 0.055, W2 = w + 0.03, H2 = h + 0.03; // gilded frame
  void fw; void W2; void H2; // frameless: the LED face runs to a hairline bezel
  const mat = img.isMaterial ? img : screenMat(img, crop, k);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); g.add(p); mat.userData.p = p;
  addTo(id, p);
  const wl = wallFor(nx, nz, cx, cz); if (wl) wl.screens.push(g);
  mat.userData.g = g; return mat;
}
const POWERED = []; const powered = (m, k = m.color.r) => { POWERED.push({ m, k }); return m; }; // screens that go dark while the room is switched off
const liveMat = (draw, w, h, k = 1, pow = true) => { const W = Math.round(Math.min(2048, 512 * w / h * (w > h ? 1 : 1.4))); const m = new THREE.MeshBasicMaterial({ map: liveTex(draw, W, Math.round(W * h / w)), toneMapped: false, transparent: true, color: new THREE.Color(k, k, k) }); return pow ? powered(m, k) : m; };
const powerScreen = screen(1, 7.0 + T / 2, 2.83, 1, 0, 1.45, 0.3, 2.95, liveMat(PROG.power, 1.45, 2.65, 0.9, false));
screen(2, 10.45, 2.88, -1, 0, 1.2, 0.2, 2.75, liveMat(PROG.host, 1.2, 2.55, 0.95));
{ // the host's portrait screen sits in a silver frame with a blue edge light
  const g = new THREE.Group(); g.position.set(10.45 - 0.05, 1.475, 2.88); g.rotation.y = -Math.PI / 2; scene.add(g); wallFor(-1, 0, 10.45, 2.88).screens.push(g);
  [[0, 1.35, 1.42, 0.09], [0, -1.35, 1.42, 0.09], [-0.67, 0, 0.09, 2.79], [0.67, 0, 0.09, 2.79]].forEach(([x, y, w, h]) => box(w, h, 0.07, M.copperMetal, x, y, 0, g));
  [[0, 1.3, 1.26, 0.012], [0, -1.3, 1.26, 0.012], [-0.62, 0, 0.012, 2.6], [0.62, 0, 0.012, 2.6]].forEach(([x, y, w, h]) => box(w, h, 0.075, M.amber, x, y, 0, g));
}
// south wall (3a): the interactive wall, drawn live: generation, transmission, distribution
const IW = document.createElement('canvas'); IW.width = 3072; IW.height = 800; const iwx = IW.getContext('2d');
const iwTex = new THREE.CanvasTexture(IW); iwTex.colorSpace = THREE.SRGBColorSpace; iwTex.anisotropy = 8;
const iwStatic = (() => { // sky, hills with wind turbines, a power plant, towers and the city, over water
  const c = document.createElement('canvas'); c.width = 3072; c.height = 800; const x = c.getContext('2d'), Wd = 3072, Hd = 800, rnd = (a, b) => a + Math.random() * (b - a);
  const sky = x.createLinearGradient(0, 0, 0, Hd); sky.addColorStop(0, '#04102a'); sky.addColorStop(0.55, '#0d2f6e'); sky.addColorStop(0.62, '#123c86'); sky.addColorStop(1, '#030a1c'); x.fillStyle = sky; x.fillRect(0, 0, Wd, Hd);
  for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(200,225,255,${rnd(0.15, 0.7)})`; x.fillRect(rnd(0, Wd), rnd(0, Hd * 0.45), 2, 2); }
  for (let i = 0; i < 9; i++) { x.fillStyle = `rgba(120,160,230,${rnd(0.04, 0.09)})`; x.beginPath(); x.ellipse(rnd(0, Wd), rnd(60, 300), rnd(200, 500), rnd(20, 50), 0, 0, 7); x.fill(); }
  const hz = 500; x.fillStyle = '#0b2147'; x.beginPath(); x.moveTo(0, hz); for (let u = 0; u <= 900; u += 20) x.lineTo(u, hz - 110 + Math.sin(u / 140) * 50 + u * 0.08); x.lineTo(900, hz); x.fill();
  x.fillStyle = '#0f3a2c'; x.beginPath(); x.moveTo(0, hz); for (let u = 0; u <= 800; u += 20) x.lineTo(u, hz - 50 + Math.sin(u / 90) * 22 + u * 0.05); x.lineTo(800, hz); x.fill();
  const turb = (tx, ty, s) => { x.strokeStyle = '#dfe9f7'; x.lineWidth = 5 * s; x.beginPath(); x.moveTo(tx, ty); x.lineTo(tx, ty - 190 * s); x.stroke(); x.lineWidth = 4 * s; for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.4; x.beginPath(); x.moveTo(tx, ty - 190 * s); x.lineTo(tx + Math.cos(a) * 95 * s, ty - 190 * s + Math.sin(a) * 95 * s); x.stroke(); } };
  [[120, 470, 1], [300, 455, 0.75], [450, 465, 0.6], [580, 470, 0.5], [690, 472, 0.42]].forEach(t => turb(...t));
  x.fillStyle = '#1c2c48'; [[860, 400, 260, 100], [940, 340, 90, 60]].forEach(r => x.fillRect(...r)); // power plant
  [[1010, 170], [1070, 190]].forEach(([u, top]) => { x.fillStyle = '#d9dde4'; x.fillRect(u, top, 30, 400 - top); x.fillStyle = '#c0392b'; for (let y = top + 30; y < 380; y += 70) x.fillRect(u, y, 30, 22); });
  for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(255,${rnd(200, 240)},150,${rnd(0.5, 1)})`; x.fillRect(rnd(860, 1120), rnd(400, 495), 4, 4); }
  const tower = (u, s) => { x.strokeStyle = '#9fb3cc'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(u - 26 * s, hz); x.lineTo(u, hz - 210 * s); x.lineTo(u + 26 * s, hz); for (let k = 1; k < 6; k++) { const y = hz - k * 34 * s, w = 26 * s * (1 - k / 6.2); x.moveTo(u - w, y); x.lineTo(u + w, y - 30 * s); x.moveTo(u + w, y); x.lineTo(u - w, y - 30 * s); } x.moveTo(u - 46 * s, hz - 170 * s); x.lineTo(u + 46 * s, hz - 170 * s); x.stroke(); };
  [[1320, 1], [1580, 0.9], [1820, 0.82]].forEach(t => tower(...t));
  for (let i = 0; i < 70; i++) { const u = 2040 + i * 14 + rnd(0, 8), h = rnd(40, 260) * (1 - Math.abs(i - 35) / 50); x.fillStyle = `hsl(220,40%,${rnd(10, 18)}%)`; x.fillRect(u, hz - h, 12, h); for (let k = 0; k < h / 14; k++) if (Math.random() < 0.55) { x.fillStyle = `rgba(255,${rnd(200, 235)},${rnd(140, 200)},${rnd(0.5, 1)})`; x.fillRect(u + 3, hz - h + 6 + k * 14, 3, 4); } }
  const wa = x.createLinearGradient(0, hz, 0, Hd); wa.addColorStop(0, '#0a2a66'); wa.addColorStop(1, '#020812'); x.fillStyle = wa; x.fillRect(0, hz, Wd, Hd - hz);
  x.save(); x.globalAlpha = 0.28; x.translate(0, 2 * hz); x.scale(1, -1); x.drawImage(c, 0, hz * 0.45, Wd, hz * 0.55, 0, hz * 0.45, Wd, hz * 0.55); x.restore();
  for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(120,190,255,${rnd(0.05, 0.22)})`; x.fillRect(rnd(0, Wd), rnd(hz + 10, Hd), rnd(30, 160), 2); }
  return c;
})();
const IWN = [[0.3, 'Generation'], [0.52, 'Transmission'], [0.74, 'Distribution']];
function drawIW(on, t) { // the wave of light and the three points; the one in use glows and shows its drawing
  const x = iwx, Wd = 3072, yy = u => 430 + Math.sin(u / Wd * Math.PI * 5 + 0.8) * 38;
  x.drawImage(iwStatic, 0, 0);
  for (let k = 0; k < 3; k++) { x.beginPath(); for (let u = 0; u <= Wd; u += 8) { const y = yy(u) + (k - 1) * 9; u ? x.lineTo(u, y) : x.moveTo(u, y); } x.strokeStyle = ['rgba(90,170,255,.18)', 'rgba(140,210,255,.95)', 'rgba(90,170,255,.18)'][k]; x.lineWidth = [18, 4, 18][k]; x.stroke(); }
  x.textAlign = 'center';
  IWN.forEach(([f, name], i) => { const u = f * Wd, y = yy(u), a = i === on;
    if (a) { const g = x.createRadialGradient(u, y, 4, u, y, 90); g.addColorStop(0, 'rgba(170,225,255,.95)'); g.addColorStop(1, 'rgba(60,150,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(u, y, 90, 0, 7); x.fill(); }
    x.strokeStyle = a ? '#e8f6ff' : 'rgba(200,230,255,.85)'; x.lineWidth = a ? 6 : 4; x.beginPath(); x.arc(u, y, a ? 30 : 22, 0, 7); x.stroke();
    x.fillStyle = '#e9f3ff'; x.font = '600 46px Inter, sans-serif'; x.fillText(name, u, 292);
    if (a) { x.strokeStyle = 'rgba(160,215,255,.9)'; x.lineWidth = 3; x.beginPath(); x.arc(u, 150, 92, 0, 7); x.stroke(); x.beginPath(); x.moveTo(u, 242); x.lineTo(u, y - 32); x.stroke();
      x.lineWidth = 3.5; x.beginPath(); // a line drawing of the stage inside the circle
      if (i === 0) { x.rect(u - 55, 128, 80, 50); x.moveTo(u + 66, 153); x.arc(u + 40, 153, 26, 0, 7); x.moveTo(u - 40, 128); x.lineTo(u - 40, 100); x.moveTo(u - 15, 128); x.lineTo(u - 15, 108); }
      else if (i === 1) { x.moveTo(u - 34, 222); x.lineTo(u, 80); x.lineTo(u + 34, 222); x.moveTo(u - 52, 112); x.lineTo(u + 52, 112); x.moveTo(u - 40, 140); x.lineTo(u + 40, 140); x.moveTo(u - 20, 180); x.lineTo(u + 20, 150); x.moveTo(u + 20, 180); x.lineTo(u - 20, 150); }
      else { x.rect(u - 60, 150, 44, 50); x.moveTo(u - 5, 200); x.lineTo(u - 5, 160); x.lineTo(u + 25, 138); x.lineTo(u + 55, 160); x.lineTo(u + 55, 200); x.moveTo(u - 70, 120); x.lineTo(u + 60, 120); x.moveTo(u - 38, 150); x.lineTo(u - 38, 120); }
      x.stroke(); }
  });
  const pu = ((t * 0.12) % 1) * Wd; const g = x.createRadialGradient(pu, yy(pu), 2, pu, yy(pu), 40); g.addColorStop(0, 'rgba(230,248,255,1)'); g.addColorStop(1, 'rgba(90,170,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(pu, yy(pu), 40, 0, 7); x.fill();
  iwTex.needsUpdate = true;
}
drawIW(0, 0);
const iwMat = liveMat(PROG.journey, 10.2, 2.75, 0.9); // the journey film now plays on the south wall
screen(3, 5.2, 7.35, 0, -1, 10.2, 0.2, 2.95, iwMat); iwMat.userData.p.userData.item = 'The interactive wall (3a)';
// west wall (3b): one panoramic LED film, wind to power lines, the full length of the wall
{ const m = powered(screenMat('p_pano', [0, 0, 1, 1], 1.05)); screen(3, 0, 3.66, 1, 0, 7.0, 0.12, 3.0, m); m.userData.p.userData.item = 'The project showcase (3b)'; m.userData.p.userData.face = [1, 0.12, -0.15]; }
const XR = { 4.22: ['x1', 'TRANSFORMER'], 5.22: ['x2', 'SWITCHGEAR'], 6.22: ['x3', 'BREAKER'] };
const midMats = [[4.22, [.19, .03, .15, .4]], [5.22, [.4, .1, .24, .38]], [6.22, [.72, .03, .24, .4]]].map(([x, c]) => screen(5, x, 3.65 + T / 2, 0, 1, 0.7, 1.15, 2.75, liveMat(PROG.xray(...XR[x]), 0.7, 1.6, 1.1))); // X-ray screens on the middle wall, one behind each product
const midScreens = midMats.map(m => m.userData.g);
// north wall: the project screen behind the scale model, showing the project chosen on the touchscreen
const PROJ = ['hydro', 'solar', 'wind'];
screen(9, 4.1, 0, 0, 1, 5.6, 0.45, 2.85, liveMat(PROG.city, 5.6, 2.4, 0.92)); // the city film; its time drives the model city's lights

// doors: glass sliders with lit frames
function door(x, z, rotY, mat) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; scene.add(g);
  [[-0.81, 1.25, 0.04, 2.5], [0.81, 1.25, 0.04, 2.5], [0, 2.5, 1.66, 0.04]].forEach(([dx, y, w, h]) => box(w, h, 0.06, mat, dx, y, 0, g));
  [-0.42, 0.55].forEach(dx => { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 2.4), M.glass); p.position.set(dx, 1.2, 0.03); g.add(p); });
  return g;
}
door(9.0, 2.0, 0, M.amber);
door(7.0, 1.0, Math.PI / 2, M.amber);

// ---------- Stop 1: POWER ON totem with a live lever ----------
const kc = document.createElement('canvas'); kc.width = 256; kc.height = 512; const kx = kc.getContext('2d');
const ktex = new THREE.CanvasTexture(kc); ktex.colorSpace = THREE.SRGBColorSpace;
function drawKiosk(p) { // the kiosk screen: a power button in a slot, chevrons, "Slide down"; the button slides as p goes 0 -> 1
  const W = 256, Hh = 512; kx.fillStyle = '#03070f'; kx.fillRect(0, 0, W, Hh);
  const g = kx.createRadialGradient(40, 470, 10, 40, 470, 260); g.addColorStop(0, `rgba(40,110,220,${0.35 + 0.4 * p})`); g.addColorStop(1, 'rgba(10,30,70,0)'); kx.fillStyle = g; kx.fillRect(0, 0, W, Hh);
  kx.strokeStyle = `rgba(90,170,255,${0.25 + 0.3 * p})`; kx.lineWidth = 1.5; for (let i = 0; i < 4; i++) { kx.beginPath(); kx.moveTo(-10, 420 - i * 14); kx.bezierCurveTo(80, 360 - i * 20, 170, 470 - i * 10, 270, 380 - i * 16); kx.stroke(); }
  const x0 = 128, top = 110, bot = 330, rr = 34, y = top + (bot - top) * p;
  kx.lineWidth = 3; kx.strokeStyle = '#3a8fe8'; kx.beginPath(); kx.arc(x0, top, rr + 6, Math.PI, 0); kx.lineTo(x0 + rr + 6, bot); kx.arc(x0, bot, rr + 6, 0, Math.PI); kx.closePath(); kx.stroke();
  kx.fillStyle = `rgba(62,155,255,${0.15 + 0.6 * p})`; kx.fillRect(x0 - rr + 4, top, 2 * rr - 8, y - top);
  if (p < 0.6) { kx.strokeStyle = 'rgba(230,240,255,.9)'; kx.lineWidth = 4; [0, 18].forEach(d => { kx.beginPath(); kx.moveTo(x0 - 12, 215 + d); kx.lineTo(x0, 227 + d); kx.lineTo(x0 + 12, 215 + d); kx.stroke(); }); }
  kx.shadowColor = '#5ab4ff'; kx.shadowBlur = 24; kx.fillStyle = '#2f8cff'; kx.beginPath(); kx.arc(x0, y, rr, 0, 7); kx.fill(); kx.shadowBlur = 0;
  kx.strokeStyle = '#fff'; kx.lineWidth = 5; kx.lineCap = 'round'; kx.beginPath(); kx.arc(x0, y + 2, 15, -Math.PI / 2 + 0.75, Math.PI * 1.5 - 0.75); kx.stroke(); kx.beginPath(); kx.moveTo(x0, y - 18); kx.lineTo(x0, y - 2); kx.stroke();
  kx.fillStyle = '#eef6ff'; kx.font = '500 26px sans-serif'; kx.textAlign = 'center'; kx.fillText(p > 0.95 ? 'Power on' : 'Slide down', x0, 420);
  ktex.needsUpdate = true;
}
drawKiosk(0);
let kScreen = null;
{
  const g = new THREE.Group(); g.position.set(7.75, 0, 3.15); scene.add(g); addTo(1, g);
  // a slim brushed-silver totem: silver below, a black glass screen, a silver head; blue light round its foot
  box(0.46, 0.03, 0.28, M.amber, 0, 0.015, 0, g);
  const silver = new THREE.MeshStandardMaterial({ color: '#d4dae2', metalness: 0.7, roughness: 0.34, envMapIntensity: 1.4 }); M.kioskSilver = silver;
  box(0.42, 0.9, 0.24, silver, 0, 0.48, 0, g);
  box(0.42, 0.64, 0.24, M.bezel, 0, 1.25, 0, g);
  box(0.42, 0.2, 0.24, silver, 0, 1.67, 0, g);
  const spot = new THREE.SpotLight('#eef4ff', 6, 3.2, 0.42, 0.6, 1.5); spot.position.set(0.9, 2.9, 1.1); spot.target.position.set(0, 0.9, 0); g.add(spot, spot.target); // a soft key so the brushed silver reads
  box(0.43, 0.012, 0.245, M.bezel, 0, 0.935, 0, g); box(0.43, 0.012, 0.245, M.bezel, 0, 1.567, 0, g); // fine shadow joints
  const s = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.6), new THREE.MeshBasicMaterial({ map: ktex, toneMapped: false })); s.position.set(0, 1.25, 0.1205); g.add(s); kScreen = s;
  g.rotation.y = 1.25;
}

// ---------- Stop 5: real equipment on plinths ----------
const tabTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 160; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 160); g.addColorStop(0, '#06233f'); g.addColorStop(1, '#0b3d6b'); x.fillStyle = g; x.fillRect(0, 0, 256, 160);
  x.strokeStyle = 'rgba(120,200,255,.9)'; x.lineWidth = 2; x.strokeRect(70, 40, 50, 80); x.strokeRect(136, 40, 50, 80); for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(78 + i * 11, 40); x.lineTo(78 + i * 11, 26); x.stroke(); }
  x.fillStyle = 'rgba(160,220,255,.8)'; x.fillRect(20, 136, 120, 6); x.fillRect(20, 146, 80, 4); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
function tablet(x, y, z, ry, tilt = -0.95, w = 0.24, parent = scene) { // a touch tablet on a slim angled mount
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
  const h = new THREE.Group(); h.rotation.x = tilt; g.add(h);
  box(w + 0.02, w * 0.64 + 0.02, 0.012, M.bezel, 0, 0, -0.007, h);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.64), new THREE.MeshBasicMaterial({ map: tabTex, toneMapped: false })); h.add(s); return g;
}
// the product bench: one curved white bench along the divider, a glass case and a tablet for each product, blue light under it
function rrect(x0, z0, x1, z1, r) { const s = new THREE.Shape(); s.moveTo(x0 + r, -z0); s.lineTo(x1 - r, -z0); s.quadraticCurveTo(x1, -z0, x1, -z0 - r); s.lineTo(x1, -z1 + r); s.quadraticCurveTo(x1, -z1, x1 - r, -z1); s.lineTo(x0 + r, -z1); s.quadraticCurveTo(x0, -z1, x0, -z1 + r); s.lineTo(x0, -z0 - r); s.quadraticCurveTo(x0, -z0, x0 + r, -z0); return s; }
function slab(shape, y0, h, mat, parent) { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 16 }), mat); m.rotation.x = -Math.PI / 2; m.position.y = y0; parent.add(m); return m; }
const P5 = [[4.19, 0.62], [5.2, 0.8], [6.22, 0.66]], B5 = [3.7, 3.76, 6.71, 4.46], P5Y = 0.78, P5Z = 4.07;
lambda(() => {
  const g = new THREE.Group(); scene.add(g); addTo(5, g); const [x0, z0, x1, z1] = B5;
  slab(rrect(x0 + 0.06, z0 + 0.06, x1 - 0.06, z1 - 0.06, 0.26), 0, 0.09, M.bezel, g); // recessed plinth
  slab(rrect(x0 + 0.03, z0 + 0.03, x1 - 0.03, z1 - 0.03, 0.3), 0.06, 0.012, M.amber, g); // blue light line under the bench
  slab(rrect(x0, z0, x1, z1, 0.32), 0.09, 0.66, M.counter, g); slab(rrect(x0 - 0.02, z0 - 0.02, x1 + 0.02, z1 + 0.02, 0.34), 0.75, 0.03, M.counterTop, g);
  P5.forEach(([x, hh]) => {
    const cs = new THREE.Mesh(new THREE.BoxGeometry(0.5, hh, 0.44), M.glass); cs.position.set(x, P5Y + hh / 2, P5Z); g.add(cs);
    cs.add(new THREE.LineSegments(new THREE.EdgesGeometry(cs.geometry), new THREE.LineBasicMaterial({ color: '#cfe3ff', transparent: true, opacity: 0.4 })));
    tablet(x + 0.32, 0.8, z1 - 0.12, 0, -1.05, 0.2, g);
  });
});
lambda(() => { // power transformer
  const g = new THREE.Group(); g.position.set(P5[0][0], P5Y, P5Z); g.userData.obj = 0; scene.add(g); addTo(5, g);
  box(0.34, 0.36, 0.26, M.steel, 0, 0.2, 0, g);
  for (let i = -2; i <= 2; i++) { box(0.012, 0.3, 0.09, M.steel, i * 0.06, 0.19, 0.18, g); box(0.012, 0.3, 0.09, M.steel, i * 0.06, 0.19, -0.18, g); }
  const cons = cyl(0.045, 0.045, 0.3, M.steel, 0, 0.45, -0.06, g); cons.rotation.z = Math.PI / 2;
  for (let i = -1; i <= 1; i++) { const b = new THREE.Group(); b.position.set(i * 0.1, 0.38, 0.05); g.add(b); for (let k = 0; k < 5; k++) cyl(0.028, 0.028, 0.012, M.porcelain, 0, k * 0.035, 0, b, 14); cyl(0.012, 0.012, 0.2, M.porcelain, 0, 0.08, 0, b, 10); }
});
lambda(() => { // switchgear line-up
  const g = new THREE.Group(); g.position.set(P5[1][0], P5Y, P5Z); g.userData.obj = 1; scene.add(g); addTo(5, g);
  [-0.12, 0.12].forEach((dx, j) => {
    box(0.23, 0.72, 0.3, M.paint, dx, 0.36, 0, g);
    box(0.2, 0.002, 0.002, M.dark, dx, 0.5, 0.151, g); box(0.2, 0.002, 0.002, M.dark, dx, 0.25, 0.151, g);
    box(0.06, 0.04, 0.004, M.blue, dx - 0.05, 0.62, 0.152, g);
    box(0.015, 0.015, 0.006, j ? M.blue : M.green, dx + 0.05, 0.62, 0.152, g);
    box(0.012, 0.08, 0.01, M.steel, dx + 0.08, 0.38, 0.156, g);
  });
});
lambda(() => { // circuit breaker
  const g = new THREE.Group(); g.position.set(P5[2][0], P5Y, P5Z); g.userData.obj = 2; scene.add(g); addTo(5, g);
  box(0.42, 0.05, 0.16, M.steel, 0, 0.025, 0, g); box(0.16, 0.14, 0.12, M.paint, 0, 0.12, 0, g);
  for (let i = -1; i <= 1; i++) { const b = new THREE.Group(); b.position.set(i * 0.13, 0.2, 0); g.add(b); for (let k = 0; k < 7; k++) cyl(0.036, 0.036, 0.016, M.porcelain, 0, k * 0.045, 0, b, 16); cyl(0.018, 0.018, 0.33, M.porcelain, 0, 0.14, 0, b, 12); cyl(0.022, 0.022, 0.05, M.steel, 0, 0.33, 0, b, 12); }
});

// the bench presents one product at a time: a spotlight and a glow under its case, its drawing bright, the others dimmed.
// It moves on every 6 s; a click on a product (or show5 from the page) holds that one for 12 s. Pages hear it as an r3 'item' event.
const demo5 = { i: -1, lock: 0 }, halo5 = P5.map(([x]) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.44), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.4, 0.85, 1.9), toneMapped: false, transparent: true, opacity: 0, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, P5Y + 0.004, P5Z); m.userData.noPick = true; scene.add(m); return m; });
const spot5 = new THREE.SpotLight('#d8ecff', 0, 3.6, 0.3, 0.5, 1.2); spot5.position.set(P5[0][0], 2.9, 5.05); scene.add(spot5, spot5.target);
function set5(i) { if (i === demo5.i) return; demo5.i = i; host.dispatchEvent(new CustomEvent('r3', { detail: { type: 'item', k: 5, i, mode } })); }
function show5(i, hold = 12) { demo5.lock = performance.now() / 1000 + hold; set5(i); }

// ---------- Stop 6: the turbine display, a tall anamorphic LED screen wrapped round the column ----------
lambda(() => {
  const pt = liveTex(PROG.pillar, 512, 1024), pm = k => new THREE.MeshBasicMaterial({ map: pt, toneMapped: false, transparent: true, color: new THREE.Color(k, k, k) }); // the turbine film on every face
  const pS = powered(pm(1.0)), pE = powered(pm(0.85)), pO = powered(pm(0.7));
  const W6 = 1.46, D6 = 0.91, X6 = 2.75, Z6 = 3.425, H6 = H - 0.12;
  const p = new THREE.Mesh(new THREE.BoxGeometry(W6, H6, D6), [pE, pO, M.copperMetal, M.copperMetal, pS, pO]);
  p.position.set(X6, H6 / 2, Z6); scene.add(p); addTo(6, p);
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { cyl(0.05, 0.05, H6, M.copperMetal, X6 + a * W6 / 2, H6 / 2, Z6 + b * D6 / 2, scene, 16).userData.noPick = true; }); // rounded silver corners
  [[0.56, M.amber], [0.64, M.amberSoft]].forEach(([r, m]) => { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 8, 96), m); t.position.set(X6, 1.45, Z6 + D6 / 2 + 0.012); scene.add(t); addTo(6, t); });
  box(W6 + 0.06, 0.02, D6 + 0.06, M.amber, X6, 0.01, Z6);
  // floor ring where the light trail pauses
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.26, 0.3, 64), M.amber); ring.rotation.x = -Math.PI / 2; ring.position.set(6.35, 0.012, 6.01); scene.add(ring); addTo(4, ring);
});
// ---------- Stop 7: the circular scale model: one model, several projects ----------
const LG = new THREE.Group(); LG.position.set(2.8, 0, 1.38); LG.scale.set(0.85, 1, 0.85); scene.add(LG); addTo(7, LG); // r 0.82: leaves a walkway between the model and the turbine display
const glow = [];
const cityBlocks = [];
const SITES = { hydro: [-0.5, 0.05], solar: [0.05, 0.25], wind: [0.42, -0.3] };
let goldRing = null;
lambda(() => {
  const V = (a, b) => new THREE.Vector2(a, b), Y = 0.86;
  const bowl = new THREE.Mesh(new THREE.LatheGeometry([V(0, 0.07), V(0.62, 0.07), V(0.7, 0.1), V(0.8, 0.36), V(0.9, 0.7), V(0.95, 0.82), V(0.96, Y), V(0.9, Y), V(0, Y)], 96), M.counter); LG.add(bowl);
  cyl(0.62, 0.62, 0.07, M.bezel, 0, 0.035, 0, LG, 64);
  const gl = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.014, 8, 96), M.amber); gl.rotation.x = Math.PI / 2; gl.position.y = 0.06; LG.add(gl);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.955, 0.955, 0.12, 96, 1, true), M.glass); rim.position.y = Y + 0.06; LG.add(rim);
  // the terrain, painted: river and reservoir, hills, fields
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'), P = (u, v) => [512 + u / 0.92 * 512, 512 + v / 0.92 * 512];
  x.fillStyle = '#2f4a37'; x.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 400; i++) { x.fillStyle = `hsla(${110 + Math.random() * 40},${25 + Math.random() * 20}%,${18 + Math.random() * 16}%,.5)`; x.beginPath(); x.arc(Math.random() * 1024, Math.random() * 1024, 8 + Math.random() * 40, 0, 7); x.fill(); }
  x.fillStyle = '#9aa3a8'; x.beginPath(); x.ellipse(...P(0.05, 0.25), 150, 105, 0, 0, 7); x.fill(); // solar field ground
  x.strokeStyle = '#2f7fd6'; x.lineCap = 'round'; x.lineWidth = 46; x.beginPath(); x.moveTo(...P(-0.92, -0.2)); x.quadraticCurveTo(...P(-0.7, 0.0), ...P(-0.52, 0.06)); x.quadraticCurveTo(...P(-0.35, 0.5), ...P(-0.1, 0.92)); x.stroke(); // river
  x.fillStyle = '#2a73cc'; x.beginPath(); x.ellipse(...P(-0.72, -0.2), 120, 170, 0.3, 0, 7); x.fill(); // the reservoir
  x.fillStyle = '#6b7f63'; x.beginPath(); x.ellipse(...P(0.42, -0.3), 170, 120, -0.4, 0, 7); x.fill(); // wind hills
  x.strokeStyle = 'rgba(210,215,220,.7)'; x.lineWidth = 6; x.beginPath(); x.moveTo(...P(-0.4, -0.5)); x.lineTo(...P(0.6, 0.45)); x.moveTo(...P(-0.7, 0.55)); x.lineTo(...P(0.75, -0.1)); x.stroke(); // roads
  const tt = new THREE.CanvasTexture(c); tt.colorSpace = THREE.SRGBColorSpace; tt.anisotropy = 8;
  const top = new THREE.Mesh(new THREE.CircleGeometry(0.92, 96), new THREE.MeshStandardMaterial({ map: tt, roughness: 0.9, color: '#8d99ab' })); top.rotation.x = -Math.PI / 2; top.position.y = Y + 0.003; LG.add(top);
  // hydro: the dam and its spillways
  { const [u, v] = SITES.hydro, fm = new THREE.MeshBasicMaterial({ color: col(0.7, 1.5, 2.2), toneMapped: false }); const d = box(0.07, 0.07, 0.34, M.model, u, Y + 0.035, v, LG); d.rotation.y = 0.35; for (let i = 0; i < 4; i++) { const f = box(0.04, 0.05, 0.035, fm, u + 0.05, Y + 0.02, v - 0.1 + i * 0.065, LG); f.rotation.y = 0.35; } box(0.08, 0.05, 0.06, M.model, u + 0.1, Y + 0.025, v + 0.17, LG); }
  // solar: rows of panels
  { const [u, v] = SITES.solar, pm = new THREE.MeshStandardMaterial({ color: '#1d3f8f', roughness: 0.25, metalness: 0.6 }); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const s = box(0.06, 0.004, 0.035, pm, u - 0.17 + i * 0.068, Y + 0.02, v - 0.09 + j * 0.06, LG); s.rotation.x = -0.4; } }
  // wind: turbines on the hills, rotors turning
  [[0.3, -0.36], [0.45, -0.22], [0.58, -0.42], [0.36, -0.12]].forEach(([u, v], i) => {
    cyl(0.006, 0.009, 0.24, M.counterTop, u, Y + 0.12, v, LG, 10); const r = new THREE.Group(); r.position.set(u, Y + 0.24, v + 0.012); LG.add(r);
    for (let k = 0; k < 3; k++) { const a = new THREE.Group(); a.rotation.z = k * 2.094; r.add(a); box(0.008, 0.1, 0.003, M.counterTop, 0, 0.05, 0, a); }
    glow.push({ rotor: r, ph: i });
  });
  // towers and the town
  [[-0.32, -0.12], [-0.12, -0.28], [0.1, -0.4], [0.2, 0.0], [0.55, 0.2]].forEach(([u, v]) => { [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { const l = box(0.004, 0.16, 0.004, M.steel, u + a * 0.012, Y + 0.08, v + b * 0.012, LG); l.rotation.set(-b * 0.08, 0, a * 0.08); }); box(0.08, 0.005, 0.005, M.steel, u, Y + 0.14, v, LG); });
  for (let i = 0; i < 18; i++) { const u = 0.45 + (i % 6) * 0.05, v = 0.35 + Math.floor(i / 6) * 0.06, h = 0.03 + Math.random() * 0.08; cityBlocks.push(box(0.035, h, 0.04, M.city, u, Y + h / 2, v, LG)); }
  const leaf = new THREE.MeshStandardMaterial({ color: '#3f6a3c', roughness: 0.9 });
  for (let i = 0; i < 110; i++) { const a = Math.random() * 6.283, r = 0.15 + Math.random() * 0.72, u = Math.cos(a) * r, v = Math.sin(a) * r; if (Object.values(SITES).some(([su, sv]) => Math.hypot(u - su, v - sv) < 0.2) || (u > 0.4 && v > 0.3)) continue; const hh = 0.025 + Math.random() * 0.03; const t = new THREE.Mesh(new THREE.ConeGeometry(0.012, hh, 7), leaf); t.position.set(u, Y + hh / 2, v); LG.add(t); }
  // energy lines from every site to the town, with pulses running along them
  const v3 = (u, v, y = Y + 0.012) => new THREE.Vector3(u, y, v);
  [[v3(-0.45, 0.05), v3(-0.32, -0.12), v3(-0.12, -0.28), v3(0.2, 0.0), v3(0.55, 0.35)], [v3(0.05, 0.25), v3(0.3, 0.3), v3(0.55, 0.35)], [v3(0.42, -0.3), v3(0.1, -0.4), v3(0.2, 0.0), v3(0.55, 0.3)]].forEach((pts, i) => {
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.3); LG.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.004, 6, false), M.amber));
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 12), new THREE.MeshBasicMaterial({ color: col(1.8, 2.6, 3.2), toneMapped: false })); LG.add(dot); glow.push({ curve, dot, ph: i / 3 });
  });
  goldRing = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.008, 8, 72), M.gold); goldRing.rotation.x = Math.PI / 2; goldRing.position.set(SITES.hydro[0], Y + 0.03, SITES.hydro[1]); LG.add(goldRing);
});

// ---------- Stop 8: the project touchscreen, a curved white console beside the model ----------
const ksc = document.createElement('canvas'); ksc.width = 1024; ksc.height = 440; const ksx = ksc.getContext('2d');
const ksTex = new THREE.CanvasTexture(ksc); ksTex.colorSpace = THREE.SRGBColorSpace;
let projOn = 0;
const KIMG = PROJ.map(n => { const im = new Image(); im.onload = () => drawPick(projOn); im.src = 'img/p_' + n + '.jpg'; return im; });
function drawPick(on) {
  const x = ksx; const g = x.createLinearGradient(0, 0, 0, 440); g.addColorStop(0, '#071a3d'); g.addColorStop(1, '#0d2c66'); x.fillStyle = g; x.fillRect(0, 0, 1024, 440);
  x.fillStyle = '#cfe6ff'; x.font = '600 30px Inter, sans-serif'; x.textAlign = 'left'; x.fillText('Choose a project', 40, 58);
  ['Hydro', 'Solar', 'Wind'].forEach((n, i) => { const u = 40 + i * 322, w = 300, h = 300, y = 90;
    if (KIMG[i].complete && KIMG[i].naturalWidth) x.drawImage(KIMG[i], 240, 0, 760, 380, u, y, w, h - 60); else { x.fillStyle = '#183c7a'; x.fillRect(u, y, w, h - 60); }
    x.fillStyle = '#0a1f47'; x.fillRect(u, y + h - 60, w, 60); x.fillStyle = '#e9f4ff'; x.font = '600 30px Inter, sans-serif'; x.fillText(n, u + 18, y + h - 20);
    x.strokeStyle = i === on ? '#f6c453' : 'rgba(150,200,255,.35)'; x.lineWidth = i === on ? 8 : 2; x.strokeRect(u, y, w, h); });
  ksTex.needsUpdate = true;
}
drawPick(0);
lambda(() => {
  const g = new THREE.Group(); g.position.set(5.2, 0, 1.44); scene.add(g); addTo(8, g);
  slab(rrect(-0.6, -0.3, 0.6, 0.3, 0.26), 0, 0.08, M.bezel, g); slab(rrect(-0.62, -0.32, 0.62, 0.32, 0.28), 0.05, 0.012, M.amber, g);
  slab(rrect(-0.6, -0.3, 0.6, 0.3, 0.28), 0.08, 0.74, M.counter, g);
  const h = new THREE.Group(); h.position.set(0, 0.86, 0.02); h.rotation.x = -0.78; g.add(h); // the angled screen faces the visitor
  box(1.14, 0.5, 0.05, M.counter, 0, 0, -0.03, h);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 0.44), powered(new THREE.MeshBasicMaterial({ map: liveTex(PROG.map, 1024, 432), toneMapped: false }))); h.add(s); // the aerial project film
});
// ---------- Stop 4: power line set into the floor ----------
const LINE = [[7.75, 3.3], [8.6, 4.9], [7.8, 6.0], [0.8, 6.0], [0.8, 2.55], [6.0, 2.55], [6.3, 0.75]];
const segs = []; let lineLen = 0;
for (let i = 1; i < LINE.length; i++) { const [ax, az] = LINE[i - 1], [bx, bz] = LINE[i]; const L = Math.hypot(bx - ax, bz - az); segs.push([ax, az, bx, bz, L]); lineLen += L; }
const trail = new THREE.CatmullRomCurve3(LINE.map(([x, z]) => new THREE.Vector3(x, 0.012, z)), false, 'centripetal');
{ // a projected light trail: one bright strand and soft ones that drift around it
  const pts = trail.getSpacedPoints(400);
  [[0, 0.016, M.amber], [0.07, 0.006, M.amberSoft], [-0.06, 0.005, M.amberSoft], [0.13, 0.004, M.amberSoft]].forEach(([o, r, m], j) => {
    const q = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], nx = -(b.z - a.z), nz = b.x - a.x, l = Math.hypot(nx, nz) || 1, w = o * (1 + 0.6 * Math.sin(i / 23 + j * 2)); return new THREE.Vector3(p.x + nx / l * w, 0.012, p.z + nz / l * w); });
    const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q), 600, r, 5, false), m); scene.add(t); addTo(4, t);
  });
}
const pulse = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 16), new THREE.MeshBasicMaterial({ color: col(1.6, 2.4, 3.2), toneMapped: false })); scene.add(pulse);
const pulseLight = new THREE.PointLight('#6fb6ff', 2.5, 3, 1.6); pulse.add(pulseLight);
const RT = [[9, -.3], [9, 2.6], [9, 4.8], [8, 5.6], [1.3, 5.6], [1.3, 2.8], [6.0, 2.8], [6.3, 1.0], [7.9, 1.0]];
const routeLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(RT.map(([x, z]) => new THREE.Vector3(x, 0.02, z))), new THREE.LineDashedMaterial({ color: '#f6c453', dashSize: 0.18, gapSize: 0.14 }));
routeLine.computeLineDistances(); routeLine.visible = false; scene.add(routeLine);

// ---------- visitors, for scale ----------
function person(x, z, tx, tz, mat = M.person, h = 1, stride = 0.12) { // a slender scale figure, 1.75 m, like the ones in an architect's model
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = Math.atan2(tx - x, tz - z); g.scale.setScalar(h); scene.add(g);
  const V = (a, b) => new THREE.Vector2(a, b);
  const torso = new THREE.Mesh(new THREE.LatheGeometry([V(0, 0.86), V(0.13, 0.87), V(0.155, 0.95), V(0.15, 1.05), V(0.155, 1.18), V(0.18, 1.33), V(0.19, 1.4), V(0.165, 1.445), V(0.11, 1.47), V(0.05, 1.49), V(0.047, 1.55), V(0, 1.56)], 28), mat);
  torso.scale.z = 0.62; g.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.098, 24, 18), mat); head.position.y = 1.655; head.scale.set(0.86, 1.12, 0.98); g.add(head);
  const limb = (r0, r1, l, px, py, pz, rx, rz) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, l, 16), mat); m.geometry.translate(0, -l / 2, 0); m.position.set(px, py, pz); m.rotation.set(rx, 0, rz); g.add(m); return m; };
  limb(0.072, 0.045, 0.84, -0.075, 0.88, 0, stride, 0.02); limb(0.072, 0.045, 0.84, 0.075, 0.88, 0, -stride * 0.6, -0.02); // legs, mid-step
  limb(0.048, 0.034, 0.62, -0.195, 1.42, 0, -stride * 0.8, 0.07); limb(0.048, 0.034, 0.62, 0.195, 1.42, 0, stride * 0.8, -0.07); // arms
  [[-0.075, stride], [0.075, -stride * 0.6]].forEach(([fx, a]) => { const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.12, 4, 10), mat); f.rotation.x = Math.PI / 2; f.position.set(fx - 0.0, 0.035, 0.84 * Math.sin(a) + 0.05); g.add(f); });
  g.traverse(o => { o.castShadow = true; o.userData.noPick = true; }); // visitors never take a click meant for the exhibit behind them
  OBST.push([x - 0.22, z - 0.22, x + 0.22, z + 0.22]); return g;
}
const PEOPLE = () => { person(9.55, 6.75, 9.0, 7.35, M.person, 1.03); }; // one visitor for scale, in the far corner, clear of the route and the walk

// ---------- label stands: a museum plate beside every exhibit ----------
const PLATE_AT = { 1: [8.35, 3.8, 9.0, 4.6], 2: [10.05, 3.95, 9.0, 4.4], 3: [9.9, 6.75, 8.6, 5.5], 4: [4.4, 6.62, 4.4, 5.4], 5: [6.85, 4.75, 6.2, 5.6], 6: [1.8, 4.25, 2.4, 5.3], 7: [4.15, 2.35, 4.6, 3.2], 8: [6.6, 3.2, 5.9, 2.5], 9: [4.15, 0.5, 4.6, 2.2] };
function labelTex(k) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 360; const x = c.getContext('2d'), d = X[k - 1];
  const draw = () => {
    x.fillStyle = '#efe9dc'; x.fillRect(0, 0, 512, 360); x.strokeStyle = '#b89a62'; x.lineWidth = 3; x.strokeRect(14, 14, 484, 332);
    x.fillStyle = '#b07a22'; x.font = '600 26px "Space Grotesk", sans-serif'; x.fillText(String(k).padStart(2, '0') + ' / 09', 40, 66);
    x.fillStyle = '#16181b'; x.font = '600 44px "Space Grotesk", sans-serif'; x.fillText(d[1], 40, 124, 432);
    x.fillStyle = '#5b5f66'; x.font = 'italic 24px Inter, sans-serif'; x.fillText(d[2], 40, 164, 432);
    x.fillStyle = '#2a2c30'; x.font = '22px Inter, sans-serif';
    const words = d[3].split(' '); let line = '', y = 214;
    for (const w of words) { if (x.measureText(line + w).width > 432) { x.fillText(line, 40, y); line = ''; y += 30; if (y > 310) break; } line += w + ' '; }
    if (y <= 310) x.fillText(line, 40, y);
    t.needsUpdate = true;
  };
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; draw(); document.fonts?.ready.then(draw); return t;
}
function lectern(k) {
  const [x, z, tx, tz] = PLATE_AT[k], g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = Math.atan2(tx - x, tz - z); scene.add(g); addTo(k, g);
  box(0.3, 0.02, 0.24, M.bezel, 0, 0.01, 0, g); cyl(0.018, 0.018, 0.95, M.bezel, 0, 0.49, -0.04, g, 10);
  const head = new THREE.Group(); head.position.set(0, 1.0, 0); head.rotation.x = -0.62; g.add(head);
  box(0.37, 0.27, 0.014, M.gold, 0, 0, -0.008, head);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.246), new THREE.MeshStandardMaterial({ map: labelTex(k), color: '#8a847a', roughness: 0.85 })); face.position.z = 0.0005; head.add(face);
  OBST.push([x - 0.2, z - 0.2, x + 0.2, z + 0.2]);
}

// ---------- plan dimensions (shown in the top view) ----------
const DIMS = [ // x1,z1,x2,z2, offset x, offset z, label
  [0, 0, 7, 0, 0, -1.3, '7.00 m'], [7, 2, 10.45, 2, 0, -3.3, '3.45 m'], [10.45, 2, 10.45, 7.35, 0.8, 0, '5.35 m'],
  [0, 7.35, 10.45, 7.35, 0, 0.8, '10.45 m'], [0, 0, 0, 3.65, -0.8, 0, '3.65 m'], [0, 3.65, 0, 7.35, -0.8, 0, '3.70 m']];
const dimG = new THREE.Group(); dimG.visible = false; scene.add(dimG);
{
  const pts = [], y = 0.03, P = (x, z) => pts.push(x, y, z);
  DIMS.forEach(([a, b, c, d, ox, oz]) => {
    const L = Math.hypot(ox, oz), ux = ox / L, uz = oz / L;
    P(a + ox, b + oz); P(c + ox, d + oz); // dimension line
    [[a, b], [c, d]].forEach(([x, z]) => { P(x + ux * 0.15, z + uz * 0.15); P(x + ox + ux * 0.15, z + oz + uz * 0.15); // extension
      const tx = x + ox, tz = z + oz, k = 0.12; P(tx - k, tz + k); P(tx + k, tz - k); }); // 45deg tick
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  dimG.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#c3cdd5' })));
}

// ---------- lights: dim room, focused pools of light ----------
const spots = [];
const hemi = new THREE.HemisphereLight('#d9e6ff', '#0b1324', 0.8); scene.add(hemi);
const dir = new THREE.DirectionalLight('#e8f0ff', 0.5); dir.castShadow = true; dir.position.set(C.x - 5, 14, C.z - 7); dir.target.position.copy(C); // sun from the north-west: shadows fall across the room floor scene.add(dir, dir.target);
Object.assign(dir.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 2, far: 30 }); dir.shadow.mapSize.set(2048, 2048); dir.shadow.bias = -0.0004; dir.shadow.normalBias = 0.02;
[[7.75, 3.1], [9.6, 2.9], [4.19, 4.1], [5.2, 4.1], [6.22, 4.1], [2.8, 1.38], [5.2, 1.44], [5.4, 5.8], [1.6, 5.4]].forEach(([x, z]) => {
  const s = new THREE.SpotLight('#eef4ff', 5, 6, 0.5, 0.75, 2); spots.push(s); s.position.set(x, H - 0.05, z); s.target.position.set(x, 0, z); scene.add(s); scene.add(s.target);
  const hd = new THREE.Group(); hd.position.set(x, H - 0.03, z); ceil.add(hd); // the fitting itself: stem, can and a lit lens
  cyl(0.075, 0.075, 0.008, M.bezel, 0, 0.02, 0, hd, 24); cyl(0.05, 0.05, 0.006, M.slot, 0, 0.012, 0, hd, 24); // recessed downlight, flush with the ceiling
});

// ---------- the power switch: the room starts switched off; sliding the kiosk's button down powers it on ----------
const PW = { on: false, k: 0, knob: 0, tgt: 0, drag: null, t0: 0, drawn: -1 };
const LBASE = [M.amber, M.amberSoft, M.blue].map(m => [m, m.color.clone()]);
const KIO = new THREE.Vector3(7.75, 0, 3.15);
let spotD = null;
function setPower(on) {
  if (PW.on === on) return; PW.on = on;
  if (on) { PW.t0 = performance.now() / 1000; playAll(); }
  host.classList.toggle('powered', on); emit('power', on ? 1 : 0);
}
function powerStep(dt, ts) {
  if (!PW.drag) { const d = PW.tgt - PW.knob; PW.knob += Math.sign(d) * Math.min(Math.abs(d), dt * 1.8); }
  if (!PW.on && PW.knob > 0.97) setPower(true); else if (PW.on && PW.knob < 0.5) setPower(false);
  if (Math.abs(PW.knob - PW.drawn) > 0.005) { PW.drawn = PW.knob; drawKiosk(PW.knob); }
  PW.k = Math.max(0, Math.min(1, PW.k + (PW.on ? dt / 2.4 : -dt / 0.7))); // lights come up in ~2.4 s, go down in 0.7 s
  const k = PW.k, rise = PW.on && k < 0.4 ? (Math.random() < 0.25 ? 0.25 : 1) : 1; // a flicker as the power arrives
  const lk = k * rise;
  LBASE.forEach(([m, c]) => m.color.copy(c).multiplyScalar(0.06 + 0.94 * lk));
  POWERED.forEach(o => o.m.color.setScalar(o.k * (0.03 + 0.97 * lk)));
  if (style === 'lit') {
    spotD = spotD || spots.map(s => s.position.distanceTo(KIO.clone().setY(s.position.y)) / 9);
    spots.forEach((s, i) => s.intensity = 5 * (0.12 + 0.88 * Math.max(0, Math.min(1, k * 1.7 - spotD[i])))); // the ceiling lights come on from the switch outwards
    hemi.intensity = 0.8 * (0.35 + 0.65 * k);
  }
  pulse.visible = k > 0.5; pulseLight.intensity = 2.5 * k;
  if (feat.userData.plasma) { feat.userData.plasma.uniforms.k.value = 0.08 + 0.92 * lk; feat.userData.pl.intensity = 1.2 * k; }
  S.t = ts; S.pw = PW.on ? 0.14 + (Math.max(0, ts - PW.t0) % 20.3) / 24 : 0; // POWER ON wall: idle until the switch, then the trailer, on a loop
}
{ // drag the kiosk's button down (or tap it) to power the room; drag it back up to switch off
  const el = renderer.domElement, rc = new THREE.Raycaster(), nd = new THREE.Vector2(), a = new THREE.Vector3(), b = new THREE.Vector3();
  const onSwitch = (cx, cy) => {
    if (!kScreen || mode === 'top') return false;
    const r = el.getBoundingClientRect(); nd.set((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1); rc.setFromCamera(nd, camera);
    if (!rc.intersectObject(kScreen).length) return false;
    const h = rc.intersectObjects(scene.children, true).find(h => h.object.isMesh && h.object.material !== M.glass && !h.object.userData.noPick && shown(h.object));
    return !!h && h.object === kScreen;
  };
  const slotPx = () => { a.set(0, 1.4211, 0.1205); b.set(0, 1.1633, 0.1205); kScreen.parent.localToWorld(a).project(camera); kScreen.parent.localToWorld(b).project(camera); return Math.max(30, Math.abs(a.y - b.y) / 2 * el.clientHeight); };
  el.addEventListener('pointerdown', e => {
    if (e.button || !onSwitch(e.clientX, e.clientY)) return;
    e.stopImmediatePropagation(); e.preventDefault(); el.setPointerCapture(e.pointerId);
    PW.drag = { y: e.clientY, k0: PW.knob, px: slotPx(), moved: false }; el.style.cursor = 'grabbing';
  }, { capture: true });
  el.addEventListener('pointermove', e => {
    if (PW.drag) { e.stopImmediatePropagation(); const dy = e.clientY - PW.drag.y; if (Math.abs(dy) > 4) PW.drag.moved = true; PW.knob = Math.max(0, Math.min(1, PW.drag.k0 + dy / PW.drag.px)); return; }
    if (!e.buttons && mode !== 'fp' && onSwitch(e.clientX, e.clientY)) { e.stopImmediatePropagation(); el.style.cursor = 'grab'; }
  }, { capture: true });
  const end = e => {
    if (!PW.drag) return; e.stopImmediatePropagation();
    PW.tgt = PW.drag.moved ? (PW.knob > 0.55 ? 1 : 0) : (PW.on ? 0 : 1); PW.drag = null; el.style.cursor = 'grab';
  };
  el.addEventListener('pointerup', end, { capture: true }); el.addEventListener('pointercancel', end, { capture: true });
  // a label over the kiosk while the room is dark, so the switch is easy to find
  const st = document.createElement('style'); st.textContent = `#r3pow{position:absolute;left:0;top:0;z-index:4;display:flex;align-items:center;gap:8px;padding:8px 14px 8px 10px;border-radius:99px;border:1px solid rgba(140,200,255,.55);background:rgba(6,18,36,.82);color:#e6f2ff;font:600 13px Inter,system-ui,sans-serif;cursor:pointer;white-space:nowrap;box-shadow:0 0 0 0 rgba(62,155,255,.6);animation:r3pow 1.8s infinite;transition:opacity .4s;backdrop-filter:blur(8px)}
#r3pow i{width:22px;height:22px;border-radius:50%;background:#3E9BFF;color:#04101f;font:700 13px/22px sans-serif;text-align:center;font-style:normal}
#r3pow:hover{background:rgba(20,50,90,.9)}#r3pow:focus-visible{outline:2px solid #8CC8FF;outline-offset:3px}
@keyframes r3pow{0%{box-shadow:0 0 0 0 rgba(62,155,255,.55)}70%{box-shadow:0 0 0 14px rgba(62,155,255,0)}100%{box-shadow:0 0 0 0 rgba(62,155,255,0)}}`;
  document.head.appendChild(st);
  const lb = document.createElement('button'); lb.id = 'r3pow'; lb.type = 'button'; lb.innerHTML = '<i>⏻</i>Slide the switch down to power the room'; host.appendChild(lb);
  lb.addEventListener('click', () => { PW.tgt = 1; });
  PW.label = lb;
}

// ---------- render styles: 'lit' (the room as visitors see it) and 'model' (white architectural model) ----------
let style = 'lit';
const TOPC = { lit: [new THREE.Color('#2c343d'), new THREE.Color('#d9d2c2')], model: [new THREE.Color('#d2cfc8'), new THREE.Color('#1c1d1f')] }; // wall top: normal, plan poche
const CLAY = {
  base: new THREE.MeshStandardMaterial({ color: '#f3f2ee', roughness: 0.92 }),
  mid: new THREE.MeshStandardMaterial({ color: '#c9c5bc', roughness: 0.9 }),
  screen: new THREE.MeshStandardMaterial({ color: '#b9c6cf', roughness: 0.35, metalness: 0.1 }), // screens read as glass panels,
  floor: new THREE.MeshStandardMaterial({ color: '#ecebe6', roughness: 0.96 }),
  ground: new THREE.MeshStandardMaterial({ color: '#cfccc4', roughness: 1 }),
};
const edgeMat = new THREE.LineBasicMaterial({ color: '#2f3236', transparent: true, opacity: 0.62 }); edgeMat.visible = false;
let clayed = null;
function clayOf(m, mesh) {
  if (Array.isArray(m)) return m.map(x => clayOf(x, mesh));
  if (m === M.glass || m === M.wallTop || m === M.ceil) return m;
  if (mesh === floorTop) return CLAY.floor; if (mesh === ground) return CLAY.ground;
  if (m.isMeshBasicMaterial) return m.map ? CLAY.screen : m; // LED lines and lit door frames stay lit
  if (m === M.bezel || m === M.dark) return CLAY.mid;
  return CLAY.base;
}
function prepClay() {
  clayed = [];
  scene.traverse(o => {
    if (!o.isMesh || o === mirror || o === pulse) return;
    o.castShadow = o.receiveShadow = true;
    o.userData.lit = o.material; o.userData.clay = clayOf(o.material, o); clayed.push(o);
    const g = o.geometry.type;
    if ((g === 'BoxGeometry' || g === 'CylinderGeometry') && o.material !== M.blind && !(o.material.isMeshBasicMaterial && !o.material.map)) o.add(new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 25), edgeMat));
  });
  floorTop.receiveShadow = true;
}
function setStyle(st) {
  if (!clayed) prepClay();
  style = st; const md = st === 'model';
  clayed.forEach(o => o.material = md ? o.userData.clay : o.userData.lit);
  edgeMat.visible = md; mirror.visible = !md; gh.visible = !md;
  scene.background.set(md ? '#cfccc4' : '#05070A'); scene.fog.color.set(md ? '#cfccc4' : '#05070A');
  scene.environmentIntensity = md ? 0.75 : 0.4;
  hemi.color.set(md ? '#ffffff' : '#d9e6ff'); hemi.groundColor.set(md ? '#b9b5ac' : '#0b1324'); hemi.intensity = md ? 0.95 : 0.8;
  dir.color.set(md ? '#fff6ea' : '#e8f0ff'); dir.intensity = md ? 2.6 : 0.5; dir.castShadow = true;
  spots.forEach(sp => sp.intensity = md ? 1.4 : 5);
  bloom.strength = md ? 0 : 0.55; renderer.toneMappingExposure = 1.0;
  dimG.children[0].material.color.set(md ? '#2b2e33' : '#c3cdd5');
  host.classList.toggle('model', md); emit('style');
}

// ---------- views ----------
const VIEWS = {
  1: [[10.0, 1.8, 4.75], [7.35, 1.3, 2.9]],
  2: [[7.25, 1.55, 4.4], [10.4, 1.45, 2.85]],
  3: [[5.4, 2.25, 3.8], [5.4, 1.5, 7.35]],
  4: [[9.8, 3.0, 6.9], [3.6, 0, 4.6]],
  5: [[5.2, 1.85, 6.9], [5.2, 1.0, 4.1]],
  6: [[5.2, 1.7, 6.7], [2.75, 1.55, 3.43]],
  7: [[4.9, 1.45, 3.4], [2.8, 1.85, 1.3]],
  8: [[6.3, 1.9, 3.15], [5.1, 0.85, 1.25]],
  9: [[4.1, 1.7, 3.35], [4.1, 1.65, 0]],
};
const HOT = { 1: [7.75, 2.0, 3.15], 2: [10.3, 2.95, 2.85], 3: [5.4, 3.05, 7.2], 4: [4.4, 0.15, 6.0], 5: [5.2, 1.75, 4.1], 6: [2.75, 3.4, 3.43], 7: [2.8, 1.35, 1.38], 8: [5.2, 1.4, 1.44], 9: [4.1, 3.05, 0.1] };
const OVER = [[14, 11.5, 14.5], [5.6, 0, 3.9]], narrowK = () => camera.aspect < 1.2 ? Math.min(2.4, 1.02 / camera.aspect) : 1,
  overView = () => [new THREE.Vector3(...OVER[0]).sub(C).multiplyScalar(narrowK()).add(C).toArray(), OVER[1]], // pull back on tall phone screens
  TOP = [[5.2, 56, 3.45], [5.2, 0, 3.4], 1.8, 14]; // plan: long lens from high up reads as an orthographic drawing

// ---------- UI ----------
$('r3list').innerHTML = X.map((x, i) => `<button data-e="${i + 1}"><i>${i + 1}</i>${x[1]}</button>`).join('');
$('r3tags').innerHTML = Object.keys(HOT).map(k => `<button class="t3" data-e="${k}" id="t3${k}" aria-label="${X[k - 1][1]}">${k}</button>`).join('') + '<p class="lb3" id="lbE">ENTRY</p><p class="lb3" id="lbX" style="color:#7FD18B">EXIT</p><p class="lb3" id="lbL" style="color:#9aa6b1">LOBBY</p>' + DIMS.map((d, i) => `<p class="dm3" id="dm${i}">${d[6]}</p>`).join('');
const panel = $('r3p');
let sel = 0, mode = 'over', tw = null, walkT = 0, walking = false;
const HINT = {
  over: TOUR ? 'Drag to orbit · scroll to zoom · right-drag to move · tap a number to fly in' : 'Drag to orbit · tap a number to fly in',
  top: 'Plan view · L-shaped room · about 70 m² · ceiling 3.2 m',
  walk: 'Guided tour · the camera walks the visitor route and stops at each experience',
  fp: 'W A S D or arrows to walk · drag to look around · Shift to walk faster',
  focus: TOUR ? 'Drag to look around · scroll to zoom · Next › for the following stop' : 'Drag to look around · Next › for the following stop' };
const emit = (type, k) => host.dispatchEvent(new CustomEvent('r3', { detail: { type, k, mode } }));
const WIDE = 60, WALKFOV = 66; // wide-angle lens for views inside the room
function tweenTo(pos, tgt, dur = 2.2, fov = 40) { camLastOk = false; glideOn = false; tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: new THREE.Vector3(...pos), t1: new THREE.Vector3(...tgt), f0: camera.fov, f1: fov, s: performance.now(), d: reduce ? 1 : dur * 1000 }; controls.enabled = false; }
function select(k, fly = true) {
  if (k !== 1 && !PW.on) PW.tgt = 1; // the tour moves on: the switch slides down by itself
  sel = k; const x = X[k - 1];
  document.querySelectorAll('#r3list button').forEach(b => b.classList.toggle('on', +b.dataset.e === k));
  document.querySelectorAll('.t3').forEach(b => b.classList.toggle('on', +b.dataset.e === k));
  panel.innerHTML = window.PSP_panel ? window.PSP_panel(k) : `<button class="x3" id="r3close" aria-label="Close">×</button>${TOUR ? '' : `<img src="img/${x[0]}.jpg" alt="${x[1]}">`}<p class="k" style="margin-top:${TOUR ? 4 : 12}px">Stop ${k} of ${X.length} · ${x[2]}</p><h3>${x[1]}</h3><p class="t">${x[3]}</p><ol>${x[4].map(s => `<li>${s}</li>`).join('')}</ol><p class="bx"><b style="color:var(--amb)">Software</b> ${x[5]}<br><b style="color:var(--blu)">Hardware</b> ${x[6]}</p><div class="nav3"><button data-step="-1">‹ Previous</button><button data-step="1">Next ›</button></div>`;
  panel.classList.add('open');
  if (fly) { stopWalk(); controls.enabled = true; mode = 'focus'; setModeBtns(); tweenTo(VIEWS[k][0], VIEWS[k][1], 2.4, WIDE); }
  $('r3list').classList.add('mini'); plateOff = false; anchorK = 0; emit('select', k);
}
function setModeBtns() {
  $('bOv').classList.toggle('on', mode === 'over'); $('bTp').classList.toggle('on', mode === 'top'); $('bWk').classList.toggle('on', mode === 'walk');
  if ($('bFp')) $('bFp').classList.toggle('on', mode === 'fp');
  if ($('r3pad')) $('r3pad').classList.toggle('on', mode === 'fp');
  $('bZi').parentNode.style.visibility = mode === 'fp' ? 'hidden' : ''; // zoom has no meaning when walking
  if (mode !== 'fp') Object.keys(K).forEach(k => K[k] = false);
  if ($('r3hint')) $('r3hint').textContent = HINT[mode] || '';
  $('bWk').textContent = walking ? (TOUR ? 'Pause tour' : 'Pause walk') : mode === 'walk' && walkT > 0.001 && walkT < 1 ? (TOUR ? 'Resume tour' : 'Resume walk') : WKLABEL;
  controls.maxDistance = mode === 'top' ? 140 : 40; controls.maxPolarAngle = Math.PI * (mode === 'focus' ? 0.66 : 0.48); // inside, the visitor may look up at the ceiling
  emit('mode');
}
host.addEventListener('click', e => {
  const b = e.target.closest('[data-e]'); if (b) { select(+b.dataset.e); return; }
  const s = e.target.closest('[data-step]'); if (s) { select(((sel - 1 + +s.dataset.step + X.length) % X.length) + 1); return; }
  if (e.target.closest('#r3close')) { panel.classList.remove('open'); $('r3list').classList.remove('mini'); emit('close'); }
});
$('bOv').onclick = () => { stopWalk(); controls.enabled = true; mode = 'over'; setModeBtns(); panel.classList.remove('open'); $('r3list').classList.remove('mini'); tweenTo(...overView()); };
$('bTp').onclick = () => { stopWalk(); controls.enabled = true; mode = 'top'; setModeBtns(); panel.classList.remove('open'); $('r3list').classList.remove('mini'); tweenTo([TOP[0][0], TOP[0][1] * narrowK(), TOP[0][2]], TOP[1], TOP[2], TOP[3]); };
$('bWk').onclick = () => { if (walking) { stopWalk(); return; } startWalk(); };
$('bRt').onclick = e => { routeLine.visible = !routeLine.visible; e.currentTarget.classList.toggle('on', routeLine.visible); };
$('bZi').onclick = () => zoom(0.8); $('bZo').onclick = () => zoom(1.25);
function zoom(f) {
  const d = camera.position.clone().sub(controls.target).multiplyScalar(f); if (d.length() < 1.2 || d.length() > controls.maxDistance) return;
  let to = controls.target.clone().add(d);
  if (mode === 'focus') to = furthestFree(camera.position, to); // inside the room: stop at the wall
  tweenTo(to.toArray(), controls.target.toArray(), 0.5, camera.fov);
}

// ---------- walk ----------
const WP = [[9, -.4], [9, 2.4], [8.9, 4.5], [7.8, 5.35], [5.5, 5.45], [3.2, 5.45], [1.35, 5.2], [1.25, 3.4], [1.5, 2.75], [3.9, 2.75], [5.9, 2.6], [6.35, 1.3], [7.9, 1.0]].map(([x, z]) => new THREE.Vector3(x, 1.62, z));
const curve = new THREE.CatmullRomCurve3(WP, false, 'centripetal', 0.5);
const STOPT = { 1: 0.1, 2: 0.13, 3: 0.33, 4: 0.42, 5: 0.27, 6: 0.55, 7: 0.7, 8: 0.8, 9: 0.9 };
function stopDist(t) { let best = 1, bd = 1; for (const k in STOPT) { const d = Math.abs(STOPT[k] - t); if (d < bd) { bd = d; best = +k; } } return [best, bd]; }
function startWalk() {
  const resume = mode === 'walk' && walkT > 0.001 && walkT < 1;
  walking = true; mode = 'walk'; controls.enabled = false; setModeBtns();
  if (!resume) { walkT = 0; tweenTo(curve.getPointAt(0).toArray(), curve.getPointAt(0.03).toArray(), 1.4, WALKFOV); }
}
function stopWalk() { if (!walking) return; walking = false; controls.enabled = true; setModeBtns(); }
const WKLABEL = $('bWk').textContent;

// ---------- first person: walk the room freely ----------
const K = { f: false, b: false, l: false, r: false, tl: false, tr: false, run: false };
const fp = { yaw: Math.PI / 2, pitch: -0.05, pos: new THREE.Vector3(), push: 0 };
const SEGS = WALLS.map(w => w.slice(0, 4)).concat([[7, -1, 10.45, -1], [10.45, -1, 10.45, 2], [7, -1, 7, 0]]); // walls + lobby edge
const OBST = [[1.97, 2.92, 3.53, 3.93], [4.58, 1.12, 5.82, 1.76], [3.65, 3.72, 6.76, 4.5], [7.5, 2.95, 8.0, 3.35]]; // pillar, Living Grid case, its kiosk, map table, smart-objects counter, totem; people are added below
PEOPLE(); // (label stands, lectern(k), are no longer placed: the HTML plate is the label)
// design option: the middle wall (z 3.65, x 3.3-7) behind the smart objects can be taken out, with its X-ray screens
let midWall = true;
function setMidWall(on) { midWall = on; walls[7].g.visible = on; midScreens.forEach(g => g.visible = on); emit('wall'); }
function free(x, z) {
  const r = 0.25;
  for (const [a, b, c, d] of SEGS) { if (!midWall && a === 3.3 && b === 3.65 && d === 3.65) continue; const dx = c - a, dz = d - b; let t = ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz); t = Math.max(0, Math.min(1, t)); if (Math.hypot(x - a - t * dx, z - b - t * dz) < r + 0.08) return false; }
  for (const [a, b, c, d] of OBST) if (x > a - r && x < c + r && z > b - r && z < d + r) return false;
  if (Math.hypot(x - 2.8, z - 1.38) < 0.84 + r) return false; // the round scale model: a circle, so the walker can go round it
  return x > -0.5 && x < 11 && z > -1.2 && z < 7.6;
}
// camera collision for views inside the room: the camera stays in the room, clear of walls, the ceiling and the pillar
let camLastOk = false; const camLast = new THREE.Vector3();
function camOk(p) {
  const m = 0.2;
  if (p.y < 0.3 || p.y > H - 0.12) return false;
  if (!((p.x > m && p.x < 10.45 - m && p.z > 2 + m && p.z < 7.35 - m) || (p.x > m && p.x < 7 - m && p.z > m && p.z < 7.35 - m))) return false;
  for (const [a, b, c, d] of SEGS) {
    if (!midWall && a === 3.3 && b === 3.65 && d === 3.65) continue;
    const dx = c - a, dz = d - b; let t = ((p.x - a) * dx + (p.z - b) * dz) / (dx * dx + dz * dz); t = Math.max(0, Math.min(1, t));
    if (Math.hypot(p.x - a - t * dx, p.z - b - t * dz) < 0.14) return false;
  }
  const [a, b, c, d] = OBST[0]; return !(p.x > a - 0.1 && p.x < c + 0.1 && p.z > b - 0.1 && p.z < d + 0.1);
}
function furthestFree(from, to) { // walk from a good spot toward the wanted one and keep the last free point
  let best = from.clone();
  const n = Math.min(300, Math.ceil(from.distanceTo(to) / 0.04)); // 4 cm steps, so a fast scroll still stops right at the wall
  for (let i = 1; i <= n; i++) { const q = from.clone().lerp(to, i / n); if (!camOk(q)) break; best = q; }
  return best;
}
function keepInside() {
  if (camLastOk && !camOk(camera.position)) camera.position.copy(furthestFree(camLast, camera.position));
  camLastOk = camOk(camera.position); if (camLastOk) camLast.copy(camera.position);
}
const fpDir = () => new THREE.Vector3(-Math.sin(fp.yaw) * Math.cos(fp.pitch), Math.sin(fp.pitch), -Math.cos(fp.yaw) * Math.cos(fp.pitch));
function startFP() {
  stopWalk(); mode = 'fp'; setModeBtns(); controls.enabled = false; controls.autoRotate = false;
  fp.yaw = Math.PI / 2; fp.pitch = -0.05; fp.pos.set(9.0, 1.62, 3.15); // just inside the entry, clear of the visitor there, facing the power switch kiosk
  tweenTo(fp.pos.toArray(), fp.pos.clone().add(fpDir()).toArray(), 1.6, WALKFOV);
}
function fpStep(dt) {
  fp.yaw += ((K.tl ? 1 : 0) - (K.tr ? 1 : 0)) * dt * 1.5;
  const f = (K.f ? 1 : 0) - (K.b ? 1 : 0) + fp.push, s = (K.r ? 1 : 0) - (K.l ? 1 : 0); fp.push *= 0.85;
  const sp = (K.run ? 2.8 : 1.4) * dt, fx = -Math.sin(fp.yaw), fz = -Math.cos(fp.yaw);
  const dx = (fx * f - fz * s) * sp, dz = (fz * f + fx * s) * sp;
  const stuck = !free(fp.pos.x, fp.pos.z); // started or ended up inside something: let the visitor walk out
  if (stuck || free(fp.pos.x + dx, fp.pos.z)) fp.pos.x += dx;
  if (stuck || free(fp.pos.x, fp.pos.z + dz)) fp.pos.z += dz;
  camera.position.copy(fp.pos); controls.target.copy(fp.pos).add(fpDir()); camera.lookAt(controls.target);
}
const KEYMAP = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', KeyD: 'r', ArrowLeft: 'tl', ArrowRight: 'tr', KeyQ: 'tl', KeyE: 'tr', ShiftLeft: 'run', ShiftRight: 'run' };
const KDOWN = {}; // when each walk key went down, so a quick tap still moves for a few frames
addEventListener('keydown', e => {
  if (e.target.closest?.('input,textarea,select') || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = KEYMAP[e.code];
  if (mode === 'fp') { if (!k) return; if (!K[k]) KDOWN[k] = performance.now(); K[k] = true; e.preventDefault(); return; }
  // outside the walk, left and right arrows step through the stops in the tour
  if (TOUR && (e.code === 'ArrowRight' || e.code === 'ArrowLeft')) {
    const d = e.code === 'ArrowRight' ? 1 : -1; e.preventDefault();
    select(sel ? ((sel - 1 + d + X.length) % X.length) + 1 : (d > 0 ? 1 : X.length));
  }
});
addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (!k) return; const left = 140 - (performance.now() - (KDOWN[k] || 0)); if (left > 0) setTimeout(() => { K[k] = false; }, left); else K[k] = false; });
addEventListener('blur', () => { for (const k in K) K[k] = false; });
addEventListener('blur', () => Object.keys(K).forEach(k => K[k] = false));
{
  const el = renderer.domElement; let drag = null;
  el.addEventListener('pointerdown', e => { if (mode !== 'fp' || tw) return; drag = [e.clientX, e.clientY]; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', e => { if (!drag) return; fp.yaw += (e.clientX - drag[0]) * 0.0035; fp.pitch = Math.max(-1.1, Math.min(1.1, fp.pitch + (e.clientY - drag[1]) * 0.0035)); drag = [e.clientX, e.clientY]; });
  el.addEventListener('pointerup', () => drag = null); el.addEventListener('pointercancel', () => drag = null);
  el.addEventListener('wheel', e => { if (mode !== 'fp') return; e.preventDefault(); fp.push = Math.max(-3, Math.min(3, fp.push - e.deltaY * 0.004)); }, { passive: false });
}
if ($('bFp')) $('bFp').onclick = startFP;

// ---------- click an exhibit: the camera steps up to it and its museum label opens beside it ----------
for (const k in groups) groups[k].forEach(o => o.traverse(c => { c.userData.stop = +k; }));
groups[5].filter(o => o.isGroup && o.userData.obj !== undefined)
  .forEach(o => o.userData.item = ['Power transformer', 'Medium-voltage switchgear', 'High-voltage circuit breaker'][o.userData.obj]);
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
const shown = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
function pickAt(cx, cy) {
  const r = renderer.domElement.getBoundingClientRect(); ndc.set((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects(scene.children, true).filter(h => h.object.isMesh && h.object.material !== M.glass && h.object !== ground && !h.object.userData.noPick && shown(h.object));
  // fallback: a click within reach of an exhibit's number counts as a click on that exhibit (screens seen from behind, small things)
  const byPin = () => { let best = null, bd = 70; for (const k in HOT) { const q = new THREE.Vector3(...HOT[k]).project(camera); if (q.z > 1) continue; const d = Math.hypot((q.x + 1) / 2 * r.width + r.left - cx, (1 - q.y) / 2 * r.height + r.top - cy); if (d < bd) { bd = d; best = +k; } } return best ? { k: best, root: null, point: new THREE.Vector3(...HOT[best]) } : null; };
  if (!hits.length) return byPin();
  const first = hits[0], toStop = h => { let r = h.object; while (r.parent && r.parent !== scene && r.parent.userData.stop) r = r.parent; return { k: h.object.userData.stop, root: r, point: h.point }; };
  if (first.object.userData.stop) return toStop(first);
  // a wall screen sits a few cm inside its wall: take it when it lies right behind the surface hit
  const near = hits.find(h => h.object.userData.stop && h.distance - first.distance < 0.15); if (near) return toStop(near);
  // the power line is flush with the floor: a click on the floor near it picks stop 4
  if (first.object === floorTop) { const { x, z } = first.point; for (const [ax, az, bx, bz, L] of segs) { const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / (L * L))); if (Math.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az)) < 0.3) return { k: 4, root: groups[4][0], point: first.point }; } }
  return byPin();
}
const CLOSE = { 1: 1.7, 2: 1.9, 3: 2.6, 4: 2.8, 5: 1.45, 6: 2.3, 7: 1.9, 8: 1.7, 9: 2.1 };
const bb = new THREE.Box3(), bs = new THREE.Vector3();
let anchor = null, anchorK = 0, anchorItem = ''; // what the plate stands beside: the object clicked, or the stop's subject
function approach(k, hit) {
  select(k, false); stopWalk(); controls.enabled = true; mode = 'focus'; setModeBtns(); plateOff = false;
  const c = new THREE.Vector3(...VIEWS[k][0]); let t = new THREE.Vector3(...VIEWS[k][1]), d = CLOSE[k];
  if (hit && hit.root) { // step up to the thing that was clicked; on a long wall, to the spot clicked
    bb.setFromObject(hit.root); bb.getSize(bs); const big = Math.max(bs.x, bs.z);
    t = big > 2.6 || k === 4 ? hit.point.clone() : bb.getCenter(new THREE.Vector3());
    d = Math.max(1.5, Math.min(3, Math.max(bs.x, bs.y, bs.z) * 1.8 + 0.9));
  }
  const face = hit && hit.root && hit.root.userData.face, dir = face ? new THREE.Vector3(...face).normalize() : c.clone().sub(new THREE.Vector3(...VIEWS[k][1])).normalize();
  let p = t.clone().addScaledVector(dir, d); p.y = Math.max(t.y + 0.25, Math.min(1.9, p.y));
  if (hit && hit.root && k === 5 && hit.root.userData.obj !== undefined) show5(hit.root.userData.obj);
  p = furthestFree(c, p); anchor = t.clone(); anchorK = k; anchorItem = hit && hit.root ? hit.root.userData.item || '' : ''; tweenTo(p.toArray(), t.toArray(), 1.5, 50);
}
{
  const el = renderer.domElement; let down = null, hoverK = 0, hx = 0, hy = 0, hq = false;
  el.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  el.addEventListener('pointerup', e => {
    if (!down || mode === 'fp' || mode === 'top' || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) { down = null; return; }
    down = null; const h = pickAt(e.clientX, e.clientY); if (h) approach(h.k, h);
  });
  el.addEventListener('pointermove', e => { if (e.buttons || mode === 'fp') return; hx = e.clientX; hy = e.clientY; if (!hq) { hq = true; requestAnimationFrame(() => { hq = false; hoverK = mode === 'top' ? null : pickAt(hx, hy); el.style.cursor = hoverK ? 'pointer' : ''; }); } });
}
// the label plate (HTML, so it stays sharp), styled for both pages
const plate = document.createElement('div'); plate.id = 'r3plate'; plate.className = 'pl3'; plate.setAttribute('aria-live', 'polite'); host.appendChild(plate);
let plateK = '', plateOff = false; const PL = { x: 0, y: 0, ok: false };
const plStyle = document.createElement('style'); plStyle.textContent = `
.pl3{position:absolute;left:0;top:0;z-index:5;width:340px;max-height:calc(100% - 40px);overflow:auto;background:rgba(19,17,15,.8);color:#EEE9E2;border:1px solid rgba(255,255,255,.09);border-radius:18px;padding:22px 24px 18px;box-shadow:0 1px 0 rgba(255,255,255,.04) inset,0 24px 60px rgba(0,0,0,.55);backdrop-filter:saturate(140%) blur(18px);-webkit-backdrop-filter:saturate(140%) blur(18px);font:14px/1.55 Inter,system-ui,sans-serif;opacity:0;pointer-events:none;transition:opacity .45s;will-change:transform}
.pl3::before{content:"";position:absolute;left:24px;right:24px;top:0;height:2px;background:linear-gradient(90deg,#3E9BFF,rgba(62,155,255,0));border-radius:2px}
.pl3.on{opacity:1;pointer-events:auto}
.pl3 .n{font:600 11px Inter,sans-serif;color:#8CC8FF;letter-spacing:.14em;text-transform:uppercase;margin:0}
.pl3 h4{font:700 28px/1.05 "Space Grotesk",sans-serif;letter-spacing:-.03em;margin:10px 0 4px;color:#EEE9E2}
.pl3 .q{font:500 14.5px "Space Grotesk",sans-serif;color:#ABA398;margin:0 0 12px}
.pl3 .it{margin:2px 0 10px;padding:7px 11px;background:rgba(62,155,255,.12);border:1px solid rgba(62,155,255,.3);border-radius:10px;font-size:12.5px;color:#cfe6ff}
.pl3 .t{margin:0 0 14px;color:#d6d0c7}
.pl3 dl{margin:0;border-top:1px solid rgba(255,255,255,.08)}
.pl3 dt{font:600 10.5px Inter,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#7C746A;margin-top:12px}
.pl3 dd{margin:4px 0 0;color:#ddd7ce;font-size:13.5px}
.pl3 ol{margin:4px 0 0;padding-left:18px;font-size:13.5px;color:#ddd7ce}.pl3 ol li::marker{color:#8CC8FF;font-weight:600}
.pl3 .x{position:absolute;top:12px;right:12px;width:32px;height:32px;border-radius:50%;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.03);color:#ABA398;font-size:18px;cursor:pointer;transition:all .2s}
.pl3 .x:hover{background:#EEE9E2;color:#14110f}
.pl3 .f{margin:16px 0 0;padding-top:12px;border-top:1px solid rgba(255,255,255,.08);font:600 10.5px Inter,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#7C746A;display:flex;justify-content:space-between;align-items:center;gap:8px}
.pl3 .f button{all:unset;cursor:pointer;color:#04101f;background:#3E9BFF;border-radius:9px;padding:7px 12px;letter-spacing:.04em;text-transform:none;font:600 12.5px Inter,sans-serif;transition:background .2s}.pl3 .f button:hover{background:#8CC8FF}
.pl3 .f button:focus-visible,.pl3 .x:focus-visible{outline:2px solid #8CC8FF;outline-offset:2px}
.pl3 .a{animation:pl3in .6s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--d) * 60ms)}
@keyframes pl3in{from{opacity:0;transform:translateY(10px)}}
@media(max-width:700px){.pl3{left:8px!important;right:8px;top:auto!important;bottom:8px;width:auto;max-height:48%;transform:none!important;padding:16px 18px}.pl3 h4{font-size:22px}.pl3 .t,.pl3 dl>dt:first-child,.pl3 dl>dd:first-of-type{display:none}}`;
document.head.appendChild(plStyle);
function fillPlate(k) {
  const x = X[k - 1], a = (i, h) => h.replace(/^<(\w+)(?: class="([^"]*)")?/, (m, t, c) => `<${t} class="a${c ? ' ' + c : ''}" style="--d:${i}"`);
  plate.innerHTML = `<button class="x" aria-label="Close the label">×</button>` + a(0, `<p class="n">No. ${String(k).padStart(2, '0')} / 09 · Power in Motion</p>`) + a(1, `<h4>${x[1]}</h4>`) + (anchorK === k && anchorItem ? a(2, `<p class="it">Here · <b>${anchorItem}</b></p>`) : '') + a(2, `<p class="q">${x[2]}</p>`) + a(3, `<p class="t">${x[3]}</p>`)
    + a(4, `<dl><dt>The visitor moment</dt><dd><ol>${x[4].map(s => `<li>${s}</li>`).join('')}</ol></dd><dt>Software</dt><dd>${x[5]}</dd><dt>Hardware</dt><dd>${x[6]}</dd></dl>`)
    + a(5, `<p class="f"><span>Stop ${k} of ${X.length}</span><button data-near="${k}">Step closer ›</button></p>`);
}
plate.addEventListener('click', e => {
  if (e.target.closest('.x')) { plateOff = true; plate.classList.remove('on'); return; }
  const n = e.target.closest('[data-near]'); if (n) approach(+n.dataset.near);
});
function placePlate(Wf, Hf, lr, pr) {
  const sheet = panel.classList.contains('open') && panel.offsetParent; // a page with its own stop sheet uses that as the label: no second panel
  const want = mode === 'focus' && sel && !plateOff && !tw && !sheet;
  const key = sel + '|' + (anchorK === sel ? anchorItem : ''); if (want && plateK !== key) { plateK = key; fillPlate(sel); PL.ok = false; }
  plate.classList.toggle('on', want);
  if (!want || Wf <= 700) return;
  (anchor && anchorK === sel ? tmp.copy(anchor) : tmp.set(...VIEWS[sel][1])).project(camera);
  const ax = (tmp.x + 1) / 2 * Wf, ay = (1 - tmp.y) / 2 * Hf, pw = plate.offsetWidth, ph = plate.offsetHeight, gap = Math.max(90, Wf * 0.15);
  const L = lr + 16, Rr = Wf - pr - 16;
  const near = anchor && anchorK === sel; // beside the object clicked; for a whole stop, at the right edge of the view
  let x = near ? ax + gap : Rr - pw - Wf * 0.03; if (near && x + pw > Rr) x = ax - gap - pw; x = Math.max(L, Math.min(Rr - pw, x));
  const yy = near ? ay - ph / 2 : (Hf - ph) / 2;
  const y = Math.max(76, Math.min(Hf - ph - 20, yy));
  if (!PL.ok) { PL.x = x; PL.y = y; PL.ok = true; } else { PL.x += (x - PL.x) * 0.12; PL.y += (y - PL.y) * 0.12; }
  plate.style.transform = `translate(${PL.x.toFixed(1)}px,${PL.y.toFixed(1)}px)`;
}
if ($('r3pad')) $('r3pad').querySelectorAll('[data-k]').forEach(b => {
  const on = v => e => { K[b.dataset.k] = v; b.classList.toggle('on', v); if (v) b.setPointerCapture(e.pointerId); };
  b.addEventListener('pointerdown', on(true)); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => b.addEventListener(t, on(false)));
});

// ---------- glide: on the website the scroll position is the camera position, between stops as well ----------
// detours keep the camera out of the middle wall: from stop 6 (south room) to stop 7 (north room) it goes through the gap by the column
const VIA = { 6: [[2.4, 1.85, 5.6], [1.55, 1.95, 3.7], [2.6, 2.1, 2.9]] };
let glideOn = false; const gP = new THREE.Vector3(), gT = new THREE.Vector3();
const gSegs = {};
function segCurve(k) {
  if (!gSegs[k]) gSegs[k] = new THREE.CatmullRomCurve3([VIEWS[k][0], ...(VIA[k] || []), VIEWS[k + 1][0]].map(v => new THREE.Vector3(...v)), false, 'centripetal', 0.5);
  return gSegs[k];
}
function glide(p) { // p: 0 = stop 1 ... 8 = stop 9; rests a while at each stop
  p = Math.max(0, Math.min(X.length - 1, p));
  const k = Math.min(X.length - 1, Math.floor(p) + 1), f = p - (k - 1), e = k < X.length ? ease(Math.max(0, Math.min(1, (f - 0.18) / 0.64))) : 0;
  if (k >= X.length) { gP.set(...VIEWS[k][0]); gT.set(...VIEWS[k][1]); }
  else { gP.copy(segCurve(k).getPointAt(e)); gT.set(...VIEWS[k][1]).lerp(tmp.set(...VIEWS[k + 1][1]), e); }
  if (!glideOn) { stopWalk(); controls.enabled = false; tw = null; mode = 'focus'; setModeBtns(); }
  glideOn = true;
}
function glideOff() { if (!glideOn) return; glideOn = false; controls.enabled = true; }

// ---------- loop ----------
const clock = new THREE.Clock(); const tmp = new THREE.Vector3(); let running = false;
function resize() { const w = wrap.clientWidth, h = wrap.clientHeight; renderer.setSize(w, h); composer.setSize(w, h); bloom.setSize(Math.round(w / 2), Math.round(h / 2)); camera.aspect = w / h; camera.updateProjectionMatrix(); }
new ResizeObserver(resize).observe(wrap); resize();
const ease = t => t < .5 ? 16 * t ** 5 : 1 - Math.pow(-2 * t + 2, 5) / 2; // quintic in-out: a slow start, a long glide, a soft landing
let kioskP = -1, offX = 0;
function frame() {
  if (!running) return;
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.05), now = performance.now(), ts = now / 1000;
  if (glideOn && !tw) { const a = 1 - Math.exp(-dt * 4.5); camera.position.lerp(gP, a); controls.target.lerp(gT, a); camera.fov += (WIDE - camera.fov) * a; camera.updateProjectionMatrix(); camera.lookAt(controls.target); }
  else if (tw) { const t = Math.min(1, (now - tw.s) / tw.d), e = ease(t); camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.fov = tw.f0 + (tw.f1 - tw.f0) * e; camera.updateProjectionMatrix(); if (t >= 1) { tw = null; if (!walking && mode !== 'fp') controls.enabled = true; } }
  else if (walking) {
    walkT += dt / 55 * (0.22 + 0.78 * Math.min(1, stopDist(walkT)[1] / 0.045)); if (walkT >= 1) { walkT = 1; stopWalk(); } // slows down at each stop
    camera.position.copy(curve.getPointAt(walkT));
    const ahead = curve.getPointAt(Math.min(1, walkT + 0.04)); ahead.y = 1.45;
    const [best, bd] = stopDist(walkT);
    const w = Math.max(0, 1 - bd / 0.06);
    tmp.set(...VIEWS[best][1]); controls.target.lerp(ahead.lerp(tmp, ease(w)), 0.07);
    if (w > 0.5 && sel !== best) select(best, false);
  } else if (mode === 'fp') fpStep(dt);
  else { controls.autoRotate = TOUR && mode === 'over' && document.body.classList.contains('intro'); controls.update(); controls.target.clamp(TMIN, TMAX); if (mode === 'focus') keepInside(); }
  if (walking) camera.lookAt(controls.target);

  // cutaway + ceiling
  const inside = mode === 'walk' || mode === 'focus' || mode === 'fp';
  const cx = camera.position.x - C.x, cz = camera.position.z - C.z, cl = Math.hypot(cx, cz) || 1;
  walls.forEach(w => {
    if (mode === 'top') w.ht = 1.2; // plan cut
    else if (!w.two) { const d = (w.nx * cx + w.nz * cz) / cl; if (inside) w.low = false; else if (!w.low && d < -0.35) w.low = true; else if (w.low && d > -0.1) w.low = false; w.ht = w.low ? 0.32 : H; }
    else w.ht = H;
    if (Math.abs(w.h - w.ht) > 0.004) { w.h += (w.ht - w.h) * (reduce ? 1 : 0.1); setWallH(w, w.h); }
    const a = Math.max(0, Math.min(1, (w.h - 1.8) / 1.2));
    w.screens.forEach(g => { g.visible = a > 0.03; g.traverse(o => { if (o.material && o.material.transparent && o.material.map) o.material.opacity = a; }); });
  });
  M.wallTop.color.lerp(TOPC[style][mode === 'top' ? 1 : 0], 0.12);
  const fk = 40 / camera.fov * narrowK(); scene.fog.near = 24 * fk; scene.fog.far = 44 * fk;
  const ca = inside && camera.position.y < H - 0.2 ? 1 : 0;
  ceil.visible = ca > 0; feat.visible = mode !== 'top' && style !== 'model'; if (feat.userData.plasma) feat.userData.plasma.uniforms.t.value = ts;

  // POWER ON cycle (8 s): lever pulls, screen surges, pulse leaves the totem
  powerStep(dt, ts);
  void powerScreen;

  // floor pulse
  pulse.position.copy(trail.getPointAt((Math.max(0, ts - PW.t0) * 1.6 / lineLen) % 1)); pulse.position.y = 0.05; // leaves the totem when the room powers on

  // the scale model: rotors turn, pulses run to the town; every 6 s the next project is chosen on the touchscreen
  glow.forEach(o => {
    if (o.rotor) o.rotor.rotation.z += dt * 1.6 * PW.k;
    if (o.dot) o.dot.visible = PW.k > 0.6;
    if (o.curve) o.dot.position.copy(o.curve.getPointAt((ts * 0.25 + o.ph) % 1));
  });
  const pj = Math.floor(ts / 6) % 3;
  if (pj !== projOn) { projOn = pj; drawPick(pj); const [u, v] = SITES[PROJ[pj]]; goldRing.position.x = u; goldRing.position.z = v; }
  goldRing.scale.setScalar(1 + 0.08 * Math.sin(ts * 3));
  { const g9 = S.cityT ?? (ts % 12) / 12; S.city = Math.max(0, Math.min(1, (g9 - 0.2) / 0.55)); M.city.emissiveIntensity = (0.05 + 0.55 * S.city) * PW.k; } // the model city lights up with the city film
  // the interactive wall: a visitor taps the next point every 5 s; redrawn ten times a second
  { // stop 5: the bench presents one product at a time
    if (now / 1000 > demo5.lock) set5(Math.floor(ts / 6) % 3);
    const lit = style !== 'model';
    halo5.forEach((h, j) => { const a = lit && j === demo5.i ? 0.5 + 0.2 * Math.sin(ts * 3) : 0; h.material.opacity += (a - h.material.opacity) * 0.1; });
    midMats.forEach((m, j) => { const tgt = j === demo5.i ? 1.4 : 0.42; m.userData.k5 = (m.userData.k5 ?? 1.1) + (tgt - (m.userData.k5 ?? 1.1)) * 0.08; m.color.setScalar(m.userData.k5 * (0.03 + 0.97 * PW.k)); });
    const px = P5[Math.max(0, demo5.i)][0]; spot5.position.x += (px - spot5.position.x) * 0.1; spot5.target.position.set(spot5.position.x, P5Y + 0.3, P5Z); spot5.intensity = lit ? 10 * PW.k : 0;
  }

  // keep the subject centred in the space left free between the list and the panel
  const Wf = wrap.clientWidth, Hf = wrap.clientHeight;
  let want = 0, lr = 0, pr = 0;
  if (Wf > 900) { // UI on the left (list, or the cover sheet while it is open) and the stop panel on the right
    const L = (document.body.classList.contains('intro') && $('sheet')) || document.querySelector('[data-r3left]') || $('r3list');
    pr = panel.classList.contains('open') && panel.offsetParent ? Wf - panel.getBoundingClientRect().left + 8 : 0; lr = L.offsetParent ? L.getBoundingClientRect().right - wrap.getBoundingClientRect().left + 8 : 0;
    const card = $('x3card'); if (!pr && card && !card.hidden && card.offsetParent) pr = Wf - card.getBoundingClientRect().left + 8; // the website's stop card
    want = (pr - lr) / 2;
  }
  offX += (want - offX) * 0.08;
  camera.setViewOffset(Wf, Hf, offX, 0, Wf, Hf);
  // labels
  const W2 = wrap.clientWidth / 2, H2 = wrap.clientHeight / 2;
  const place = (el, x, y, z, show = true) => { tmp.set(x, y, z).project(camera); const vis = show && tmp.z < 1 && Math.abs(tmp.x) < 1.05 && Math.abs(tmp.y) < 1.05; el.style.opacity = vis ? 1 : 0; el.style.transform = `translate(${W2 + tmp.x * W2}px,${H2 - tmp.y * H2}px) translate(-50%,-50%)`; };
  const pinsOn = (mode === 'over' || mode === 'top') && !tw; // the numbers guide the overview and plan; close up, the plate does that
  for (const k in HOT) { const b = $('t3' + k); place(b, ...HOT[k], pinsOn); b.style.pointerEvents = pinsOn ? '' : 'none'; }
  const dOn = mode === 'top' && !tw; dimG.visible = dOn;
  DIMS.forEach(([a, b, c, d, ox, oz], i) => place($('dm' + i), (a + c) / 2 + ox, 0.03, (b + d) / 2 + oz, dOn));
  place($('lbE'), 9, 0.1, 1.55, pinsOn); place($('lbX'), 7.6, 0.1, 1.0, pinsOn); place($('lbL'), 9, 0.1, 0.2, pinsOn);
  { const v = !PW.on && PW.tgt === 0 && mode !== 'top' && !tw; place(PW.label, 7.75, 2.7, 3.15, v); PW.label.style.pointerEvents = v ? '' : 'none'; }
  updateLive(now);
  composer.render();
  placePlate(Wf, Hf, lr, pr);
}
host.addEventListener('pointerdown', playAll); // starts the screen videos if autoplay was blocked
new IntersectionObserver(es => es.forEach(e => { running = e.isIntersecting; if (running) { clock.getDelta(); frame(); } }), { threshold: 0.05 }).observe(host);
let intro = false;
new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !intro) { intro = true; if (mode === 'over') tweenTo(...overView(), 2.6); } }), { threshold: 0.4 }).observe(host);
setModeBtns(); prepClay();
const v2 = new THREE.Vector3();
function screenOf(x, y, z) { v2.set(x, y, z).project(camera); return [(v2.x + 1) / 2 * wrap.clientWidth, (1 - v2.y) / 2 * wrap.clientHeight]; }
window.__r3 = {
  pickAt, // for testing clicks: the screen point of the centre of every exhibit part
  centres: () => Object.fromEntries(Object.keys(groups).map(k => [k, groups[k].map(o => { const c = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()).project(camera), r = renderer.domElement.getBoundingClientRect(); return [r.left + (c.x + 1) / 2 * r.width, r.top + (1 - c.y) / 2 * r.height, Math.abs(c.x) < 1 && Math.abs(c.y) < 1]; })])),
  select, glide, glideOff, startWalk, startFP, free, show5, item5: () => demo5.i, cam: () => [camera, controls], tween: (p, t, d, f) => tweenTo(p, t, d, f), setStyle, setMidWall, midWall: () => midWall, PLAN, X, WALLS, HOT, RT, STOPT, OBST,
  st: () => ({ running, intro, mode, style, walking, walkT, sel, pos: camera.position.toArray().map(v => +v.toFixed(2)) }),
  view: () => { camera.getWorldDirection(v2); const yaw = Math.atan2(v2.x, -v2.z); return { x: camera.position.x, z: camera.position.z, yaw, mode, walkT, walking }; },
  // pixels per metre on the floor at the view centre, and the screen angle of north (-z)
  drawing: () => { const t = controls.target, a = screenOf(t.x, 0, t.z), b = screenOf(t.x + 1, 0, t.z), n = screenOf(t.x, 0, t.z - 1); return { ppm: Math.hypot(b[0] - a[0], b[1] - a[1]), north: Math.atan2(n[0] - a[0], -(n[1] - a[1])) }; },
};
