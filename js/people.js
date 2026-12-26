'use strict';
/* Chibi people and pets, painted pixel by pixel. Sheet: [dir][frame], dir 0 = front (SE), 1 = back (NE); mirrored for SW / NW. */
const SKIN = ['#fbd9c0', '#f3c4a0', '#dda47c', '#b97b56', '#8d5a42'], HAIR = ['#4a3546', '#6b4632', '#a4623c', '#d99a4e', '#f2cf80', '#c9545a', '#5b6bb0', '#e58fb0', '#7fb8a8', '#d8d2dd'], CLOTH = ['#ff8f7a', '#f6c653', '#7cc4ae', '#7fa8e0', '#b493d6', '#f3a6b8', '#fff4df', '#5f9c93', '#e2705f', '#8fbf6f', '#5a6b9a'], PANTS = ['#5a6b9a', '#6d5a78', '#8a6a52', '#4c4560', '#b89a78', '#7c8f9a'];
const HEADS = { // 14 wide × 12 tall front faces: h/H/d hair, s/S skin, e eye, b blush
  short: ['....hhhhhh....', '..hhHHHHhhhh..', '.hhHHHHhhhhhh.', '.hHHhhhhhhhhh.', '.hhhhhhhhhhhh.', '.hhhhhhshhshh.', '.hhhshsssssss.', '.hSsssesssses.', '.hSsssesssses.', '..Ssbbssssbb..', '...sssssmsss..', '....SSSSSSS...'],
  spiky: ['...h..hh.h....', '..hhhhHHhhhh..', '.hhHHHhhhhhhh.', 'hhHHhhhhhhhhh.', '.hhhhhhhhhhhhh', '.hhhhshhshshh.', '.hhsssssssssh.', '.hSsssesssses.', '.hSsssesssses.', '..Ssbbssssbb..', '...sssssmsss..', '....SSSSSSS...'],
  bangs: ['....hhhhhh....', '..hhHHHHhhhh..', '.hhHHHHHhhhhh.', '.hHHHhhhhhhhh.', '.hhhhhhhhhhhh.', '.hhhhhhhhhhhh.', '.hhhdhhhdhhhh.', '.hhsssesssseh.', '.hhsssesssseh.', '.hhsbbssssbbh.', '..hsssssmsss..', '....SSSSSSS...'],
  part: ['....hhhhhh....', '..hhHHHHhhhh..', '.hhHHHhhhhhhh.', '.hHHhhhhshhhh.', '.hhhhhsssshhh.', '.hhhhsssssshh.', '.hhhssssssshh.', '.hhsssesssseh.', '.hhsssesssseh.', '.hhsbbssssbbh.', '..hsssssmsss..', '....SSSSSSS...'],
  curly: ['...hh.hhh.h...', '.hhHHhHHhhhh..', 'hhHHHhHHhhhhh.', 'hHHhhhhhhhhhhh', 'hhhhhhhhhhhhhh', 'hhhhhshhshshhh', 'hhhsssssssssh.', '.hSsssesssses.', 'hhSsssesssses.', '.hSsbbssssbb..', '...sssssmsss..', '....SSSSSSS...'],
  bald: ['....ssssss....', '..sswwwwssss..', '.ssswwsssssss.', '.ssssssssssss.', '.ssssssssssss.', '.hsssssssssss.', '.hhsddsssddss.', '.hhsssesssses.', '.hhsssesssses.', '..hsbbssssbb..', '...sshhhhhss..', '....SShhhSS...'],
};
const BACKH = ['....hhhhhh....', '..hhHHHHhhhh..', '.hhHHHHHhhhhh.', '.hHHHhhhhhhhh.', '.hhhhhhhhhhhh.', '.hhhhhhhhhhhh.', '.hhhhhhhhhhhh.', '.hhhhhhhhhhhd.', '.hhhhhhhhhhdd.', '..hhhhhhhhdd..', '...ddhhhdds...', '....SSSSSS....'];
const JOBS = { soldier: { n: 'ทหาร', fit: 'uniform', top: ['#7f9a5f'], bot: ['#5f7a4a'], hat: 'beret', inc: 8000 }, builder: { n: 'ช่างก่อสร้าง', fit: 'uniform', top: ['#f79a3c'], bot: ['#5a6b9a'], hat: 'hard', inc: 6500 },
  student: { n: 'นักศึกษา', fit: 'uni', top: ['#fff4df'], bot: ['#4a5688', '#5a4a6a'], bag: 1, inc: 4500 }, office: { n: 'พนักงานออฟฟิศ', fit: 'tie', inc: 8500 }, barista: { n: 'บาริสต้า', fit: 'apron', ap: '#5f9c93', inc: 6200 }, nurse: { n: 'พยาบาล', fit: 'coat', top: ['#9fd9cb'], hat: 'nurse', inc: 8800 }, doctor: { n: 'คุณหมอ', fit: 'coat', top: ['#7fa8e0'], inc: 14000 },
  teacher: { n: 'คุณครู', fit: 'skirt', glass: 1, inc: 7800 }, chef: { n: 'เชฟ', fit: 'apron', ap: '#fff4df', hat: 'chef', inc: 7500 }, police: { n: 'ตำรวจ', fit: 'uniform', top: ['#5a7fc4'], bot: ['#3f4a78'], hat: 'police', inc: 8200 }, fire: { n: 'นักดับเพลิง', fit: 'uniform', top: ['#e2705f'], bot: ['#4c4560'], hat: 'helmet', inc: 8200 }, lawyer: { n: 'ทนายความ', fit: 'tie', top: ['#4f5876'], glass: 1, inc: 13000 },
  music: { n: 'นักดนตรี', fit: 'hoodie', hat: 'phones', inc: 5200 }, coder: { n: 'โปรแกรมเมอร์', fit: 'hoodie', glass: 1, inc: 11000 }, artist: { n: 'นักวาดรูป', fit: 'overall', hat: 'beret', inc: 6000 }, stream: { n: 'สตรีมเมอร์', fit: 'hoodie', hat: 'cat', inc: 9000 }, grand: { n: 'คุณยายใจดี', fit: 'dress', grey: 1, bun: 1, inc: 5000 }, gramp: { n: 'คุณตานักปลูกต้นไม้', fit: 'overall', bald: 1, hat: 'straw', inc: 5000 }, tour: { n: 'นักท่องเที่ยว', fit: 'tee', hat: 'straw', bag: 1, inc: 9000 }, kid: { n: 'น้องนักเรียน', fit: 'uni', top: ['#fff4df'], bot: ['#c9647d', '#4a5688'], bag: 1, inc: 0 }, sales: { n: 'แม่ค้าออนไลน์', fit: 'dress', inc: 7000 },
};
const UNIF = ['police', 'fire', 'nurse', 'doctor', 'soldier', 'builder', 'chef', 'barista'];
function costume(L, c, seed) { // clothes for the season or the day
  const z = seed % 10, soft = ['tee', 'dress', 'hoodie', 'overall', 'tie', 'skirt'].includes(L.fit); if (c == 'cool') { if (L.fit == 'tee') L.fit = 'hoodie'; if (z < 5) L.scarf = CLOTH[(seed * 3) % 9]; if (!L.hat && z > 2 && z < 7) { L.hat = 'beanie'; } }
  if (c == 'ny') { L.hat = z < 5 ? 'party' : z < 7 ? 'crown' : L.hat; if (soft && z % 3 == 0) { L.top = ['#f6c653', '#a784d6', '#ff8fb0', '#6a5aa0'][(seed >> 2) % 4]; L.acc = '#fff1b8'; } } if (c == 'xm') { L.hat = z < 5 ? 'santa' : z < 7 ? 'deer' : z < 8 ? 'elf' : 'beanie'; if (soft) { if (L.fit != 'dress' && L.fit != 'skirt') L.fit = 'hoodie'; L.top = ['#d8362f', '#3f8a5c', '#fff4ea', '#d8362f', '#b0433f'][seed % 5]; L.acc = ['#ffffff', '#ffd166', '#e2402f', '#3f8a5c', '#ffffff'][seed % 5]; } if (seed % 7 < 3) L.scarf = ['#e2402f', '#3f8a5c', '#ffffff'][seed % 3]; } if (c == 'cny' && soft) { L.top = z & 1 ? '#e2503f' : '#f2735f'; L.bot = '#8a3a3a'; L.acc = '#ffd166'; if (z < 3) L.hat = 'cap2'; }
  if (c == 'sk') { if (soft || L.fit == 'uniM' || L.fit == 'uniF') { L.fit = 'tee'; L.floral = 1; L.top = ['#ff8f7a', '#4ab8d8', '#f6c653', '#ff9ac0', '#6fc48a'][seed % 5]; L.bot = PANTS[seed % 6]; } L.hat = z < 4 ? 'goggle' : L.hat; }
  if (c == 'lk') { L.bag = 0; if (L.fem) { L.fit = 'thai'; L.top = ['#ff9ab0', '#8fd0b0', '#c8a8ec', '#ffcf7a', '#8fc4ec'][seed % 5]; L.bot = ['#c98f2a', '#7a4f9a', '#3f8a6a', '#b0433f'][seed % 4]; L.back = 'bun'; L.flower = 1; } else { L.fit = 'thaim'; L.top = '#fff8ec'; L.bot = ['#7a4f9a', '#3f6fa8', '#b0433f', '#3f8a6a'][seed % 4]; L.acc = '#f6c653'; } L.hat = 0; } return L; }
