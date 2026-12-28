import { byId, WORLDS, FREE_ID, finishedSVG, DOODLES } from './doodles.js';
import { findPage, flatten, whiten, cutout } from './vision.js';
import { RIGS, FREE_RIGS, Puppeteer } from './rigs.js';
import { BOOK_URL } from './config.js';

const X = window.DOODLE_TEXT, T = X.ui, fill = (t, v) => t.replace(/\{(\w)\}/g, (_, k) => v[k]); // the words come from i18n/<language>.js
const nameOf = id => id === FREE_ID ? T.own : id > 40 ? X.worlds[id - 41] : X.names[id - 1];
const $ = id => document.getElementById(id), stage = $('stage'), ctx = stage.getContext('2d'), video = $('video'), marks = $('marks');
const puppeteer = new Puppeteer(), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
let W = 0, H = 0, dpr = 1, screen = 'home', pups = [], room = false, t0 = performance.now(), look = null, recording = null;

// ---------- storage: this browser only ----------
const db = new Promise(ok => { try { const r = indexedDB.open('doodles', 1); r.onupgradeneeded = () => r.result.createObjectStore('d', { keyPath: 'key' }); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); } catch { ok(null); } });
const memory = new Map(); // used when the browser refuses storage (private windows)
const store = async (mode, f) => { const d = await db; if (!d) return null; return new Promise(ok => { const r = f(d.transaction('d', mode).objectStore('d')); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); }); };
const saveDoodle = async x => { memory.set(x.key, x); await store('readwrite', s => s.put(x)); };
const allSaved = async () => { const m = new Map(memory); for (const x of (await store('readonly', s => s.getAll())) || []) m.set(x.key, x); return [...m.values()].sort((a, b) => a.at - b.at); };
const removeSaved = async k => { memory.delete(k); await store('readwrite', s => s.delete(k)); };

// ---------- doodles ----------
const scenes = {}; // hand-drawn places, by world
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
function makePup(id, src, rig) {
  const base = byId(id), d = rig ? { ...base, rig } : base;
  return { id, d, src, tex: puppeteer.texture(src), awake: 0, e: 0, t: Math.random() * 3, jump: 0, twirl: 0, x: 0, y: 0, k: 1, blink: 2, paper: null };
}
const clearPups = () => { pups.forEach(p => puppeteer.free(p.tex)); pups = []; };
const canvasOf = im => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').putImageData(im, 0, 0); return c; };
async function demoPup(id) {
  const url = 'data:image/svg+xml,' + encodeURIComponent(finishedSVG(byId(id), id)), im = await load(url), c = document.createElement('canvas'); c.width = 720; c.height = 900; c.getContext('2d').drawImage(im, 0, 0); return makePup(id, c);
}

