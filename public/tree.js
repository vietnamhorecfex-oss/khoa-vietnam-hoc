/* ================= CẤU HÌNH ================= */
// Chữ trên giao diện: sửa ở /admin > Nội dung (mặc định trong lib/texts.js). Trang nhúng sẵn vào #texts.
const CONFIG = {
  fullAt: 60          // số người tham gia để cả tán cây sáng hết
};

const $ = id => document.getElementById(id);
let T = JSON.parse($('texts').textContent);
// bản chép của rich() trong lib/texts.js: **đậm** và xuống dòng, dựng bằng DOM nên không chèn được HTML
function setRich(node, s){
  node.textContent = '';
  String(s).split('\n').forEach((line, i) => {
    if (i) node.append(document.createElement('br'));
    line.split('**').forEach((t, j) => { if (!t) return; if (j % 2){ const b = document.createElement('b'); b.textContent = t; node.append(b); } else node.append(t); });
  });
}
// admin sửa chữ → màn hình lớn tự cập nhật, không cần tải lại
function applyTexts(next){
  if (JSON.stringify(next) === JSON.stringify(T)) return;
  T = next; document.title = T.pageTitle;
  document.querySelectorAll('[data-t]').forEach(n => setRich(n, T[n.dataset.t]));
  document.querySelectorAll('[data-tp]').forEach(n => n.placeholder = T[n.dataset.tp]);
  if (!$('go').disabled) $('go').textContent = T.btnSend;
  setFinal(isFinal); setLive(T[liveKey], liveKey === 'liveOff'); renderUI();
}

