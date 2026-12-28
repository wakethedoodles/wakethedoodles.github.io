// Finds the book's corner squares in a photo, flattens the page and lifts the drawing off the paper.
// Everything here runs on the device; no image ever leaves it.
import { decode } from './markers.js';
import { STAGE } from './doodles.js';

const M = STAGE.marker, W = STAGE.w, H = STAGE.h;
const ORIGIN = [[0, 0], [W - M, 0], [W - M, H - M], [0, H - M]];

function gray(img) {
  const { data: d, width: w, height: h } = img, g = new Uint8Array(w * h);
  for (let i = 0, j = 0; i < g.length; i++, j += 4) g[i] = (d[j] * 77 + d[j + 1] * 150 + d[j + 2] * 29) >> 8;
  return g;
}

function darkMask(g, w, h) { // darker than the local average
  const S = new Uint32Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) { let r = 0; for (let x = 0; x < w; x++) { r += g[y * w + x]; S[(y + 1) * (w + 1) + x + 1] = S[y * (w + 1) + x + 1] + r; } }
  const R = Math.max(8, Math.round(Math.max(w, h) / 14)), m = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    const y0 = Math.max(0, y - R), y1 = Math.min(h, y + R + 1);
    for (let x = 0; x < w; x++) {
      const x0 = Math.max(0, x - R), x1 = Math.min(w, x + R + 1);
      const s = S[y1 * (w + 1) + x1] - S[y0 * (w + 1) + x1] - S[y1 * (w + 1) + x0] + S[y0 * (w + 1) + x0];
      m[y * w + x] = g[y * w + x] * (y1 - y0) * (x1 - x0) < s * .82 ? 1 : 0;
    }
  }
  return m;
}

export function solve(A, b) { // Gaussian elimination
  const n = b.length;
  for (let i = 0; i < n; i++) {
    let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
    if (Math.abs(A[p][i]) < 1e-12) return null;
    [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]];
    for (let r = i + 1; r < n; r++) { const f = A[r][i] / A[i][i]; if (f) { for (let c = i; c < n; c++) A[r][c] -= f * A[i][c]; b[r] -= f * b[i]; } }
  }
  for (let i = n - 1; i >= 0; i--) { for (let c = i + 1; c < n; c++) b[i] -= A[i][c] * b[c]; b[i] /= A[i][i]; }
  return b;
}
// Least-squares homography; both sides are scaled near 1 for numerical stability.
export function homography(src, dst, ss = 900, ds = 1000) {
  const A = Array.from({ length: 8 }, () => new Array(8).fill(0)), b = new Array(8).fill(0);
  src.forEach(([X, Y], i) => {
    const x = X / ss, y = Y / ss, u = dst[i][0] / ds, v = dst[i][1] / ds;
    for (const [r, t] of [[[x, y, 1, 0, 0, 0, -u * x, -u * y], u], [[0, 0, 0, x, y, 1, -v * x, -v * y], v]])
      for (let a = 0; a < 8; a++) { b[a] += r[a] * t; for (let c = 0; c < 8; c++) A[a][c] += r[a] * r[c]; }
  });
  const q = solve(A, b); if (!q) return null;
  return [q[0] * ds / ss, q[1] * ds / ss, q[2] * ds, q[3] * ds / ss, q[4] * ds / ss, q[5] * ds, q[6] / ss, q[7] / ss, 1];
}
export const project = (h, x, y) => { const w = h[6] * x + h[7] * y + 1; return [(h[0] * x + h[1] * y + h[2]) / w, (h[3] * x + h[4] * y + h[5]) / w]; };

function quads(mask, w, h) {
  const seen = new Uint8Array(w * h), st = new Int32Array(w * h), out = [], big = Math.max(w, h), lo = big * .014, hi = big * .24;
  for (let s = 0; s < mask.length; s++) {
    if (!mask[s] || seen[s]) continue;
    let top = 0, n = 0, x0 = w, x1 = 0, y0 = h, y1 = 0; st[top++] = s; seen[s] = 1; const px = [];
    while (top) {
      const i = st[--top], x = i % w, y = (i - x) / w; n++; px.push(i);
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (const [k, ok] of [[i - 1, x > 0], [i + 1, x < w - 1], [i - w, y > 0], [i + w, y < h - 1]]) if (ok && mask[k] && !seen[k]) { seen[k] = 1; st[top++] = k; }
    }
    const bw = x1 - x0, bh = y1 - y0;
    if (bw < lo || bh < lo || bw > hi || bh > hi || bw > bh * 3 || bh > bw * 3 || n < bw * bh * .22) continue;
    const P = px.map(i => [i % w, Math.floor(i / w)]);
    const far = f => { let m = -1e9, q = null; for (const p of P) { const v = f(p); if (v > m) { m = v; q = p; } } return [q, m]; };
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const [a] = far(p => (p[0] - cx) ** 2 + (p[1] - cy) ** 2), [c] = far(p => (p[0] - a[0]) ** 2 + (p[1] - a[1]) ** 2);
    const side = p => (c[0] - a[0]) * (p[1] - a[1]) - (c[1] - a[1]) * (p[0] - a[0]);
    const [b, vb] = far(p => -side(p)), [d, vd] = far(side);
    const L2 = (c[0] - a[0]) ** 2 + (c[1] - a[1]) ** 2;
    if (vb < L2 * .2 || vd < L2 * .2) continue;
    out.push([a, b, c, d]); // clockwise on screen
  }
  return out;
}