// ---------- backgrounds ----------
const hills = (y, a, f, o, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W + 12; x += 12) ctx.lineTo(x, y + Math.sin(x / W * f + o) * a); ctx.lineTo(W, H); ctx.fill(); };
const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
const rnd = i => { const s = Math.sin(i * 127.1) * 43758.5; return s - Math.floor(s); };
function backdrop(w, t, wake) {
  if (room && video.videoWidth) { const s = Math.max(W / video.videoWidth, H / video.videoHeight), a = video.videoWidth * s, b = video.videoHeight * s; ctx.drawImage(video, (W - a) / 2, (H - b) / 2, a, b); return; }
  const night = '#221a4d', C = WORLDS[w].colors.map((c, i) => mix(night, c, .25 + .75 * wake)), key = WORLDS[w].key;
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, C[0]); g.addColorStop(1, C[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (scenes[w] && wake > .5) { const im = scenes[w], s = Math.max(W / 720, H / 900); ctx.save(); ctx.globalAlpha = .92; ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(im, (W - 720 * s) / 2, (H - 900 * s) / 2, 720 * s, 900 * s); ctx.restore(); return; }
  if (key === 'attic') { ctx.fillStyle = mix(C[0], '#000000', .25); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W * .5, 0); ctx.lineTo(0, H * .42); ctx.moveTo(W, 0); ctx.lineTo(W * .5, 0); ctx.lineTo(W, H * .42); ctx.fill(); ctx.fillStyle = C[2]; ctx.beginPath(); ctx.arc(W / 2, H * .17, Math.min(W, H) * .09, 0, 7); ctx.fill(); ctx.fillStyle = mix(C[0], '#000000', .35); ctx.fillRect(0, H * .8, W, H); }
  if (key === 'sea') { ctx.fillStyle = 'rgba(255,255,255,.28)'; for (let i = 0; i < 26; i++) { const r = 4 + rnd(i) * 14, y = H - ((t * (20 + rnd(i + 9) * 40) + rnd(i + 5) * H) % (H + 40)); ctx.beginPath(); ctx.arc(rnd(i + 2) * W + Math.sin(t + i) * 8, y, r, 0, 7); ctx.fill(); } hills(H * .88, 14, 7, 1, C[2]); }
  if (key === 'sky') { ctx.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 5; i++) { const x = (rnd(i) * W * 1.4 + t * (8 + i * 4)) % (W * 1.4) - W * .2, y = H * (.12 + .18 * i), r = 26 + rnd(i + 3) * 24; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.arc(x + r, y - r * .4, r * 1.1, 0, 7); ctx.arc(x + r * 2.1, y, r * .9, 0, 7); ctx.fill(); } }
  if (key === 'road') { hills(H * .6, 22, 6, 0, C[2]); ctx.fillStyle = '#4b4658'; ctx.fillRect(0, H * .72, W, H * .28); ctx.fillStyle = C[1]; for (let x = -100 - (t * 160 * wake) % 110; x < W; x += 110) ctx.fillRect(x, H * .85, 62, 10); }
  if (key === 'space') { ctx.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { const y = (rnd(i) * H + t * 50 * wake * (.4 + rnd(i + 4))) % H; ctx.globalAlpha = .4 + .6 * Math.abs(Math.sin(t + i)); ctx.fillRect(rnd(i + 1) * W, y, 3, 3 + 6 * wake); } ctx.globalAlpha = 1; ctx.fillStyle = C[2]; ctx.beginPath(); ctx.arc(W * .82, H * .16, Math.min(W, H) * .08, 0, 7); ctx.fill(); }
  if (key === 'garden') { ctx.fillStyle = '#ffd84d'; ctx.beginPath(); ctx.arc(W * .16, H * .16, Math.min(W, H) * .09, 0, 7); ctx.fill(); hills(H * .72, 20, 7, 2, mix(C[0], '#ffffff', .15)); hills(H * .82, 14, 9, 0, mix(C[0], '#000000', .1)); }
  if (key === 'pond') { hills(H * .62, 18, 6, 3, mix(C[0], '#ffffff', .35)); hills(H * .74, 5, 20, t * 1.5, C[0]); }
  if (key === 'jungle') { hills(H * .4, 40, 9, 1, mix(C[1], C[0], .35)); hills(H * .55, 34, 12, 4, mix(C[1], C[0], .65)); hills(H * .78, 12, 7, 0, C[0]); }
}

