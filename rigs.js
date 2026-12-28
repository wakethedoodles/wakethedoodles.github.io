// How each kind of doodle moves. deform() bends the paper; motion() moves the whole doodle.
const sm = (v, a, b) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
const S = Math.sin, T = Math.PI * 2;

export const RIGS = {
  dance: {
    deform(x, y, t, e, L) {
      const w = S(t * T * 1.1), side = x < L.cx ? -1 : 1, d = Math.abs(x - L.cx) - L.hw;
      const k = sm(d, 0, 90) * sm(y, L.sh - 130, L.sh - 30) * (1 - sm(y, L.hip + 30, L.hip + 110)) * e;
      if (k > 0) { const a = -side * (.45 + .55 * S(t * T * 1.1 + (side > 0 ? 1.2 : 0))) * k, ox = L.cx + side * L.hw, dx = x - ox, dy = y - L.sh; x = ox + dx * Math.cos(a) - dy * S(a); y = L.sh + dx * S(a) + dy * Math.cos(a); }
      const leg = sm(y, L.hip, L.hip + 90) * e, r = sm(x, L.cx - 25, L.cx + 25);
      y -= leg * 38 * (Math.max(0, w) * (1 - r) + Math.max(0, -w) * r);
      x += w * 26 * e * (1 - sm(y, L.sh - 200, L.hip + 60));
      return [x, y];
    }, motion: (t, e) => ({ dy: -Math.abs(S(t * T * 1.1)) * 16 * e, rot: S(t * T * 1.1) * .05 * e }) },
  swim: {
    deform(x, y, t, e, L) { const u = Math.max(0, (x - L.head) / (L.tail - L.head)); return [x + S(t * 6 - u * 4) * 10 * u * e, y + S(t * 6 - u * 4) * (6 + 44 * u * u) * e]; },
    motion: (t, e) => ({ dx: S(t * .8) * 60 * e, dy: S(t * 1.3) * 26 * e, rot: S(t * 1.3 + 1) * .06 * e }) },
  fly: {
    deform(x, y, t, e, L) { const s = x < L.cx ? -1 : 1, d = Math.max(0, Math.abs(x - L.cx) - L.bw), f = (.5 + .5 * S(t * 10)) * e; return [x - s * d * .5 * f, y - d * .42 * (f - .35 * e)]; },
    motion: (t, e) => ({ dx: S(t * .9) * 50 * e, dy: (S(t * 1.8) * 40 + S(t * 10) * 9) * e, rot: S(t * .9) * .08 * e }) },
  roll: {
    deform(x, y, t, e, L) { const wy = L.wheels[0][1], k = 1 - sm(y, wy - 90, wy - 10); return [x + S(t * 5) * 4 * k * e, y + (S(t * 17) * 3 + S(t * 5) * 4) * k * e]; },
    motion: (t, e) => ({ dx: S(t * 1.1) * 80 * e, dy: -(Math.max(0, S(t * 2.7)) ** 6) * 30 * e, rot: S(t * 2.7) * .025 * e, spin: S(t * 1.1) * 80 * e / 60 }) },
  blast: {
    deform(x, y, t, e, L) { const k = (L.nozzle[1] - y) / 600; return [x + S(t * 38 + y * .04) * 2.2 * e + S(t * 2) * 14 * k * e, y - k * 14 * S(t * 7) * e]; },
    motion: (t, e) => ({ dy: S(t * 1.5) * 60 * e - 20 * e, dx: S(t * .9) * 30 * e, rot: S(t * 1.2) * .1 * e, flame: e }) },
  sway: {
    deform(x, y, t, e, L) { const u = Math.max(0, Math.min(1.2, (L.base - y) / (L.base - L.top))), w = S(t * 2.6), k = u * u; return [x + (w * 66 * k + S(t * 5.2 + u * 5) * 9 * u) * e, y + Math.abs(w) * 12 * k * e - Math.max(0, S(t * 5.2)) * 14 * u * e]; },
    motion: () => ({}) },
  hop: {
    deform(x, y, t, e, L) { const p = (t * 1.15) % 1, q = p < .24 ? S(p / .24 * Math.PI) : p < .62 ? -.45 * S((p - .24) / .38 * Math.PI) : p < .8 ? .6 * S((p - .62) / .18 * Math.PI) : 0, s = 1 - .2 * q * e; return [L.cx + (x - L.cx) * (1 + .16 * q * e), L.ground + (y - L.ground) * s]; },
    motion: (t, e) => { const p = (t * 1.15) % 1, a = p > .24 && p < .62 ? S((p - .24) / .38 * Math.PI) : 0; return { dy: -a * 130 * e, dx: S(t * .7) * 40 * e }; } },
  slither: {
    deform(x, y, t, e, L) { const u = (x - L.head) / (L.tail - L.head); return [x + S(t * 5 - u * 7 + 1.5) * 9 * e, y + S(t * 5 - u * 7) * (10 + 26 * Math.max(0, u)) * e]; },
    motion: (t, e) => ({ dx: S(t * .9) * 55 * e, dy: S(t * 1.4) * 10 * e }) },
};
export const FREE_RIGS = [['dance', 'Dance'], ['hop', 'Hop'], ['fly', 'Fly'], ['swim', 'Swim'], ['sway', 'Sway']];

const PAD = 130, VW = 720 + PAD * 2, VH = 900 + PAD * 2, NX = 36, NY = 45;
export class Puppeteer { // bends a cut-out drawing with a WebGL mesh
  constructor() {
    const c = this.canvas = document.createElement('canvas'); c.width = VW; c.height = VH;
    const gl = this.gl = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true }); if (!gl) return;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, `attribute vec2 p,u;varying vec2 v;void main(){v=u;gl_Position=vec4((p.x+${PAD}.)/${VW}.*2.-1.,1.-(p.y+${PAD}.)/${VH}.*2.,0,1);}`));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec2 v;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,v);}'));
    gl.linkProgram(p); gl.useProgram(p);
    const uv = [], ix = [];
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) uv.push(i / NX, j / NY);
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
    this.n = ix.length; this.pos = new Float32Array((NX + 1) * (NY + 1) * 2);
    const buf = (name, data, use) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, use); const l = gl.getAttribLocation(p, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); return b; };
    buf('u', new Float32Array(uv), gl.STATIC_DRAW); this.pb = buf('p', this.pos, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.viewport(0, 0, VW, VH); gl.clearColor(0, 0, 0, 0);
  }
  texture(src) {
    const gl = this.gl; if (!gl) return null; const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  }
  free(t) { this.gl && t && this.gl.deleteTexture(t); }
  // Draws one doodle into ctx, whose origin is the doodle's own (0,0)-(720,900) page space.
  draw(ctx, pup, t, e) {
    const { rig, L } = pup.d, f = RIGS[rig].deform, gl = this.gl;
    if (!gl) { ctx.drawImage(pup.src, 0, 0); return; }
    for (let j = 0, k = 0; j <= NY; j++) for (let i = 0; i <= NX; i++, k += 2) { const q = f(i / NX * 720, j / NY * 900, t, e, L); this.pos[k] = q[0]; this.pos[k + 1] = q[1]; }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.pb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.pos); gl.bindTexture(gl.TEXTURE_2D, pup.tex);
    gl.clear(gl.COLOR_BUFFER_BIT); gl.drawElements(gl.TRIANGLES, this.n, gl.UNSIGNED_SHORT, 0);
    ctx.drawImage(this.canvas, -PAD, -PAD);
  }
}
