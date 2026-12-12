// The POWER ON switch in the hero, built in three.js and seen from the front.
// Brushed-brass plate on a dark box, an arc slot, a polished arm on a pivot boss and a black grip with a brass cap.
// The page's scroll script owns the state (window.LEVER.shown, 0 = OFF, 1 = ON; body.on once the switch closes).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const host = document.getElementById('lever');
const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.3; r.outputColorSpace = THREE.SRGBColorSpace;
r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
r.domElement.className = 'lv3'; host.prepend(r.domElement); host.classList.add('gl');
const scene = new THREE.Scene();
const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture; scene.environmentIntensity = 1.35;
const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 100);

// ---------- materials ----------
function brushed() { // fine horizontal brushing for the roughness of the brass
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  x.fillStyle = '#7a7a7a'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { const v = 90 + Math.random() * 90 | 0; x.strokeStyle = `rgba(${v},${v},${v},${0.25 + Math.random() * .35})`; x.lineWidth = Math.random() * 1.4; const y = Math.random() * 512; x.beginPath(); x.moveTo(-10, y); x.lineTo(522, y + (Math.random() - .5) * 3); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 1); return t;
}
const BR = brushed();
const brass = new THREE.MeshPhysicalMaterial({ color: '#c9d2dc', metalness: 1, roughness: 0.3, roughnessMap: BR, clearcoat: 0.35, clearcoatRoughness: 0.25 });
const polish = new THREE.MeshPhysicalMaterial({ color: '#e4eaf1', metalness: 1, roughness: 0.12, clearcoat: 0.6, clearcoatRoughness: 0.1 });
const darkBr = new THREE.MeshStandardMaterial({ color: '#5d6876', metalness: 1, roughness: 0.4 });
const box = new THREE.MeshStandardMaterial({ color: '#17181b', metalness: 0.65, roughness: 0.42 });
const grip = new THREE.MeshPhysicalMaterial({ color: '#0b0b0c', metalness: 0.1, roughness: 0.38, clearcoat: 0.8, clearcoatRoughness: 0.18 });
const hole = new THREE.MeshStandardMaterial({ color: '#060504', roughness: 0.95 });
const lampM = new THREE.MeshStandardMaterial({ color: '#13253d', emissive: new THREE.Color('#5aaeff'), emissiveIntensity: 0, roughness: 0.2 });

function rbox(w, h, d, rad, bev = Math.min(0.04, d / 3)) { // rounded box: a rounded rectangle extruded with a soft bevel, centred
  const W = w / 2 - bev, Hh = h / 2 - bev, rr = Math.max(0.001, rad - bev), s = new THREE.Shape();
  s.moveTo(-W + rr, -Hh); s.lineTo(W - rr, -Hh); s.quadraticCurveTo(W, -Hh, W, -Hh + rr); s.lineTo(W, Hh - rr); s.quadraticCurveTo(W, Hh, W - rr, Hh);
  s.lineTo(-W + rr, Hh); s.quadraticCurveTo(-W, Hh, -W, Hh - rr); s.lineTo(-W, -Hh + rr); s.quadraticCurveTo(-W, -Hh, -W + rr, -Hh);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * bev, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 4, curveSegments: 10 });
  g.translate(0, 0, -(d - 2 * bev) / 2); return g;
}
const add = (geo, mat, x = 0, y = 0, z = 0, p = scene) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
const cylZ = (rad, h, mat, x, y, z, p = scene, seg = 48) => { const m = add(new THREE.CylinderGeometry(rad, rad, h, seg), mat, x, y, z, p); m.rotation.x = Math.PI / 2; return m; };

