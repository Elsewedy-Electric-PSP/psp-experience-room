import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Reflector } from 'three/addons/objects/Reflector.js';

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
  wall: new THREE.MeshStandardMaterial({ color: '#4a4541', roughness: 0.8, metalness: 0 }), // warm taupe-grey plaster
  copperMetal: new THREE.MeshStandardMaterial({ color: '#b8683a', roughness: 0.34, metalness: 1 }), // brushed copper fins and trims
  counter: new THREE.MeshStandardMaterial({ color: '#1a1918', roughness: 0.38, metalness: 0.45 }),
  counterTop: new THREE.MeshStandardMaterial({ color: '#8d9196', roughness: 0.22, metalness: 0.9 }),
  plinth: new THREE.MeshStandardMaterial({ color: '#8f8a83', roughness: 0.95, metalness: 0 }), // gallery plinths and platform: matte off-white
  gold: new THREE.MeshStandardMaterial({ color: '#c9a35a', roughness: 0.34, metalness: 1 }), // gilded picture frames
  walnut: new THREE.MeshStandardMaterial({ color: '#3a271a', roughness: 0.55, metalness: 0 }),
  person: new THREE.MeshStandardMaterial({ color: '#b9b2a7', roughness: 0.92 }),  // architectural scale figures: plain matte, no faces
  person2: new THREE.MeshStandardMaterial({ color: '#a9a296', roughness: 0.92 }),
  skin: new THREE.MeshStandardMaterial({ color: '#d8d3ca', roughness: 0.92 }),
  wallTop: new THREE.MeshStandardMaterial({ color: '#34302d', roughness: 0.6 }),
  ceil: new THREE.MeshStandardMaterial({ color: '#141210', roughness: 0.85, side: THREE.DoubleSide, transparent: true }),
  dark: new THREE.MeshStandardMaterial({ color: '#101419', roughness: 0.35, metalness: 0.55 }),
  bezel: new THREE.MeshStandardMaterial({ color: '#050608', roughness: 0.4, metalness: 0.6 }),
  brass: new THREE.MeshStandardMaterial({ color: '#b08a4a', roughness: 0.3, metalness: 1 }),
  steel: new THREE.MeshStandardMaterial({ color: '#8b949c', roughness: 0.38, metalness: 0.85 }),
  paint: new THREE.MeshStandardMaterial({ color: '#8e979e', roughness: 0.45, metalness: 0.35 }),
  porcelain: new THREE.MeshStandardMaterial({ color: '#6b3b27', roughness: 0.3, metalness: 0.1 }),
  model: new THREE.MeshStandardMaterial({ color: '#bdb8ae', roughness: 0.6, metalness: 0.05 }),
  glass: new THREE.MeshPhysicalMaterial({ color: '#7fa6bd', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.09, depthWrite: false }),
  blind: new THREE.MeshStandardMaterial({ color: '#2a3138', roughness: 0.7 }),
  amber: new THREE.MeshBasicMaterial({ color: col(2.4, 1.12, 0.45), toneMapped: false }), // copper light lines
  amberSoft: new THREE.MeshBasicMaterial({ color: col(1.25, 0.58, 0.22), toneMapped: false }),
  blue: new THREE.MeshBasicMaterial({ color: col(0.35, 1.25, 2.4), toneMapped: false }),
  green: new THREE.MeshBasicMaterial({ color: col(0.45, 2.1, 0.8), toneMapped: false }),
  slot: new THREE.MeshBasicMaterial({ color: col(1.6, 1.45, 1.25), toneMapped: false }),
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
const mirror = new Reflector(new THREE.ShapeGeometry(shp()), { textureWidth: 1024, textureHeight: 1024, color: 0x8a8580, clipBias: 0.003 });
function stone() { // polished dark stone, 1.2 m slabs with soft veins; 1024 px = 2.4 m
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'), R = (a, b) => a + Math.random() * (b - a);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { x.fillStyle = `hsl(${R(24, 30)},${R(6, 9)}%,${R(29, 33)}%)`; x.fillRect(i * 512, j * 512, 512, 512); }
  for (let v = 0; v < 22; v++) { // veins
    x.strokeStyle = `rgba(${R(150, 190)},${R(140, 170)},${R(125, 150)},${R(0.05, 0.16)})`; x.lineWidth = R(0.6, 2.4); x.beginPath();
    let px = R(0, 1024), py = R(0, 1024); x.moveTo(px, py); for (let k = 0; k < 8; k++) { px += R(-40, 140); py += R(-90, 90); x.lineTo(px, py); } x.stroke();
  }
  x.strokeStyle = 'rgba(0,0,0,.55)'; x.lineWidth = 2; [0, 512, 1024].forEach(v => { x.beginPath(); x.moveTo(v, 0); x.lineTo(v, 1024); x.moveTo(0, v); x.lineTo(1024, v); x.stroke(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 2.4, 1 / 2.4); t.anisotropy = 8; return t;
}
mirror.rotation.x = -Math.PI / 2; scene.add(mirror);
const floorTop = new THREE.Mesh(new THREE.ShapeGeometry(shp()), new THREE.MeshStandardMaterial({ map: stone(), roughness: 0.28, metalness: 0, transparent: true, opacity: 0.74 }));
floorTop.rotation.x = -Math.PI / 2; floorTop.position.y = 0.003; scene.add(floorTop);
if (false) { // (old tile joints, replaced by the parquet)
  const pts = [];
  for (let x = 1.2; x < 10.45; x += 1.2) { const z0 = x < 7 ? 0 : 2; pts.push(x, 0.005, z0, x, 0.005, 7.35); }
  for (let z = 1.2; z < 7.35; z += 1.2) { const x1 = z < 2 ? 7 : 10.45; pts.push(0, 0.005, z, x1, 0.005, z); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  scene.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#1b232b', transparent: true, opacity: 0.7 })));
}
const lobby = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 3.0), new THREE.MeshStandardMaterial({ color: '#3a3733', roughness: 0.45, metalness: 0.1 }));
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
  sides.forEach(sg => { box(len, 0.06, 0.03, M.counter, 0, 0.03, sg * (T / 2 + 0.015), g); box(len, 0.012, 0.012, M.amberSoft, 0, 0.066, sg * (T / 2 + 0.024), g); }); // shadow-gap skirting with a copper light line
  const crowns = null;
  const o = { g, m, cove, crowns, nx, nz, two: !!two, eps: i * 0.002, h: H, ht: H, low: false, screens: [] };
  setWallH(o, H); return o;
});
function setWallH(o, h) { const hh = h + o.eps; o.m.scale.y = hh; o.m.position.y = hh / 2; o.cove.position.y = hh + 0.014; if (o.crowns) o.crowns.forEach(c => { c.position.y = hh - 0.14; c.visible = hh > 2.4; }); }
function wallFor(nx, nz, x, z) { return walls.find(w => !w.two && w.nx === nx && w.nz === nz && Math.abs((nx ? w.g.position.x + nx * T / 2 : w.g.position.z + nz * T / 2) - (nx ? x : z)) < 0.3); }

