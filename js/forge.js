'use strict';
/* ============================================================
   PIXEL FORGE — every picture in the game is born here.
   Shapes are described with small 3D primitives, ray-cast one
   ray per pixel in 2:1 isometric, then shaded with hue-shifted
   palettes, textured, shadowed and outlined like hand pixel art.
   ============================================================ */
const TW = 16, TH = 8, ZH = 20, KZ = TW / ZH;
const LX = -.42, LY = .5, LZ = 1;            // sun (cast shadows)
const SL = (() => { const v = [-.36, .56, .75], m = Math.hypot(...v); return v.map(a => a / m); })();

const h2 = (x, y) => { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const iso = (x, y, z = 0) => [(x - y) * TW, (x + y) * TH - z * ZH];

/* ---------- colour ramps (OKLCH, shadows lean plum, lights lean butter) ---------- */
const s2l = c => (c /= 255) <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
const l2s = c => Math.max(0, Math.min(255, Math.round(255 * (c <= .0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - .055))));
function toLch(hex) {
  const n = parseInt(hex.slice(1), 16), r = s2l(n >> 16), g = s2l(n >> 8 & 255), b = s2l(n & 255);
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  const L = .2104542553 * l + .793617785 * m - .0040720468 * s, A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s;
  return [L, Math.hypot(A, B), Math.atan2(B, A) * 180 / Math.PI];
}
function fromLch(L, C, H) {
  L = Math.max(.08, Math.min(.995, L)); const a = C * Math.cos(H * Math.PI / 180), b = C * Math.sin(H * Math.PI / 180);
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  const r = l2s(4.0767416621 * l - 3.3077115913 * m + .2309699292 * s), g = l2s(-1.2684380046 * l + 2.6097574011 * m - .3413193965 * s), B = l2s(-.0041960863 * l - .7034186147 * m + 1.707614701 * s);
  return (255 << 24 | B << 16 | g << 8 | r) >>> 0;
}
const RC = {}, DL = [-.40, -.265, -.165, -.085, 0, .045, .085];
function ramp(hex) {
  if (RC[hex]) return RC[hex];
  const [L, C, H] = toLch(hex), sh = (a, b) => ((b - a + 540) % 360) - 180, out = new Uint32Array(7);
  DL.forEach((t, i) => {
    const k = t < 0 ? -t : t, dk = t < 0;
    const h = H + (dk ? sh(H, 320) * k * .75 : sh(H, 95) * k * 1.6);
    out[i] = fromLch(Math.max(L + t * (dk ? .62 + L * .45 : 1), .13 + i * .02), C * (dk ? 1 + k * .25 : 1 - k * 1.6) + (dk ? k * .05 : 0), h);
  });
  return RC[hex] = out;
}
const css = u => `rgb(${u & 255},${u >> 8 & 255},${u >> 16 & 255})`;

/* ---------- materials & textures: tex(u,v,face,sx,sy) -> shade delta; sets A for an alternate ramp, A=-1 for a hole ---------- */
let A = 0;
function mat(c, tex, o) { const cs = Array.isArray(c) ? c : [c]; return Object.assign({ rs: cs.map(ramp), t: tex || null }, o); }
const mod = (a, n) => ((a % n) + n) % n;
const T = {
  brick: (u, v, f) => { if (f == 2) return 0; const r = v >> 2, a = mod(u + (r & 1) * 4, 8), k = h2((u + (r & 1) * 4) >> 3, r); return (v & 3) == 0 || a == 0 ? (h2(u >> 4, r >> 1) > .35 ? -1 : 0) : k > .86 ? 1 : k < .1 ? -1 : 0; },
  stone: (u, v, f) => { if (f == 2) return 0; const r = Math.floor(v / 7), a = mod(u + (r & 1) * 7, 14); return mod(v, 7) == 0 || a == 0 ? -1 : mod(v, 7) == 6 ? 1 : 0; },
  siding: (u, v, f) => f == 2 ? 0 : mod(v, 5) == 0 ? -1 : 0,
  stucco: (u, v) => { const k = h2(u >> 1, v >> 1); return k > .985 ? 1 : k < .008 ? -1 : 0; },
  vplank: (u, v, f) => f == 2 ? T.wood(u, v, f) : mod(u, 5) == 0 ? -1 : h2(u, v >> 3) > .93 ? -1 : 0,
  wood: (u, v) => { const k = h2(v, u >> 3); return k > .88 ? -1 : k < .06 ? 1 : 0; },
  plank: (u, v) => { const r = Math.floor(v / 6), k = h2(r, 7), e = mod(u + Math.floor(k * 48), 48); return mod(v, 6) == 0 || e == 0 ? -1 : h2(r, Math.floor((u + Math.floor(k * 48)) / 48)) > .62 ? 1 : h2(u >> 3, v) > .94 ? -1 : 0; },
  herring: (u, v) => { const a = Math.floor(u / 8), s = a & 1 ? v + mod(u, 8) : v - mod(u, 8); return mod(s, 8) == 0 || mod(u, 8) == 0 ? -1 : h2(a, Math.floor(s / 8)) > .6 ? 1 : 0; },
  tile: (u, v) => mod(u, 8) == 0 || mod(v, 8) == 0 ? -1 : 0,
  tileL: (u, v) => mod(u, 6) == 0 || mod(v, 6) == 0 ? 1 : 0,
  check: (u, v) => { if ((Math.floor(u / 8) + Math.floor(v / 8)) & 1) A = 1; return 0; },
  shingle: (u, v, f) => { if (f == 2) return 0; const r = Math.floor(v / 4), a = mod(u + (r & 1) * 3, 6); return mod(v, 4) == 0 || (a == 0 && mod(v, 4) < 3) ? -1 : h2(Math.floor((u + (r & 1) * 3) / 6), r) > .78 ? 1 : 0; },
  rooftile: (u, v, f) => { if (f == 2) return 0; const a = mod(u, 4), r = mod(v, 7); return a == 0 ? -1 : r == 0 ? -1 : a == 2 ? 1 : 0; },
  leaf: (u, v, f, sx, sy) => { const k = h2(sx >> 1, sy >> 1), j = h2(sx + 31 >> 2, sy + 9 >> 1); return k > .8 ? 1 : k < .2 ? -1 : j < .16 ? -1 : j > .9 ? 1 : 0; },
  blossom: (u, v, f, sx, sy) => { const k = h2(sx >> 1, sy); if (k > .88) { A = 1; return 1; } return T.leaf(u, v, f, sx, sy); },
  glass: (u, v, f, sx, sy) => { const d = mod(u + v, 17); return d < 3 ? 2 : d == 5 ? 1 : 0; },
  grid: (u, v) => mod(u, 7) == 0 || mod(v, 9) == 0 ? -2 : (mod(u + v, 23) < 3 ? 1 : 0),
  dots: (u, v) => { if ((mod(u, 6) < 2 && mod(v, 6) < 2) || (mod(u + 3, 6) < 2 && mod(v + 3, 6) < 2)) A = 1; return 0; },
  bloom: (u, v, f) => { if (f == 2) return 0; const a = mod(u + (Math.floor(v / 10) & 1) * 6, 12), b = mod(v, 10); if ((a == 5 && (b == 4 || b == 6)) || ((a == 4 || a == 6) && b == 5)) A = 1; else if (a == 5 && b == 5) A = 2; else if (a == 5 && b == 3) { A = 0; return -1; } return 0; },
  plaid: (u, v) => { const a = mod(u, 8) < 3, b = mod(v, 8) < 3; if (a && b) A = 2; else if (a || b) A = 1; return 0; },
  mesh: (u, v) => { if (mod(u, 3) != 0 && v > 1 && mod(v, 40) < 38) A = -1; return 0; },
  concrete: (u, v) => h2(u >> 2, v >> 1) > .95 ? -1 : 0,
  paver: (u, v) => mod(u, 16) == 0 || mod(v, 16) == 0 ? -1 : h2(u >> 4, v >> 4) > .75 ? 1 : 0,
};
const stripe = n => (u, v) => { if (Math.floor(u / n) & 1) A = 1; return 0; };
const hstripe = n => (u, v) => { if (Math.floor(v / n) & 1) A = 1; return 0; };
const books = seed => (u, v, f) => {
  if (f == 2) return 0; const sh = Math.floor(v / 9), y = mod(v, 9); if (y < 1) return 0; let x = 0, i = 0;
  while (x + 2 + (h2(i, sh + seed) * 2 | 0) <= u) { x += 2 + (h2(i, sh + seed) * 2 | 0); i++; }
  const k = h2(i + 50, sh + seed), ht = 5 + (k * 3 | 0); if (y > ht || k > .93) { A = 0; return -2; } A = 1 + (h2(i, seed * 3 + sh) * 5 | 0); return u == x ? 0 : y == ht - 1 ? 1 : -1 + (u - x > 1 ? 1 : 0);
};
const BOOKS = ['#c98a5e', '#f08a80', '#7cc4ae', '#f4c763', '#8fb0e6', '#c3a0dd'];

/* tiny 3x5 / 4x5 letters for shop signs */
const FONT = {}; ('A:75755,B:65656,C:74447,D:65556,E:74647,F:74644,G:74557,H:55755,I:72227,J:11157,K:55655,L:44447,M:57755,N:65555,O:75557,P:75744,Q:75571,R:75655,S:74717,T:72222,U:55557,V:55552,W:55775,X:55255,Y:55222,Z:71247,0:75557,1:26227,2:71747,3:71717,4:55711,5:74717,6:74757,7:71122,8:75757,9:75717,+:02720,&:25257,!:22202, :00000,*:05720,?:71202').split(',').forEach(s => FONT[s[0]] = [...s.slice(2)].map(Number));
const textW = s => s.length * 4 - 1;
function signTex(txt, w, h, k = 1) { const tw = textW(txt) * k, x0 = Math.round((w - tw) / 2), y0 = Math.round((h - 5 * k) / 2); return (u, v, f) => { if (f == 2) return 0; if (u < 1 || v < 1 || u >= w - 1 || v >= h - 1) { A = 2; return 0; } const x = Math.floor((u - x0) / k), y = 4 - Math.floor((v - y0) / k); if (x >= 0 && y >= 0 && y < 5) { const g = FONT[txt[x >> 2]]; if (g && (x & 3) < 3 && g[y] >> (2 - (x & 3)) & 1) A = 1; } return 0; }; }

/* ---------- shapes ---------- */
class Shape {
  constructor(w = 1, d = 1) { this.w = w; this.d = d; this.p = []; this.g = 0; this.ns = 0; }
  add(o) { o.g = o.g ?? ++this.g; if (this.ns) o.ns = 1; this.p.push(o); return this; }
  conv(pl, b, m) { return this.add({ k: 0, pl, b, m, o: [b[0], b[1], b[2]] }); }
  box(x, y, z, w, d, h, m) { return this.conv([[1, 0, 0, x + w], [-1, 0, 0, -x], [0, 1, 0, y + d], [0, -1, 0, -y], [0, 0, 1, z + h], [0, 0, -1, -z]], [x, y, z, x + w, y + d, z + h], m); }
  /* soft box: chamfered vertical + top edges → reads as rounded cushions */
  rb(x, y, z, w, d, h, m, c = .12) {
    const x1 = x + w, y1 = y + d, z1 = z + h, q = Math.SQRT1_2, pl = [[1, 0, 0, x1], [-1, 0, 0, -x], [0, 1, 0, y1], [0, -1, 0, -y], [0, 0, 1, z1], [0, 0, -1, -z]];
    pl.push([q, q, 0, q * (x1 + y1 - c)], [-q, q, 0, q * (y1 - x - c)], [q, -q, 0, q * (x1 - y - c)], [q, 0, q, q * (x1 + z1 - c)], [0, q, q, q * (y1 + z1 - c)], [-q, 0, q, q * (z1 - x - c)], [0, -q, q, q * (z1 - y - c)]);
    return this.conv(pl, [x, y, z, x1, y1, z1], m);
  }
  cyl(x, y, z, r, h, m, r2 = r) { const R = Math.max(r, r2); return this.add({ k: 1, x, y, z, r, h, rb: (r2 - r) / h, m, b: [x - R, y - R, z, x + R, y + R, z + h], o: [x - R, y - R, z] }); }
  hc(ax, x, y, z, r, l, m) { return this.add({ k: ax == 'x' ? 2 : 3, x, y, z, r, l, m, b: ax == 'x' ? [x, y - r, z - r, x + l, y + r, z + r] : [x - r, y, z - r, x + r, y + l, z + r], o: ax == 'x' ? [x, y - r, z - r] : [x - r, y, z - r] }); }
  ell(x, y, z, a, b, c, m) { return this.add({ k: 4, x, y, z, a, b2: b, c, m, b: [x - a, y - b, z - c, x + a, y + b, z + c], o: [x - a, y - b, z - c] }); }
  gable(x, y, z, w, d, h, ax, m) {
    const pl = [[0, 0, -1, -z]]; if (ax == 'x') { const s = h / (d / 2), n = Math.hypot(s, 1), c = y + d / 2; pl.push([1, 0, 0, x + w], [-1, 0, 0, -x], [0, s / n, 1 / n, (z + h + s * c) / n], [0, -s / n, 1 / n, (z + h - s * c) / n]); }
    else { const s = h / (w / 2), n = Math.hypot(s, 1), c = x + w / 2; pl.push([0, 1, 0, y + d], [0, -1, 0, -y], [s / n, 0, 1 / n, (z + h + s * c) / n], [-s / n, 0, 1 / n, (z + h - s * c) / n]); }
    return this.conv(pl, [x, y, z, x + w, y + d, z + h], m);
  }
  hip(x, y, z, w, d, h, m, top = .25) { // truncated pyramid
    const X = w * (1 - top) / 2, s = h / X, Y = d * (1 - top) / 2, t = h / Y, n = Math.hypot(s, 1), k = Math.hypot(t, 1);
    return this.conv([[0, 0, -1, -z], [0, 0, 1, z + h], [s / n, 0, 1 / n, (z + s * (x + w)) / n], [-s / n, 0, 1 / n, (z - s * x) / n], [0, t / k, 1 / k, (z + t * (y + d)) / k], [0, -t / k, 1 / k, (z - t * y) / k]], [x, y, z, x + w, y + d, z + h], m);
  }
  /* sloping slab off a wall: ax 'y' leans out toward +y, 'x' toward +x */
  slope(ax, x, y, z, w, out, drop, th, m) {
    const s = drop / out, n = Math.hypot(s, 1);
    if (ax == 'y') return this.conv([[1, 0, 0, x + w], [-1, 0, 0, -x], [0, 1, 0, y + out], [0, -1, 0, -y], [0, s / n, 1 / n, (z + s * y) / n], [0, -s / n, -1 / n, -(z - th + s * y) / n]], [x, y, z - drop - th, x + w, y + out, z], m);
    return this.conv([[0, 1, 0, y + w], [0, -1, 0, -y], [1, 0, 0, x + out], [-1, 0, 0, -x], [s / n, 0, 1 / n, (z + s * x) / n], [-s / n, 0, -1 / n, -(z - th + s * x) / n]], [x, y, z - drop - th, x + out, y + w, z], m);
  }
  noShadow(f) { const o = this.ns; this.ns = 1; f(this); this.ns = o; return this; }
  merge(s, dx = 0, dy = 0, dz = 0) { for (const p of s.p) { const q = { ...p, g: ++this.g, b: p.b.map((v, i) => v + [dx, dy, dz][i % 3]), o: p.o.map((v, i) => v + [dx, dy, dz][i]) }; if (p.k == 0) q.pl = p.pl.map(a => [a[0], a[1], a[2], a[3] + a[0] * dx + a[1] * dy + a[2] * dz]); else { q.x += dx; q.y += dy; q.z += dz; } this.p.push(q); } return this; }
  rot(k) { let s = this; for (k = mod(k, 4); k > 0; k--) s = s.rot1(); return s; }
  rot1() { // front (+y) turns to face +x
    const W = this.w, s = new Shape(this.d, W); s.g = this.g;
    for (const p of this.p) {
      const q = { ...p }, B = p.b; q.b = [B[1], W - B[3], B[2], B[4], W - B[0], B[5]]; q.o = [q.b[0], q.b[1], q.b[2]];
      if (p.k == 0) q.pl = p.pl.map(a => [a[1], -a[0], a[2], a[3] - a[0] * W]);
      else if (p.k == 2) { q.k = 3; q.x = p.y; q.y = W - p.x - p.l; } else if (p.k == 3) { q.k = 2; q.x = p.y; q.y = W - p.x; }
      else { q.x = p.y; q.y = W - p.x; if (p.k == 4) { q.a = p.b2; q.b2 = p.a; } }
      s.p.push(q);
    } return s;
  }
}

/* ---------- ray vs primitive: fills gA (enter) gB (exit) + normal ---------- */
let gA = 0, gB = 0, nX = 0, nY = 0, nZ = 0;
function isect(p, ox, oy, oz, dx, dy, dz) {
  let a = -1e9, b = 1e9;
  if (p.k == 0) {
    let k = null; for (const q of p.pl) { const nd = q[0] * dx + q[1] * dy + q[2] * dz, no = q[3] - q[0] * ox - q[1] * oy - q[2] * oz; if (nd > 1e-9) { const t = no / nd; if (t < b) { b = t; k = q; } } else if (nd < -1e-9) { const t = no / nd; if (t > a) a = t; } else if (no < 0) return false; }
    if (a >= b) return false; gA = a; gB = b; nX = k[0]; nY = k[1]; nZ = k[2]; return true;
  }
  if (p.k == 4) {
    const X = (ox - p.x) / p.a, Y = (oy - p.y) / p.b2, Z = (oz - p.z) / p.c, U = dx / p.a, V = dy / p.b2, W = dz / p.c, q = U * U + V * V + W * W, h = X * U + Y * V + Z * W, c = X * X + Y * Y + Z * Z - 1, D = h * h - q * c;
    if (D <= 0) return false; const r = Math.sqrt(D); gA = (-h - r) / q; gB = (-h + r) / q; nX = (X + gB * U) / p.a; nY = (Y + gB * V) / p.b2; nZ = (Z + gB * W) / p.c; const m = Math.hypot(nX, nY, nZ); nX /= m; nY /= m; nZ /= m; return true;
  }
  if (p.k == 1) {
    const X = ox - p.x, Y = oy - p.y, R = p.r + p.rb * (oz - p.z), g = p.rb * dz, q = dx * dx + dy * dy - g * g, h = X * dx + Y * dy - R * g, c = X * X + Y * Y - R * R, D = h * h - q * c; if (D <= 0 || q <= 0) return false;
    const r = Math.sqrt(D); a = (-h - r) / q; b = (-h + r) / q; const z1 = (p.z + p.h - oz) / dz, z0 = (p.z - oz) / dz; if (z0 > a) a = z0; let top = false; if (z1 < b) { b = z1; top = true; } if (a >= b) return false; gA = a; gB = b;
    if (top) { nX = nY = 0; nZ = 1; } else { nX = X + b * dx; nY = Y + b * dy; nZ = -p.rb * (R + g * b); const m = Math.hypot(nX, nY, nZ); nX /= m; nY /= m; nZ /= m; } return true;
  }
  const xx = p.k == 2, O = xx ? oy - p.y : ox - p.x, d = xx ? dy : dx, Z = oz - p.z, q = d * d + dz * dz, h = O * d + Z * dz, c = O * O + Z * Z - p.r * p.r, D = h * h - q * c; if (D <= 0) return false;
  const r = Math.sqrt(D); a = (-h - r) / q; b = (-h + r) / q; const L = xx ? ox - p.x : oy - p.y, e = xx ? dx : dy; let t0 = -L / e, t1 = (p.l - L) / e; if (t0 > t1) [t0, t1] = [t1, t0]; if (t0 > a) a = t0; let cap = false; if (t1 < b) { b = t1; cap = true; } if (a >= b) return false; gA = a; gB = b;
  if (cap) { nX = xx ? 1 : 0; nY = xx ? 0 : 1; nZ = 0; } else { const n1 = (O + b * d) / p.r; nX = xx ? 0 : n1; nY = xx ? n1 : 0; nZ = (Z + b * dz) / p.r; } return true;
}

const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - .47);
const WARM = ['#ffd27a', '#ffe7a6', '#ffb866'].map(ramp);
function newCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; }

