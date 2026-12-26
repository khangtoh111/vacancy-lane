'use strict';
/* APP — the game as something you keep: an icon on the home screen, playing with no signal, new versions, and a save that is never lost.
   On an iPhone a game shown inside another site's frame has its storage wiped when the browser closes, so there the player is handed the save as a code. */
const VLVER = '0.12.1', VLAPP = !!window.VL_APP, UAS = navigator.userAgent, IOSD = /iPhone|iPad|iPod/.test(UAS) || (/Macintosh/.test(UAS) && navigator.maxTouchPoints > 1), INCHAT = /\bLine\/|FBAN|FBAV|Instagram|MicroMessenger/i.test(UAS);
const FRAMED = (() => { try { return self !== top; } catch (e) { return true; } })(), STND = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const KEEP = window.VL_KEEP ?? (FRAMED && (IOSD || (/Safari\//.test(UAS) && !/Chrom|Android|Edg/.test(UAS)))), PLAYURL = window.VL_URL || '';
/* ---------- the save code: squeezed when the browser can, plain when it cannot ---------- */
const b64 = b => { let o = ''; for (let i = 0; i < b.length; i += 8192) o += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(o); };
async function packC() { if (!window.CompressionStream) return enc(); try { const s = new Blob([JSON.stringify(G)]).stream().pipeThrough(new CompressionStream('deflate')); return 'VL2.' + b64(new Uint8Array(await new Response(s).arrayBuffer())); } catch (e) { return enc(); } }
async function unpackC(t) { t = t.replace(/\s+/g, ''); if (!t.startsWith('VL2.')) return dec(t); try { const b = Uint8Array.from(atob(t.slice(4)), c => c.charCodeAt(0)), s = new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate')); return dec('VL1.' + b64(new Uint8Array(await new Response(s).arrayBuffer()))); } catch (e) { return null; } }
const loadC0 = loadCode; loadCode = async function (t) { const o = await unpackC(t); if (!o) { toast('รหัสนี้อ่านไม่ได้ เซฟเดิมยังอยู่ครบ', 'bad'); return false; } if (KEEP) { o.kc = o.day; KCOD.left = 0; } const c = encOf(o); $('toasts').innerHTML = ''; if ($('modal').classList.contains('on')) hideM(); return loadC0(c); };
const encOf = o => { const s = G; G = o; const c = enc(); G = s; return c; };
function copyText(t) { // inside a frame the old way is the one that works, so try it first, while the tap still counts
  const a = document.createElement('textarea'); a.value = t; a.readOnly = true; a.style.cssText = 'position:fixed;left:0;top:0;width:40px;height:40px;opacity:0;font-size:16px'; document.body.append(a); a.focus({ preventScroll: true }); a.select(); a.setSelectionRange(0, t.length); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { } a.remove(); if (ok) return Promise.resolve(true); try { return navigator.clipboard.writeText(t).then(() => true, () => false); } catch (e) { return Promise.resolve(false); }
}
/* ---------- keeping the save by hand ---------- */
const KCOD = { c: '', at: 0, left: 0, said: 0, told: 0 }; let keepB = null;
const freshC = () => KCOD.c && performance.now() - KCOD.at < 12000 ? KCOD.c : enc(), warmC = async () => { KCOD.c = await packC(); KCOD.at = performance.now(); }; // squeezed ahead of the tap: copying has to happen inside it
async function keepCopy() {
  const c = freshC(), ok = await copyText(c); if (ok) { G.kc = G.day; KCOD.left = 0; KCOD.said = 0; save(); kpDraw(); sfx('coin'); toast('คัดลอกแล้ว เปิดแอปโน้ตแล้ววางเก็บไว้ได้เลย', 'good'); return true; }
  const d = el('<div><h2>รหัสเซฟของคุณ</h2><p>กดค้างที่รหัส เลือกทั้งหมด แล้วคัดลอกไปเก็บในแอปโน้ต</p><textarea class="srch" rows="5" readonly aria-label="รหัสเซฟ"></textarea></div>'); d.querySelector('textarea').value = c; d.append(bnt('เก็บแล้ว', '', () => { G.kc = G.day; KCOD.left = 0; save(); kpDraw(); hideM(); })); hideM(); showM(d, 'butter'); return false;
}
function keepCard() { KCOD.told = 1; const d = el('<div><h2>เก็บเซฟไว้ก่อนปิดเกม</h2><p>iPhone และ iPad ล้างเซฟของเกมที่เล่นในกรอบหน้าเว็บได้ ตอนปิดเบราว์เซอร์</p><p>คัดลอกรหัสเซฟไปวางในแอปโน้ต ถ้าเซฟหาย กลับมาวางรหัสที่จดหมายคุณยายได้เลย</p><div class="acts"></div></div>'), a = d.querySelector('.acts'); a.append(bnt('คัดลอกรหัสเซฟ', '', async () => { if (await keepCopy()) hideM(); })); if (PLAYURL) a.append(bnt('เล่นแบบแอป เซฟไม่หาย', 'sky', () => open(PLAYURL, '_blank'))); a.append(bnt('ไว้ทีหลัง', 'plain', hideM)); showM(d, 'butter'); }
function kpDraw() { if (!keepB) return; const late = G.kc === undefined ? KCOD.left > 90 : KCOD.left > 480, s = G.kc === undefined ? 'ยังไม่ได้เก็บ' : `เก็บถึงวันที่ ${G.kc}`; if (keepB.dataset.s === s + late + LANG) return; keepB.dataset.s = s + late + LANG; keepB.innerHTML = `<span><strong>เก็บเซฟ</strong><small>${s}</small></span>`; keepB.prepend(img('disk')); keepB.classList.toggle('late', late); }
if (KEEP) {
  keepB = el('<button id="kpb" class="fr" aria-label="เก็บเซฟ"></button>'); document.body.append(keepB); kpDraw(); setInterval(kpDraw, 1000); keepB.onclick = () => { sfx('tap'); KCOD.told ? keepCopy() : keepCard(); };
  setInterval(async () => { if (!live || document.hidden || !W || !W.ready) return; KCOD.left += 5; kpDraw(); const busy = PNL || mode == 'room' || PHOTO || $('modal').classList.contains('on'); if (KCOD.left > 60) await warmC();
    if (!busy && G.gd === 99 && !KCOD.told && KCOD.left >= 180) return keepCard(); if (KCOD.left - KCOD.said >= 600) { KCOD.said = KCOD.left; toast('เล่นมา 10 นาทีแล้ว แตะ “เก็บเซฟ” ไว้ก่อนปิดหน้าเว็บนะ'); } }, 5000);
}
/* a code can be pasted before the first day begins */
const intro0 = intro; intro = function () { if (VLAPP && !STND && matchMedia('(pointer: coarse)').matches) showM(instCard(), 'sky'); intro0(); };
const showM_ = showM; showM = function (n, aw) { if (n.querySelector && n.querySelector('.lgs') && !n.querySelector('.hasc') && n.querySelector('h2')) { const w = el('<div class="hasc"></div>'), b = bnt('มีรหัสเซฟอยู่แล้ว', 'plain sm', () => { b.remove(); const t = el('<textarea class="srch" rows="3" placeholder="วางรหัสเซฟที่นี่" aria-label="รหัสเซฟ"></textarea>'); w.append(t, bnt('โหลดเซฟ', 'butter', () => { t.value.trim() ? loadCode(t.value) : toast('วางรหัสเซฟในช่องก่อน'); })); t.focus(); }); w.append(b); n.append(w); } showM_(n, aw); };
/* ---------- the icon on the home screen ---------- */
let BIP = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); BIP = e; });
const SHARE = '<svg viewBox="0 0 14 16" width="21" height="24" shape-rendering="crispEdges" aria-hidden="true"><path fill="#4a3048" d="M6 0h2v1h1v1h1v1h1v1H9V3H8v7H6V3H5v1H3V3h1V2h1V1h1zM1 6h3v2H3v6h8V8h-1V6h3v10H1z"/></svg>';
function instCard() {
  const d = el('<div class="inst"><h2>เก็บเกมไว้บนหน้าจอโฮม</h2><p>ได้ไอคอนเกม เปิดเต็มจอ เล่นได้ตอนไม่มีเน็ต และเซฟไม่หาย</p></div>'), a = el('<div class="acts"></div>');
  if (INCHAT) { d.append(el(`<p><strong>ตอนนี้เปิดอยู่ในแอปแชต ให้เปิดลิงก์นี้ใน ${IOSD ? 'Safari' : 'Chrome'} ก่อน</strong></p>`)); a.append(bnt('คัดลอกลิงก์', '', async () => toast(await copyText(location.href.split(/[?#]/)[0]) ? 'คัดลอกลิงก์แล้ว' : 'กดค้างที่ลิงก์ด้านบนเพื่อคัดลอก', 'good'))); }
  else if (BIP) a.append(bnt('ติดตั้งเลย', '', async () => { const e = BIP; BIP = null; hideM(); e.prompt(); }));
  else d.append(el(IOSD ? `<ol><li>แตะปุ่มแชร์ ${SHARE} ถ้าไม่เห็น ให้แตะปุ่มจุดสามจุดก่อน</li><li>เลือก “เพิ่มไปยังหน้าจอโฮม”</li><li>เปิดเกมจากไอคอนใหม่</li></ol>` : '<ol><li>แตะปุ่มจุดสามจุดของเบราว์เซอร์</li><li>เลือก “ติดตั้งแอป” หรือ “เพิ่มลงในหน้าจอหลัก”</li><li>เปิดเกมจากไอคอนใหม่</li></ol>'));
  d.append(el('<p class="mut">แอปบนหน้าจอโฮมเก็บเซฟแยกจากหน้าเว็บ ถ้าเล่นไปแล้ว ให้คัดลอกรหัสเซฟไปวางในแอป</p>')); a.append(bnt('เล่นบนเว็บไปก่อน', 'plain', hideM)); d.append(a); return d;
}
/* ---------- settings: install, version ---------- */
const pvS0 = PV_.set; PV_.set = () => { const d = pvS0(); if ((PT_.set || 'main') == 'main') { if (VLAPP && !STND) d.append(el('<h3 class="sec">แอปบนหน้าจอโฮม</h3>'), bnt('ดูวิธีติดตั้ง', 'sky', () => { closeP(); showM(instCard(), 'sky'); })); d.append(el(`<p class="mut">เวอร์ชัน ${VLVER}</p>`)); } return d; };
/* ---------- a new version arrives while you play ---------- */
if (VLAPP && 'serviceWorker' in navigator) {
  let moved = 0; const say = r => { if (document.getElementById('upb')) return; const b = el('<button id="upb" class="fr"><span><strong>มีเวอร์ชันใหม่</strong><small>แตะเพื่ออัปเดต</small></span></button>'); b.prepend(img('gift')); b.onclick = () => { save(); moved = 1; (r.waiting || r.installing)?.postMessage('go'); }; document.body.append(b); };
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (moved) location.reload(); });
  addEventListener('load', async () => { try { const r = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }), look = () => { if (r.waiting && navigator.serviceWorker.controller) say(r); }; look(); r.addEventListener('updatefound', () => { const w = r.installing; w && w.addEventListener('statechange', () => w.state == 'installed' && look()); }); document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => { }); }); setInterval(() => r.update().catch(() => { }), 36e5); } catch (e) { } });
  navigator.storage?.persist?.().catch(() => { });
}