// ---------- ceiling with linear light slots ----------
const ceil = new THREE.Group(); scene.add(ceil);
const cm = new THREE.Mesh(new THREE.ShapeGeometry(shp()), M.ceil); cm.rotation.x = -Math.PI / 2; cm.position.y = H; ceil.add(cm);
[[0.5, 6.5, 1.0], [0.5, 6.5, 2.7], [0.6, 10.0, 4.55], [0.6, 10.0, 6.45], [7.6, 10.0, 2.85]].forEach(([a, b, z]) => box(b - a, 0.02, 0.05, M.slot, (a + b) / 2, H - 0.012, z, ceil));
for (let x = 1.0; x < 10.2; x += 1.6) for (const z of [3.2, 5.5]) { const d = cyl(0.05, 0.05, 0.006, M.slot, x, H - 0.006, z, ceil, 20); d.userData.noPick = true; } // recessed downlights
[[0.8, 6.2], [5.0, 6.2]].forEach(([a, b]) => { const d = cyl(0.05, 0.05, 0.006, M.slot, a, H - 0.006, 0.6, ceil, 20); const e = cyl(0.05, 0.05, 0.006, M.slot, b, H - 0.006, 0.6, ceil, 20); void d; void e; });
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
  const mat = screenMat(img, crop, k);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); g.add(p);
  addTo(id, p);
  const wl = wallFor(nx, nz, cx, cz); if (wl) wl.screens.push(g);
  mat.userData.g = g; return mat;
}
const powerScreen = screen(1, 7.0 + T / 2, 2.83, 1, 0, 1.45, 0.35, 2.95, 's01', [.27, .05, .4, .55], 0.75);
screen(2, 10.45, 2.85, -1, 0, 1.15, 0.12, 2.8, 's02', [.6, 0, .34, .8], 1.0);
screen(3, 5.4, 7.35, 0, -1, 9.6, 0.25, 2.95, 's03', [.1, .14, .9, .58], 1.0);
const midScreens = [[4.22, [.19, .03, .15, .4]], [5.22, [.4, .1, .24, .38]], [6.22, [.72, .03, .24, .4]]].map(([x, c]) => screen(5, x, 3.65 + T / 2, 0, 1, 0.7, 1.15, 2.75, 's05', c, 1.1).userData.g); // X-ray screens on the middle wall
screen(8, 2.7, 0, 0, 1, 2.6, 0.55, 2.75, 's08', [.28, .03, .72, .55], 1.0);
const cityScreen = screen(9, 5.6, 0, 0, 1, 2.6, 0.55, 2.75, 's09', [0, 0, .62, .55], 0.55);

