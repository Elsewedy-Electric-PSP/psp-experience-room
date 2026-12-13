// The POWER ON switch in the hero, built in three.js and seen from the front: a slide lever, like the kiosk in the room.
// A dark column, a brushed silver plate with one vertical slot, and a carriage with a black grip bar that slides down it.
// The page's scroll script owns the state (window.LEVER.shown, 0 = OFF at the top, 1 = ON at the bottom; body.on once it lands).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const host = document.getElementById('lever');
const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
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
const grip = new THREE.MeshPhysicalMaterial({ color: '#09090a', metalness: 0.05, roughness: 0.62, clearcoat: 0.25, clearcoatRoughness: 0.5, sheen: 0.4, sheenColor: new THREE.Color('#30343a') }); // matte black, like leather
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

// ---------- the switch: a slide lever, like the kiosk in the room ----------
// A dark column with a ledge on top, a brushed plate with four domed screws, one long vertical slot,
// and a carriage that runs down the slot carrying a black grip bar across the plate.
add(rbox(3.7, 5.7, 0.8, 0.1), box, 0, -0.1, -0.4);            // the column
add(rbox(4.1, 0.3, 1.15, 0.06), box, 0, 2.86, -0.22);          // ledge on top
const led = new THREE.MeshStandardMaterial({ color: '#0d1e33', emissive: new THREE.Color('#5aaeff'), emissiveIntensity: 0.2, roughness: 0.3 });
add(new THREE.BoxGeometry(3.9, 0.04, 0.04), led, 0, 2.7, 0.36);  // a blue light line under the ledge
add(rbox(2.9, 4.9, 0.12, 0.08, 0.03), brass, 0, -0.1, 0.06);    // brushed plate (front at z 0.12)
[[-1.18, 2.08], [1.18, 2.08], [-1.18, -2.28], [1.18, -2.28]].forEach(([x, y]) => { // domed screws
  const s = add(new THREE.SphereGeometry(0.13, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), polish, x, y, 0.12); s.rotation.x = Math.PI / 2; s.scale.y = 0.5;
  cylZ(0.15, 0.02, darkBr, x, y, 0.125);
});
// the slot: a polished rim round a long dark capsule; blue light fills it as the carriage comes down
const TOPY = 1.55, BOTY = -2.0;
function capsule(w, y0, y1) { const s = new THREE.Shape(), rr = w / 2; s.absarc(0, y1 - rr, rr, 0, Math.PI, false); s.absarc(0, y0 + rr, rr, Math.PI, Math.PI * 2, false); return s; }
const rimS = capsule(0.5, BOTY - 0.07, TOPY + 0.07); rimS.holes.push(capsule(0.3, BOTY + 0.03, TOPY - 0.03));
add(new THREE.ExtrudeGeometry(rimS, { depth: 0.04, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 3, curveSegments: 24 }), polish, 0, 0, 0.11);
add(new THREE.ShapeGeometry(capsule(0.3, BOTY + 0.03, TOPY - 0.03), 24), hole, 0, 0, 0.115);
const fillM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.35, 0.75, 1.6), toneMapped: false, transparent: true, opacity: 0.9 });
const fill = add(new THREE.PlaneGeometry(0.12, 1), fillM, 0, TOPY, 0.12); fill.castShadow = false;
// engraved OFF at the top, ON at the bottom, and the maker's line
function engrave(text, size, w, h) {
  const c = document.createElement('canvas'); c.width = w * 200; c.height = h * 200; const x = c.getContext('2d');
  x.font = `700 ${size * 200}px "Space Grotesk", Inter, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = 'rgba(240,246,255,.35)'; x.fillText(text, c.width / 2 + 2, c.height / 2 + 2); x.fillStyle = 'rgba(20,30,44,.9)'; x.fillText(text, c.width / 2, c.height / 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, transparent: true, metalness: 0.6, roughness: 0.5 }));
}
const off = engrave('OFF', 0.2, 0.9, 0.35); off.position.set(0.78, 0.95, 0.123); scene.add(off);
const onL = engrave('ON', 0.2, 0.7, 0.35); onL.position.set(0.75, -1.75, 0.123); scene.add(onL);
const mk = engrave('PSP · MAIN SUPPLY', 0.13, 1.9, 0.25); mk.position.set(0, -2.5, 0.123); scene.add(mk);
// indicator lamp, low on the left of the plate, beside the ON end
cylZ(0.17, 0.06, polish, -0.8, -1.9, 0.15); const lamp = add(new THREE.SphereGeometry(0.11, 32, 16), lampM, -0.8, -1.9, 0.18); lamp.scale.z = 0.6;
const lampLight = new THREE.PointLight('#5aaeff', 0, 4, 2); lampLight.position.set(-0.8, -1.9, 0.7); scene.add(lampLight);
// the carriage: a block riding in the slot, a stem, and the grip bar across the plate
const car = new THREE.Group(); scene.add(car);
add(rbox(0.62, 0.56, 0.2, 0.06, 0.03), brass, 0, 0, 0.24, car);           // block
add(rbox(0.5, 0.06, 0.04, 0.02, 0.01), polish, 0, -0.2, 0.35, car);       // a polished lip at its foot
const stem = add(new THREE.CylinderGeometry(0.075, 0.09, 0.5, 32), polish, 0, 0.42, 0.42, car); stem.rotation.x = 0.55;
const bar = new THREE.Group(); bar.position.set(-0.1, 0.62, 0.62); car.add(bar);
const cylX = (rad, len, mat, x, p) => { const m = add(new THREE.CylinderGeometry(rad, rad, len, 48), mat, x, 0, 0, p); m.rotation.z = Math.PI / 2; return m; };
cylX(0.24, 2.3, grip, 0, bar);                                               // black grip
for (let i = 0; i < 6; i++) add(new THREE.TorusGeometry(0.243, 0.01, 8, 48), grip, -0.75 + i * 0.3, 0, 0, bar).rotation.y = Math.PI / 2;
cylX(0.25, 0.16, polish, 1.2, bar); cylX(0.25, 0.16, polish, -1.2, bar);   // polished end caps
[1.28, -1.28].forEach((x, i) => { const d = add(new THREE.SphereGeometry(0.25, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), polish, x, 0, 0, bar); d.rotation.z = i ? Math.PI / 2 : -Math.PI / 2; d.scale.y = 0.28; });
const CY0 = TOPY - 0.32, CY1 = BOTY + 0.32; // where the carriage sits at OFF and at ON

// ---------- light: a cool key from the upper left, a blue rim that rises when the power is on ----------
scene.add(new THREE.HemisphereLight('#eaf2ff', '#0a1220', 0.35));
const key = new THREE.SpotLight('#f1f5ff', 460, 0, 0.45, 0.7, 2); key.position.set(-5, 6.5, 9); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0003; key.shadow.radius = 4; scene.add(key, key.target);
const rim = new THREE.DirectionalLight('#5aaeff', 1.1); rim.position.set(7, 1, 2); scene.add(rim);
const fillL = new THREE.DirectionalLight('#9fb6cc', 0.25); fillL.position.set(-6, -3, 5); scene.add(fillL);

// ---------- size, state, sparks ----------
let aspect = 1;
function size() {
  const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
  r.setSize(w, h, false); aspect = w / h; cam.aspect = aspect;
  const f = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), d = Math.max(3.3 / f, 2.4 / f / aspect);
  cam.userData.d = d; cam.updateProjectionMatrix();
}
new ResizeObserver(size).observe(host); size();
const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
addEventListener('pointermove', e => { mouse.tx = e.clientX / innerWidth - 0.5; mouse.ty = e.clientY / innerHeight - 0.5; }, { passive: true });
const v = new THREE.Vector3();
window.LEVER3D = { spark() { // where the carriage lands at the ON end of the slot, in px inside #lever
  v.set(0, CY1, 0.3).project(cam);
  return [(v.x + 1) / 2 * host.clientWidth, (1 - v.y) / 2 * host.clientHeight]; } };
let vis = true, on = 0;
new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) loop(); }).observe(host);
function loop() {
  if (!vis) return; requestAnimationFrame(loop);
  const L = window.LEVER || { shown: 0 }, isOn = document.body.classList.contains('on'), t = L.shown;
  const y = CY0 + (CY1 - CY0) * t; car.position.y = y;
  const top = TOPY - 0.08, len = Math.max(0.001, top - y); fill.scale.y = len; fill.position.y = top - len / 2; fillM.opacity = 0.25 + 0.65 * Math.max(t, on);
  on += ((isOn ? 1 : 0) - on) * 0.08;
  lampM.emissiveIntensity = on * 4 + t * 0.4; lampLight.intensity = on * 3; led.emissiveIntensity = 0.2 + on * 3.2;
  rim.intensity = 1.1 + on * 1.6;
  mouse.x += (mouse.tx - mouse.x) * 0.05; mouse.y += (mouse.ty - mouse.y) * 0.05;
  const d = cam.userData.d || 14; cam.position.set(1.4 + mouse.x * 1.2, 0.9 - mouse.y * 0.8, d); cam.lookAt(0.05, -0.15, 0.4);
  r.render(scene, cam);
}
loop();