// ---------- drawing one doodle ----------
function zed(x, y, s, a) { ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.fillStyle = '#ffd75e'; ctx.strokeStyle = '#1c1638'; ctx.lineWidth = s * .14; ctx.lineJoin = 'round'; ctx.font = `900 ${s}px Grand`; ctx.strokeText('Z', 0, 0); ctx.fillText('Z', 0, 0); ctx.restore(); }
function drawPup(p, dt, fit) {
  p.t += dt * (still ? .4 : 1); p.awake = Math.min(1, p.awake + (p.woken ? dt * 1.4 : 0)); p.e += ((p.woken ? 1 : 0) - p.e) * Math.min(1, dt * 2.5);
  const R = RIGS[p.d.rig], m = R.motion(p.t, p.e), L = p.d.L; let dy = m.dy || 0, rot = m.rot || 0, sx = 1;
  if (p.jump > 0) { p.jump = Math.max(0, p.jump - dt * 1.25); dy -= Math.sin(p.jump * Math.PI) * 230; }
  if (p.twirl > 0) { p.twirl = Math.max(0, p.twirl - dt * .9); sx = Math.cos(p.twirl * Math.PI * 4); if (Math.abs(sx) < .04) sx = .04; }
  const breathe = p.woken ? 0 : Math.sin(p.t * 1.8) * .012, sc = fit * p.k;
  ctx.save(); ctx.translate(p.x + (m.dx || 0) * sc, p.y + dy * sc); ctx.rotate(rot); ctx.scale(sc * sx * (1 - breathe), sc * (1 + breathe)); ctx.translate(-360, -450);
  if (p.paper && p.awake < 1) { ctx.globalAlpha = 1 - p.awake; ctx.drawImage(p.paper, 0, 0); ctx.globalAlpha = 1; }
  if (p.e > .05 && L.nozzle && p.d.rig === 'blast') { const [x, y, w] = L.nozzle; for (const [c, k] of [['#ff6b4a', 1], ['#ffd75e', .6]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - w * k, y - 6); ctx.quadraticCurveTo(x, y + (150 + Math.sin(p.t * 31) * 40) * k * p.e * 1.5, x + w * k, y - 6); ctx.fill(); } }
  puppeteer.draw(ctx, p, p.t, p.e);
  if (L.wheels && p.d.rig === 'roll' && p.e > .05) for (const [x, y, r] of L.wheels) { const a = (m.spin || 0) * 60 / r; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.arc(0, 0, r + 1, 0, 7); ctx.clip(); ctx.drawImage(p.src, -x, -y); ctx.strokeStyle = '#1c1638'; ctx.lineWidth = 5; ctx.beginPath(); for (let i = 0; i < 3; i++) { const b = i * 2.094; ctx.moveTo(Math.cos(b) * r * .4, Math.sin(b) * r * .4); ctx.lineTo(Math.cos(b) * r * .9, Math.sin(b) * r * .9); } ctx.stroke(); ctx.restore(); }
  if (p.woken) { // the printed eyelids are covered by open, blinking eyes
    p.blink -= dt; if (p.blink < -.16) p.blink = 1.5 + Math.random() * 3; const open = p.awake < .55 ? .25 + .3 * Math.abs(Math.sin(p.awake * 16)) : p.blink < 0 ? .1 : 1;
    for (const [x, y, r] of p.d.eyes) { const [u, v] = R.deform(x, y, p.t, p.e, L), q = r * 1.22; let gx = Math.sin(p.t * .7) * .3, gy = Math.sin(p.t * 1.1) * .16; if (look) { const a = Math.atan2(look[1] - p.y, look[0] - p.x); gx = Math.cos(a) * .36; gy = Math.sin(a) * .36; }
      ctx.save(); ctx.translate(u, v); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1c1638'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, q, 0, 7); ctx.fill(); ctx.stroke(); ctx.clip(); ctx.fillStyle = '#1c1638'; ctx.beginPath(); ctx.arc(gx * q, gy * q, q * .52, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(gx * q - q * .16, gy * q - q * .2, q * .17, 0, 7); ctx.fill();
      if (open < 1) { ctx.fillStyle = '#ffe9c9'; ctx.fillRect(-q, -q, q * 2, q * 2 * (1 - open)); ctx.beginPath(); ctx.moveTo(-q, -q + q * 2 * (1 - open)); ctx.lineTo(q, -q + q * 2 * (1 - open)); ctx.stroke(); } ctx.restore(); }
  } else { const [x, y] = p.d.eyes[p.d.eyes.length - 1]; for (let i = 0; i < 3; i++) { const u = (p.t * .35 + i / 3) % 1; zed(x + 70 + u * 110 + Math.sin(u * 9) * 14, y - 60 - u * 190, 34 + u * 50, Math.sin(u * Math.PI)); } }
  ctx.restore();
}

