'use strict';
/* STAGE — still scenery is kept on 256-pixel sheets and only redrawn where something changes.
   Each frame lays the sheets down, draws what moves, and puts back the pieces standing in front of it. */
const TSZ = 256, TIL = new Map(), SHV = { st: null, b: null, f: 0, pool: [], ver: 0 };
const dynS = s => s.an || s.site || s.al != null || (s.hs && W.cut.has(s.plot) && W.cut.get(s.plot).o > .01) ? 1 : 0;
const tKey = (a, b) => (a + 512) * 1024 + b + 512;
function stageIdx() { // which sheets does each piece touch
  SHV.st = W.st; SHV.ver++; for (const t of TIL.values()) tDrop(t); TIL.clear(); const B = SHV.b = new Map();
  const put = (k, x0, y0, x1, y1, v) => { for (let b = Math.floor(y0 / TSZ); b * TSZ < y1; b++) for (let a = Math.floor(x0 / TSZ); a * TSZ < x1; a++) { const q = tKey(a, b); let e = B.get(q); if (!e) B.set(q, e = { f: [], s: [], w: [] }); e[k].push(v); } };
  const flat = (c, x, y) => put('f', x, y, x + c.width, y + c.height, [c, x, y]);
  for (const p of W.props) { if (p.k[0] != '#') continue; const k = seaK(p.k).slice(1).replace('*', ''); if (!PTC[k]) continue; const [a, b] = iso(p.x + .35, p.y + .35); flat(petalC(k, p.v % 4), Math.round(a) - 32, Math.round(b) - 14); }
  if (fk() == 'xm') for (const [x, y, r] of snowBits()) flat(drift(r), Math.round(x) - r, Math.round(y) - (r >> 1));
  for (const f of W.fl) flat(f.sp.cv, f.px0, f.py0); for (const s of W.st) if (s.sp.gs) flat(s.sp.gs.cv, s.X + s.sp.gs.ox, s.Y + s.sp.gs.oy);
  W.st.forEach((s, i) => { s.i = i; s.ic = dynS(s) ? 0 : 1; if (s.sp.w) put('s', s.px0, s.py0, s.px1, s.py1, s); });
  /* light on the ground: every lamp, and every lit tree when the town is dressed for the season */
  W.lamp = W.st.filter(s => s.k == 'lamp'); W.lampo = []; for (const s of W.lamp) { put('w', s.X - 46, s.Y - 18, s.X + 46, s.Y + 34, [GLOW, s.X - 46, s.Y - 18, 92, 52, 1]); put('w', s.X - 17, s.Y - 50, s.X + 17, s.Y - 20, [GLOWS, s.X - 17, s.Y - 50, 34, 30, 1, s]); }
  if (fk() == 'xm' || fk() == 'ny') for (const p of W.props) if (p.k[0] == '#' && p.k != '#topi') { const [a, b] = iso(p.x + .35, p.y + .35), X = Math.round(a) - 26, Y = Math.round(b) - 52; put('w', X, Y, X + 52, Y + 46, [GLOWS, X, Y, 52, 46, .59]); }
}
const tNew = () => { const c = SHV.pool.pop() || newCanvas(TSZ, TSZ), x = c.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, TSZ, TSZ); return [c, x]; };
const lampOc = s => { if (s.oc === undefined) { const f = W.st.find(o => o.i > s.i && (o.plot != null || o.k == 'station') && o.sp.w && inside(o, s.X + 8, s.Y - 38)); s.oc = f ? 1 + (f.plot ?? -1) : null; if (s.oc > 0) W.lampo.push(s); } return s.oc; };
const tDrop = t => { for (const k of ['F', 'S', 'L', 'W']) if (t[k] && SHV.pool.length < 24) SHV.pool.push(t[k][0]); };
function tGet(a, b, night) {
  const q = tKey(a, b); let t = TIL.get(q); if (!t) { const e = SHV.b.get(q) || { f: [], s: [], w: [] }; t = { x: a * TSZ, y: b * TSZ, l: e.s, w: e.w, F: null, S: null, L: 0, W: null }; for (const g of W.isl) if (g.i.x < 0 || g.i.y < 0) tLand(t, g); tLand(t, W.gr); for (const g of W.isl) if (!(g.i.x < 0 || g.i.y < 0)) tLand(t, g); if (e.f.length) { t.F ||= tNew(); for (const [c, x, y] of e.f) t.F[1].drawImage(c, x - t.x, y - t.y); } if (e.s.length) { t.S = tNew(); tPaint(t, t.S, 0, t.x, t.y, TSZ, TSZ); } TIL.set(q, t); SHV.made++; }
  if (night && t.L === 0) { t.L = t.l.some(s => s.sp.em) ? tNew() : null; if (t.L) tPaint(t, t.L, 1, t.x, t.y, TSZ, TSZ); if (t.w.length) { t.W = tNew(); const c = t.W[1]; c.globalCompositeOperation = 'lighter'; for (const [g, x, y, w, h, al, s] of t.w) { if (s && lampOc(s) != null) continue; c.globalAlpha = al; c.drawImage(g, x - t.x, y - t.y, w, h); } c.globalAlpha = 1; } SHV.made++; } t.u = SHV.f; return t;
}
const tLand = (t, g) => { const x = -g.ox, y = g.oy, a = Math.max(x, t.x), b = Math.max(y, t.y), w = Math.min(x + g.cv.width, t.x + TSZ) - a, h = Math.min(y + g.cv.height, t.y + TSZ) - b; if (w > 0 && h > 0) { t.F ||= tNew(); t.F[1].drawImage(g.cv, a - x, b - y, w, h, a - t.x, b - t.y, w, h); } };
function tPaint(t, [, c], lit_, x, y, w, h) { // redraw one rectangle of one sheet, back to front
  const part = w < TSZ || h < TSZ; if (part) { c.save(); c.beginPath(); c.rect(x - t.x, y - t.y, w, h); c.clip(); c.clearRect(x - t.x, y - t.y, w, h); } let on = 0;
  for (const s of t.l) { if (!s.ic || s.px1 <= x || s.py1 <= y || s.px0 >= x + w || s.py0 >= y + h) continue; const X = s.px0 - t.x, Y = s.py0 - t.y; if (!lit_) c.drawImage(s.sp.cv, X, Y); else { if (on) { c.globalCompositeOperation = 'destination-out'; c.drawImage(s.sp.cv, X, Y); c.globalCompositeOperation = 'source-over'; } if (s.sp.em) { c.drawImage(s.sp.em, X, Y); on = 1; } } }
  if (part) c.restore();
}
function tDirty(s) { SHV.ver++; const x0 = s.px0, y0 = s.py0, x1 = s.px1, y1 = s.py1; for (let b = Math.floor(y0 / TSZ); b * TSZ < y1; b++) for (let a = Math.floor(x0 / TSZ); a * TSZ < x1; a++) { const t = TIL.get(tKey(a, b)); if (!t) continue; const x = Math.max(x0, t.x), y = Math.max(y0, t.y), w = Math.min(x1, t.x + TSZ) - x, h = Math.min(y1, t.y + TSZ) - y; if (w <= 0 || h <= 0) continue; if (t.S) tPaint(t, t.S, 0, x, y, w, h); if (t.L) tPaint(t, t.L, 1, x, y, w, h); } }
function sheet(k, c, ox, oy, night) { for (let b = Math.floor(oy / TSZ); b * TSZ < oy + ch; b++) for (let a = Math.floor(ox / TSZ); a * TSZ < ox + cw; a++) { const t = tGet(a, b, night), q = t[k]; if (q) c.drawImage(q[0], t.x - ox, t.y - oy); } }
/* the flat things: petals, drifts, plots, shadows */
function sheetF(ox, oy, night) {
  if (SHV.st !== W.st) stageIdx(); SHV.f++; SHV.made = 0; const nt = night > .02; sheet('F', cx, ox, oy, nt);
  if (!SHV.made) out: for (let b = Math.floor(oy / TSZ) - 1; (b - 1) * TSZ < oy + ch; b++) for (let a = Math.floor(ox / TSZ) - 1; (a - 1) * TSZ < ox + cw; a++) { tGet(a, b, nt); if (SHV.made) break out; } // one more sheet each frame, just past the edge of the screen
  const max = Math.max(40, (Math.ceil(cw / TSZ) + 3) * (Math.ceil(ch / TSZ) + 3) * 1.4); if (TIL.size > max) for (const [q, t] of TIL) if (SHV.f - t.u > 60) { tDrop(t); TIL.delete(q); }
}
const cellHit = (s, x0, y0, x1, y1, bit) => { const p = s.sp, C = p.cel; if (!C) return true; const a = Math.max(0, x0 - s.px0) >> 3, b = Math.max(0, y0 - s.py0) >> 3, c = Math.min(p.w, x1 - s.px0) - 1 >> 3, d = Math.min(p.h, y1 - s.py0) - 1 >> 3; for (let j = b; j <= d; j++) for (let i = a, k = j * p.cw + a; i <= c; i++, k++) if (C[k] & bit) return true; return false; };
const cellHit2 = (s, x0, y0, x1, y1) => s.px0 < x1 && s.px1 > x0 && s.py0 < y1 && s.py1 > y0 && cellHit(s, x0, y0, x1, y1, 1);
/* something that never moves, with the pieces in front of it already cut away */
const behind = (q, fr) => { const cut = c => { if (!c) return null; const n = newCanvas(q.sp.w, q.sp.h), x = n.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'destination-out'; for (const s of fr) x.drawImage(s.sp.cv, s.px0 - q.px0, s.py0 - q.py0); return n; }; return { cv: cut(q.sp.cv), em: cut(q.sp.em), w: q.sp.w, h: q.sp.h }; };
function stage_(M_, ox, oy, night) {
  LITK = night; const nt = night > .02, V = [], Q = [], E_ = nt ? M_.filter(q => q.sp.em) : null; let n = 0;
  for (const s of W.st) if (seen_(s, ox, oy) || s.site) { V.push(s); if (dynS(s) === s.ic && (s.hs || n < 6)) { s.ic ^= 1; tDirty(s); n++; } }
  sheet('S', cx, ox, oy, nt); if (nt) sheet('L', lx_, ox, oy, nt);
  for (const s of V) { if (!s.ic) { if (dynS(s) || s.sp.w) Q.push({ s, k: s.i, o: 0 }); } if (s.hs && s.al == null && roofCat(s) && !(W.cut.has(s.plot) && W.cut.get(s.plot).o > .01)) Q.push({ c: s, k: s.i + .25, o: 0 }); }
  for (const q of M_) { if (!seen_(q, ox, oy)) continue;
    if (q.own) { const o = q.own; if (o.v !== SHV.ver) { o.v = SHV.ver; let k = -1; const fr = []; for (let j = W.st.length - 1; j >= 0; j--) { const s = W.st[j]; if (q.px0 >= s.px1 || s.px0 >= q.px1 || q.py0 >= s.py1 || s.py0 >= q.py1) continue; if (q.x0 >= s.x1 - .02 || q.y0 >= s.y1 - .02) { k = s.i + .5; break; } if (s.ic && cellHit(s, q.px0, q.py0, q.px1, q.py1, 1)) fr.push(s); } const g = k + ':' + q.sp.w + ':' + fr.map(s => s.i).join(); if (g !== o.g) { o.g = g; o.k = k; o.fr = fr; o.pic = []; } } Q.push({ q: { ...q, sp: o.pic[q.f] ||= behind(q, o.fr) }, k: o.k, o: q.x0 + q.y0, fr: null, er: 0 }); continue; }
    let k = -1, fr = null, er = 0; for (let j = V.length - 1; j >= 0; j--) { const s = V[j]; if (q.px0 >= s.px1 || s.px0 >= q.px1 || q.py0 >= s.py1 || s.py0 >= q.py1) continue; if (k < 0) { if (q.x0 >= s.x1 - .02 || q.y0 >= s.y1 - .02) k = s.i + .5; else { if (cellHit(s, q.px0, q.py0, q.px1, q.py1, 1)) (fr ||= []).push(s); continue; } if (!nt) break; } if (s.sp.em ? cellHit(s, q.px0, q.py0, q.px1, q.py1, 2) : !s.ic && s.hs) { er = 1; break; } } if (nt && !er) for (const e of E_) if (e !== q && ovl(e, q)) { er = 1; break; } Q.push({ q, k, o: q.x0 + q.y0, fr, er }); }
  Q.sort((a, b) => a.k - b.k || a.o - b.o);
  /* l: 0 leave the light alone, 1 only put this piece's own light back, 2 rub out what was lit behind it first */
  const front = (s, x0, y0, x1, y1, l) => { const x = Math.max(s.px0, x0), y = Math.max(s.py0, y0), w = Math.min(s.px1, x1) - x, h = Math.min(s.py1, y1) - y; if (w <= 0 || h <= 0) return; const a = x - s.px0, b = y - s.py0, X = x - ox, Y = y - oy; cx.drawImage(s.sp.cv, a, b, w, h, X, Y, w, h); if (l) { if (l > 1) { lx_.globalCompositeOperation = 'destination-out'; lx_.drawImage(s.sp.cv, a, b, w, h, X, Y, w, h); lx_.globalCompositeOperation = 'source-over'; } if (s.sp.em && cellHit(s, x, y, x + w, y + h, 2)) lx_.drawImage(s.sp.em, a, b, w, h, X, Y, w, h); } };
  for (const e of Q) {
    if (e.q) { const q = e.q, c = q.sp.cv || q.sp, X = q.px0 - ox, Y = q.py0 - oy; if (q.al != null) cx.globalAlpha = q.al; cx.drawImage(c, X, Y); if (q.al != null) cx.globalAlpha = 1; const l = nt && (e.er || q.sp.em); if (l) { if (e.er) { lx_.globalCompositeOperation = 'destination-out'; lx_.drawImage(c, X, Y); lx_.globalCompositeOperation = 'source-over'; } if (q.sp.em) lx_.drawImage(q.sp.em, X, Y); } if (e.fr) for (let j = e.fr.length - 1; j >= 0; j--) if (e.fr[j].ic) front(e.fr[j], q.px0, q.py0, q.px1, q.py1, l ? (q.sp.em ? 2 : 1) : 0); continue; }
    if (e.c) { const s = e.c, r = roofCat(s), x = s.px0 + r.x - 8, y = s.py0 + r.y - 9; drawRoofCat(s, ox, oy); for (const f of V) if (f.i > s.i && f.ic && cellHit2(f, x, y, x + 18, y + 14)) front(f, x, y, x + 18, y + 14, 0); continue; }
    const s = e.s; let x0 = s.px0, y0 = s.py0, x1 = s.px1, y1 = s.py1; const c = s.hs && W.cut.get(s.plot);
    if (s.an) { const sp = s.an.fr[Math.floor(clock * s.an.fps) % s.an.fr.length]; x0 = s.X + sp.ox; y0 = s.Y + sp.oy; x1 = x0 + sp.w; y1 = y0 + sp.h; D_(sp.cv, sp.em, x0 - ox, y0 - oy, s.al); }
    else if (s.site) { drawSite(s, ox, oy); x0 -= 80; y0 -= 150; x1 += 80; y1 += 30; } else if (c && c.o > .01) { drawCut(s, c, ox, oy); x0 -= 20; x1 += 20; y1 += 20; y0 -= 30 + c.fl.length * 18; }
    else D_(s.sp.cv, s.sp.em, x0 - ox, y0 - oy, s.al);
    x0 = Math.max(x0, ox); y0 = Math.max(y0, oy); x1 = Math.min(x1, ox + cw); y1 = Math.min(y1, oy + ch); const dark = nt ? c || s.sp.em ? 2 : 1 : 0; for (const f of V) if (f.i > s.i && f.ic && cellHit2(f, x0, y0, x1, y1)) front(f, x0, y0, x1, y1, dark);
  }
}