function look(seed, job) {
  const [jb, co] = job.split('~'); if (co) return costume(look(seed, jb), UNIF.includes(jb) ? (co == 'ny' ? 'ny' : co == 'xm' ? 'xm' : '') : co, seed);
  const r = rng(seed * 9973 + 17), pk = a => a[r() * a.length | 0], J = JOBS[job] || {}, fem = J.bald ? 0 : J.bun || ['nurse', 'sales'].includes(job) ? 1 : r() < .5 ? 1 : 0;
  return { fem, skin: pk(SKIN.slice(0, 4)), hair: J.grey ? '#d8d2dd' : J.bald ? '#e6e1ea' : pk(HAIR.slice(0, 9)), head: J.bald ? 'bald' : fem ? pk(['bangs', 'part', 'bangs', 'curly']) : pk(['short', 'spiky', 'curly', 'part']), back: J.bun ? 'bun' : fem ? pk(['long', 'bob', 'pony', 'twin', 'bun', 'long']) : 'none', top: pk(J.top || CLOTH), bot: pk(J.bot || PANTS), fit: J.fit == 'skirt' && !fem ? 'tie' : J.fit == 'uni' ? (fem ? 'uniF' : 'uniM') : J.fit == 'tee' ? pk(['tee', fem ? 'dress' : 'tee', 'hoodie']) : J.fit == 'dress' && !fem ? 'tee' : J.fit || 'tee', ap: J.ap, hat: J.hat, glass: J.glass, bag: J.bag ? pk(CLOTH) : 0, acc: pk(CLOTH) };
}
const OUTL = hx('#4a3048'), EYE = hx('#4a2f45');
function paint(L, back, f, pose) { // -> canvas 20×34, feet at (9,31)
  const W = 20, H = 34, u = new Uint32Array(W * H), P = (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < W && j < H && c) u[j * W + i] = c; };
  const hr = ramp(L.hair), sk = ramp(L.skin), tp = ramp(L.top), bt = ramp(L.bot), ac = ramp(L.acc), wh = ramp('#fff8ec'), sh = ramp('#5b4456');
  const sit = pose == 'sit', swim = pose == 'swim', bob = !sit && (f & 1) ? -1 : 0, X = 2, Y = (sit ? 9 : 6) + bob, B = Y + 12; // head top, body top
  const long = { long: 1, bob: 1, twin: 1 }[L.back];
  const hairBack = () => { if (L.back == 'long') { P(X + 1, Y + 6, 3, back ? 8 : 11, hr[3]); P(X + 10, Y + 6, 3, back ? 8 : 10, hr[3]); P(X + 2, Y + 11, 10, 6, hr[2]); } if (L.back == 'bob') { P(X + 1, Y + 6, 3, 6, hr[3]); P(X + 10, Y + 6, 3, 6, hr[3]); P(X + 2, Y + 10, 10, 2, hr[2]); } if (L.back == 'twin') { for (const x of [X - 1, X + 12]) { P(x, Y + 6, 3, 9, hr[4]); P(x + (x < X ? 0 : 1), Y + 8, 1, 6, hr[5]); P(x, Y + 5, 3, 1, ac[4]); P(x + 1, Y + 15, 1, 1, hr[3]); } } if (L.back == 'pony') { const x = X - 2; P(x, Y + 4, 4, 5, hr[4]); P(x, Y + 9, 3, 4, hr[3]); P(x + 1, Y + 5, 1, 4, hr[5]); P(x + 3, Y + 3, 1, 2, ac[4]); } if (L.back == 'bun') { P(X + 4, Y - 4, 6, 5, hr[4]); P(X + 5, Y - 5, 4, 1, hr[4]); P(X + 5, Y - 4, 2, 2, hr[5]); P(X + 4, Y, 6, 1, ac[4]); } };
  if (!back) hairBack();
  /* legs */
  const fit = L.fit, bare = fit == 'dress' || fit == 'skirt' || fit == 'uniF', lg = bare ? sk : bt, thai = fit == 'thai', LY_ = B + 7;
  if (!swim) {
    if (sit) { P(X + 4, LY_, 7, 2, bare ? tp[3] : bt[4]); P(X + 5, LY_ + 2, 3, 2, lg[4]); P(X + 9, LY_ + 2, 3, 2, lg[3]); P(X + 5, LY_ + 4, 3, 1, sh[4]); P(X + 9, LY_ + 4, 3, 1, sh[4]); }
    else { const g = 31 - LY_, st = [[0, 0, 0, 0], [1, 0, -1, -1], [0, 0, 0, 0], [-1, -1, 1, 0]][f & 3]; const leg = (x, dx, up, c) => { P(x + dx, LY_, 3, g + up - 1, c); P(x + dx, LY_ + g + up - 1, 3, 1, sh[4]); if (bare) P(x + dx, LY_ + g + up - 2, 3, 1, wh[4]); if (fit == 'thaim') P(x + dx, LY_ + 3, 3, g + up - 4, sk[4]); }; leg(X + 4, st[0], st[1], lg[4]); leg(X + 8, st[2], st[3], lg[3]); }
  }
  /* torso */
  const T = (x, y, w, h, r) => { P(x, y, w, h, r[4]); P(x + w - 2, y, 2, h, r[3]); P(x, y, 1, h, r[5]); };
  const sw = sit ? 0 : [0, 1, 0, -1][f & 3], arm = (x, s, r, full) => { P(x, B, 2, full ? 5 : 3, r[s]); P(x + (sw && !sit ? (x < X + 6 ? -sw > 0 ? 0 : 0 : 0) : 0), B + (full ? 5 : 3), 2, full ? 1 : 3, sk[s]); };
  const full = !['tee', 'dress', 'uniF', 'uniM'].includes(fit);
  if (fit == 'coat') { T(X + 3, B, 9, 9, wh); P(X + 6, B, 3, 7, tp[4]); if (!sit) P(X + 3, B + 9, 9, 1, wh[3]); }
  else if (fit == 'dress') { T(X + 4, B, 7, 5, tp); T(X + 3, B + 5, 9, 3, tp); T(X + 2, B + 8, 11, 1, tp); P(X + 4, B + 4, 7, 1, ac[4]); P(X + 6, B, 3, 1, wh[5]); }
  else if (thai) { T(X + 4, B, 7, 5, tp); for (let i = 0; i < 5; i++) P(X + 4 + i, B + i, 2, 1, ramp('#fff1b8')[5]); P(X + 4, B + 5, 7, 1, ramp('#f6c653')[5]); T(X + 3, B + 6, 9, sit ? 3 : 7, bt); if (!sit) { P(X + 3, B + 11, 9, 1, ramp('#f6c653')[4]); P(X + 7, B + 6, 1, 7, bt[2]); } }
  else if (fit == 'skirt' || fit == 'uniF') { T(X + 4, B, 7, 6, tp); T(X + 3, B + 6, 9, 3, bt); if (fit == 'uniF') P(X + 4, B + 5, 7, 1, sh[3]); else P(X + 7, B, 1, 3, ac[4]); }
  else { T(X + 4, B, 7, 7, tp); if (fit == 'tie') { P(X + 6, B, 4, 2, wh[5]); P(X + 7, B, 1, 5, ac[3]); } if (fit == 'hoodie') { P(X + 5, B, 5, 1, tp[2]); P(X + 5, B + 4, 5, 2, tp[3]); P(X + 6, B + 1, 1, 2, wh[5]); P(X + 8, B + 1, 1, 2, wh[5]); } if (fit == 'uniM' || fit == 'uniform') P(X + 4, B + 6, 7, 1, sh[3]); if (fit == 'uniform') { P(X + 5, B + 1, 2, 2, ramp('#f6c653')[5]); P(X + 7, B, 1, 4, sh[4]); } if (fit == 'overall') { P(X + 5, B + 3, 5, 5, bt[4]); P(X + 5, B, 1, 3, bt[3]); P(X + 9, B, 1, 3, bt[3]); } if (fit == 'tee' && !L.floral) P(X + 5, B + 2, 5, 1, ac[4]); if (L.floral) for (const [i, j, c] of [[4, 1, 0], [7, 0, 1], [9, 2, 0], [5, 4, 1], [8, 5, 0], [10, 5, 1], [6, 2, 2]]) P(X + i, B + j, 1, 1, ramp(['#ffffff', '#fff0a0', '#5fb98f'][c])[5]); if (fit == 'thaim') { P(X + 4, B + 6, 7, 1, ac[4]); P(X + 7, B, 1, 5, wh[3]); P(X + 4, B + 7, 7, 2, bt[4]); } }
  if (fit == 'apron') { const a = ramp(L.ap || '#5f9c93'); P(X + 5, B + 1, 5, 2, a[4]); P(X + 4, B + 3, 7, 5, a[4]); P(X + 9, B + 3, 2, 5, a[3]); P(X + 6, B + 5, 3, 2, a[5]); if (back) P(X + 4, B + 3, 7, 5, bt[4]); }
  const ar = fit == 'coat' ? wh : tp; arm(X + 2, 4, ar, full); arm(X + 11, 3, ar, full);
  if (!sit && (f & 1)) { const d = f == 1 ? 1 : -1; P(d > 0 ? X + 13 : X + 1, B + 3, 1, 3, d > 0 ? sk[3] : sk[4]); }
  if (L.bag) { const g = ramp(L.bag); if (back) { P(X + 4, B, 7, 7, g[4]); P(X + 5, B + 3, 5, 3, g[3]); P(X + 5, B + 1, 5, 1, g[5]); } else { P(X + 4, B, 1, 5, g[3]); P(X + 10, B, 1, 5, g[2]); } }
  /* head */
  const rows = back ? BACKH : HEADS[L.head], map = { h: hr[4], H: hr[5], d: hr[3], s: sk[4], S: sk[3], e: EYE, w: sk[6], b: ramp('#f79a8f')[4], m: sk[2] };
  if (back && L.head == 'bald') { rows.forEach((r, j) => { for (let i = 0; i < 14; i++) if (r[i] != '.') P(X + i, Y + j, 1, 1, j > 5 ? hr[4] : sk[j < 3 && i < 7 ? 5 : 4]); }); } else rows.forEach((r, j) => { for (let i = 0; i < 14; i++) if (map[r[i]]) P(X + i, Y + j, 1, 1, map[r[i]]); });
  if (back) { hairBack(); if (L.back == 'long') { P(X + 2, Y + 9, 10, 6, hr[3]); P(X + 3, Y + 9, 2, 6, hr[4]); P(X + 6, Y + 10, 1, 5, hr[4]); P(X + 9, Y + 11, 1, 4, hr[2]); P(X + 3, Y + 15, 8, 1, hr[3]); } if (L.back == 'bob') P(X + 1, Y + 7, 12, 5, hr[3]); }
  if (!back && pose == 'blink') { P(X + 6, Y + 7, 1, 1, sk[4]); P(X + 11, Y + 7, 1, 1, sk[4]); }
  if (L.glass && !back) { const g = hx('#5b4a63'); P(X + 5, Y + 6, 3, 1, g); P(X + 5, Y + 9, 3, 1, g); P(X + 4, Y + 7, 1, 2, g); P(X + 8, Y + 7, 2, 1, g); P(X + 10, Y + 6, 3, 1, g); P(X + 10, Y + 9, 3, 1, g); P(X + 8, Y + 8, 1, 1, g); }
  const hat = (c, bands) => { const r = ramp(c); for (const [x, y, w, h, i, k] of bands) P(X + x, Y + y, w, h, (k ? ramp(k) : r)[i]); };
  if (L.hat == 'police') hat('#4a63b0', [[2, -1, 10, 3, 4], [1, 1, 12, 2, 5], [3, -1, 4, 1, 5], [1, 3, 12, 1, 2], [6, 1, 2, 2, 5, '#f6c653'], ...(back ? [] : [[4, 4, 9, 1, 1]])]);
  if (L.hat == 'helmet') hat('#e2605a', [[3, -2, 8, 2, 5], [2, 0, 10, 3, 4], [0, 3, 14, 2, 3], [6, -1, 2, 4, 5, '#f6c653']]);
  if (L.hat == 'hard') hat('#f9cf4a', [[3, -2, 8, 2, 5], [2, 0, 10, 3, 4], [0, 3, 14, 1, 3], [6, -2, 2, 5, 6]]);
  if (pose == 'work') { const g = ramp('#b9b4bd'), wd = ramp('#a8745a'); if (f & 1) { P(X + 13, B + 1, 3, 2, sk[4]); P(X + 15, B - 1, 1, 5, wd[4]); P(X + 14, B + 4, 4, 2, g[4]); P(X + 14, B + 4, 4, 1, g[5]); } else { P(X + 12, B - 2, 2, 3, sk[4]); P(X + 13, B - 7, 1, 6, wd[4]); P(X + 11, B - 9, 5, 3, g[4]); P(X + 11, B - 9, 5, 1, g[6]); } }
  if (L.scarf) { const g = ramp(L.scarf); P(X + 3, B - 1, 9, 2, g[4]); P(X + 3, B - 1, 9, 1, g[5]); P(X + 4, B + 1, 2, 4, g[4]); P(X + 4, B + 4, 2, 1, g[2]); }
  if (L.flower && !back) { P(X + 11, Y + 3, 2, 2, ramp('#ff8fb0')[5]); P(X + 12, Y + 3, 1, 1, ramp('#ffd166')[5]); }
  if (L.hat == 'beanie') hat(L.acc, [[3, -1, 8, 3, 4], [2, 1, 10, 2, 4], [3, -1, 3, 1, 6], [1, 3, 12, 2, 5], [6, -3, 2, 2, 6]]);
  if (L.hat == 'santa') hat('#d8362f', [[2, 0, 10, 3, 4], [3, -2, 8, 2, 4], [5, -4, 6, 2, 4], [8, -5, 4, 1, 4], [3, -2, 3, 2, 5], [11, -4, 2, 4, 3], [1, 2, 12, 2, 6, '#ffffff'], [1, 3, 12, 1, 5, '#e8eef4'], [11, 0, 3, 3, 6, '#ffffff']]);
  if (L.hat == 'elf') hat('#3f8a5c', [[2, 0, 10, 3, 4], [4, -2, 7, 2, 4], [6, -4, 4, 2, 4], [7, -6, 2, 2, 5], [1, 2, 12, 2, 4, '#e2402f'], [7, -7, 2, 1, 6, '#ffd166']]);
  if (L.hat == 'deer') hat('#8a5a3a', [[2, 2, 10, 1, 3], [3, -3, 1, 5, 4], [1, -3, 2, 1, 4], [4, -1, 2, 1, 5], [10, -3, 1, 5, 4], [11, -3, 2, 1, 4], [8, -1, 2, 1, 5]]);
  if (L.hat == 'crown') hat('#f6c653', [[2, 1, 10, 2, 4], [2, -1, 2, 2, 5], [6, -2, 2, 3, 5], [10, -1, 2, 2, 4], [6, 1, 2, 1, 4, '#ff8fb0'], [3, 1, 1, 1, 5, '#8fd8f0'], [10, 1, 1, 1, 5, '#8fd8f0']]);
  if (L.hat == 'party') hat(L.acc, [[6, -5, 2, 2, 5], [5, -3, 4, 2, 4], [4, -1, 6, 2, 4], [5, -2, 4, 1, 5, '#fff4df'], [6, -6, 2, 1, 5, '#ffd166'], [4, 1, 6, 1, 3]]);
  if (L.hat == 'cap2') hat('#8a2f3a', [[3, -1, 8, 3, 4], [2, 1, 10, 2, 4], [6, -2, 2, 1, 5, '#ffd166'], [2, 3, 10, 1, 3, '#f6c653']]);
  if (L.hat == 'goggle') hat('#4aa6d8', [[1, 4, 12, 1, 3], [3, 3, 4, 3, 5], [8, 3, 4, 3, 5], [4, 4, 1, 1, 6], [9, 4, 1, 1, 6]]);
  /* things in hand: a, b = the two arm frames */
  const HX = X + 13, up2 = f & 1; const hand = (x, y) => P(x, y, 2, 2, sk[4]);
  if (pose == 'eat') { const g = ramp('#fff4df'), b = ramp('#e2605a'); hand(X + 11, B + (up2 ? 0 : 1)); P(X + 11, B + (up2 ? -3 : -1), 5, 3, b[4]); P(X + 11, B + (up2 ? -4 : -2), 5, 1, g[6]); P(X + 12, B + (up2 ? -5 : -3), 3, 1, ramp('#ffd166')[4]); if (up2) P(X + 9, B - 2, 2, 1, sk[2]); }
  if (pose == 'spark') { hand(X + 11, B - 3); P(X + 12, B - 2, 2, 4, tp[3]); P(X + 12, B - 7, 1, 4, ramp('#8a86a0')[4]); const g = ramp('#ffd166'), q = up2 ? 1 : 0; P(X + 12, B - 9, 1, 3, 0xffffffff >>> 0); P(X + 11, B - 8, 3, 1, 0xffffffff >>> 0); for (const [a, b] of up2 ? [[10, -10], [14, -10], [10, -6], [14, -6], [12, -11]] : [[9, -8], [15, -8], [12, -11], [11, -5], [14, -11]]) P(X + a, B + b, 1, 1, g[5]); }
  if (pose == 'gift') { const g = ramp(['#e2402f', '#5fb98f', '#6f9fe0', '#f6c653'][(L.fem ? 1 : 0) + (L.hat == 'santa' ? 2 : 0)]), w = ramp('#ffffff'), y = up2 ? 1 : 0; P(X + 3, B + 2 - y, 9, 7, g[4]); P(X + 10, B + 2 - y, 2, 7, g[3]); P(X + 3, B + 2 - y, 9, 1, g[6]); P(X + 7, B + 2 - y, 1, 7, w[5]); P(X + 3, B + 5 - y, 9, 1, w[5]); P(X + 5, B + 1 - y, 2, 1, w[5]); P(X + 8, B + 1 - y, 2, 1, w[5]); hand(X + 2, B + 5 - y); hand(X + 11, B + 5 - y); }
  if (pose == 'phone') { const g = ramp('#4a4560'); hand(X + 11, B - 1); hand(X + 3, B); P(X + 10, B - 4, 4, 6, g[3]); P(X + 11, B - 3, 2, 4, ramp('#8fe0ff')[up2 ? 6 : 4]); }
  if (pose == 'dance') { for (const [x, y] of up2 ? [[X, B - 5], [X + 12, B - 1]] : [[X, B - 1], [X + 12, B - 5]]) { P(x + (x > X ? -1 : 1), y + 2, 2, B - y + 1, tp[x > X ? 3 : 4]); hand(x, y); } }
  if (pose == 'sing') { const g = ramp('#4a4560'); hand(X + 10, B); P(X + 10, B - 3, 2, 3, g[4]); P(X + 9, B - 5, 3, 3, ramp('#c9c4cf')[up2 ? 6 : 4]); if (!back) P(X + 8, Y + 10, 2, up2 ? 2 : 1, ramp('#a8434a')[3]); hand(X + (up2 ? 0 : 1), B + (up2 ? -2 : 1)); }
  if (pose == 'gun') { const g = ramp('#ff8a3f'), b = ramp('#4ab8d8'); hand(X + 12, B + 1); P(X + 12, B - 1, 6, 2, g[4]); P(X + 12, B - 1, 6, 1, g[6]); P(X + 12, B + 1, 2, 2, g[3]); P(X + 13, B - 3, 3, 2, b[5]); }
  if (pose == 'bag') { const g = ramp(CLOTH[(L.top.charCodeAt(2) + L.hair.charCodeAt(3)) % 7]), y = B + 6 + (up2 ? 1 : 0); P(HX, y - 1, 3, 1, wh[4]); P(HX - 1, y, 5, 5, g[4]); P(HX - 1, y, 1, 5, g[5]); P(HX + 1, y + 2, 1, 1, wh[5]); }
  if (pose == 'yawn' && !back) { P(X + 6, Y + 7, 1, 2, sk[3]); P(X + 11, Y + 7, 1, 2, sk[3]); P(X + 8, Y + 10, 2, up2 ? 2 : 1, ramp('#a8434a')[3]); hand(X + 10, Y + 9); }
  if (L.hat == 'chef') hat('#fff8ec', [[3, -5, 8, 5, 4], [2, -4, 10, 3, 5], [3, 0, 8, 3, 3], [5, -4, 1, 3, 3], [8, -4, 1, 3, 3]]);
  if (L.hat == 'straw') hat('#f0cf86', [[4, -2, 6, 3, 5], [3, 0, 8, 3, 4], [3, 2, 8, 1, 4, '#e2705f'], [-1, 3, 16, 2, 4], [0, 4, 14, 1, 3]]);
  if (L.hat == 'nurse') hat('#fff8ec', [[4, -1, 7, 3, 5], [7, -1, 1, 3, 4, '#ec5f5f'], [6, 0, 3, 1, 4, '#ec5f5f']]);
  if (L.hat == 'beret') hat(L.acc, [[2, -1, 9, 3, 4], [1, 0, 11, 2, 4], [3, -1, 4, 1, 5], [6, -2, 1, 1, 3]]);
  if (L.hat == 'phones') hat('#5b4a63', [[2, -1, 10, 1, 4], [0, 5, 2, 4, 5, '#ff8f7a'], [12, 5, 2, 4, 4, '#ff8f7a'], [1, 0, 1, 5, 3], [12, 0, 1, 5, 3]]);
  if (L.hat == 'cat') hat(L.top, [[1, -3, 3, 4, 4], [10, -3, 3, 4, 4], [2, -2, 1, 2, 5, '#f3a6b8'], [11, -2, 1, 2, 5, '#f3a6b8'], [2, -1, 10, 3, 4], [1, 1, 12, 2, 4], [3, -1, 4, 1, 5], [0, 3, 2, 7, 4], [12, 3, 2, 7, 3]]);
  if (swim) { const r = ramp('#ff8fa8'), w = wh; for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { const e = (j == 0 || j == 3) && (i < 2 || i > 13); if (!e) P(1 + i, B + 4 + j, 1, 1, (i >> 2) & 1 ? r[j > 2 ? 3 : 4] : w[j > 2 ? 3 : 5]); } }
  /* outline */
  const s = u.slice(); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i; if (!s[k] && ((i && s[k - 1]) || (i < W - 1 && s[k + 1]) || s[k - W] || s[k + W])) u[k] = OUTL; }
  const c = newCanvas(W, H), x = c.getContext('2d'), im = x.createImageData(W, H); new Uint32Array(im.data.buffer).set(u); x.putImageData(im, 0, 0); return c;
}
const flip = c => { const q = newCanvas(c.width, c.height), x = q.getContext('2d'); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(c, 0, 0); return q; };
const SHEETS = new Map();
/* dir: 0 SE, 1 SW, 2 NE, 3 NW */
function person(seed, job, dir, f, pose) {
  const k = seed + job + dir + (pose || '') + f; let c = SHEETS.get(k); if (c) return c; const L = look(seed, job); c = paint(L, dir > 1, f, pose); if (dir & 1) c = flip(c); SHEETS.set(k, c); return c;
}
/* pets */
const PETR = {
  cat: [['..........a.a', '.a........aaa', 'a........aeae', 'a........aaaa', 'a.aaaaaaaaan.', '.aaAAAaaaaa..', '..aaaaaaaaw..', '..a.aw..aa.w.', '..w..w..w..w.'], ['..........a.a', 'a.........aaa', 'a........aeae', '.a.......aaaa', '.aaaaaaaaaan.', '.aaAAAaaaaa..', '..aaaaaaaaw..', '...aaw..aw...', '...w.w..ww...']],
  dog: [['.........dd..', 'a.......daaa.', 'a.......daeae', '.aaaaaaaaaaan', '.aAAAAaaaaww.', '.aaaaaaaaaw..', '.aaaaaaaaa...', '.a.aw..aa.w..', '.w..w..w..w..'], ['a........dd..', 'a.......daaa.', '.a......daeae', '.aaaaaaaaaaan', '.aAAAAaaaaww.', '.aaaaaaaaaw..', '.aaaaaaaaa...', '..aaw..aw....', '..w.w..ww....']]
};
const PETC = [['#f2a65a', '#fbd9a0'], ['#6b5a70', '#8d7a92'], ['#fff4e2', '#ffffff'], ['#c98a5e', '#e6b48a'], ['#a9a2b5', '#cfc9d8']];
function pet(kind, v, dir, f) { const k = 'pet' + kind + v + dir + f; let c = SHEETS.get(k); if (c) return c; const [a, b] = PETC[v % 5]; c = grid(PETR[kind][f & 1], { a: ramp(a)[4], A: ramp(a)[5], d: ramp(a)[2], e: EYE, n: ramp('#f58a9b')[4], w: ramp(b)[6] }, { ol: OUTL }); if (dir & 1) c = flip(c); SHEETS.set(k, c); return c; }
const NAMES = 'มะลิ,ต้นกล้า,ข้าวหอม,ปุยฝ้าย,ภูผา,น้ำขิง,ใบเตย,ตะวัน,พริกแกง,ขนุน,ฟ้าใส,กันตา,มะปราง,เต้าหู้,ลูกหว้า,ธาม,ชาเย็น,บัวลอย,พายุ,แพรว,ปั้นหยา,ทะเล,อุ่นใจ,นที,ไข่มุก,คิน,ส้มฉุน,จอมทัพ,ลำดวน,โฟกัส,มายด์,เมฆา,ชมพู่,กล้าหาญ,ใยไหม,ปลาทู,วุ้นเส้น,สายน้ำ,มะนาว,แทนคุณ'.split(',');