function frame(now) {
  requestAnimationFrame(frame); if (screen === 'cam' || screen === 'album' || screen === 'grown') return;
  const dt = Math.min(.05, (now - t0) / 1000); t0 = now;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
  const wake = pups.length ? Math.max(...pups.map(p => p.awake)) : 0; backdrop(pups[0]?.d.world ?? 0, now / 1000, wake);
  const n = pups.length, fit = n > 1 ? partyFit : Math.min(W * .94 / 720, H * (screen === 'home' ? .56 : .66) / 900);
  for (const p of [...pups].sort((a, b) => a.y - b.y)) drawPup(p, dt, fit);
}
let partyFit = .4;
function place() {
  const n = pups.length; if (!n) return;
  const side = screen === 'play' && W > H && H <= 560; // tools sit beside the doodle on a sideways phone
  if (n === 1) { pups[0].x = side ? (W - 340) / 2 : W / 2; pups[0].y = H * (screen === 'home' ? .47 : .45); return; }
  const cols = W > H ? Math.ceil(n / 2) : n > 4 ? 3 : 2, rows = Math.ceil(n / cols), top = 90, h = H - 90 - (side ? 20 : 200), w = side ? W - 340 : W;
  partyFit = Math.min(w / cols / 880, h / rows / 800);
  pups.forEach((p, i) => { const r = Math.floor(i / cols), c = i % cols, inRow = r === rows - 1 ? n - cols * r : cols; p.x = w * (c + .5) / inRow; p.y = top + h * (r + .5) / rows; });
}
function resize() { dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; for (const c of [stage, marks]) { c.width = W * dpr; c.height = H * dpr; } place(); }
addEventListener('resize', resize);

// ---------- sound: synthesised, nothing to download ----------
let ac, out, tap, soundOn = true, beat = 0, timer;
const TUNES = { attic: [0, 3, 7, 3, 10, 7, 3, 0], sea: [0, 7, 12, 7, 4, 7, 12, 16], sky: [0, 4, 7, 11, 12, 11, 7, 4], road: [0, 0, 7, 7, 9, 9, 7, 4], space: [0, 7, 14, 7, 12, 7, 14, 19], garden: [0, 2, 4, 7, 9, 7, 4, 2], pond: [0, 12, 4, 12, 7, 12, 4, 0], jungle: [0, 0, 3, 5, 7, 5, 3, 10] };
function audio() { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); out = ac.createGain(); out.gain.value = .22; out.connect(ac.destination); tap = ac.createMediaStreamDestination?.(); tap && out.connect(tap); } ac.resume(); }
function tone(f, at, len, type = 'triangle', v = .5, f2) { if (!ac || !soundOn) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + .05); }
const yawn = () => { tone(190, 0, .5, 'sine', .7, 420); tone(420, .45, .7, 'sine', .7, 150); [0, 4, 7, 12].forEach((n, i) => tone(392 * 2 ** (n / 12), 1.1 + i * .09, .3)); };
function music(world) { clearInterval(timer); beat = 0; const T = TUNES[WORLDS[world].key]; timer = setInterval(() => { if (document.hidden) return; tone(261.6 * 2 ** (T[beat % 8] / 12), 0, .28, 'triangle', .35); if (beat % 4 === 0) tone(65.4 * 2 ** ((beat % 16 > 7 ? 5 : 0) / 12), 0, .4, 'sine', .8); if (beat % 2) tone(1800, 0, .04, 'square', .05); beat++; }, 227); }
const hush = () => clearInterval(timer);