// west wall: the glazing is lined with a copper wave wall, vertical fins whose depth follows a slow wave, backlit
{
  const wv = document.createElement('canvas'); wv.width = 1024; wv.height = 256; const wx = wv.getContext('2d');
  wx.fillStyle = '#0b0807'; wx.fillRect(0, 0, 1024, 256);
  for (let k = 0; k < 3; k++) { wx.beginPath(); for (let u = 0; u <= 1024; u += 4) { const v = 128 + Math.sin(u / 1024 * Math.PI * 2.6 + 0.6) * 62; u ? wx.lineTo(u, v) : wx.moveTo(u, v); }
    wx.strokeStyle = ['rgba(255,140,60,.10)', 'rgba(255,150,70,.25)', 'rgba(255,200,140,.9)'][k]; wx.lineWidth = [60, 22, 3][k]; wx.stroke(); }
  const back = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(wv), toneMapped: false, color: new THREE.Color(2.6, 2.6, 2.6) }); back.map.colorSpace = THREE.SRGBColorSpace;
  const g = new THREE.Group(); scene.add(g); walls[0].screens.push(g);
  const z0 = 0.15, z1 = 7.2, Hh = H - 0.25, bp = new THREE.Mesh(new THREE.PlaneGeometry(z1 - z0, Hh), back); bp.rotation.y = Math.PI / 2; bp.position.set(0.012, Hh / 2 + 0.06, (z0 + z1) / 2); g.add(bp);
  const fin = (z) => { // profile in (depth, height): depth swells where the wave passes
    const sh = new THREE.Shape(); sh.moveTo(0, 0); const N = 26;
    for (let i = 0; i <= N; i++) { const y = i / N * Hh, w = Math.sin((z - z0) / (z1 - z0) * Math.PI * 2.6 + 0.6) * 0.5 + 0.5, d = 0.05 + 0.16 * Math.exp(-Math.pow((y / Hh - (0.5 + 0.24 * (w * 2 - 1))) / 0.22, 2)); sh.lineTo(d, y); }
    sh.lineTo(0, Hh); sh.lineTo(0, 0);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.018, bevelEnabled: false, curveSegments: 1 }); const m = new THREE.Mesh(geo, M.copperMetal); m.position.set(0.02, 0.06, z); g.add(m);
  };
  for (let z = z0; z < z1; z += 0.07) fin(z);
}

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
function drawKiosk(p) {
  const g = kx.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#07131f'); g.addColorStop(1, '#0c2236');
  kx.fillStyle = g; kx.fillRect(0, 0, 256, 512);
  kx.fillStyle = '#9fd3f2'; kx.font = '600 20px sans-serif'; kx.textAlign = 'center'; kx.fillText('PULL TO', 128, 60); kx.fillStyle = '#F2B14B'; kx.font = '700 34px sans-serif'; kx.fillText('POWER ON', 128, 98);
  kx.fillStyle = '#16324a'; kx.fillRect(112, 140, 32, 300); kx.strokeStyle = '#4CB3E6'; kx.lineWidth = 2; kx.strokeRect(112, 140, 32, 300);
  const y = 160 + p * 250; kx.fillStyle = `rgba(242,177,75,${0.3 + 0.7 * p})`; kx.fillRect(116, 160, 24, y - 160);
  kx.beginPath(); kx.arc(128, y, 30, 0, 7); kx.fillStyle = '#F2B14B'; kx.fill(); kx.fillStyle = '#fff4d6'; kx.beginPath(); kx.arc(128, y, 12, 0, 7); kx.fill();
  ktex.needsUpdate = true;
}
drawKiosk(0);
{
  const g = new THREE.Group(); g.position.set(7.75, 0, 3.15); scene.add(g); addTo(1, g);
  box(0.42, 1.7, 0.12, M.bezel, 0, 0.85, 0, g);
  box(0.44, 0.03, 0.14, M.copperMetal, 0, 1.71, 0, g); box(0.02, 1.7, 0.14, M.copperMetal, -0.22, 0.85, 0, g); box(0.02, 1.7, 0.14, M.copperMetal, 0.22, 0.85, 0, g);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.72), new THREE.MeshBasicMaterial({ map: ktex, toneMapped: false })); s.position.set(0, 1.15, 0.062); g.add(s);
  box(0.46, 0.02, 0.18, M.amber, 0, 0.01, 0, g);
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
// gallery setting: one low off-white platform, three plinths of different heights, each object lit from above
const P5 = [[4.3, 4.06, 0.52, 0.85, 0.46], [5.25, 4.44, 0.64, 0.55, 0.52], [6.2, 4.08, 0.5, 1.0, 0.46]]; // x, z, width, height, depth
const P5Y = 0.12; // platform height
lambda(() => {
  const g = new THREE.Group(); scene.add(g); addTo(5, g);
  box(2.9, P5Y, 1.02, M.plinth, 5.25, P5Y / 2, 4.28, g); // platform
  box(2.84, 0.03, 0.96, M.bezel, 5.25, 0.015, 4.28, g); // shadow gap under it
  P5.forEach(([x, z, w, h, d]) => {
    box(w, h, d, M.plinth, x, P5Y + h / 2, z, g);
    // museum label: a small dark touch screen set flush in the plinth front
    const l = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.1), new THREE.MeshBasicMaterial({ map: tabTex, toneMapped: false })); l.position.set(x + w / 2 - 0.13, P5Y + h - 0.14, z + d / 2 + 0.005); g.add(l);
    box(0.162, 0.112, 0.004, M.bezel, x + w / 2 - 0.13, P5Y + h - 0.14, z + d / 2, g);
  });
});
lambda(() => { // power transformer
  const g = new THREE.Group(); g.position.set(P5[0][0], P5Y + P5[0][3], P5[0][1]); g.userData.obj = 0; scene.add(g); addTo(5, g);
  box(0.34, 0.36, 0.26, M.steel, 0, 0.2, 0, g);
  for (let i = -2; i <= 2; i++) { box(0.012, 0.3, 0.09, M.steel, i * 0.06, 0.19, 0.18, g); box(0.012, 0.3, 0.09, M.steel, i * 0.06, 0.19, -0.18, g); }
  const cons = cyl(0.045, 0.045, 0.3, M.steel, 0, 0.45, -0.06, g); cons.rotation.z = Math.PI / 2;
  for (let i = -1; i <= 1; i++) { const b = new THREE.Group(); b.position.set(i * 0.1, 0.38, 0.05); g.add(b); for (let k = 0; k < 5; k++) cyl(0.028, 0.028, 0.012, M.porcelain, 0, k * 0.035, 0, b, 14); cyl(0.012, 0.012, 0.2, M.porcelain, 0, 0.08, 0, b, 10); }
});
lambda(() => { // switchgear line-up
  const g = new THREE.Group(); g.position.set(P5[1][0], P5Y + P5[1][3], P5[1][1]); g.userData.obj = 1; scene.add(g); addTo(5, g);
  [-0.12, 0.12].forEach((dx, j) => {
    box(0.23, 0.72, 0.3, M.paint, dx, 0.36, 0, g);
    box(0.2, 0.002, 0.002, M.dark, dx, 0.5, 0.151, g); box(0.2, 0.002, 0.002, M.dark, dx, 0.25, 0.151, g);
    box(0.06, 0.04, 0.004, M.blue, dx - 0.05, 0.62, 0.152, g);
    box(0.015, 0.015, 0.006, j ? M.amber : M.green, dx + 0.05, 0.62, 0.152, g);
    box(0.012, 0.08, 0.01, M.steel, dx + 0.08, 0.38, 0.156, g);
  });
});
lambda(() => { // circuit breaker
  const g = new THREE.Group(); g.position.set(P5[2][0], P5Y + P5[2][3], P5[2][1]); g.userData.obj = 2; scene.add(g); addTo(5, g);
  box(0.42, 0.05, 0.16, M.steel, 0, 0.025, 0, g); box(0.16, 0.14, 0.12, M.paint, 0, 0.12, 0, g);
  for (let i = -1; i <= 1; i++) { const b = new THREE.Group(); b.position.set(i * 0.13, 0.2, 0); g.add(b); for (let k = 0; k < 7; k++) cyl(0.036, 0.036, 0.016, M.porcelain, 0, k * 0.045, 0, b, 16); cyl(0.018, 0.018, 0.33, M.porcelain, 0, 0.14, 0, b, 12); cyl(0.022, 0.022, 0.05, M.steel, 0, 0.33, 0, b, 12); }
});

