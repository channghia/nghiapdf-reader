// Phép thử phần web: link ở trang đầu, mở tệp theo ?tep=..., và kho do người lạ gửi.
import fs from 'fs'; import { fileURLToPath } from 'url'; import { dung, $, doc, nghi, cacNut } from './dom.mjs';
const G = fileURLToPath(new URL('..', import.meta.url)); let sai = 0, n = 0; const ok = (c, t) => { n++; if (!c) { sai++; console.log('SAI  ' + t); } }; process.on('unhandledRejection', l => ok(false, 'lỗi không bắt: ' + l.stack));
dung(fs.readFileSync(G + 'web/index.html', 'utf8'), { 'cv-kq': [450, 320], 'cv-mb': [450, 280], 'cv-mc': [450, 320], 'cv-sh': [450, 280] });
const a = await import('../web/app.js'), L = '../web/pdfjs/', mau = async t => new Uint8Array(fs.readFileSync(G + 'web/mau/' + t)), trang = 'https://vi-du.test/web/', d = t => a.tepTuDiaChi(trang + '?tep=' + encodeURIComponent(t));
// --- đọc địa chỉ
ok(a.tepTuDiaChi(trang) === null && a.tepTuDiaChi('about:blank') === null, 'không có tep thì thôi');
ok(d('mau/a.pdf').cung && d('mau/a.pdf').url === trang + 'mau/a.pdf', 'đường tương đối là cùng trang web'); ok(!d('https://noi-khac.test/B%C3%A0i.pdf').cung && d('https://noi-khac.test/B%C3%A0i.pdf').ten === 'Bài.pdf', 'nơi khác'); ok(!d('//vi-du.test.ke-xau.test/a.pdf').cung, 'tên miền giống giống không phải cùng nơi');
for (const x of ['http://noi-khac.test/a.pdf', 'javascript:alert(1)', 'data:application/pdf;base64,AAAA', 'file:///etc/passwd', 'blob:https://vi-du.test/1', 'https://ten:mat@noi-khac.test/a.pdf', 'https://']) ok(d(x).loi, 'phải từ chối ' + x);
ok(!a.tepTuDiaChi('file:///Users/x/a.html?tep=' + encodeURIComponent('https://noi-khac.test/a.pdf')).cung && a.tepTuDiaChi('file:///Users/x/a.html?tep=b.pdf').loi, 'mở từ máy: không tự đọc tệp trên máy');
// --- tải
let goi = [], tra; globalThis.fetch = async (u, o) => { goi.push([u, o]); if (tra instanceof Error) throw tra; return tra; }; const dap = (b, them = {}) => ({ ok: true, status: 200, headers: new Headers(them), arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) });
const cau = { ngonNgu: 'vi', pdfjs: L + 'pdf.min.mjs', worker: L + 'pdf.worker.min.mjs', mau }, m1 = await mau('nghiapdf-mau-2.pdf'), bam = async id => { await doc.phat('click', { target: { closest: s => s === 'button' ? { dataset: {}, id, classList: { contains: () => false } } : null } }); await nghi(500); };
tra = dap(m1); let A = await a.khoiDong({ ...cau, diaChi: trang + '?tep=mau/x.pdf' }); await nghi(300);
ok(A.S.ten === 'x.pdf' && A.S.x && $('mo-web').hidden && goi.length === 1 && goi[0][1].credentials === 'omit' && goi[0][1].redirect === 'error', 'cùng trang web: mở luôn, không gửi cookie');
doc.L = {}; goi = []; A = await a.khoiDong({ ...cau, diaChi: trang + '?tep=' + encodeURIComponent('https://noi-khac.test/y.pdf') }); await nghi(200);
ok(!goi.length && !A.S.doc && !$('mo-web').hidden && $('mo-web').textContent === 'Mở tệp từ noi-khac.test' && /Chỉ bấm mở nếu bạn tin/.test($('bao').textContent), 'nơi khác: chưa tải gì khi người đọc chưa bấm');
await bam('mo-web'); ok(goi.length === 1 && goi[0][0] === 'https://noi-khac.test/y.pdf' && A.S.ten === 'y.pdf' && A.S.x && $('mo-web').hidden && $('bao').textContent === '', 'bấm rồi mới tải và mở: ' + $('bao').textContent);
for (const [t, ten] of [[new TypeError('Failed to fetch'), 'nơi để tệp không cho đọc'], [{ ok: false, status: 404, headers: new Headers() }, '404'], [dap(new TextEncoder().encode('<html>')), 'không phải PDF'], [dap(m1, { 'content-length': '999999999' }), 'quá lớn']]) { doc.L = {}; tra = t; A = await a.khoiDong({ ...cau, diaChi: trang + '?tep=z.pdf' }); ok(/Không tải được z.pdf/.test($('bao').textContent) && /thả vào đây/.test($('bao').textContent) && !A.S.doc, ten + ': ' + $('bao').textContent); }
doc.L = {}; A = await a.khoiDong({ ...cau, diaChi: trang + '?tep=' + encodeURIComponent('javascript:alert(1)') }); ok(/https/.test($('bao').textContent) && A.S.ten === 'nghiapdf-mau-1.pdf', 'địa chỉ xấu: báo lỗi, vẫn có bản mẫu');
// --- kho do người lạ gửi: nhét mã HTML vào mọi chữ trong kho, trang web phải coi đó là chữ thường
const GIU = new Set(['dinh_dang', 'loai', 'trang_thai', 'vai', 'kieu', 'van']), DOC = `<img src=x onerror=1>"'`, nhet = (q, k = '') => typeof q === 'string' ? (GIU.has(k) ? q : q.replace(/^([^#:.|!,]*)/, '$1' + DOC)) : Array.isArray(q) ? q.map(v => nhet(v, k)) : q && typeof q === 'object' ? Object.fromEntries(Object.entries(q).map(([k, v]) => [k, nhet(v, k)])) : q;
const tho = () => cacVung().filter(h => /<img/i.test(h)), cacVung = () => ['nd', 'vi-mb', 'vi-mc', 'vi-sh', ...['kq', 'mb', 'mc', 'sh'].flatMap(w => ['dem-' + w, 'trang-' + w])].map(i => $(i).innerHTML);
for (const i of [1, 2, 3]) {
  doc.L = {}; A = await a.khoiDong({ ...cau, diaChi: trang }); const D = await A.moTep(await mau(`nghiapdf-mau-${i}.pdf`)), k = nhet(await a.docKho(D)); a.soatSo(k); const x = a.lapChiMuc(k), kq = a.kiemKho(x); Object.assign(A.S, { x, kq, doc: D }); for (const w of ['mb', 'mc', 'sh', 'kq']) A[w].datTep(D);
  let xem = 0; for (const o of k.doi_tuong) for (const m of ['', 1, 2, 3, 4, 9, 10, 'S1', 'S2']) { const h = a.danhMucHtml(x, kq, `${o.loai}:${o.id}`, m); xem++; ok(!/<img/i.test(h) && h.includes('&lt;img'), `mẫu ${i}: danh mục ${o.loai} ${m}`); }
  for (const o of k.doi_tuong.slice(0, 6)) { await A.chon(`${o.loai}:${o.id}`); ok(!tho().length && cacVung().some(h => h.includes('&lt;img')), `mẫu ${i}: thanh nút ` + (tho()[0] || '').slice(0, 200)); }
  for (const l of kq.loi) ok(l, ''); ok(xem > 0, 'có xem');
}
const goc = await a.docKho(await A.moTep(await mau('nghiapdf-mau-1.pdf'))), hong = f => { const k = JSON.parse(JSON.stringify(goc)); f(k); try { a.soatSo(k); return false; } catch { return true; } };
ok(!hong(() => { }), 'kho thật qua được bước soát số'); ok(hong(k => { k.nguon[0].trang = DOC; }) && hong(k => { k.vung[0].tu = DOC; }) && hong(k => { k.bo_cuc.cua_so[0].trang = [DOC]; }) && hong(k => { k.nguon[0].trang = [[DOC]]; }) && hong(k => { k.mat_cat[0].o = [1, 2, DOC, 4]; }), 'chỗ phải là số mà là chữ thì từ chối cả kho');
// --- nguồn cấu trúc
ok(goc.cau_truc?.tac_gia === 'Chân Nghĩa' && a.chuNguon(goc) === 'Cấu trúc NghiaPDF, tác giả Chân Nghĩa', 'kho ghi nguồn'); for (const f of [k => { delete k.cau_truc; }, k => { k.cau_truc.tac_gia = 'Người khác'; }, k => { k.cau_truc = null; }]) { const k = JSON.parse(JSON.stringify(goc)); f(k); ok(/chưa ghi nguồn/.test(a.chuNguon(k)), 'bỏ hay đổi tên thì báo'); }
doc.L = {}; A = await a.khoiDong({ ...cau, diaChi: trang }); ok(!$('nguon-ct').hidden && $('nguon-ct').textContent === 'Cấu trúc NghiaPDF, tác giả Chân Nghĩa', 'trang web hiện nguồn'); ok(fs.readFileSync(G + 'tao-mau/gan_link.py', 'utf8').includes(`NGUON = '${a.chuNguon(goc)}'`), 'dòng in trên trang khớp với trang web');
// --- tệp HTML ngoại tuyến có đủ mã đang dùng và giấy phép
const ht = fs.readFileSync(G + 'tai-ve/NghiaPDF-doc-hieu-ban-mau.html', 'utf8'), lay = i => Buffer.from(ht.split(`id="${i}">`)[1].split('</script>')[0], 'base64');
ok(['pdf.min.mjs', 'pdf.worker.min.mjs'].every((f, i) => lay(['ma-pdfjs', 'ma-worker'][i]).equals(fs.readFileSync(G + 'web/pdfjs/' + f))) && [1, 2, 3].every(i => lay('ma-mau-' + i).equals(fs.readFileSync(G + `web/mau/nghiapdf-mau-${i}.pdf`))), 'tệp ngoại tuyến khớp thư mục web'); ok(['Apache License', 'IPA Font License', 'Bitstream Vera', 'Denis Pushkarev', 'Copyright 2026 Chân Nghĩa'].every(t => ht.includes(t)), 'tệp ngoại tuyến có giấy phép');
ok(fs.readFileSync(G + 'web/app.js', 'utf8').replace(/^export (async function|function|const|class)/gm, '$1').split('\n').every(d => ht.includes(d)), 'tệp ngoại tuyến dùng đúng app.js hiện tại');
console.log(`${n - sai}/${n} phép thử đạt`); process.exit(sai ? 1 : 0);
