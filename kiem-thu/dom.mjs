// DOM tối giản cho Node: đủ để chạy đúng mã của trang và bấm nút thật theo data-*, vẽ khung bằng @napi-rs/canvas.
import { createRequire } from 'module'; const rq = createRequire(import.meta.url);
const napi = rq('@napi-rs/canvas'); export const { createCanvas } = napi;
for (const k of ['DOMMatrix', 'Path2D', 'ImageData']) globalThis[k] ??= napi[k];
napi.GlobalFonts.loadSystemFonts?.();
class El {
  constructor(tag, id = '') { this.tag = tag; this.id = id; this.dataset = {}; this.style = {}; this.L = {}; this._h = ''; this.hidden = false; this.className = ''; this.textContent = ''; const s = new Set(); this.classList = { add: c => s.add(c), remove: c => s.delete(c), toggle: (c, v) => v ? s.add(c) : s.delete(c), contains: c => s.has(c) }; }
  set innerHTML(v) { this._h = v; } get innerHTML() { return this._h; }
  setAttribute(k, v) { (this.thuoc ??= {})[k] = String(v); } getAttribute(k) { return this.thuoc?.[k] ?? null; } querySelectorAll() { return []; }
  prepend(x) { x.noi = null; x.ownerDocument = doc; } closest() { return null; } before(x) { x.truoc = this; } append(...x) { for (const y of x) { y.noi = this; y.ownerDocument = this.tl; } } replaceWith(x) { x.noi = null; x.ownerDocument = doc; this.thay = x; } querySelector() { return null; }
  addEventListener(t, f) { (this.L[t] ??= []).push(f); }
  phat(t, ev) { return Promise.all((this.L[t] || []).map(f => f(ev))); }
  click() { this.dabam = (this.dabam || 0) + 1; if (this.tag === 'a') doc.taiXuong.push(this); }
  getBoundingClientRect() { return { left: 0, top: 0, width: this.rw || 0, height: this.rh || 0 }; }
}
const cvs = (w, h) => { const c = createCanvas(w || 1, h || 1); if (process.env.KHONGVE) { const g = c.getContext('2d'); g.drawImage = () => {}; } return c; };
export const doc = new El('document'); doc.taiXuong = []; doc.body = new El('body'); const ids = new Map();
export const $ = id => ids.get(id);
export function dung(html, co) {
  for (const m of html.matchAll(/<(\w+)[^>]*\sid="([^"]+)"[^>]*>/g)) {
    let el; if (m[1] === 'canvas') { const [w, h] = co[m[2]]; el = cvO(w, h, m[2], doc); } else el = new El(m[1], m[2]);
    el.hidden = / hidden/.test(m[0]); ids.set(m[2], el);
  }
  // chữ viết sẵn có bản dịch: data-en (chữ), data-en-nhan (aria-label)
  coDich.length = 0;
  for (const m of html.matchAll(/<(\w+)([^>]*\sdata-en(?:-nhan|-dau)?="[^>]*)>([^<]*)/g)) {
    const tt = k => m[2].match(new RegExp(`\\s${k}="([^"]*)"`))?.[1], el = ids.get(tt('id')) || new El(m[1]), en = tt('data-en'), nh = tt('data-en-nhan'), dau = tt('data-en-dau'); if (dau !== undefined) { el.dataset.enDau = dau; el.textContent = m[3]; if (en === undefined && nh === undefined) continue; }
    if (en !== undefined) { el.dataset.en = en; el.textContent = m[3]; } if (nh !== undefined) { el.dataset.enNhan = nh; el.setAttribute('aria-label', tt('aria-label')); } coDich.push(el);
  }
}
export const coDich = [];
// như trình duyệt thật: phần tử nằm trong ô đã sang cửa sổ rời thì trang chính không tìm thấy nữa
const TRONG_KQ = /^(?:nhom-kq|danh-muc|nd|thu|dem-so|(?:w|tach|tieu|ten|trang|dem|lon|cv|vang|ghi|mo|lk)-kq)$/, oNgoai = id => { const w = TRONG_KQ.test(id) && ids.get('nhom-kq'); return !!w?.ownerDocument && w.ownerDocument !== doc; };
doc.querySelectorAll = q => q?.startsWith('[data-en') ? coDich.filter(n => !oNgoai(n.id)) : [...ids].filter(([i]) => !oNgoai(i)).map(([id, el]) => { try { el.id = id; } catch { } return el; });
doc.getElementById = id => oNgoai(id) ? null : ids.get(id) || (() => { throw new Error('không có #' + id); })();
const cvO = (w, h, id, tl) => { const el = cvs(w, h), b = new El('canvas', id); b.rw = w; b.rh = h; for (const k of ['addEventListener', 'phat', 'getBoundingClientRect']) el[k] = b[k].bind(b); el.style = {}; el._b = b; el.ownerDocument = tl; el.replaceWith = m => { m._b.rw = b.rw; m._b.rh = b.rh; el.chet = true; ids.set(id || m.id, m); }; return el; };
doc.createElement = t => t === 'canvas' ? cvO(0, 0, '', doc) : new El(t);
globalThis.document = doc; globalThis.devicePixelRatio = 1.5; globalThis.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 4);
globalThis.ResizeObserver = class { observe() { } disconnect() { } }; globalThis.matchMedia = q => ({ matches: /reduced-motion/.test(q) });
// mọi nút đang có trong các vùng HTML động
export function cacNut() { const r = []; for (const [id, el] of ids) if (el._h) for (const m of el._h.matchAll(/<button([^>]*)>/g)) { const d = {}; for (const a of m[1].matchAll(/data-(\w+)="([^"]*)"/g)) d[a[1]] = a[2].replace(/&amp;/g, '&'); r.push({ o: id, dataset: d, id: '' }); } return r; }
export const bam = async n => { await doc.phat('click', { target: { closest: () => n } }); await nghi(); };
export const nghi = async (ms = 420) => new Promise(r => setTimeout(r, ms));

// cửa sổ rời giả: đủ để thử tách, đóng, tải lại, bị chặn
export const cuaSoGia = { chan: false, kieu: 'nhieu', ds: [] }; doc.documentElement = new El('html'); doc.querySelector = () => ({ textContent: 'css' });
const taiLieu = () => { const t = new El('document'); t.querySelectorAll = () => coDich.filter(n => oNgoai(n.id)); t.body = new El('body'); t.head = new El('head'); t.documentElement = new El('html'); t.body.tl = t.head.tl = t; t.createElement = x => x === 'canvas' ? cvO(0, 0, '', t) : new El(x); return t; };
globalThis.window = globalThis; globalThis.open = (u, ten) => { if (cuaSoGia.chan) return null; const truoc = cuaSoGia.ds.filter(c => !c.closed).at(-1); if (truoc && cuaSoGia.kieu === 'cungmot') return truoc; if (truoc && cuaSoGia.kieu === 'chanhai') return null; if (truoc && cuaSoGia.kieu === 'thay') truoc.closed = true; const cs = { ten, closed: false, document: taiLieu(), devicePixelRatio: 2, setTimeout: globalThis.setTimeout, clearTimeout: globalThis.clearTimeout, requestAnimationFrame: globalThis.requestAnimationFrame, ResizeObserver: globalThis.ResizeObserver, close() { this.closed = true; }, focus() { } }; cs.document.defaultView = cs; cuaSoGia.ds.push(cs); return cs; };