// ---------- Stop 6: the LED pillar, floor to ceiling around the column ----------
lambda(() => {
  const pS = screenMat('s06', [.5, .06, .15, .7], 1.15), pE = screenMat('s06', [.65, .06, .1, .7], 1.15), pO = screenMat('s06', [.44, .06, .1, .7], 0.7);
  const p = new THREE.Mesh(new THREE.BoxGeometry(1.3, H - 0.02, 0.85), [pE, pO, M.bezel, M.bezel, pS, pO]);
  p.position.set(2.85, (H - 0.02) / 2, 3.42); scene.add(p); addTo(6, p);
  box(1.34, 0.03, 0.89, M.amber, 2.85, 0.016, 3.42);
  // floor viewing mark
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.36, 48), M.amberSoft); ring.rotation.x = -Math.PI / 2; ring.position.set(6.4, 0.01, 6.05); scene.add(ring); addTo(6, ring);
});

// ---------- Stop 7: The Living Grid, a working model of PSP's chain ----------
const LG = new THREE.Group(); LG.position.set(2.65, 0, 1.6); scene.add(LG); addTo(7, LG);
const glow = [];
const cityBlocks = [];
lambda(() => {
  box(2.5, 0.7, 1.34, M.counter, 0, 0.43, 0, LG); box(2.54, 0.04, 1.42, M.counterTop, 0, 0.77, 0, LG);
  box(2.4, 0.08, 1.24, M.counter, 0, 0.04, 0, LG); box(2.44, 0.012, 0.012, M.amber, 0, 0.02, 0.6, LG); box(2.44, 0.012, 0.012, M.amber, 0, 0.02, -0.6, LG); // copper underglow
  { const cs = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.5, 1.38), M.glass); cs.position.set(0, 0.79 + 0.25, 0); LG.add(cs); cs.add(new THREE.LineSegments(new THREE.EdgesGeometry(cs.geometry), new THREE.LineBasicMaterial({ color: '#cfe3ee', transparent: true, opacity: 0.35 }))); }
  { const k = new THREE.Group(); k.position.set(1.5, 0, 0.55); k.rotation.y = -0.5; LG.add(k); // touch kiosk at the end of the case
    box(0.36, 0.86, 0.26, M.counter, 0, 0.43, 0, k); box(0.38, 0.02, 0.28, M.counterTop, 0, 0.87, 0, k); box(0.3, 0.012, 0.012, M.amberSoft, 0, 0.02, 0.13, k);
    tablet(0, 0.95, 0.02, 0, -0.75, 0.34, k); }
  const top = box(2.46, 0.02, 1.36, new THREE.MeshStandardMaterial({ color: '#6f6b64', roughness: 0.8 }), 0, 0.79, 0, LG);
  const Y = 0.8;
  const water = box(2.46, 0.012, 0.32, M.water, 0, Y + 0.004, 0.52, LG);
  // power plant
  const P = [-0.95, -0.38];
  box(0.32, 0.12, 0.2, M.model, P[0], Y + 0.06, P[1], LG); box(0.18, 0.18, 0.14, M.model, P[0] + 0.1, Y + 0.09, P[1] - 0.04, LG);
  [[-0.06, 0.1], [0.02, 0.1]].forEach(([dx, dz]) => { cyl(0.025, 0.03, 0.38, M.model, P[0] + dx - 0.12, Y + 0.19, P[1] + dz, LG, 16); cyl(0.027, 0.027, 0.02, new THREE.MeshStandardMaterial({ color: '#b63b2c' }), P[0] + dx - 0.12, Y + 0.34, P[1] + dz, LG, 16); });
  // substation
  const S = [-0.35, -0.38];
  for (let i = 0; i < 3; i++) box(0.05, 0.06, 0.05, M.steel, S[0] - 0.08 + i * 0.08, Y + 0.03, S[1], LG);
  box(0.26, 0.09, 0.005, M.steel, S[0], Y + 0.045, S[1] - 0.12, LG); box(0.26, 0.09, 0.005, M.steel, S[0], Y + 0.045, S[1] + 0.12, LG);
  // towers + lines to the city
  const TW = [[-0.15, -0.25], [0.12, -0.1], [0.38, 0.0], [0.62, -0.05]];
  const tops = [];
  TW.forEach(([x, z]) => { // lattice towers: four splayed legs, cross braces, arms
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { const l = box(0.005, 0.29, 0.005, M.steel, x + a * 0.018, Y + 0.145, z + b * 0.018, LG); l.rotation.set(-b * 0.1, 0, a * 0.1); });
    for (let k = 1; k < 5; k++) { const w = 0.07 - k * 0.012; box(w, 0.003, 0.003, M.steel, x, Y + k * 0.055, z + w / 2, LG); box(w, 0.003, 0.003, M.steel, x, Y + k * 0.055, z - w / 2, LG); }
    box(0.13, 0.006, 0.006, M.steel, x, Y + 0.25, z, LG); box(0.09, 0.005, 0.005, M.steel, x, Y + 0.21, z, LG); tops.push(new THREE.Vector3(x, Y + 0.25, z)); });
  [[-0.2, 0.05], [-0.05, 0.08], [0.1, 0.07]].forEach(([dx, dz]) => { const d = cyl(0.035, 0.035, 0.07, M.copperMetal, P[0] + 0.05 + dx * 0.6, Y + 0.035, P[1] + 0.16 + dz * 0.3, LG, 20); d.rotation.z = Math.PI / 2; }); // generator halls, copper
  const leaf = new THREE.MeshStandardMaterial({ color: '#3f5a34', roughness: 0.9 });
  for (let i = 0; i < 46; i++) { const tx = -1.15 + Math.random() * 2.3, tz = -0.62 + Math.random() * 0.62; if (Math.abs(tx - 0.85) < 0.3 && tz < -0.1) continue; if (Math.abs(tx + 0.95) < 0.25 && Math.abs(tz + 0.38) < 0.18) continue; const hh = 0.03 + Math.random() * 0.03; const t = new THREE.Mesh(new THREE.ConeGeometry(0.014, hh, 7), leaf); t.position.set(tx, Y + hh / 2, tz); LG.add(t); }
  const lineG = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(S[0], Y + 0.08, S[1]), ...tops, new THREE.Vector3(0.85, Y + 0.12, -0.25)]);
  LG.add(new THREE.Line(lineG, new THREE.LineBasicMaterial({ color: '#8f9aa3' })));
  // desalination plant on the shore
  const D = [0.05, 0.28];
  [-0.1, 0, 0.1].forEach(dx => cyl(0.04, 0.04, 0.07, M.model, D[0] + dx, Y + 0.035, D[1], LG, 20));
  box(0.3, 0.06, 0.1, M.model, D[0] + 0.32, Y + 0.03, D[1], LG);
  // railway
  const rail = box(2.3, 0.006, 0.04, M.steel, 0, Y + 0.003, 0.16, LG);
  const train = box(0.22, 0.04, 0.035, M.model, -0.9, Y + 0.025, 0.16, LG); train.userData.rail = true; glow.push({ train });
  // city
  for (let i = 0; i < 40; i++) {
    const x = 0.62 + (i % 8) * 0.06, z = -0.5 + Math.floor(i / 8) * 0.07;
    const h = 0.04 + Math.abs(Math.sin(i * 12.9898) * 0.22) * (1 - Math.abs(x - 0.85) * 1.6);
    const b = box(0.045, h, 0.05, M.city, x, Y + h / 2, z, LG); cityBlocks.push(b);
  }
  // power pulse paths
  const v = (x, z, y = Y + 0.015) => new THREE.Vector3(x, y, z);
  const paths = [
    [v(P[0] + 0.15, P[1]), v(S[0], S[1]), ...tops.map(t => t.clone()), v(0.82, -0.3)],
    [v(S[0], S[1]), v(S[0], 0.28), v(D[0], 0.28)],
    [v(S[0], S[1]), v(S[0], 0.16), v(-0.9, 0.16)],
  ];
  paths.forEach((pts, i) => {
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.1);
    const trail = new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.006, 6, false), M.amberSoft); LG.add(trail);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 12), new THREE.MeshBasicMaterial({ color: col(3, 2.3, 1.2), toneMapped: false })); LG.add(dot);
    glow.push({ curve, dot, main: i === 0 });
  });
});