/* ---------- open rooms: one picture per storey, with people walking behind and in front of the furniture ---------- */
function floorPic(c, f, F_, X, Y) {
  const k = fk(), g = k == 'xm' || k == 'ny' ? garlandQ(c, f) : null, id = g ? k + (Math.floor(clock * 1.6) & 1) : '-', K = F_.bk ||= {}; if (K[id]) return K[id];
  const h = F_.shell, A_ = [...F_.fs, ...F_.wl, ...F_.st]; let x0 = X + h.ox, y0 = Y + h.oy, x1 = x0 + h.w, y1 = y0 + h.h; for (const o of A_) { x0 = Math.min(x0, o.px0); y0 = Math.min(y0, o.py0); x1 = Math.max(x1, o.px1); y1 = Math.max(y1, o.py1); }
  const cv = newCanvas(x1 - x0, y1 - y0), x = cv.getContext('2d'); let lt = cv, y = null; const pc = [x]; x.drawImage(h.cv, X + h.ox - x0, Y + h.oy - y0); if (g) { lt = newCanvas(x1 - x0, y1 - y0); y = lt.getContext('2d'); y.drawImage(cv, 0, 0); x.drawImage(g.a, X + g.X0 - x0, Y + g.Y0 - y0); y.globalCompositeOperation = 'destination-out'; y.drawImage(g.a, X + g.X0 - x0, Y + g.Y0 - y0); y.globalCompositeOperation = 'source-over'; y.drawImage(g.e, X + g.X0 - x0, Y + g.Y0 - y0); pc.push(y); }
  for (const o of A_) { const s = o.sp, sh = s.gs && !FURN[o.it.f].flat && !FURN[o.it.f].wall; if (sh) x.drawImage(s.gs.cv, o.X + s.gs.ox - x0, o.Y + s.gs.oy - y0); for (const q of pc) q.drawImage(s.cv, o.px0 - x0, o.py0 - y0); } return K[id] = { cv, lt, x: x0, y: y0 };
}
function floorPeople(F_, M_, ox, oy, nt) {
  const L = F_.st, n = L.length; for (const q of M_) { q.fr = null; q.k = 0; for (let i = n - 1; i >= 0; i--) { const s = L[i]; if (!ovl(s, q)) continue; if (q.x0 >= s.x1 - .02 || q.y0 >= s.y1 - .02) { q.k = i + 1; break; } (q.fr ||= []).push(s); } }
  M_.sort((a, b) => a.k - b.k || a.x0 + a.y0 - b.x0 - b.y0); for (const q of M_) { D_(q.sp, nt ? q.sp : null, q.px0 - ox, q.py0 - oy); if (q.fr) for (let j = q.fr.length - 1; j >= 0; j--) { const s = q.fr[j], x = Math.max(s.px0, q.px0), y = Math.max(s.py0, q.py0), w = Math.min(s.px1, q.px1) - x, h = Math.min(s.py1, q.py1) - y; if (w <= 0 || h <= 0) continue; cx.drawImage(s.sp.cv, x - s.px0, y - s.py0, w, h, x - ox, y - oy, w, h); if (nt) lx_.drawImage(s.sp.cv, x - s.px0, y - s.py0, w, h, x - ox, y - oy, w, h); } }
}