/* renderG pauses every few thousand pixels, so a sprite can be made a little at a time between frames; render runs it straight through */
function render(shape, o) { const g = renderG(shape, o, 1); for (;;) { const r = g.next(); if (r.done) return r.value; } }
function* renderG(shape, o = {}, all) {
  const PX = all ? 1e12 : 3000; let left = PX;
  const sh = o.rot ? shape.rot(o.rot) : shape, P = sh.p, N = P.length, lit = o.lit ?? .62, SK = o.sk ?? 1;
  let X0 = 1e9, X1 = -1e9, Y0 = 1e9, Y1 = -1e9; const bb = P.map(p => { const b = p.b, r = [Math.floor((b[0] - b[4]) * TW) - 1, Math.floor((b[0] + b[1]) * TH - b[5] * ZH) - 1, Math.ceil((b[3] - b[1]) * TW) + 1, Math.ceil((b[3] + b[4]) * TH - b[2] * ZH) + 1]; X0 = Math.min(X0, r[0]); Y0 = Math.min(Y0, r[1]); X1 = Math.max(X1, r[2]); Y1 = Math.max(Y1, r[3]); return r; });
  X0 -= 2; Y0 -= 2; X1 += 2; Y1 += 2; const W = X1 - X0, H = Y1 - Y0, n = W * H;
  const S = new Float32Array(n).fill(-1e9), I = new Int16Array(n).fill(-1), Sd = new Int8Array(n), Al = new Int8Array(n), Nk = new Int8Array(n), Lit = new Uint8Array(n), Up = new Uint8Array(n);
  for (let i = 0; i < N; i++) {
    const p = P[i], r = bb[i], m = p.m, t = m.t, O = p.o;
    for (let py = r[1]; py < r[3]; py++) { if ((left -= r[2] - r[0]) < 0) { left = PX; yield; } for (let px = r[0]; px < r[2]; px++) {
      const ox = (px + 2 * py + 1.5) / 32, oy = (2 * py - px + .5) / 32; if (!isect(p, ox, oy, 0, 1, 1, KZ)) continue; const j = (py - Y0) * W + px - X0; if (gB <= S[j] + 1e-5) continue;
      const x = ox + gB, y = oy + gB, z = KZ * gB, ax = Math.abs(nX), ay = Math.abs(nY); const flat = p.k == 0 || (p.k == 1 && nZ == 1);
      const f = p.k == 4 ? 3 : nZ > .97 ? 2 : ax > ay ? 0 : 1; let u, v; if (f == 2 || f == 3) { u = Math.floor((x - O[0]) * 16 + .01); v = Math.floor((y - O[1]) * 16 + .01); } else { v = Math.floor((z - O[2]) * 20 + .01); u = Math.floor((f == 0 ? y - O[1] : x - O[0]) * 16 + .01); }
      A = 0; let d = t ? t(u, v, f, px, py) : 0; if (A < 0) continue; const dt = nX * SL[0] + nY * SL[1] + nZ * SL[2]; let s = dt > 0 ? 3 + 2.65 * dt : 3 + 1.1 * dt; s = Math.round(flat ? s : s + BAY[(py & 3) * 4 + (px & 3)] * .5);
      S[j] = gB; I[j] = i; Al[j] = A; Sd[j] = s + d; Nk[j] = flat ? (f == 2 ? 1 : f == 1 ? 2 : 3) : 4; Lit[j] = dt > .02 ? 1 : 0; Up[j] = nZ > .93 ? 2 : nZ > .5 ? 1 : 0;
    } }
  }
  /* cast shadows, with a quick reject in sun-projected space */
  const lx = LX * SK, ly = LY * SK, cast = []; if (o.shadow !== 0) for (const p of P) if (!p.ns && !p.m.ns) { const b = p.b, q = [b[0] - b[5] * lx, b[1] - b[5] * ly, b[3] - b[2] * lx, b[4] - b[2] * ly]; cast.push([p, Math.min(q[0], b[0] - b[2] * lx), Math.min(q[1], b[1] - b[2] * ly), Math.max(q[2], b[3] - b[5] * lx), Math.max(q[3], b[4] - b[5] * ly)]); }
  let lastC = null; const hits = (c, qx, qy, x, y, z, e) => qx > c[1] && qx < c[3] && qy > c[2] && qy < c[4] && isect(c[0], x, y, z, lx, ly, LZ) && gB > e && gB - Math.max(gA, 0) > .01;
  const dark = (x, y, z, e) => { const qx = x - z * lx, qy = y - z * ly; if (lastC && hits(lastC, qx, qy, x, y, z, e)) return true; /* neighbours are usually shaded by the same piece */ for (const c of cast) if (qx > c[1] && qx < c[3] && qy > c[2] && qy < c[4] && isect(c[0], x, y, z, lx, ly, LZ) && gB > e && gB - Math.max(gA, 0) > .01) { lastC = c; return true; } return false; };
  for (let j = 0; j < n; j++) if (I[j] >= 0 && Lit[j]) { if (--left < 0) { left = PX * .4; yield; } const px = j % W + X0, py = (j / W | 0) + Y0, s = S[j] - .004; if (dark((px + 2 * py + 1.5) / 32 + s, (2 * py - px + .5) / 32 + s, KZ * s, .03)) Sd[j]--; }
  /* outline + inner lines + edge highlights */
  const cv = newCanvas(W, H), cx = cv.getContext('2d'), im = cx.createImageData(W, H), D = new Uint32Array(im.data.buffer); let em = null, E = null;
  const Q = new Int8Array(Sd), nb = [-1, 1, -W, W];
  for (let y = 1; y < H - 1; y++) { if ((left -= W) < 0) { left = PX * 2; yield; } for (let x = 1; x < W - 1; x++) {
    const j = y * W + x; if (I[j] < 0) { if (o.outline !== 0) for (const k of nb) if (I[j + k] >= 0 && P[I[j + k]].m.nol !== 1) { const q = P[I[j + k]].m.rs; D[j] = (q[Al[j + k]] || q[0])[0]; break; } continue; }
    const a = P[I[j]]; let e = 0; for (const k of nb) { const i = j + k; if (I[i] < 0 || P[I[i]].g == a.g) continue; const df = S[i] - S[j]; if (df > .16) { e = Math.min(e, -2); } else if (df > .015 && (k == 1 || k == W || k == -1)) e = Math.min(e, -1); }
    if (!e && Nk[j] == 1 && !a.m.soft) { if ((I[j + W] == I[j] && Nk[j + W] != 1) || (I[j + 1] == I[j] && Nk[j + 1] != 1 && Nk[j + 1] != 0) || (I[j - 1] == I[j] && Nk[j - 1] != 1)) e = 1; }
    else if (!e && Nk[j] == 2 && I[j + 1] == I[j] && Nk[j + 1] == 3) e = 1;
    Q[j] += e;
  } }
  yield;
  for (let j = 0; j < n; j++) if (I[j] >= 0) {
    const p = P[I[j]], m = p.m, r = m.rs[Al[j]] || m.rs[0]; let q = Q[j]; D[j] = r[q < 1 ? 1 : q > 6 ? 6 : q];
    if (m.glass || m.glow) { if (!E) { em = newCanvas(W, H); E = em.getContext('2d').createImageData(W, H); E.u = new Uint32Array(E.data.buffer); } if (m.glow) E.u[j] = r[Math.min(6, Math.max(4, q + 1))]; else if (h2(p.g * 7 + (o.seed || 3), 11) < lit) E.u[j] = WARM[h2(p.g, 5) * 3 | 0][Math.max(3, Math.min(6, q + 1))]; }
  }
  cx.putImageData(im, 0, 0); if (E) em.getContext('2d').putImageData(E, 0, 0);
  yield;
  /* where is it solid (1), and where does it glow (2): per pixel for taps, per 8×8 cell for the painter */
  const mask = new Uint8Array(n), cw_ = W + 7 >> 3, cel = new Uint8Array(cw_ * (H + 7 >> 3)); for (let j = 0; j < n; j++) if (D[j]) { mask[j] = 1; cel[(j / W >> 3) * cw_ + (j % W >> 3)] |= E && E.u[j] ? 3 : 1; }
  /* ground shadow */
  let gs = null; if (o.shadow !== 0 && cast.length && !o.noGround) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const k of cast) { const [, x0, y0, x1, y1] = k; a = Math.min(a, (x0 - y1) * TW); c = Math.max(c, (x1 - y0) * TW); b = Math.min(b, (x0 + y0) * TH); d = Math.max(d, (x1 + y1) * TH); }
    a = Math.floor(a) - 1; b = Math.floor(b) - 1; c = Math.ceil(c) + 1; d = Math.ceil(d) + 1; const w = c - a, h = d - b, q = newCanvas(w, h), g = q.getContext('2d'), m = g.createImageData(w, h), u = new Uint32Array(m.data.buffer);
    for (let y = 0; y < h; y++) { if ((left -= w) < 0) { left = PX * .5; yield; } for (let x = 0; x < w; x++) { const px = x + a, py = y + b; if (dark((px + 2 * py + 1.5) / 32, (2 * py - px + .5) / 32, .001, .001)) u[y * w + x] = 0x52603040; } } g.putImageData(m, 0, 0); gs = { cv: q, ox: a, oy: b };
  }
  return { cv, em, gs, ox: X0, oy: Y0, w: W, h: H, fw: sh.w, fd: sh.d, up: Up, mask, cel, cw: cw_ };
}
function hitMask(sp) { if (!sp.mask) { const d = sp.cv.getContext('2d').getImageData(0, 0, sp.w, sp.h).data, m = new Uint8Array(sp.w * sp.h); for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] > 0 ? 1 : 0; sp.mask = m; } return sp.mask; }

/* ---------- 2D sprite from letters, with automatic outline ---------- */
function grid(rows, pal, o = {}) {
  const H = rows.length, W = Math.max(...rows.map(r => r.length)), c = newCanvas(W + 2, H + 2), x = c.getContext('2d'), im = x.createImageData(W + 2, H + 2), u = new Uint32Array(im.data.buffer), w = W + 2;
  rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const p = pal[r[i]]; if (p) u[(j + 1) * w + i + 1] = p; } });
  if (o.ol) { const s = u.slice(); for (let j = 0; j < H + 2; j++) for (let i = 0; i < w; i++) { const k = j * w + i; if (!s[k] && ((i && s[k - 1]) || (i < w - 1 && s[k + 1]) || s[k - w] || s[k + w])) u[k] = o.ol; } }
  x.putImageData(im, 0, 0); return c;
}
const hx = h => { const n = parseInt(h.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; };