/* ================= DỰNG CÂY ================= */
const NS = 'http://www.w3.org/2000/svg';
function el(n, a, p){ const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
function rng(seed){ return function(){ seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R = rng(86), rr = (a, b) => a + (b - a) * R();
const svg = $('tree'), cv = $('treecv'), ctx = cv.getContext('2d'), wrap = $('treewrap');
svg.innerHTML = `<defs><radialGradient id="gSpark"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#f6ffb8" stop-opacity=".9"/><stop offset="1" stop-color="#c9f27a" stop-opacity="0"/></radialGradient></defs>`;
const gLeaf = el('g', {}, svg), gFx = el('g', {}, svg);

const branches = [];
function pt(b, t){ const u = 1 - t; return {x: u*u*b.x0 + 2*u*t*b.cx + t*t*b.x1, y: u*u*b.y0 + 2*u*t*b.cy + t*t*b.y1}; }
function tan(b, t){ const u = 1 - t; let x = 2*u*(b.cx - b.x0) + 2*t*(b.x1 - b.cx), y = 2*u*(b.cy - b.y0) + 2*t*(b.y1 - b.cy); const l = Math.hypot(x, y) || 1; return {x: x/l, y: y/l}; }
function mk(x0, y0, x1, y1, cx, cy, w0, w1, depth, parent, pT){
  const b = {x0, y0, x1, y1, cx, cy, w0, w1, depth, parent, pT};
  const N = depth <= 1 ? 8 : depth <= 3 ? 4 : 2; b.P = []; let L = 0, px = x0, py = y0;
  for (let i = 0; i <= N; i++){ const p = pt(b, i / N); L += Math.hypot(p.x - px, p.y - py); px = p.x; py = p.y; b.P.push({x:p.x, y:p.y, l:L, t:i / N}); }
  b.L = L; b.wAt = t => b.w0 + (b.w1 - b.w0) * t;
  if (parent) b.d0 = parent.d0 + parent.L * pT;
  branches.push(b); return b;
}
function addBranch(x0, y0, ang, len, w0, w1, depth, parent, pT, bend){
  const x1 = x0 + Math.cos(ang) * len, y1 = y0 - Math.sin(ang) * len;
  const nx = -(y1 - y0) / len, ny = (x1 - x0) / len, k = (bend === undefined ? rr(-.2, .2) : bend) * len;
  const b = mk(x0, y0, x1, y1, (x0 + x1) / 2 + nx * k, (y0 + y1) / 2 + ny * k, w0, w1, depth, parent, pT);
  b.ang = ang; b.len = len; return b;
}
const clampA = a => Math.max(-.38, Math.min(Math.PI + .38, a));
function grow(b){
  if (b.depth >= 6) return;
  const n = b.depth <= 2 ? (R() < .45 ? 3 : 2) : (R() < .22 ? 3 : 2);
  for (let i = 0; i < n; i++){
    const off = (i / (n - 1) - .5) * 2 * rr(.32, .62) + rr(-.08, .08);
    grow(addBranch(b.x1, b.y1, clampA(b.ang + off + (Math.PI / 2 - b.ang) * .05), b.len * rr(.66, .8), b.w1, Math.max(1.6, b.w1 * .68), b.depth + 1, b, 1));
  }
  if (b.depth >= 1 && b.depth <= 4 && R() < .6){
    const t = rr(.35, .65), p = pt(b, t), w = b.wAt(t) * .55;
    grow(addBranch(p.x, p.y, clampA(b.ang + (R() < .5 ? 1 : -1) * rr(.5, .9)), b.len * rr(.5, .65), w, Math.max(1.6, w * .68), Math.min(6, b.depth + 2), b, t));
  }
}
// rễ nổi (vẽ từ đầu rễ về gốc để ánh sáng chạy vào thân)
const BASE = {x:500, y:792};
const roots = [[-230,812,7],[-150,826,10],[-70,832,13],[66,834,13],[148,824,10],[226,810,7]].map(([dx, y, w]) =>
  mk(BASE.x + dx, y, BASE.x + dx * .1, BASE.y - 6, BASE.x + dx * .5, y - 2, 2.5, w * 2.2, -1, null, 1));
const RMAX = Math.max(...roots.map(r => r.L));
roots.forEach(r => r.d0 = RMAX - r.L);
// thân
const tA = addBranch(BASE.x, BASE.y, Math.PI / 2 - .02, 128, 112, 58, 0, null, 1, .05); tA.d0 = RMAX;
tA.wAt = t => 58 + 54 * Math.pow(1 - t, 2.6);
const tB = addBranch(tA.x1, tA.y1, Math.PI / 2 + .05, 88, 58, 50, 0, tA, 1, -.06);
[[160,150],[128,172],[93,165],[58,172],[23,150]].forEach(([a, l]) => grow(addBranch(tB.x1, tB.y1, a * Math.PI / 180 + rr(-.05, .05), l, 33, 22, 1, tB, 1)));
const MAXD = Math.max(...branches.map(b => b.d0 + b.L));
const byW = branches.slice().sort((a, b) => b.w0 - a.w0);

// lá đèn LED trên tán
const parts = [];
branches.forEach(b => {
  if (b.depth < 3) return;
  const n = [0, 0, 0, 2, 5, 6, 8][b.depth];
  for (let i = 0; i < n; i++){
    const t = Math.min(1, rr(.12, 1.08)), p = pt(b, t), a = rr(0, 6.283), r = Math.pow(R(), .7) * 26;
    parts.push({x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r * .85, d: b.d0 + b.L * t + r, s: rr(11, 19), rot: Math.floor(rr(0, 4)), ph: rr(0, 6.283), sp: rr(.8, 2.6), rank: R(), spark: R() < .07});
  }
});
// vị trí gắn lá có tên
let slots = [];
{
  const cand = [];
  branches.forEach(b => {
    if (b.depth < 3) return;
    (b.depth === 3 ? [.55] : b.depth === 4 ? [.5, 1] : [1]).forEach((t, i) => {
      const p = pt(b, t), g = tan(b, t); let dx = g.x, dy = g.y; if (t !== 1){ const s = R() < .5 ? 1 : -1; dx = -g.y * s; dy = g.x * s; }
      const dir = dx >= 0 ? 1 : -1; cand.push({b, t, dir, ax:p.x, ay:p.y, x:p.x + dir * 58, y:p.y, rot:rr(-22, 22), d:b.d0 + b.L * t});
    });
  });
  for (let i = cand.length - 1; i > 0; i--){ const j = Math.floor(R() * (i + 1)); [cand[i], cand[j]] = [cand[j], cand[i]]; }
  for (const c of cand){ if (c.y > 735) continue; if (slots.every(s => Math.abs(s.x - c.x) > 86 || Math.abs(s.y - c.y) > 31)) slots.push(c); }
}
// khung nhìn ôm sát tán cây
const VB = (() => { const xs = parts.map(p => p.x), ys = parts.map(p => p.y);
  const half = Math.max(500 - Math.min(...xs), Math.max(...xs) - 500, 260) + 44, top = Math.min(...ys) - 44;
  return {x:500 - half, y:top, w:half * 2, h:856 - top}; })();
svg.setAttribute('viewBox', `${VB.x} ${VB.y} ${VB.w} ${VB.h}`);

/* bảng màu LED + sprite lá phát sáng */
const NP = 36, STOPS = [[30,110,255],[0,200,255],[40,255,140],[160,255,70],[40,255,140],[0,200,255]];
const PAL = []; for (let i = 0; i < NP; i++){ const f = i / NP * STOPS.length, a = STOPS[Math.floor(f) % STOPS.length], b = STOPS[(Math.floor(f) + 1) % STOPS.length], k = f % 1; PAL.push(a.map((v, j) => Math.round(v + (b[j] - v) * k))); }
const PALS = PAL.map(c => `rgb(${c})`);
function sprite(rgb, rot){
  const c = document.createElement('canvas'); c.width = c.height = 48; const x = c.getContext('2d'); x.translate(24, 24);
  let g = x.createRadialGradient(0, 0, 0, 0, 0, 24); g.addColorStop(0, `rgba(${rgb},.28)`); g.addColorStop(.4, `rgba(${rgb},.09)`); g.addColorStop(1, `rgba(${rgb},0)`);
  x.fillStyle = g; x.fillRect(-24, -24, 48, 48); x.rotate(rot * .8 + .3);
  g = x.createRadialGradient(0, 0, 0, 0, 0, 11); g.addColorStop(0, 'rgba(255,255,255,.6)'); g.addColorStop(.45, `rgba(${rgb},.9)`); g.addColorStop(1, `rgba(${rgb},.7)`);
  x.fillStyle = g; x.beginPath(); x.moveTo(-12, 0); x.quadraticCurveTo(0, -7.5, 12, 0); x.quadraticCurveTo(0, 7.5, -12, 0); x.fill();
  return c;
}
const SPR = PAL.map(c => [0, 1, 2, 3].map(r => sprite(c, r)));
const WH = [0, 1, 2, 3].map(r => sprite([255, 255, 255], r)), GD = [0, 1, 2, 3].map(r => sprite([255, 205, 90], r));

/* lớp tĩnh: đất, rễ, thân, cành, tán lá tối */
const wood = document.createElement('canvas'); let S = 1, OX = 0, OY = 0, ready = false;
function strokeBranch(x, b, wk, col, dx){
  x.strokeStyle = col;
  for (let i = 1; i < b.P.length; i++){ const p = b.P[i - 1], q = b.P[i], w = b.wAt((p.t + q.t) / 2);
    x.lineWidth = Math.max(.8, w * wk); x.beginPath(); x.moveTo(p.x + dx * w, p.y); x.lineTo(q.x + dx * w, q.y); x.stroke(); }
}
function buildWood(){
  wood.width = cv.width; wood.height = cv.height; const x = wood.getContext('2d'); x.setTransform(S, 0, 0, S, OX, OY); x.lineCap = 'round';
  x.save(); x.translate(500, 812); x.scale(1, .13); let g = x.createRadialGradient(0, 0, 0, 0, 0, 470);
  g.addColorStop(0, 'rgba(34,60,50,.95)'); g.addColorStop(.6, 'rgba(14,34,28,.7)'); g.addColorStop(1, 'rgba(10,30,24,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 470, 0, 6.3); x.fill(); x.restore();
  byW.forEach(b => strokeBranch(x, b, 1, '#15100d', 0));
  byW.forEach(b => strokeBranch(x, b, .62, '#3a2e26', -.1));
  byW.forEach(b => { if (b.depth <= 2) strokeBranch(x, b, .26, '#5a493c', -.2); });
  const Rb = rng(7); // vân vỏ thân
  for (let i = 0; i < 26; i++){ const o = (Rb() - .5) * .8, t0 = Rb() * .7, t1 = t0 + .15 + Rb() * .3; x.strokeStyle = Rb() < .6 ? 'rgba(8,6,5,.55)' : 'rgba(120,100,84,.28)'; x.lineWidth = .8 + Rb() * 1.6; x.beginPath();
    for (let t = t0; t <= Math.min(1, t1); t += .05){ const p = pt(tA, t), w = tA.wAt(t); const X = p.x + o * w + Math.sin(t * 22 + i) * 1.6; t === t0 ? x.moveTo(X, p.y) : x.lineTo(X, p.y); } x.stroke(); }
  const cols = ['#0a2018', '#0e2a1e', '#081a13', '#113222'];
  parts.forEach((p, i) => { x.save(); x.translate(p.x, p.y); x.rotate(p.rot * .8 + .3); x.fillStyle = cols[i % 4]; x.beginPath(); x.moveTo(-p.s * .62, 0); x.quadraticCurveTo(0, -p.s * .38, p.s * .62, 0); x.quadraticCurveTo(0, p.s * .38, -p.s * .62, 0); x.fill(); x.restore(); });
}
function fit(){
  const W = wrap.clientWidth, H = wrap.clientHeight; if (!W || !H) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5), s = Math.min(W / VB.w, H / VB.h);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); S = s * dpr;
  OX = ((W - VB.w * s) / 2 - VB.x * s) * dpr; OY = ((H - VB.h * s) - VB.y * s) * dpr;
  buildWood(); ready = true;
}
try { new ResizeObserver(fit).observe(wrap); } catch(e){ addEventListener('resize', fit); }
fit();

/* ================= LÁ CÓ TÊN ================= */
const LG = [['#d2f58a','#62c04c','#1f7a36'],['#bdf09a','#40b060','#176a3a'],['#e0f890','#84c940','#2c7d2a'],['#b2eeb0','#36a86e','#125e3c'],['#fff09a','#f2ba3c','#b46e16']];
svg.querySelector('defs').innerHTML += LG.map((c, i) => `<linearGradient id="lg${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset=".5" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient>`).join('') +
  `<radialGradient id="gHalo"><stop offset="0" stop-color="#fffbe0" stop-opacity=".95"/><stop offset=".45" stop-color="#ffe27a" stop-opacity=".45"/><stop offset="1" stop-color="#ffe27a" stop-opacity="0"/></radialGradient>`;
function hash(s){ let h = 2166136261; for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
const ci = e => { const h = hash(e.id); return h % 6 === 0 ? 4 : h % 4; };
const colorOf = e => LG[ci(e)][0];
function nameLines(name){
  const w = name.trim().split(/\s+/).slice(-3); name = w.join(' ');   // tên dài quá thì chữ trên lá nhỏ không đọc được if (name.length <= 10 || w.length === 1) return [name];
  let best = 1, bd = 1e9; for (let i = 1; i < w.length; i++){ const d = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length); if (d < bd){ bd = d; best = i; } }
  return [w.slice(0, best).join(' '), w.slice(best).join(' ')];
}
const leaves = [];
const LD = 'M-44 0C-37 -14 -19 -24 4 -22C24 -20 39 -10 51 0C38 9 22 20 2 21C-20 22 -37 13 -44 0Z';
function makeLeaf(e, idx, quick){
  const s = slots[idx % slots.length], dir = s.dir;
  // hết chỗ treo thì lá mới thay lá cũ ở cùng chỗ, để tên không chồng lên nhau
  for (let k = leaves.length - 1; k >= 0; k--) if (leaves[k].slot === s){ leaves[k].g.remove(); leaves.splice(k, 1); }
  const ax = s.ax, ay = s.ay, a = s.rot * Math.PI / 180, org = (dir > 0 ? 'left' : 'right') + ' center';
  const g = el('g', {class:'leaf' + (quick ? ' quick' : ' fresh'), transform:`translate(${ax.toFixed(1)} ${ay.toFixed(1)}) rotate(${s.rot.toFixed(1)})`}, gLeaf);
  const sw = el('g', {class:'sway', style:`transform-origin:${org};--sd:${(4 + (idx % 7) * .45).toFixed(2)}s;--dl:${(-(idx % 5) * .7).toFixed(1)}s`}, g);
  const pop = el('g', {class:'pop', style:`transform-origin:${org};` + (quick ? `animation-delay:${Math.min(idx * 25, 2500)}ms` : '')}, sw);
  let extras = [];
  if (!quick){
    extras.push(el('ellipse', {cx:dir * 58, cy:0, rx:104, ry:66, fill:'url(#gHalo)', class:'halo'}, pop));
    const rays = el('g', {class:'rays2', stroke:'#fff3b0', 'stroke-width':2.2, 'stroke-linecap':'round'}, pop);
    for (let i = 0; i < 12; i++){ const t = i / 12 * 6.283, r0 = i % 2 ? 62 : 70, r1 = i % 2 ? 84 : 104; el('line', {x1:dir * 58 + Math.cos(t) * r0, y1:Math.sin(t) * r0 * .7, x2:dir * 58 + Math.cos(t) * r1, y2:Math.sin(t) * r1 * .7}, rays); }
    extras.push(rays);
  }
  const sh = el('g', {transform:`scale(${dir} 1) translate(58 0)`}, pop);
  el('path', {d:LD, fill:'rgba(0,0,0,.4)', transform:'translate(2.5 3.5)'}, sh);
  el('path', {d:'M-44 0q-8 1 -14 0', stroke:'#6f7f3a', 'stroke-width':2.6, fill:'none', 'stroke-linecap':'round'}, sh);
  el('path', {d:LD, fill:`url(#lg${ci(e)})`, stroke:'rgba(8,50,22,.7)', 'stroke-width':.9, 'stroke-linejoin':'round'}, sh);
  el('path', {d:'M-44 0C-37 -14 -19 -24 4 -22C24 -20 39 -10 51 0C20 -4 -20 -4 -44 0Z', fill:'#fff', opacity:.14}, sh);
  let v = 'M-44 0C-20 -3 20 -3 51 0';
  [-30, -15, 0, 15, 29].forEach((x, i) => { const k = 1 - Math.abs(i - 2) * .16; v += `M${x} -1.5q9 -6 ${15} ${-17 * k}M${x} 0q9 6 ${15} ${16 * k}`; });
  el('path', {d:v, stroke:'rgba(255,255,255,.34)', 'stroke-width':.8, fill:'none', 'stroke-linecap':'round'}, sh);
  const shine = el('path', {d:LD, fill:'#ffffff', opacity:0, class:'shine'}, sh);
  const lines = nameLines(e.name), mx = Math.max(...lines.map(l => l.length));
  const fs = Math.max(5.6, Math.min(10.5, 74 / (mx * .58)));
  lines.forEach((l, i) => { const t = el('text', {x:dir * 61, y:(lines.length === 1 ? fs * .35 : (i ? fs * 1.02 : -fs * .12)).toFixed(1), 'font-size':fs.toFixed(1)}, pop); t.textContent = l; });
  if (!quick) setTimeout(() => { extras.forEach(x => x.remove()); g.classList.remove('fresh'); g.classList.add('settled'); }, 7200);
  const lf = {e, slot:s, x:ax + Math.cos(a) * dir * 58, y:ay + Math.sin(a) * dir * 58, g, shine, lit:0}; leaves.push(lf); return lf;
}
function clearLeaves(){ gLeaf.textContent = ''; leaves.length = 0; }

/* tia sáng đi từ rễ lên tới vị trí lá mới */
function sparkTo(s, done){
  const chain = []; let b = s.b; while (b){ chain.unshift(b); b = b.parent; }
  const segs = chain.map((c, i) => ({c, endT: i === chain.length - 1 ? s.t : chain[i + 1].pT}));
  segs.unshift({c: roots[Math.floor(Math.random() * roots.length)], endT: 1});
  segs.forEach(sg => sg.len = sg.c.L * sg.endT);
  const total = segs.reduce((a, x) => a + x.len, 0), dur = 1800, t0 = performance.now();
  const halo = el('circle', {r:34, fill:'url(#gSpark)'}, gFx), dot = el('circle', {r:5, fill:'#fff'}, gFx);
  const trail = el('polyline', {fill:'none', stroke:'#f4ffd0', 'stroke-width':4, 'stroke-linecap':'round', 'stroke-linejoin':'round', opacity:.8}, gFx), pts = [];
  (function step(now){
    let k = Math.min(1, (now - t0) / dur); k = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    let d = k * total, p = null;
    for (const sg of segs){ if (d <= sg.len || sg === segs[segs.length - 1]){ p = pt(sg.c, Math.min(sg.endT, d / sg.c.L)); break; } d -= sg.len; }
    halo.setAttribute('cx', p.x); halo.setAttribute('cy', p.y); dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y);
    flashes.push({x:p.x, y:p.y, t0:now, r:70, life:260});
    pts.push(p.x.toFixed(1) + ',' + p.y.toFixed(1)); if (pts.length > 16) pts.shift(); trail.setAttribute('points', pts.join(' '));
    if (k < 1) requestAnimationFrame(step); else { halo.remove(); dot.remove(); trail.remove(); done(); }
  })(t0);
}
const flashes = [];
function burst(x, y){
  flashes.push({x, y, t0:performance.now(), r:330, life:3200});
  const r = el('circle', {cx:x, cy:y, r:16, fill:'none', stroke:'#f3ffb8', 'stroke-width':3, class:'ring'}, gFx);
  const h = el('circle', {cx:x, cy:y, r:46, fill:'url(#gSpark)', class:'ring'}, gFx);
  setTimeout(() => { r.remove(); h.remove(); }, 1400);
}

/* ================= VÒNG LẶP ÁNH SÁNG: rễ → thân → nhánh → lá ================= */
let view = 'display', isFinal = false, wave = 0, last = performance.now(), lit = .3, clock = 0;
const NW = 3, SPAN = MAXD + 320, ws = [];
function pulse(d){ let v = 0; for (const w of ws){ const x = (d - w) / 62; if (x > -3 && x < 3){ const e = Math.exp(-x * x); if (e > v) v = e; } } return v; }
const palAt = (d, x) => { const ph = d / 900 + (x - 500) / 1300 - clock * .07; return ((ph % 1 + 1) % 1 * NP) | 0; };
function frame(now){
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (view === 'display' && ready){
    clock += dt; wave += dt * (isFinal ? 430 : 270);
    for (let k = 0; k < NW; k++) ws[k] = (wave + k * SPAN / NW) % SPAN;
    const target = isFinal ? 1 : Math.min(1, .3 + .7 * entries.length / CONFIG.fullAt); lit += (target - lit) * Math.min(1, dt * 1.5);
    while (flashes.length && now - flashes[0].t0 > flashes[0].life) flashes.shift();
    for (let i = flashes.length - 1; i >= 0; i--) if (now - flashes[i].t0 > flashes[i].life) flashes.splice(i, 1);

    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(wood, 0, 0);
    ctx.setTransform(S, 0, 0, S, OX, OY); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    // vũng sáng trên mặt đất
    const gc = PAL[palAt(RMAX, 500)], gp = pulse(RMAX);
    ctx.save(); ctx.translate(500, 812); ctx.scale(1, .13); const gg = ctx.createRadialGradient(0, 0, 0, 0, 0, 440);
    gg.addColorStop(0, `rgba(${gc},${.34 + gp * .3})`); gg.addColorStop(.5, `rgba(${gc},.12)`); gg.addColorStop(1, `rgba(${gc},0)`);
    ctx.fillStyle = gg; ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(0, 0, 440, 0, 6.3); ctx.fill(); ctx.restore();
    // dây đèn trên rễ, thân, cành
    for (const b of branches){
      const strings = b.depth === 0 ? [-.36, -.12, .12, .36] : b.depth === 1 ? [-.2, .2] : [0];
      for (let i = 1; i < b.P.length; i++){
        const p = b.P[i - 1], q = b.P[i], d = b.d0 + (p.l + q.l) / 2, pu = pulse(d), w = b.wAt((p.t + q.t) / 2), col = PALS[palAt(d, (p.x + q.x) / 2)];
        if (b.depth <= 1 || pu > .2){ ctx.globalAlpha = (b.depth === 0 ? .025 : .05) + pu * .09; ctx.strokeStyle = col; ctx.lineWidth = w * 1.25 + 6; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        for (const o of strings){
          const ox = o * w;
          ctx.globalAlpha = Math.min(1, .3 + pu * .7); ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.1, Math.min(2.4, w * .3));
          ctx.beginPath(); ctx.moveTo(p.x + ox, p.y); ctx.lineTo(q.x + ox, q.y); ctx.stroke();
          if (pu > .3){ ctx.globalAlpha = (pu - .3) * 1.2; ctx.strokeStyle = '#fff'; ctx.lineWidth *= .7; ctx.stroke(); }
        }
      }
    }
    // lá đèn
    const t = clock, fl = flashes.length;
    for (const p of parts){
      const f = (lit - p.rank) * 12; if (f <= 0) continue;
      const pu = pulse(p.d), tw = .5 + .42 * Math.sin(t * p.sp + p.ph), x = p.x - p.s, y = p.y - p.s, z = p.s * 2;
      const spr = isFinal && p.spark ? GD[p.rot] : SPR[palAt(p.d, p.x)][p.rot];
      ctx.globalAlpha = Math.min(1, (tw * .8 + pu * .4) * Math.min(1, f)) * (isFinal ? .8 : 1); ctx.drawImage(spr, x, y, z, z);
      let wv = pu > .4 ? (pu - .4) * 1.1 : 0;
      if (p.spark){ const sk = Math.sin(t * p.sp * 2.4 + p.ph * 3); if (sk > .75) wv = Math.max(wv, (sk - .75) * 4); }
      if (fl) for (const fx of flashes){ const dx = p.x - fx.x, dy = p.y - fx.y, dd = dx * dx + dy * dy; if (dd < fx.r * fx.r){ const k = (1 - (now - fx.t0) / fx.life) * (1 - Math.sqrt(dd) / fx.r); if (k > wv) wv = k; } }
      if (wv > .03){ ctx.globalAlpha = Math.min(.8, wv * .7); ctx.drawImage(WH[p.rot], x, y, z, z); }
    }
    for (const lf of leaves){
      const v = Math.round(pulse(lf.slot.d) * 8) / 8 * .55;
      if (v !== lf.lit){ lf.lit = v; lf.shine.setAttribute('opacity', v); }
    }
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* đom đóm nền */
(function(){
  const c = $('bokeh'), x = c.getContext('2d'); let W, H, ps = [];
  function size(){ W = c.width = c.clientWidth; H = c.height = c.clientHeight; }
  size(); addEventListener('resize', size);
  for (let i = 0; i < 46; i++) ps.push({x:Math.random(), y:Math.random(), r:2 + Math.random() * 9, v:.004 + Math.random() * .012, p:Math.random() * 6.28});
  let lt = performance.now();
  (function loop(n){
    const dt = Math.min(.05, (n - lt) / 1000); lt = n;
    if (view === 'display' && W){
      x.clearRect(0, 0, W, H);
      for (const p of ps){
        p.y -= p.v * dt * (isFinal ? 2.2 : 1); p.p += dt; if (p.y < -.05){ p.y = 1.05; p.x = Math.random(); }
        const px = (p.x + Math.sin(p.p * .6) * .01) * W, py = p.y * H, a = .18 + .16 * Math.sin(p.p * 1.7);
        const g = x.createRadialGradient(px, py, 0, px, py, p.r * 2.4);
        g.addColorStop(0, `rgba(215,255,170,${a + .15})`); g.addColorStop(1, 'rgba(215,255,170,0)');
        x.fillStyle = g; x.beginPath(); x.arc(px, py, p.r * 2.4, 0, 6.3); x.fill();
      }
    }
    requestAnimationFrame(loop);
  })(lt);
})();

/* ================= DỮ LIỆU ================= */
let remote = [], demo = [], entries = [], inited = false, shown = new Set(), queue = [], busy = false;
const clean = (v, n) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n);
function norm(o, id){ return {id, name: clean(o.name, 40) || T.anon, org: clean(o.org, 70), msg: clean(o.msg, 300)}; }

function recompute(){
  const all = remote.concat(demo);   // server đã xếp theo id, khớp "Lá số" trên điện thoại
  const prevIds = entries.map(e => e.id), stillPrefix = prevIds.every((id, i) => all[i] && all[i].id === id);
  entries = all;
  if (!inited || !stillPrefix){            // lần đầu, hoặc có mục bị xoá → dựng lại
    inited = true; clearLeaves(); shown = new Set(); queue = [];
    entries.forEach((e, i) => { makeLeaf(e, i, true); shown.add(e.id); });
  } else {
    entries.forEach((e, i) => { if (!shown.has(e.id)){ shown.add(e.id); queue.push({e, i}); } });
    pump();
  }
  renderUI();
}
function pump(){
  if (busy || !queue.length) return; busy = true;
  const {e, i} = queue.shift();
  if (view !== 'display' || queue.length > 12){ makeLeaf(e, i, true); busy = false; return pump(); }
  const s = slots[i % slots.length];
  sparkTo(s, () => {
    const lf = makeLeaf(e, i, false); burst(lf.x, lf.y); toast(e);
    setTimeout(() => { busy = false; pump(); }, 650);
  });
}
let toastT;
function toast(e){
  const t = $('toast'); t.textContent = '';
  const b = document.createElement('b'); b.textContent = e.name; t.append('🌿 ', b, ' ' + T.toast);
  if (e.msg){ const s = document.createElement('span'); s.textContent = '“' + e.msg + '”'; t.append(s); }
  t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 4800);
}
let lastN = -1;
function renderUI(){
  const n = entries.length;
  $('empty').hidden = n > 0; $('totalN').textContent = n;
  const num = $('num'); num.textContent = n; if (n !== lastN && lastN >= 0){ num.classList.remove('bump'); void num.offsetWidth; num.classList.add('bump'); }
  const list = $('list'); list.textContent = '';
  if (!n){ const li = document.createElement('div'); li.className = 'none'; li.textContent = T.boardEmpty; list.append(li); }
  entries.slice(-3).reverse().forEach((e, k) => {
    const li = document.createElement('li'); if (k === 0 && n !== lastN && lastN >= 0) li.classList.add('new');
    const bd = document.createElement('div'); bd.className = 'badge'; bd.style.setProperty('--c', colorOf(e)); bd.textContent = entries.indexOf(e) + 1;
    const who = document.createElement('div'); who.className = 'who';
    const b = document.createElement('b'); b.textContent = e.name; who.append(b);
    if (e.org){ const s = document.createElement('small'); s.textContent = e.org; who.append(s); }
    if (e.msg){ const q = document.createElement('q'); q.textContent = e.msg; who.append(q); }
    li.append(bd, who); list.append(li);
  });
  lastN = n;
}

/* dữ liệu: Neon qua /api/leaves */
let liveKey = 'liveWait';
function setLive(txt, warn){ $('liveT').textContent = txt; $('live').classList.toggle('local', !!warn); }
let sig = '';
async function load(){
  if (view !== 'display') return;   // điện thoại chỉ gửi, không cần tải danh sách
  try {
    const r = await fetch('/api/leaves', {cache: 'no-store'}); if (!r.ok) throw r.status;
    const rows = await r.json(), s = rows.map(o => o.id).join();   // đổi khi có lá mới hoặc lá bị ẩn
    liveKey = 'liveOn'; setLive(T.liveOn);
    if (s !== sig){ sig = s; remote = rows.map(o => norm(o, o.id)); recompute(); }
  } catch(e){ liveKey = 'liveOff'; setLive(T.liveOff, true); }
}
// shortcut: thăm dò 3 giây/lần, tải lại cả danh sách; đủ cho một màn hình sự kiện vài trăm ý tưởng, nếu cần nhiều hơn thì chuyển sang ?after=id hoặc websocket
async function loadTexts(){
  if (view !== 'display') return;
  try { const r = await fetch('/api/texts', {cache: 'no-store'}); if (r.ok) applyTexts(await r.json()); } catch(e){}
}
function initData(){ load(); setInterval(load, 3000); setInterval(loadTexts, 10000); }
let cid = '';   // giữ nguyên khi gửi lại sau lỗi mạng để server nhận ra; sửa nội dung thì thành lần gửi mới
async function submitEntry(o){
  cid = cid || Date.now().toString(36) + Math.random().toString(36).slice(2);
  const r = await fetch('/api/leaves', {method: 'POST', headers: {'content-type': 'application/json'},
    body: JSON.stringify({name: o.name, org: o.org, msg: o.msg, cid}), signal: AbortSignal.timeout(12000)});
  if (!r.ok) throw r.status;
  const {no} = await r.json(); cid = ''; load(); return no;
}
$('f').addEventListener('input', e => { cid = ''; e.target.setCustomValidity(''); $('err').textContent = ''; });
// bong bóng lỗi của trình duyệt hiện ngay cạnh ô; err vẫn ghi lại cho trình đọc màn hình
function need(id, msg){ $('err').textContent = msg; $(id).setCustomValidity(msg); $(id).reportValidity(); $(id).focus(); }

/* ================= FORM ================= */
$('iMsg').addEventListener('input', e => $('cc').textContent = e.target.value.length);
$('f').addEventListener('submit', async ev => {
  ev.preventDefault();
  const name = clean($('iName').value, 40), err = $('err'), go = $('go');
  if (!name) return need('iName', T.errName);
  if (!clean($('iMsg').value, 300)) return need('iMsg', T.errMsg);
  err.textContent = ''; go.disabled = true; go.textContent = T.sending;
  try {
    const no = await submitEntry({name, org: $('iOrg').value, msg: $('iMsg').value});
    $('okName').textContent = name; $('okOrg').textContent = clean($('iOrg').value, 70); $('okNo').textContent = '#' + no;
    $('fForm').hidden = true; $('fOk').hidden = false; scrollTo(0, 0);
  } catch(e){
    err.textContent = e === 429 ? T.errFast : T.errNet;
  }
  go.disabled = false; go.textContent = T.btnSend;
});
$('again').addEventListener('click', () => { $('iMsg').value = ''; $('cc').textContent = 0; $('fOk').hidden = true; $('fForm').hidden = false; $('iMsg').focus(); });

/* ================= ĐIỀU HƯỚNG & NÚT ================= */
function setFinal(on){
  isFinal = on; document.body.classList.toggle('final', on);
  $('sub').textContent = on ? T.thanks : T.sub; $('btnFinal').textContent = on ? T.btnBack : T.btnFinal;
}
let demoT = 0;
function route(){
  const h = location.hash.replace('#', '');
  const form = h === 'ky' || (!h && innerWidth < 640);
  view = form ? 'form' : 'display';
  $('form').hidden = !form; $('display').hidden = form; document.body.style.overflow = form ? 'auto' : '';
  if (!form){ setFinal(h === 'tong-ket'); dispatchEvent(new Event('resize')); pump(); }
  clearInterval(demoT); if (h === 'demo'){ addDemo(); demoT = setInterval(() => { if (demo.length < 80) addDemo(); }, 3800); }
}
addEventListener('hashchange', route);
$('btnFinal').addEventListener('click', () => { location.hash = isFinal ? 'cay' : 'tong-ket'; });
$('btnFull').addEventListener('click', () => { try { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}); } catch(e){} });
const DN = ['Trần Minh Anh','Lê Hoàng Nam','Nguyễn Thu Hà','Phạm Quốc Bảo','Võ Thị Lan','Đặng Gia Huy','Bùi Khánh Linh','Hồ Đức Trí','Ngô Bảo Châu','Dương Mỹ Tâm'];
const DO = ['Lớp Việt Nam học 1','Doanh nghiệp đồng hành','Lớp Việt Nam học 2','Cựu sinh viên','Lớp Việt Nam học 3'];
const DM = ['Mở thêm học phần thực tế tại doanh nghiệp.','Lập câu lạc bộ tiếng Việt cho sinh viên quốc tế.','Kết nối cựu sinh viên làm cố vấn nghề nghiệp.','Tăng các chuyến điền dã tìm hiểu văn hoá địa phương.','Hợp tác trao đổi sinh viên với các trường nước ngoài.'];
function addDemo(){ const k = demo.length; demo.push(norm({name: DN[k % DN.length], org: DO[k % DO.length], msg: DM[k % DM.length]}, 'demo' + Date.now() + k)); recompute(); }
addEventListener('keydown', e => {
  if (view !== 'display' || e.target.closest('input,textarea')) return;
  const k = e.key.toLowerCase();
  if (k === 't') $('btnFinal').click(); else if (k === 'f') $('btnFull').click();
});

/* mã QR */
(function(){
  const base = location.href.split('#')[0];
  const url = base + '#ky', box = $('qr');
  try {
    const q = qrcode(0, 'M'); q.addData(url); q.make(); const n = q.getModuleCount();
    const s = el('svg', {viewBox:`0 0 ${n} ${n}`, 'shape-rendering':'crispEdges'}); let d = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
    el('path', {d, fill:'#0c2a16'}, s); box.append(s);
  } catch(e){ const p = document.createElement('div'); p.className = 'qrurl'; p.textContent = url; box.append(p); }
})();

route(); renderUI(); initData();