// ---------- Stop 8: project map touch table ----------
lambda(() => {
  const g = new THREE.Group(); g.position.set(5.1, 0, 1.45); scene.add(g); addTo(8, g);
  box(1.4, 0.8, 0.85, M.dark, 0, 0.4, 0, g);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(1.34, 0.79), screenMat('s08', [.16, .64, .5, .36], 1.25)); top.rotation.x = -Math.PI / 2; top.position.y = 0.805; g.add(top);
  box(1.44, 0.02, 0.02, M.blue, 0, 0.8, 0.43, g);
  [[-0.2, -0.1], [0.05, -0.05], [0.12, 0.05], [-0.35, 0.1], [0.3, -0.15], [-0.05, 0.15]].forEach(([x, z], i) => { const d = new THREE.Mesh(new THREE.CircleGeometry(0.018, 16), M.amber); d.rotation.x = -Math.PI / 2; d.position.set(x, 0.81, z); g.add(d); glow.push({ mapDot: d, ph: i }); });
});

// ---------- Stop 4: power line set into the floor ----------
const LINE = [[7.75, 3.3], [8.6, 4.9], [7.8, 6.0], [0.8, 6.0], [0.8, 2.55], [6.0, 2.55], [6.3, 0.75]];
const segs = []; let lineLen = 0;
for (let i = 1; i < LINE.length; i++) { const [ax, az] = LINE[i - 1], [bx, bz] = LINE[i]; const L = Math.hypot(bx - ax, bz - az); const s = box(L + 0.04, 0.01, 0.04, M.amber, (ax + bx) / 2, 0.01, (az + bz) / 2); s.rotation.y = -Math.atan2(bz - az, bx - ax); addTo(4, s); segs.push([ax, az, bx, bz, L]); lineLen += L; }
const pulse = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 16), new THREE.MeshBasicMaterial({ color: col(3, 2.4, 1.4), toneMapped: false })); scene.add(pulse);
const pulseLight = new THREE.PointLight('#ffb347', 2.5, 3, 1.6); pulse.add(pulseLight);
const RT = [[9, -.3], [9, 2.6], [9, 4.8], [8, 5.6], [1.3, 5.6], [1.3, 2.8], [6.0, 2.8], [6.3, 1.0], [7.9, 1.0]];
const routeLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(RT.map(([x, z]) => new THREE.Vector3(x, 0.02, z))), new THREE.LineDashedMaterial({ color: '#4CB3E6', dashSize: 0.18, gapSize: 0.14 }));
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
const PEOPLE = () => { person(9.25, 2.5, 10.45, 2.9); person(2.05, 4.75, 2.85, 3.42, M.person2, 0.97); person(9.15, 6.45, 9.0, 7.35, M.person, 1.03); person(1.0, 1.55, 1.6, 1.55, M.person2, 0.95); };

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
const hemi = new THREE.HemisphereLight('#ffe2c4', '#2a1d14', 0.75); scene.add(hemi);
const dir = new THREE.DirectionalLight('#fff1dc', 0.5); dir.castShadow = true; dir.position.set(C.x - 5, 14, C.z - 7); dir.target.position.copy(C); // sun from the north-west: shadows fall across the room floor scene.add(dir, dir.target);
Object.assign(dir.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 2, far: 30 }); dir.shadow.mapSize.set(2048, 2048); dir.shadow.bias = -0.0004; dir.shadow.normalBias = 0.02;
[[7.75, 3.1, '#ffd9a0'], [9.6, 2.9, '#cfe6ff'], [4.3, 4.1, '#ffffff'], [5.25, 4.5, '#ffffff'], [6.2, 4.1, '#ffffff'], [2.65, 1.6, '#ffe2b0'], [5.1, 1.45, '#cfe6ff'], [5.4, 5.8, '#ffcf8a'], [1.6, 5.4, '#ffcf8a']].forEach(([x, z, c]) => {
  const s = new THREE.SpotLight(c === '#cfe6ff' ? '#e9f1ff' : '#ffd9a8', 5, 6, 0.5, 0.75, 2); spots.push(s); s.position.set(x, H - 0.05, z); s.target.position.set(x, 0, z); scene.add(s); scene.add(s.target);
  const hd = new THREE.Group(); hd.position.set(x, H - 0.03, z); ceil.add(hd); // the fitting itself: stem, can and a lit lens
  cyl(0.075, 0.075, 0.008, M.bezel, 0, 0.02, 0, hd, 24); cyl(0.05, 0.05, 0.006, M.slot, 0, 0.012, 0, hd, 24); // recessed downlight, flush with the ceiling
});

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
  hemi.color.set(md ? '#ffffff' : '#ffe2c4'); hemi.groundColor.set(md ? '#b9b5ac' : '#2a1d14'); hemi.intensity = md ? 0.95 : 0.75;
  dir.color.set(md ? '#fff6ea' : '#fff1dc'); dir.intensity = md ? 2.6 : 0.5; dir.castShadow = true;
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
  5: [[5.25, 1.95, 7.15], [5.25, 1.0, 4.2]],
  6: [[6.8, 1.75, 6.7], [2.85, 1.6, 3.42]],
  7: [[3.75, 2.35, 3.0], [2.55, 0.8, 1.35]],
  8: [[6.3, 2.95, 3.4], [4.6, 0.8, 1.0]],
  9: [[4.6, 1.8, 3.35], [5.6, 1.6, 0]],
};
const HOT = { 1: [7.75, 2.0, 3.15], 2: [10.3, 2.95, 2.85], 3: [5.4, 3.05, 7.2], 4: [4.4, 0.15, 6.0], 5: [5.25, 1.85, 4.25], 6: [2.85, 3.4, 3.42], 7: [2.65, 1.35, 1.6], 8: [5.1, 1.15, 1.45], 9: [5.6, 2.95, 0.1] };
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
function tweenTo(pos, tgt, dur = 1.8, fov = 40) { camLastOk = false; tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: new THREE.Vector3(...pos), t1: new THREE.Vector3(...tgt), f0: camera.fov, f1: fov, s: performance.now(), d: reduce ? 1 : dur * 1000 }; controls.enabled = false; }
function select(k, fly = true) {
  sel = k; const x = X[k - 1];
  document.querySelectorAll('#r3list button').forEach(b => b.classList.toggle('on', +b.dataset.e === k));
  document.querySelectorAll('.t3').forEach(b => b.classList.toggle('on', +b.dataset.e === k));
  panel.innerHTML = window.PSP_panel ? window.PSP_panel(k) : `<button class="x3" id="r3close" aria-label="Close">×</button>${TOUR ? '' : `<img src="img/${x[0]}.jpg" alt="${x[1]}">`}<p class="k" style="margin-top:${TOUR ? 4 : 12}px">Stop ${k} of ${X.length} · ${x[2]}</p><h3>${x[1]}</h3><p class="t">${x[3]}</p><ol>${x[4].map(s => `<li>${s}</li>`).join('')}</ol><p class="bx"><b style="color:var(--amb)">5D</b> ${x[5]}<br><b style="color:var(--blu)">Quality</b> ${x[6]}</p><div class="nav3"><button data-step="-1">‹ Previous</button><button data-step="1">Next ›</button></div>`;
  panel.classList.add('open');
  if (fly) { stopWalk(); controls.enabled = true; mode = 'focus'; setModeBtns(); tweenTo(VIEWS[k][0], VIEWS[k][1], 1.8, WIDE); }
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
  controls.maxDistance = mode === 'top' ? 140 : 40; emit('mode');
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
const OBST = [[2.2, 2.99, 3.5, 3.85], [1.38, 0.88, 3.92, 2.32], [3.95, 1.95, 4.4, 2.4], [4.4, 1.03, 5.8, 1.88], [3.75, 3.72, 6.75, 4.84], [7.5, 2.95, 8.0, 3.35]]; // pillar, Living Grid case, its kiosk, map table, smart-objects counter, totem; people are added below
PEOPLE(); // (label stands, lectern(k), are no longer placed: the HTML plate is the label)
// design option: the middle wall (z 3.65, x 3.3-7) behind the smart objects can be taken out, with its X-ray screens
let midWall = true;
function setMidWall(on) { midWall = on; walls[7].g.visible = on; midScreens.forEach(g => g.visible = on); emit('wall'); }
function free(x, z) {
  const r = 0.3;
  for (const [a, b, c, d] of SEGS) { if (!midWall && a === 3.3 && b === 3.65 && d === 3.65) continue; const dx = c - a, dz = d - b; let t = ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz); t = Math.max(0, Math.min(1, t)); if (Math.hypot(x - a - t * dx, z - b - t * dz) < r + 0.08) return false; }
  for (const [a, b, c, d] of OBST) if (x > a - r && x < c + r && z > b - r && z < d + r) return false;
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
  fp.yaw = Math.PI / 2; fp.pitch = -0.05; fp.pos.set(9.0, 1.62, 2.75); // just inside the entry, facing the POWER ON totem
  tweenTo(fp.pos.toArray(), fp.pos.clone().add(fpDir()).toArray(), 1.6, WALKFOV);
}
function fpStep(dt) {
  fp.yaw += ((K.tl ? 1 : 0) - (K.tr ? 1 : 0)) * dt * 1.5;
  const f = (K.f ? 1 : 0) - (K.b ? 1 : 0) + fp.push, s = (K.r ? 1 : 0) - (K.l ? 1 : 0); fp.push *= 0.85;
  const sp = (K.run ? 2.8 : 1.4) * dt, fx = -Math.sin(fp.yaw), fz = -Math.cos(fp.yaw);
  const dx = (fx * f - fz * s) * sp, dz = (fz * f + fx * s) * sp;
  if (free(fp.pos.x + dx, fp.pos.z)) fp.pos.x += dx;
  if (free(fp.pos.x, fp.pos.z + dz)) fp.pos.z += dz;
  camera.position.copy(fp.pos); controls.target.copy(fp.pos).add(fpDir()); camera.lookAt(controls.target);
}
const KEYMAP = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', KeyD: 'r', ArrowLeft: 'tl', ArrowRight: 'tr', KeyQ: 'tl', KeyE: 'tr', ShiftLeft: 'run', ShiftRight: 'run' };
addEventListener('keydown', e => { const k = KEYMAP[e.code]; if (mode !== 'fp' || !k || e.target.closest?.('input,textarea')) return; K[k] = true; e.preventDefault(); });
addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k) K[k] = false; });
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
  const dir = c.clone().sub(new THREE.Vector3(...VIEWS[k][1])).normalize();
  let p = t.clone().addScaledVector(dir, d); p.y = Math.max(t.y + 0.25, Math.min(1.9, p.y));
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
.pl3::before{content:"";position:absolute;left:24px;right:24px;top:0;height:2px;background:linear-gradient(90deg,#D98A4E,rgba(217,138,78,0));border-radius:2px}
.pl3.on{opacity:1;pointer-events:auto}
.pl3 .n{font:600 11px Inter,sans-serif;color:#F1A46A;letter-spacing:.14em;text-transform:uppercase;margin:0}
.pl3 h4{font:700 28px/1.05 "Space Grotesk",sans-serif;letter-spacing:-.03em;margin:10px 0 4px;color:#EEE9E2}
.pl3 .q{font:500 14.5px "Space Grotesk",sans-serif;color:#ABA398;margin:0 0 12px}
.pl3 .it{margin:2px 0 10px;padding:7px 11px;background:rgba(217,138,78,.12);border:1px solid rgba(217,138,78,.3);border-radius:10px;font-size:12.5px;color:#F1C9A6}
.pl3 .t{margin:0 0 14px;color:#d6d0c7}
.pl3 dl{margin:0;border-top:1px solid rgba(255,255,255,.08)}
.pl3 dt{font:600 10.5px Inter,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#7C746A;margin-top:12px}
.pl3 dd{margin:4px 0 0;color:#ddd7ce;font-size:13.5px}
.pl3 ol{margin:4px 0 0;padding-left:18px;font-size:13.5px;color:#ddd7ce}.pl3 ol li::marker{color:#F1A46A;font-weight:600}
.pl3 .x{position:absolute;top:12px;right:12px;width:32px;height:32px;border-radius:50%;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.03);color:#ABA398;font-size:18px;cursor:pointer;transition:all .2s}
.pl3 .x:hover{background:#EEE9E2;color:#14110f}
.pl3 .f{margin:16px 0 0;padding-top:12px;border-top:1px solid rgba(255,255,255,.08);font:600 10.5px Inter,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#7C746A;display:flex;justify-content:space-between;align-items:center;gap:8px}
.pl3 .f button{all:unset;cursor:pointer;color:#140d08;background:#D98A4E;border-radius:9px;padding:7px 12px;letter-spacing:.04em;text-transform:none;font:600 12.5px Inter,sans-serif;transition:background .2s}.pl3 .f button:hover{background:#F1A46A}
.pl3 .f button:focus-visible,.pl3 .x:focus-visible{outline:2px solid #F1A46A;outline-offset:2px}
.pl3 .a{animation:pl3in .6s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--d) * 60ms)}
@keyframes pl3in{from{opacity:0;transform:translateY(10px)}}
@media(max-width:700px){.pl3{left:8px!important;right:8px;top:auto!important;bottom:8px;width:auto;max-height:48%;transform:none!important;padding:16px 18px}.pl3 h4{font-size:22px}.pl3 .t,.pl3 dl>dt:first-child,.pl3 dl>dd:first-of-type{display:none}}`;
document.head.appendChild(plStyle);
function fillPlate(k) {
  const x = X[k - 1], a = (i, h) => h.replace(/^<(\w+)(?: class="([^"]*)")?/, (m, t, c) => `<${t} class="a${c ? ' ' + c : ''}" style="--d:${i}"`);
  plate.innerHTML = `<button class="x" aria-label="Close the label">×</button>` + a(0, `<p class="n">No. ${String(k).padStart(2, '0')} / 09 · POWER ON</p>`) + a(1, `<h4>${x[1]}</h4>`) + (anchorK === k && anchorItem ? a(2, `<p class="it">On this plinth · <b>${anchorItem}</b></p>`) : '') + a(2, `<p class="q">${x[2]}</p>`) + a(3, `<p class="t">${x[3]}</p>`)
    + a(4, `<dl><dt>The visitor moment</dt><dd><ol>${x[4].map(s => `<li>${s}</li>`).join('')}</ol></dd><dt>Content · 5D</dt><dd>${x[5]}</dd><dt>Hardware · Quality</dt><dd>${x[6]}</dd></dl>`)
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

// ---------- loop ----------
const clock = new THREE.Clock(); const tmp = new THREE.Vector3(); let running = false;
function resize() { const w = wrap.clientWidth, h = wrap.clientHeight; renderer.setSize(w, h); composer.setSize(w, h); bloom.setSize(Math.round(w / 2), Math.round(h / 2)); camera.aspect = w / h; camera.updateProjectionMatrix(); }
new ResizeObserver(resize).observe(wrap); resize();
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
let kioskP = -1, offX = 0;
function frame() {
  if (!running) return;
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.05), now = performance.now(), ts = now / 1000;
  if (tw) { const t = Math.min(1, (now - tw.s) / tw.d), e = ease(t); camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.fov = tw.f0 + (tw.f1 - tw.f0) * e; camera.updateProjectionMatrix(); if (t >= 1) { tw = null; if (!walking && mode !== 'fp') controls.enabled = true; } }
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
  ceil.visible = ca > 0;

  // POWER ON cycle (8 s): lever pulls, screen surges, pulse leaves the totem
  const cyc = (ts % 8) / 8;
  const lp = cyc < 0.2 ? 0 : cyc < 0.32 ? ease((cyc - 0.2) / 0.12) : cyc < 0.7 ? 1 : 1 - ease((cyc - 0.7) / 0.3);
  if (Math.abs(lp - kioskP) > 0.01) { kioskP = lp; drawKiosk(lp); }
  const surge = cyc > 0.32 && cyc < 0.55 ? 1 - (cyc - 0.32) / 0.23 : 0;
  powerScreen.color.setScalar(0.75 + 0.55 * lp + 0.6 * surge);

  // floor pulse
  let s = (ts * 1.6) % lineLen; for (const [ax, az, bx, bz, L] of segs) { if (s <= L) { const f = s / L; pulse.position.set(ax + (bx - ax) * f, 0.05, az + (bz - az) * f); break; } s -= L; }

  // Living Grid (9 s): pulses run from the plant; when the city is reached it lights up, and so does the city wall
  const g9 = (ts % 9) / 9; let cityOn = 0;
  glow.forEach(o => {
    if (o.curve) { const t = Math.min(1, g9 / 0.55); o.dot.visible = g9 < 0.6; o.dot.position.copy(o.curve.getPointAt(t)); }
    if (o.train) o.train.position.x = -0.95 + ((ts * 0.12) % 1.9);
    if (o.mapDot) o.mapDot.scale.setScalar(1 + 0.6 * Math.max(0, Math.sin(ts * 3 + o.ph)));
  });
  cityOn = g9 < 0.55 ? 0 : g9 < 0.65 ? (g9 - 0.55) / 0.1 : g9 < 0.92 ? 1 : 1 - (g9 - 0.92) / 0.08;
  M.city.emissiveIntensity = 0.03 + 0.55 * cityOn;
  cityScreen.color.setScalar(0.45 + 0.75 * cityOn);

  // keep the subject centred in the space left free between the list and the panel
  const Wf = wrap.clientWidth, Hf = wrap.clientHeight;
  let want = 0, lr = 0, pr = 0;
  if (Wf > 900) { // UI on the left (list, or the cover sheet while it is open) and the stop panel on the right
    const L = (document.body.classList.contains('intro') && $('sheet')) || document.querySelector('[data-r3left]') || $('r3list');
    pr = panel.classList.contains('open') && panel.offsetParent ? Wf - panel.getBoundingClientRect().left + 8 : 0; lr = L.offsetParent ? L.getBoundingClientRect().right - wrap.getBoundingClientRect().left + 8 : 0;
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
  composer.render();
  placePlate(Wf, Hf, lr, pr);
}
new IntersectionObserver(es => es.forEach(e => { running = e.isIntersecting; if (running) { clock.getDelta(); frame(); } }), { threshold: 0.05 }).observe(host);
let intro = false;
new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !intro) { intro = true; if (mode === 'over') tweenTo(...overView(), 2.6); } }), { threshold: 0.4 }).observe(host);
setModeBtns(); prepClay();
const v2 = new THREE.Vector3();
function screenOf(x, y, z) { v2.set(x, y, z).project(camera); return [(v2.x + 1) / 2 * wrap.clientWidth, (1 - v2.y) / 2 * wrap.clientHeight]; }
window.__r3 = {
  pickAt, // for testing clicks: the screen point of the centre of every exhibit part
  centres: () => Object.fromEntries(Object.keys(groups).map(k => [k, groups[k].map(o => { const c = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()).project(camera), r = renderer.domElement.getBoundingClientRect(); return [r.left + (c.x + 1) / 2 * r.width, r.top + (1 - c.y) / 2 * r.height, Math.abs(c.x) < 1 && Math.abs(c.y) < 1]; })])),
  select, startWalk, startFP, setStyle, setMidWall, midWall: () => midWall, PLAN, X, WALLS, HOT, RT, STOPT, OBST,
  st: () => ({ running, intro, mode, style, walking, walkT, sel, pos: camera.position.toArray().map(v => +v.toFixed(2)) }),
  view: () => { camera.getWorldDirection(v2); const yaw = Math.atan2(v2.x, -v2.z); return { x: camera.position.x, z: camera.position.z, yaw, mode, walkT, walking }; },
  // pixels per metre on the floor at the view centre, and the screen angle of north (-z)
  drawing: () => { const t = controls.target, a = screenOf(t.x, 0, t.z), b = screenOf(t.x + 1, 0, t.z), n = screenOf(t.x, 0, t.z - 1); return { ppm: Math.hypot(b[0] - a[0], b[1] - a[1]), north: Math.atan2(n[0] - a[0], -(n[1] - a[1])) }; },
};