// ---------- the switch ----------
add(rbox(3.9, 5.4, 0.7, 0.12), box, 0, 0, -0.35);            // back box
add(rbox(4.15, 0.26, 0.95, 0.06), box, 0, 2.78, -0.25);       // top cap
add(rbox(3.3, 4.8, 0.14, 0.08, 0.035), brass, 0, 0, 0.07);    // silver plate (front face at z 0.14)
[[0, 2.27, 3.02, 0.05], [0, -2.27, 3.02, 0.05], [-1.49, 0, 0.05, 4.59], [1.49, 0, 0.05, 4.59]].forEach(([x, y, w, h]) => add(rbox(w, h, 0.03, 0.02, 0.01), polish, x, y, 0.15)); // raised border
[[-1.38, 2.08], [1.38, 2.08], [-1.38, -2.08], [1.38, -2.08], [-1.38, 0], [1.38, 0]].forEach(([x, y]) => { // slotted screws
  const s = add(new THREE.SphereGeometry(0.1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), polish, x, y, 0.14); s.rotation.x = Math.PI / 2; s.scale.y = 0.45;
  const k = add(new THREE.BoxGeometry(0.15, 0.022, 0.03), darkBr, x, y, 0.175); k.rotation.z = Math.random() * 3;
});
// the arc slot, centred on the pivot
const P = new THREE.Vector2(0.85, -1.45), R0 = 1.64, R1 = 1.98, A0 = THREE.MathUtils.degToRad(118), A1 = THREE.MathUtils.degToRad(197);
function sector(r0, r1, a0, a1) {
  const s = new THREE.Shape(), rc = (r1 - r0) / 2, rm = (r0 + r1) / 2;
  s.absarc(P.x, P.y, r1, a0, a1, false);
  s.absarc(P.x + rm * Math.cos(a1), P.y + rm * Math.sin(a1), rc, a1, a1 + Math.PI, false);
  s.absarc(P.x, P.y, r0, a1, a0, true);
  s.absarc(P.x + rm * Math.cos(a0), P.y + rm * Math.sin(a0), rc, a0 + Math.PI, a0 + Math.PI * 2, false);
  return new THREE.ShapeGeometry(s, 48);
}
add(sector(R0 - 0.05, R1 + 0.05, A0, A1), darkBr, 0, 0, 0.1405);
add(sector(R0, R1, A0, A1), hole, 0, 0, 0.142);
// engraved OFF / ON, and a small maker's line
function engrave(text, size, w, h) {
  const c = document.createElement('canvas'); c.width = w * 200; c.height = h * 200; const x = c.getContext('2d');
  x.font = `700 ${size * 200}px "Space Grotesk", Inter, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = 'rgba(240,246,255,.35)'; x.fillText(text, c.width / 2 + 2, c.height / 2 + 2); x.fillStyle = 'rgba(20,30,44,.9)'; x.fillText(text, c.width / 2, c.height / 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, transparent: true, metalness: 0.6, roughness: 0.5 }));
}
const off = engrave('OFF', 0.2, 0.9, 0.35); off.position.set(0.3, 0.55, 0.143); scene.add(off);
const onL = engrave('ON', 0.2, 0.7, 0.35); onL.position.set(-1.0, -2.2, 0.143); scene.add(onL);
const mk = engrave('PSP · MAIN SUPPLY', 0.13, 1.8, 0.25); mk.position.set(-0.45, 1.95, 0.143); scene.add(mk);
// indicator lamp
cylZ(0.22, 0.08, polish, 1.0, 1.62, 0.18); const lamp = add(new THREE.SphereGeometry(0.15, 32, 16), lampM, 1.0, 1.62, 0.22); lamp.scale.z = 0.6;
const lampLight = new THREE.PointLight('#5aaeff', 0, 4, 2); lampLight.position.set(1.0, 1.62, 0.7); scene.add(lampLight);
// pivot boss
cylZ(0.52, 0.1, brass, P.x, P.y, 0.19); cylZ(0.4, 0.08, polish, P.x, P.y, 0.27);
// the arm turns about the pivot; it points along local -x
const arm = new THREE.Group(); arm.position.set(P.x, P.y, 0); scene.add(arm);
add(rbox(2.3, 0.3, 0.16, 0.08, 0.05), polish, -1.05, 0, 0.36, arm);
const TIP = -2.12;
const gp = new THREE.Group(); gp.position.set(TIP, 0, 0.44); gp.rotation.x = 0.75; arm.add(gp); // the grip leans out of the plate, as a hand would take it
cylZ(0.3, 0.12, polish, 0, 0, 0.02, gp);                       // collar
cylZ(0.26, 1.2, grip, 0, 0, 0.66, gp);                         // black grip
for (let i = 0; i < 5; i++) add(new THREE.TorusGeometry(0.262, 0.014, 8, 48), grip, 0, 0, 0.3 + i * 0.16, gp);
cylZ(0.27, 0.12, polish, 0, 0, 1.31, gp);                      // brass end cap
const dome = add(new THREE.SphereGeometry(0.27, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), polish, 0, 0, 1.37, gp); dome.rotation.x = Math.PI / 2; dome.scale.y = 0.3;
// cap over the arm at the pivot
cylZ(0.24, 0.08, polish, P.x, P.y, 0.48); const capD = add(new THREE.SphereGeometry(0.24, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), polish, P.x, P.y, 0.52); capD.rotation.x = Math.PI / 2; capD.scale.y = 0.4;

// ---------- light: a warm key from the upper left, an amber rim from the right ----------
scene.add(new THREE.HemisphereLight('#fff1dc', '#1a120a', 0.35));
const key = new THREE.SpotLight('#ffe2b8', 460, 0, 0.45, 0.7, 2); key.position.set(-5, 6.5, 9); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0003; key.shadow.radius = 4; scene.add(key, key.target);
const rim = new THREE.DirectionalLight('#ffad55', 1.1); rim.position.set(7, 1, 2); scene.add(rim);
const fill = new THREE.DirectionalLight('#9fb6cc', 0.25); fill.position.set(-6, -3, 5); scene.add(fill);

// ---------- size, state, sparks ----------
const OFFA = -THREE.MathUtils.degToRad(55), ONA = THREE.MathUtils.degToRad(10); // arm at 125° (OFF) to 190° (ON)
let aspect = 1;
function size() {
  const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
  r.setSize(w, h, false); aspect = w / h; cam.aspect = aspect;
  const f = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), d = Math.max(3.25 / f, 2.45 / f / aspect);
  cam.userData.d = d; cam.updateProjectionMatrix();
}
new ResizeObserver(size).observe(host); size();
const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
addEventListener('pointermove', e => { mouse.tx = e.clientX / innerWidth - 0.5; mouse.ty = e.clientY / innerHeight - 0.5; }, { passive: true });
const v = new THREE.Vector3();
window.LEVER3D = { spark() { // where the arm lands in the ON end of the slot, in px inside #lever
  const rm = (R0 + R1) / 2; v.set(P.x + rm * Math.cos(A1), P.y + rm * Math.sin(A1), 0.3).project(cam);
  return [(v.x + 1) / 2 * host.clientWidth, (1 - v.y) / 2 * host.clientHeight]; } };
let vis = true, on = 0;
new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) loop(); }).observe(host);
function loop() {
  if (!vis) return; requestAnimationFrame(loop);
  const L = window.LEVER || { shown: 0 }, isOn = document.body.classList.contains('on');
  arm.rotation.z = OFFA + (ONA - OFFA) * L.shown;
  on += ((isOn ? 1 : 0) - on) * 0.08;
  lampM.emissiveIntensity = on * 4 + L.shown * 0.4; lampLight.intensity = on * 3;
  rim.intensity = 1.1 + on * 1.4;
  mouse.x += (mouse.tx - mouse.x) * 0.05; mouse.y += (mouse.ty - mouse.y) * 0.05;
  const d = cam.userData.d || 14; cam.position.set(0.9 + mouse.x * 1.2, 0.35 - mouse.y * 0.8, d); cam.lookAt(0.05, -0.1, 0.4);
  r.render(scene, cam);
}
loop();