// ---------- screens ----------
function go(s) {
  document.querySelectorAll('.s').forEach(x => x.classList.toggle('on', x.id === s));
  if (screen === 'play' && s !== 'play') { hush(); stopFilm(); } if (s !== 'cam' && !(s === 'play' && room)) stopCam();
  if (s !== 'play') { room = false; $('room').setAttribute('aria-pressed', 'false'); }
  screen = s; $('marks').style.display = s === 'cam' ? 'block' : 'none'; look = null;
  if (s === 'home') home(); if (s === 'album') album(); if (s === 'cam') startCam();
}
async function home() { clearPups(); const p = await demoPup([1, 26, 31, 21, 14, 6][Math.floor(Math.random() * 6)]); if (screen !== 'home') return puppeteer.free(p.tex); clearPups(); pups = [p]; place(); }
function wakeUp() { if (pups[0]?.woken) return; audio(); yawn(); pups.forEach((p, i) => { p.woken = true; setTimeout(() => p.jump = 1, 750 + i * 90); }); if (screen !== 'play') return; $('hint').textContent = ''; setTimeout(() => { if (screen === 'play') { $('tools').hidden = false; music(pups[0].d.world); } }, 1300); }
function show(list, asleep = true) {
  pups = list; go('play'); place(); const one = list.length === 1;
  $('name').textContent = one ? nameOf(list[0].id) : T.ptitle; $('tools').hidden = true; $('hint').textContent = asleep ? T.tap : ''; $('party').hidden = !one;
  const free = one && list[0].id === FREE_ID; $('moves').hidden = !free; $('moves').replaceChildren(...(free ? FREE_RIGS.map((k, i) => { const b = document.createElement('button'); b.className = 'tool'; b.style.minHeight = '54px'; b.textContent = T.moves[i]; b.setAttribute('aria-pressed', list[0].d.rig === k); b.onclick = () => { list[0].d = { ...list[0].d, rig: k }; list[0].t = 0; [...$('moves').children].forEach(x => x.setAttribute('aria-pressed', x === b)); if (list[0].rec) { list[0].rec.rig = k; saveDoodle(list[0].rec); } }; return b; }) : []));
  if (!asleep) wakeUp();
}
async function fromSaved(r) { const p = makePup(r.id, await load(r.png), r.rig); p.rec = r; return p; }
async function party() {
  const seen = new Map(); for (const r of await allSaved()) if (r.id < 41 || r.id === FREE_ID) seen.set(r.id === FREE_ID ? r.key : r.id, r);
  let list = [...seen.values()].slice(-9); list = await Promise.all(list.map(fromSaved));
  for (const id of [1, 31, 26, 14]) if (list.length < 4 && !list.some(p => p.id === id)) list.push(await demoPup(id)); // the book's own doodles make up the numbers
  clearPups(); show(list, false);
}
async function album() {
  const all = (await allSaved()).reverse(), g = $('grid'); g.replaceChildren();
  if (!all.length) { const p = document.createElement('p'); p.style.cssText = 'grid-column:1/-1;text-align:center;font-size:21px;padding:30px 10px'; p.textContent = T.empty; g.append(p); }
  for (const r of all) {
    const c = document.createElement('div'), b = document.createElement('button'), i = document.createElement('img'), x = document.createElement('button'), s = document.createElement('span');
    c.className = 'c'; i.src = r.png; i.alt = ''; s.textContent = nameOf(r.id); b.append(i, s);
    b.onclick = async () => { if (r.id > 40 && r.id < FREE_ID) return placeScene(r); const p = await fromSaved(r); clearPups(); show([p]); };
    x.className = 'x'; x.textContent = '✕'; x.setAttribute('aria-label', T.del + ' ' + s.textContent); let sure = 0; x.onclick = async () => { if (!sure) { sure = 1; x.style.cssText = 'width:auto;padding:0 14px;border-radius:22px;font-size:16px'; x.textContent = T.del; setTimeout(() => { sure = 0; x.style.cssText = ''; x.textContent = '✕'; }, 2500); return; } if (r.id > 40 && r.id < FREE_ID) delete scenes[r.id - 41]; await removeSaved(r.key); album(); };
    c.append(b, x); g.append(c);
  }
}
async function placeScene(r) { const w = r.id - 41; scenes[w] = await load(r.png); const mine = (await allSaved()).filter(x => x.id < 41 && Math.floor((x.id - 1) / 5) === w).slice(-3); const list = mine.length ? await Promise.all(mine.map(fromSaved)) : [await demoPup(w * 5 + 1)]; clearPups(); show(list, false); $('name').textContent = X.worlds[w]; }

