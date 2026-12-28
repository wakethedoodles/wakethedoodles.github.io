// 49 page ids x 4 corners. 5x5-bit words, any two (in any rotation) differ in at least 6 bits,
// so up to 2 misread cells per square are corrected safely.
const N = 49 * 4;
export const rot = w => { let r = 0; for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) if (w >> (y * 5 + x) & 1) r |= 1 << (x * 5 + (4 - y)); return r >>> 0; }; // clockwise
export const ham = (a, b) => { let v = a ^ b, c = 0; while (v) { v &= v - 1; c++; } return c; };
export const WORDS = (() => {
  let s = 20261227; const rnd = () => (s = Math.imul(s ^ s >>> 15, 2246822507) + 0x9e3779b9 | 0, (s ^ s >>> 13) >>> 0);
  const out = [], all = [];
  while (out.length < N) {
    const w = rnd() & 0x1ffffff, n = ham(w, 0); if (n < 8 || n > 17) continue;
    const r1 = rot(w), r2 = rot(r1), r3 = rot(r2);
    if (ham(w, r1) < 6 || ham(w, r2) < 6 || ham(w, r3) < 6) continue;
    if (all.some(a => ham(a, w) < 6)) continue;
    out.push(w); all.push(w, r1, r2, r3);
  }
  return out;
})();
export const word = (id, corner) => WORDS[(id - 1) * 4 + corner]; // corner: 0 TL, 1 TR, 2 BR, 3 BL
export const decode = w => { let r = w; for (let k = 0; k < 4; k++) { for (let i = 0; i < N; i++) if (ham(WORDS[i], r) <= 2) return { id: (i >> 2) + 1, corner: i & 3, turns: k }; r = rot(r); } return null; };
