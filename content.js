// Live content for every screen in the room. Each screen is a canvas redrawn ~30 times a second.
// S holds the shared show state (POWER ON cycle, Living Grid cycle), so screens stay in sync.
import * as THREE from 'three';

export const S = { t: 0, lp: 0, pw: 0, city: 0, g: 0, sel: 0 };
const F = '"Space Grotesk", "Segoe UI", sans-serif';
const AR = '"Noto Kufi Arabic", "Segoe UI", Tahoma, sans-serif';
const AMB = '#F2B14B', BLU = '#4CB3E6';

const IM = {};
const img = n => { if (!IM[n]) { IM[n] = new Image(); IM[n].src = 'img/' + n + '.jpg'; } return IM[n]; };
const VID = {};
export function vid(n) {
  if (!VID[n]) { const v = document.createElement('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, autoplay: true, preload: 'auto', crossOrigin: 'anonymous' }); v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.src = 'vid/' + n + '.mp4'; v.play().catch(() => {}); VID[n] = v; }
  return VID[n];
}
export function playAll() { for (const k in VID) if (VID[k].paused) VID[k].play().catch(() => {}); }
const isV = i => i instanceof HTMLVideoElement;
const ok = i => isV(i) ? i.readyState >= 2 : i.complete && i.naturalWidth > 0;
const dims = i => isV(i) ? [i.videoWidth, i.videoHeight] : [i.naturalWidth, i.naturalHeight];
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const fadeIO = (t, a, b, f = 0.12) => Math.min(seg(t, a, a + f * (b - a) + 1e-6), 1 - seg(t, b - f * (b - a), b));

// draw a crop [x,y,w,h] (0..1, top-left) of an image to cover a box, with Ken Burns zoom / pan
function cover(c, name, crop, x, y, w, h, z = 1, px = 0, py = 0) {
  const i = typeof name === 'string' ? img(name) : name; if (!ok(i)) return;
  const [iw, ih] = dims(i);
  let sx = crop[0] * iw, sy = crop[1] * ih, sw = crop[2] * iw, sh = crop[3] * ih;
  const r = w / h; if (sw / sh > r) { const n = sh * r; sx += (sw - n) / 2; sw = n; } else { const n = sw / r; sy += (sh - n) / 2; sh = n; }
  const nw = sw / z, nh = sh / z; sx += (sw - nw) / 2 + px * (sw - nw) / 2; sy += (sh - nh) / 2 + py * (sh - nh) / 2;
  c.drawImage(i, sx, sy, nw, nh, x, y, w, h);
}
const txt = (c, s, x, y, size, col = '#fff', wt = 600, al = 'left', font = F) => { c.font = `${wt} ${size}px ${font}`; c.fillStyle = col; c.textAlign = al; c.fillText(s, x, y); };
function vignette(c, W, H, a = 0.55) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(3,6,10,${a * 0.6})`); g.addColorStop(0.45, 'rgba(3,6,10,0)'); g.addColorStop(1, `rgba(3,6,10,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
function scan(c, W, H, t) { c.fillStyle = 'rgba(255,255,255,0.025)'; for (let y = (t * 40) % 4; y < H; y += 4) c.fillRect(0, y, W, 1); }

// ---------- screen programmes ----------
const P = {};

// 1 · POWER ON wall: idle invite → lever → 20 s trailer (three giants + numbers) → line
P.power = (c, W, H) => {
  const t = S.pw;
  c.fillStyle = '#04070b'; c.fillRect(0, 0, W, H);
  if (t < 0.14) { // idle: city asleep, "pull the lever"
    c.globalAlpha = 0.28; cover(c, 'c_plant', [0, 0, 1, 1], 0, 0, W, H, 1.1); c.globalAlpha = 1;
    c.fillStyle = 'rgba(4,7,11,.55)'; c.fillRect(0, 0, W, H);
    const b = 0.55 + 0.45 * Math.sin(S.t * 3);
    txt(c, 'POWER', W / 2, H * 0.44, W * 0.15, `rgba(242,177,75,${0.35 + 0.5 * b})`, 700, 'center');
    txt(c, 'OFF', W / 2, H * 0.44 + W * 0.16, W * 0.15, `rgba(255,255,255,${0.25 + 0.3 * b})`, 700, 'center');
    txt(c, 'slide the switch down', W / 2, H * 0.62, W * 0.055, '#9fb3c4', 500, 'center');
    return;
  }
  const shots = [ // [start, end, image, crop, title, sub]
    [0.14, 0.36, vid('p1'), [0, 0, 1, 1], 'POWER', 'plants that light nations'],
    [0.36, 0.56, vid('p2'), [0, 0, 1, 1], 'WATER', 'dams and desalination'],
    [0.56, 0.74, vid('p3'), [0, 0, 1, 1], 'GRID', 'from desert to first power'],
  ];
  for (const [a, b, n, cr, ti, su] of shots) {
    const k = fadeIO(t, a, b, 0.15); if (k <= 0) continue;
    const p = seg(t, a, b);
    c.globalAlpha = k; cover(c, n, cr, 0, 0, W, H, 1.02 + 0.06 * p, 0, 0); c.globalAlpha = 1;
    vignette(c, W, H, 0.85);
    c.globalAlpha = k;
    txt(c, ti, W * 0.08, H * 0.82, W * 0.13, '#fff', 700);
    txt(c, su, W * 0.08, H * 0.82 + W * 0.075, W * 0.05, AMB, 500);
    c.globalAlpha = 1;
  }
  const n = fadeIO(t, 0.74, 0.9, 0.12); // numbers
  if (n > 0) {
    c.globalAlpha = n;
    const rows = [['23', 'GW installed'], ['16', 'countries'], ['58', 'projects']];
    rows.forEach(([v, l], i) => { const k = seg(t, 0.75 + i * 0.03, 0.8 + i * 0.03); txt(c, Math.round(+v * ease(k)) + '', W * 0.5, H * (0.3 + i * 0.22), W * 0.24, AMB, 700, 'center'); txt(c, l, W * 0.5, H * (0.3 + i * 0.22) + W * 0.08, W * 0.055, '#cfd8df', 500, 'center'); });
    c.globalAlpha = 1;
  }
  const e = seg(t, 0.9, 0.94) * (1 - seg(t, 0.985, 1));
  if (e > 0) {
    c.globalAlpha = e;
    txt(c, 'Behind every light,', W / 2, H * 0.46, W * 0.075, '#fff', 600, 'center');
    txt(c, "there's Elsewedy", W / 2, H * 0.46 + W * 0.1, W * 0.075, AMB, 700, 'center');
    txt(c, 'ورا كل نور… فيه السويدي', W / 2, H * 0.6, W * 0.06, '#cfd8df', 600, 'center', AR);
    c.globalAlpha = 1;
  }
  // flash when the lever lands
  const fl = 1 - seg(t, 0.14, 0.2); if (fl > 0 && t >= 0.14) { c.fillStyle = `rgba(255,214,150,${0.8 * fl})`; c.fillRect(0, 0, W, H); }
  // progress bar
  c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(W * 0.08, H - W * 0.06, W * 0.84, 3);
  c.fillStyle = AMB; c.fillRect(W * 0.08, H - W * 0.06, W * 0.84 * seg(t, 0.14, 0.985), 3);
};

// 2 · AI host: life-size engineer, live captions, voice waveform
const LINES = [['أهلاً بيك في PSP', 'ar'], ['Welcome to PSP. Ask me anything.', 'en'], ['اسحب الذراع… وشغّل الدنيا', 'ar'], ['Follow the light into the room.', 'en']];
P.host = (c, W, H) => {
  const t = S.t;
  c.fillStyle = '#061019'; c.fillRect(0, 0, W, H);
  { const i = vid('host'); if (ok(i)) { const [iw, ih] = dims(i), h = W * ih / iw, y = H - h; c.drawImage(i, 0, 0, iw, 2, 0, 0, W, y + 1); c.drawImage(i, 0, y, W, h); } }
  vignette(c, W, H, 0.9);
  const li = Math.floor(t / 3.5) % LINES.length, lt = (t % 3.5) / 3.5, a = Math.min(1, lt * 6, (1 - lt) * 6);
  const [s, l] = LINES[li];
  c.fillStyle = `rgba(6,14,22,${0.7 * a})`; const bw = W * 0.86, by = H * 0.74; c.beginPath(); c.roundRect((W - bw) / 2, by, bw, W * 0.2, 14); c.fill();
  c.globalAlpha = a; txt(c, s, W / 2, by + W * 0.125, W * (l === 'ar' ? 0.068 : 0.052), '#fff', 600, 'center', l === 'ar' ? AR : F); c.globalAlpha = 1;
  // waveform
  const n = 28, bwid = W * 0.6 / n;
  for (let i = 0; i < n; i++) { const h = (0.15 + 0.85 * Math.abs(Math.sin(t * 9 + i * 0.7) * Math.sin(t * 3.3 + i * 0.31))) * W * 0.07 * a; c.fillStyle = BLU; c.fillRect(W * 0.2 + i * bwid, H * 0.91 - h / 2, bwid * 0.55, h); }
  txt(c, 'PSP HOST · LIVE', W / 2, H * 0.965, W * 0.034, '#7fa3bd', 600, 'center');
};

// 3 · Journey wall: one 10 m panorama, three chapters, timeline underneath
const CH = [['01', 'Desert', 'An empty site and a plan'], ['02', 'Construction', 'Cranes, steel, engineering'], ['03', 'First power', 'The plant lights up']];
P.journey = (c, W, H) => {
  const jv = vid('journey'), t = ok(jv) && jv.duration ? jv.currentTime / jv.duration : (S.t % 24) / 24, ci = Math.min(2, Math.floor(t * 3)), p = t * 3 - ci;
  c.fillStyle = '#05080c'; c.fillRect(0, 0, W, H);
  if (ok(jv)) cover(c, jv, [0, 0, 1, 1], 0, 0, W, H); else cover(c, ['c_j1', 'c_j2', 'c_j3'][ci], [0, 0, 1, 1], 0, 0, W, H);
  vignette(c, W, H, 0.75);
  const [num, ti, su] = CH[ci], a = Math.min(1, p * 8, (1 - p) * 8);
  c.globalAlpha = a;
  const cx = W * (ci + 0.5) / 3;
  txt(c, 'CHAPTER ' + num, cx, H * 0.2, H * 0.05, AMB, 600, 'center');
  txt(c, ti, cx, H * 0.33, H * 0.1, '#fff', 700, 'center');
  txt(c, su, cx, H * 0.41, H * 0.05, '#d5dde3', 500, 'center');
  c.globalAlpha = 1;
  const y = H * 0.9, x0 = W * 0.06, x1 = W * 0.94;
  c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x0, y, x1 - x0, 3);
  c.fillStyle = AMB; c.fillRect(x0, y, (x1 - x0) * t, 3);
  CH.forEach((h, i) => { const x = x0 + (x1 - x0) * (i + 0.5) / 3, on = i <= ci; c.beginPath(); c.arc(x, y + 1.5, H * 0.018, 0, 7); c.fillStyle = on ? AMB : '#33414d'; c.fill(); txt(c, h[1], x, y - H * 0.04, H * 0.045, on ? '#fff' : '#7d8a95', 600, 'center'); });
};

// 5 · Smart objects: X-ray drawing; a scan line wakes it when someone steps close
P.xray = (v, label) => (c, W, H) => {
  c.fillStyle = '#020a14'; c.fillRect(0, 0, W, H);
  cover(c, vid(v), [0, 0, 1, 1], 0, 0, W, H);
  c.fillStyle = 'rgba(2,10,20,.7)'; c.fillRect(0, H * 0.88, W, H * 0.12);
  txt(c, label, W * 0.08, H * 0.935, W * 0.08, '#fff', 700); txt(c, 'Built by PSP', W * 0.08, H * 0.975, W * 0.055, BLU, 500);
};

// 6 · LED pillar: the turbine pushes out of the column, light rings rise
P.pillar = (c, W, H) => { c.fillStyle = '#04070b'; c.fillRect(0, 0, W, H); cover(c, vid('pillar'), [0, 0, 1, 1], 0, 0, W, H); };

// 8 · Project map wall: flies into one project after another
const PRJ = [[vid('aerial'), [0, 0, 1, 1]]];
P.map = (c, W, H) => {
  const T = 5, i = Math.floor(S.t / T), p = (S.t % T) / T, n = 1 + (i * 7) % 58;
  const [im, cr] = PRJ[i % PRJ.length];
  c.fillStyle = '#04080d'; c.fillRect(0, 0, W, H);
  cover(c, im, cr, 0, 0, W, H, 1.0, 0, 0);
  vignette(c, W, H, 0.8);
  const a = Math.min(1, p * 6, (1 - p) * 6);
  c.globalAlpha = a;
  txt(c, `PROJECT ${String(n).padStart(2, '0')} / 58`, W * 0.06, H * 0.12, H * 0.05, AMB, 600);
  txt(c, '58 projects · 16 countries', W * 0.06, H * 0.92, H * 0.045, '#d5dde3', 500);
  c.globalAlpha = 1;
  // target reticle
  const r = H * (0.12 - 0.04 * ease(Math.min(1, p * 2))); c.strokeStyle = `rgba(242,177,75,${0.8 * a})`; c.lineWidth = 2; c.beginPath(); c.arc(W * 0.62, H * 0.5, r, 0, 7); c.stroke();
};

// 8 · Project table / touchscreen: the project map; its marker follows the map wall's project
P.table = (c, W, H) => {
  const T = 5, i = Math.floor(S.t / T), p = (S.t % T) / T, n = 1 + (i * 7) % 58;
  c.fillStyle = '#04080d'; c.fillRect(0, 0, W, H);
  cover(c, 'c_map', [0, 0, 1, 1], 0, 0, W, H, 1.04 + 0.04 * Math.sin(S.t * 0.2));
  vignette(c, W, H, 0.6);
  const mx = W * (0.2 + 0.6 * ((i * 0.37) % 1)), my = H * (0.3 + 0.45 * ((i * 0.61) % 1));
  const r = H * (0.16 - 0.08 * ease(Math.min(1, p * 2))), a = Math.min(1, p * 6, (1 - p) * 6);
  c.strokeStyle = `rgba(242,177,75,${0.9 * a})`; c.lineWidth = 3; c.beginPath(); c.arc(mx, my, r, 0, 7); c.stroke();
  c.fillStyle = AMB; c.beginPath(); c.arc(mx, my, 6, 0, 7); c.fill();
  c.fillStyle = 'rgba(4,8,13,.7)'; c.fillRect(0, 0, W, H * 0.16);
  txt(c, 'Choose a project', W * 0.04, H * 0.11, H * 0.07, '#e6f2ff', 600);
  txt(c, `PROJECT ${String(n).padStart(2, '0')} / 58`, W * 0.96, H * 0.11, H * 0.06, AMB, 600, 'right');
};

// 9 · City wall: dark city, districts switch on when the Living Grid reaches the model city
P.city = (c, W, H) => {
  const v = vid('city');
  c.fillStyle = '#02040a'; c.fillRect(0, 0, W, H);
  if (ok(v) && v.duration) { S.cityT = v.currentTime / v.duration; cover(c, v, [0, 0, 1, 1], 0, 0, W, H); }
  const e = seg(S.cityT || 0, 0.78, 0.9);
  if (e > 0) { vignette(c, W, H, 0.7 * e); c.globalAlpha = e;
    txt(c, 'Behind every light,', W / 2, H * 0.8, H * 0.06, '#fff', 600, 'center');
    txt(c, "there's Elsewedy", W / 2, H * 0.88, H * 0.07, AMB, 700, 'center'); c.globalAlpha = 1; }
};

// ---------- factory ----------
const live = [];
export function liveTex(draw, wpx, hpx) {
  const cv = document.createElement('canvas'); cv.width = wpx; cv.height = hpx;
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  live.push({ c: cv.getContext('2d'), W: wpx, H: hpx, draw, t });
  return t;
}
export const PROG = P;
let last = 0;
export function updateLive(now) {
  if (now - last < 33) return; last = now;
  for (const l of live) { l.c.save(); l.draw(l.c, l.W, l.H); l.c.restore(); l.t.needsUpdate = true; }
}