// ---------- camera ----------
let stream, scanning = 0, lastSeen = 0, steady = 0; const grab = document.createElement('canvas'), gctx = grab.getContext('2d', { willReadFrequently: true });
const say = t => { if ($('say').textContent !== t) $('say').textContent = t; };
async function openCam() { if (stream) return true; try { stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1440 } } }); video.srcObject = stream; await video.play(); return true; } catch { stream = null; return false; } }
function stopCam() { scanning++; video.style.display = 'none'; stream?.getTracks().forEach(t => t.stop()); stream = null; video.srcObject = null; }
async function startCam() {
  const me = ++scanning; steady = 0; lastSeen = performance.now(); say(T.show4); const ok = await openCam(); if (me !== scanning) return;
  if (!ok) { say(T.shut); return; } video.style.display = 'block'; look4(me);
}
const pixels = (src, w, h, max) => { const s = Math.min(1, max / Math.max(w, h)); grab.width = Math.round(w * s); grab.height = Math.round(h * s); gctx.drawImage(src, 0, 0, grab.width, grab.height); return gctx.getImageData(0, 0, grab.width, grab.height); };
function look4(me) {
  if (me !== scanning || screen !== 'cam') return;
  if (video.videoWidth) {
    const im = pixels(video, video.videoWidth, video.videoHeight, 960), f = findPage(im), c = marks.getContext('2d'), s = Math.max(W / im.width, H / im.height), ox = (W - im.width * s) / 2, oy = (H - im.height * s) / 2;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    if (f) { lastSeen = performance.now(); c.strokeStyle = '#ffd75e'; c.lineWidth = 7; c.lineJoin = 'round'; for (const m of f.marks) { c.beginPath(); m.q.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](ox + x * s, oy + y * s)); c.closePath(); c.stroke(); } }
    const good = f && f.marks.length >= 3 && f.err < .006; steady = good ? steady + 1 : 0;
    if (steady >= 3) { const big = pixels(video, video.videoWidth, video.videoHeight, 1920), h = findPage(big); if (h && h.marks.length >= 3) return capture(big, h); }
    say(good ? T.hold : f ? fill(T.see, { k: f.marks.length }) : performance.now() - lastSeen > 9000 ? T.light : T.show4);
  }
  setTimeout(() => look4(me), 90);
}
async function capture(img, f) {
  const flat = whiten(flatten(img, f.H)); stopCam();
  if (f.id > 40 && f.id < FREE_ID) { const c = canvasOf(flat), k = c.getContext('2d'); k.fillStyle = '#fff'; for (const [x, y] of [[0, 0], [646, 0], [0, 826], [646, 826]]) k.fillRect(x, y, 74, 74); const r = { key: 'scene-' + f.id, id: f.id, png: c.toDataURL('image/jpeg', .85), at: Date.now() }; await saveDoodle(r); return placeScene(r); }
  const paper = canvasOf(flat), cut = cutout(flat), src = canvasOf(cut.image);
  const r = { key: f.id + '-' + Date.now(), id: f.id, png: src.toDataURL('image/png'), at: Date.now() }; saveDoodle(r);
  clearPups(); const p = makePup(f.id, src); p.paper = paper; p.rec = r; show([p]);
}
async function fromPhoto(blob) {
  say(T.looking); try {
    const url = URL.createObjectURL(blob), im = await load(url); let f, px; // <img> applies the photo's own rotation
    for (const size of [1920, 1200, 2600]) { px = pixels(im, im.naturalWidth, im.naturalHeight, size); f = findPage(px); if (f && f.marks.length >= 3 && f.err < .01) break; f = null; } URL.revokeObjectURL(url);
    if (f) capture(px, f); else say(T.nofind);
  } catch { say(T.noopen); }
}

// ---------- filming ----------
let rec, clip;
const gate = () => new Promise(ok => { const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4), d = $('gate'); $('sum').textContent = fill(T.sum, { a, b }); $('ans').value = ''; d.showModal(); d.onclose = () => ok(d.returnValue === 'yes' && +$('ans').value === a * b); d.returnValue = 'no'; });
function stopFilm() { if (rec?.state === 'recording') rec.stop(); }
function film() {
  if (rec?.state === 'recording') return stopFilm(); if (!stage.captureStream || !window.MediaRecorder) { $('hint').textContent = T.nofilm; return setTimeout(() => $('hint').textContent = '', 2500); }
  const s = stage.captureStream(30); tap?.stream.getAudioTracks().forEach(t => s.addTrack(t)); const type = ['video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)); const parts = []; rec = new MediaRecorder(s, { mimeType: type, videoBitsPerSecond: 5e6 });
  const label = $('rec').lastElementChild; label.textContent = T.stop; $('rec').setAttribute('aria-pressed', 'true'); const end = setTimeout(stopFilm, 8000); rec.ondataavailable = e => parts.push(e.data);
  rec.onstop = async () => { clearTimeout(end); s.getVideoTracks().forEach(t => t.stop()); label.textContent = T.film; $('rec').setAttribute('aria-pressed', 'false'); if (screen !== 'play' || !parts.length) return; clip = new Blob(parts, { type }); if (!await gate()) return; const file = new File([clip], 'my-doodle.' + (type.includes('mp4') ? 'mp4' : 'webm'), { type }); const u = URL.createObjectURL(file), a = document.createElement('a'); a.href = u; a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 6e4); };
  rec.start();
}