/* ---------- sprites made ahead, a little at a time ---------- */
const PREP = { hot: [], cur: null, idle: 0, town: '' }, STOPR = {};
function* prepG(f) { // runs f; whenever it wants a picture rendered, renders it in slices and runs f again with the answer
  const got = []; for (;;) { let i = 0, need = null; const r0 = render; render = (s, o) => { if (i < got.length) return got[i++]; need = [s, o]; throw STOPR; }; try { f(); return; } catch (e) { if (e !== STOPR) throw e; } finally { render = r0; } got.push(yield* renderG(...need)); }
}
function prepJobs(i) { // everything an open building needs and does not have yet
  const p = TN().plots[i], L = []; if (!enterable(p)) return L; if (!YRD.has(p.type + p.v)) L.push(() => yardParts(p.type, p.v)); const seen = new Set();
  roomsLook(p, W.id + ':' + i).forEach((u, f) => { if (!FLS.has([p.type, f, u.wall, u.floor, p.v].join())) L.push(() => floorShell(p.type, p.v, f, u)); for (const it of u.items) { const k = it.f + '|' + (it.t ?? 0) + '|' + (it.r ?? 0); if (FURN[it.f] && !FSP.has(k) && !seen.has(k)) { seen.add(k); L.push(() => furnSprite(it.f, it.t, it.r)); } } }); return L;
}
function prepOk(q) { if (q.ok) return true; const L = prepJobs(q.i); if (!L.length) return q.ok = true; if (PREP.now !== q.i || !PREP.hot.length) { PREP.now = q.i; PREP.hot = L; } return false; }
function prepNext() { // the next thing worth making: what an opening building waits for, else whatever is nearest
  const P = PREP; if (P.cur) return true; if (!P.hot.length && !(P.cold && P.cold.length)) { if (clock < P.at || drag || FLK.x || FLK.y || !W.P) return false; let b = 760, k = -1; W.P.forEach((p, i) => { if (P.done.has(i) || !enterable(TN().plots[i])) return; const [x, y] = iso(p.x + p.w / 2, p.y + p.d / 2), d = Math.hypot(x - cam.x, (y - cam.y) * 1.4); if (d < b) { b = d; k = i; } }); if (k < 0) { P.at = clock + 1; return false; } P.done.add(k); P.cold = prepJobs(k); }
  const f = P.hot.shift() || P.cold.shift(); if (!f) return false; P.cur = prepG(f); return true;
}
function prepRun(left) { const P = PREP; if (!W || !W.ready || P.town !== W.id) return; P.ran = performance.now(); while (left() > 0 && prepNext()) try { if (P.cur.next().done) P.cur = null; } catch (e) { P.cur = null; if (ERRN++ < 3) console.error('prep', e); } }
function prepTick(gap) { // in the browser's own spare time where it offers that, otherwise in a thin slice after the frame
  const P = PREP, t = performance.now(); if (P.town !== W.id) { P.town = W.id; P.hot = []; P.cold = null; P.done = new Set(); P.at = 0; P.ran = t; } const hot = P.hot.length || (P.cur && P.now != null);
  if (window.requestIdleCallback) { if (!P.wait) { P.wait = 1; requestIdleCallback(d => { P.wait = 0; prepRun(() => d.timeRemaining() - 1.2); }); } if (!hot || t - P.ran < 120) return; }
  const end = t + (hot ? 2 : gap < 20 ? .7 : 0); prepRun(() => end - performance.now());
}
/* a new pose is painted for at most three people a frame; the rest hold their last step for a blink */
let PBUD = 1e9; const per0 = person; person = function (seed, job, dir, f, pose) { const k = seed + job + dir + (pose || ''); const c = SHEETS.get(k + f); if (c) return c; if (PBUD-- <= 0) for (let q = 0; q < 4; q++) { const a = SHEETS.get(k + q); if (a) return a; } return per0(seed, job, dir, f, pose); };
const dTown0 = drawTown; drawTown = function (dt) { PBUD = 3; dTown0(dt); PBUD = 1e9; };