const sample = (g, w, h, x, y) => { x = Math.max(0, Math.min(w - 1.001, x)); y = Math.max(0, Math.min(h - 1.001, y)); const i = x | 0, j = y | 0, a = x - i, b = y - j, k = j * w + i; return (g[k] * (1 - a) + g[k + 1] * a) * (1 - b) + (g[k + w] * (1 - a) + g[k + w + 1] * a) * b; };

export function findPage(img) {
  const w = img.width, h = img.height, g = gray(img), found = new Map();
  for (const q of quads(darkMask(g, w, h), w, h)) {
    const Hm = homography([[0, 0], [7, 0], [7, 7], [0, 7]], q, 7, Math.max(w, h)); if (!Hm) continue;
    const cell = (x, y) => { let s = 0; for (const a of [.3, .5, .7]) for (const b of [.3, .5, .7]) s += sample(g, w, h, ...project(Hm, x + a, y + b)); return s / 9; };
    const v = []; for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) v.push(cell(x, y));
    const edge = v.filter((_, i) => i < 7 || i > 41 || i % 7 === 0 || i % 7 === 6), dark = edge.reduce((a, b) => a + b) / 24, light = Math.max(...v);
    if (light - dark < 35) continue;
    const t = (light + dark) / 2; if (edge.filter(x => x > t).length > 2) continue;
    let bits = 0; for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) if (v[(y + 1) * 7 + x + 1] < t) bits |= 1 << (y * 5 + x);
    const r = decode(bits); if (!r) continue;
    // `turns` clockwise rotations make the word upright, so the true top-left is that many corners back.
    const c = [0, 1, 2, 3].map(i => q[(i - r.turns + 4) % 4]);
    if (!found.has(r.id)) found.set(r.id, []);
    if (!found.get(r.id).some(m => m.corner === r.corner)) found.get(r.id).push({ corner: r.corner, q: c });
  }
  let best = null; for (const [id, m] of found) if (!best || m.length > best.marks.length) best = { id, marks: m };
  if (!best) return null;
  if (best.marks.length >= 2) {
    const src = [], dst = [];
    for (const m of best.marks) { const [x, y] = ORIGIN[m.corner];[[x, y], [x + M, y], [x + M, y + M], [x, y + M]].forEach((p, i) => { src.push(p); dst.push([m.q[i][0] + .5, m.q[i][1] + .5]); }); }
    best.H = homography(src, dst, 900, Math.max(w, h));
    best.err = best.H ? Math.sqrt(src.reduce((s, p, i) => { const u = project(best.H, ...p); return s + (u[0] - dst[i][0]) ** 2 + (u[1] - dst[i][1]) ** 2; }, 0) / src.length) / Math.max(w, h) : 9;
  }
  return best;
}

export function flatten(img, Hm) {
  const o = new ImageData(W, H), { data: d, width: w, height: h } = img;
  for (let y = 0, k = 0; y < H; y++) for (let x = 0; x < W; x++, k += 4) {
    let [u, v] = project(Hm, x + .5, y + .5); u = Math.max(0, Math.min(w - 1.01, u - .5)); v = Math.max(0, Math.min(h - 1.01, v - .5));
    const i = u | 0, j = v | 0, a = u - i, b = v - j, q = (j * w + i) * 4;
    for (let c = 0; c < 3; c++) o.data[k + c] = (d[q + c] * (1 - a) + d[q + 4 + c] * a) * (1 - b) + (d[q + w * 4 + c] * (1 - a) + d[q + w * 4 + 4 + c] * a) * b;
    o.data[k + 3] = 255;
  }
  return o;
}