// ---------- controls ----------
document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
$('scan').onclick = () => { audio(); go('cam'); }; $('again').onclick = () => go('cam'); $('back').onclick = () => go('home'); $('toAlbum').onclick = () => go('album'); $('toGrown').onclick = () => go('grown');
$('party').onclick = $('party2').onclick = () => { audio(); party(); }; $('file').onchange = e => { const f = e.target.files[0]; e.target.value = ''; f && fromPhoto(f); };
$('jump').onclick = () => { pups.forEach((p, i) => setTimeout(() => p.jump = 1, i * 90)); tone(220, 0, .35, 'sine', .8, 700); }; $('twirl').onclick = () => { pups.forEach(p => p.twirl = 1); tone(500, 0, .8, 'sine', .5, 1400); };
$('sound').onclick = () => { soundOn = !soundOn; $('sound').setAttribute('aria-pressed', soundOn); }; $('rec').onclick = film;
$('room').onclick = async () => { if (room) { room = false; stopCam(); } else room = await openCam(); $('room').setAttribute('aria-pressed', room); if (!room && !stream) $('hint').textContent = ''; };
$('wipe').onclick = async () => { const b = $('wipe'); if (b.dataset.sure) { memory.clear(); await store('readwrite', s => s.clear()); for (const k in scenes) delete scenes[k]; b.textContent = T.gone; b.disabled = true; } else { b.dataset.sure = 1; b.textContent = T.sure; } };
$('lang').onchange = e => { location.href = e.target.value; };
const shop = BOOK_URL[document.documentElement.lang]; if (shop) { $('buyA').href = shop; $('buy').hidden = false; }

const touch = new Map(); let held, pinch;
stage.addEventListener('pointerdown', e => { stage.setPointerCapture(e.pointerId); touch.set(e.pointerId, [e.clientX, e.clientY]); if (!pups.length) return; if (!pups[0].woken) return wakeUp(); held = pups.reduce((a, b) => Math.hypot(b.x - e.clientX, b.y - e.clientY) < Math.hypot(a.x - e.clientX, a.y - e.clientY) ? b : a); held.moved = 0; look = [e.clientX, e.clientY]; if (touch.size === 2) { const [a, b] = [...touch.values()]; pinch = [Math.hypot(a[0] - b[0], a[1] - b[1]), held.k]; } });
stage.addEventListener('pointermove', e => { const q = touch.get(e.pointerId); look = [e.clientX, e.clientY]; if (!q || !held) return; const dx = e.clientX - q[0], dy = e.clientY - q[1]; touch.set(e.pointerId, [e.clientX, e.clientY]); held.moved += Math.hypot(dx, dy); if (touch.size === 2 && pinch) { const [a, b] = [...touch.values()]; held.k = Math.max(.3, Math.min(2.2, pinch[1] * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch[0])); } else if (screen === 'play' && held.moved > 8) { held.x = Math.max(40, Math.min(W - 40, held.x + dx)); held.y = Math.max(60, Math.min(H - 60, held.y + dy)); } });
for (const n of ['pointerup', 'pointercancel']) stage.addEventListener(n, e => { touch.delete(e.pointerId); if (touch.size < 2) pinch = null; if (held && held.moved < 10 && !touch.size) { held.jump = held.jump || 1; tone(260, 0, .3, 'sine', .8, 620); } if (!touch.size) { held = null; setTimeout(() => look = null, 900); } });
// Phones hide the page for a moment (permission prompts, app switches, a code opened from another app): let go of the camera, then pick it up again.
document.addEventListener('visibilitychange', () => { if (screen !== 'cam') return; if (document.hidden) stopCam(); else startCam(); });
addEventListener('hashchange', () => { if (location.hash === '#scan') go('cam'); });

resize(); requestAnimationFrame(frame);
allSaved().then(a => a.forEach(async r => { if (r.id > 40 && r.id < FREE_ID) scenes[r.id - 41] = await load(r.png); }));
if (location.hash === '#scan') go('cam'); else home();
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register(new URL('sw.js', import.meta.url)).catch(() => { });