// Even out shadows so that bare paper becomes pure white.
export function whiten(im) {
  const B = 20, bw = W / B, bh = H / B, P = new Float32Array(bw * bh * 3), d = im.data;
  for (let c = 0; c < 3; c++) for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) {
    const v = []; for (let y = 2; y < B; y += 4) for (let x = 2; x < B; x += 4) v.push(d[((j * B + y) * W + i * B + x) * 4 + c]);
    v.sort((a, b) => a - b); P[(j * bw + i) * 3 + c] = v[v.length * .8 | 0];
  }
  const near = (A, R, max) => { const o = new Float32Array(A.length); for (let c = 0; c < 3; c++) for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) { let s = 0, n = 0; for (let y = Math.max(0, j - R); y <= Math.min(bh - 1, j + R); y++) for (let x = Math.max(0, i - R); x <= Math.min(bw - 1, i + R); x++) { const v = A[(y * bw + x) * 3 + c]; if (max) s = Math.max(s, v); else s += v; n++; } o[(j * bw + i) * 3 + c] = max ? s : s / n; } return o; };
  const L = near(near(P, 4, true), 4, false);
  for (let y = 0, k = 0; y < H; y++) for (let x = 0; x < W; x++, k += 4) {
    const fx = Math.max(0, Math.min(bw - 1.001, x / B - .5)), fy = Math.max(0, Math.min(bh - 1.001, y / B - .5)), i = fx | 0, j = fy | 0, a = fx - i, b = fy - j;
    for (let c = 0; c < 3; c++) { const q = (j * bw + i) * 3 + c, r = q + bw * 3, l = (L[q] * (1 - a) + L[q + 3] * a) * (1 - b) + (L[r] * (1 - a) + L[r + 3] * a) * b; d[k + c] = Math.min(255, d[k + c] / Math.max(40, l) * 255); }
  }
  return im;
}

function spread(m, r) { // square dilation, separable
  const t = new Uint8Array(W * H), o = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) { let last = -99; for (let x = 0; x < W; x++) { if (m[y * W + x]) last = x; if (x - last <= r) t[y * W + x] = 1; } last = 1e9; for (let x = W - 1; x >= 0; x--) { if (m[y * W + x]) last = x; if (last - x <= r) t[y * W + x] = 1; } }
  for (let x = 0; x < W; x++) { let last = -99; for (let y = 0; y < H; y++) { if (t[y * W + x]) last = y; if (y - last <= r) o[y * W + x] = 1; } last = 1e9; for (let y = H - 1; y >= 0; y--) { if (t[y * W + x]) last = y; if (last - y <= r) o[y * W + x] = 1; } }
  return o;
}

export function cutout(im) {
  const d = im.data, N = W * H, ink = new Uint8Array(N), pad = 10, box = M + 12;
  const off = (x, y) => x < pad || y < pad || x >= W - pad || y >= H - pad || ((x < box || x >= W - box) && (y < box || y >= H - box));
  for (let i = 0, k = 0; i < N; i++, k += 4) {
    const r = d[k], g = d[k + 1], b = d[k + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (r * 77 + g * 150 + b * 29) >> 8;
    const px = i % W, py = i / W | 0, frame = Math.min(Math.abs(px - 31), Math.abs(px - 689), Math.abs(py - 31), Math.abs(py - 869)) < 6; // the pale dotted border
    const isInk = l < (frame ? 105 : 178) || mx - mn > (frame ? 60 : 42);
    if (!isInk && mx - mn < 26) d[k] = d[k + 1] = d[k + 2] = 255; // drops the pale printed idea lines
    ink[i] = isInk && !off(i % W, i / W | 0) ? 1 : 0;
  }
  const R = 5, wall = spread(ink, R), out = new Uint8Array(N), st = [];
  for (let i = 0; i < N; i++) { const x = i % W, y = i / W | 0; if (!wall[i] && (!x || !y || x === W - 1 || y === H - 1)) { out[i] = 1; st.push(i); } }
  while (st.length) { const i = st.pop(), x = i % W; if (x && !wall[i - 1] && !out[i - 1]) { out[i - 1] = 1; st.push(i - 1); } if (x < W - 1 && !wall[i + 1] && !out[i + 1]) { out[i + 1] = 1; st.push(i + 1); } if (i >= W && !wall[i - W] && !out[i - W]) { out[i - W] = 1; st.push(i - W); } if (i < N - W && !wall[i + W] && !out[i + W]) { out[i + W] = 1; st.push(i + W); } }
  const back = spread(out, R), fg = new Uint8Array(N); for (let i = 0; i < N; i++) fg[i] = ink[i] || (!back[i] && !off(i % W, i / W | 0)) ? 1 : 0;
  // forget specks
  const seen = new Uint8Array(N); let area = 0;
  for (let s = 0; s < N; s++) if (fg[s] && !seen[s]) { const c = [s]; seen[s] = 1; for (let q = 0; q < c.length; q++) { const i = c[q], x = i % W; for (const [k, ok] of [[i - 1, x], [i + 1, x < W - 1], [i - W, i >= W], [i + W, i < N - W]]) if (ok && fg[k] && !seen[k]) { seen[k] = 1; c.push(k); } } if (c.length < 90) for (const i of c) fg[i] = 0; else area += c.length; }
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let i = 0; i < N; i++) {
    const x = i % W, y = i / W | 0; let a = fg[i];
    if (a) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x && y && x < W - 1 && y < H - 1) a = (fg[i] * 4 + fg[i - 1] + fg[i + 1] + fg[i - W] + fg[i + W]) / 8;
    d[i * 4 + 3] = a * 255;
  }
  return { image: im, area: area / N, box: [x0, y0, x1, y1] };
}
