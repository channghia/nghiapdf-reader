// Phép thử nút chọn ngôn ngữ: bấm EN thì mọi chữ sang tiếng Anh, không sót chữ Việt; bấm VI thì trở lại y như cũ. node kiem_en.mjs [1|2|3]
import fs from 'fs'; import { fileURLToPath } from 'url'; import { dung, $, doc, nghi, coDich, cuaSoGia } from './dom.mjs'; import { CO_DAU } from '../tao-mau/dich_en.mjs';
const G = fileURLToPath(new URL('..', import.meta.url)), so = +(process.argv[2] || 1); let sai = 0, n = 0; const ok = (c, t) => { n++; if (!c) { sai++; console.log('SAI  ' + t); } }; process.on('unhandledRejection', l => ok(false, 'lỗi không bắt: ' + l.stack));
dung(fs.readFileSync(G + 'web/index.html', 'utf8'), { 'cv-kq': [450, 320], 'cv-mb': [450, 280], 'cv-mc': [450, 320], 'cv-sh': [450, 280] });
const kho_ = new Map(); globalThis.localStorage = { getItem: k => kho_.get(k) ?? null, setItem: (k, v) => kho_.set(k, String(v)) };
const a = await import('../web/app.js'), L = '../web/pdfjs/', mau = async t => new Uint8Array(fs.readFileSync(G + 'web/mau/' + t));
const bam = async (id, d = {}) => { await doc.phat('click', { target: { closest: s => s === 'button' ? { dataset: d, id, classList: { contains: () => false } } : null } }); await nghi(30); };
// câu ghi nguồn được giữ nguyên tiếng Việt
const viet = s => CO_DAU.test(String(s).replaceAll('Cấu trúc NghiaPDF, tác giả Chân Nghĩa', '').replaceAll('Chân Nghĩa', '')), sach = (s, t) => { const v = viet(s); ok(!v, `còn chữ Việt ở ${t}: ${v ? String(s).match(new RegExp('.{0,40}' + CO_DAU.source + '.{0,40}', 'i'))?.[0] : ''}`); };
// --- chọn ngôn ngữ lúc mở
const T = 'https://vi-du.test/web/', c = a.chonNgonNgu;
ok(c(T, null, ['vi-VN', 'en']) === 'vi' && c(T, null, ['en-US']) === 'en' && c(T, null, ['ja']) === 'en' && c(T, null, []) === 'vi', 'theo trình duyệt'); ok(c(T, 'vi', ['en']) === 'vi' && c(T, 'en', ['vi']) === 'en' && c(T, 'xx', ['vi']) === 'vi', 'theo lần chọn trước');
ok(c(T + '?lang=en', 'vi', ['vi']) === 'en' && c(T + '?lang=VI', 'en', ['en']) === 'vi' && c(T + '?lang=<script>', null, ['vi']) === 'vi' && c('hỏng', null, ['vi']) === 'vi', 'theo ?lang=');
// --- mở bằng tiếng Việt rồi đổi
const A = await a.khoiDong({ ngonNgu: 'vi', diaChi: T, pdfjs: L + 'pdf.min.mjs', worker: L + 'pdf.worker.min.mjs', mau }); if (so > 1) { await A.mo_(await mau(`nghiapdf-mau-${so}.pdf`), `nghiapdf-mau-${so}.pdf`); } await nghi(300);
const { S } = A, x = S.x, D = x.k.doi_tuong, OS = ['tieu-kq', 'tieu-mb', 'tieu-mc', 'tieu-sh', 'ten-kq', 'ten-mb', 'ten-mc', 'ten-sh', 'lon-kq', 'thu', 'tach-kq', 'bao', 'khop', 'nguon-ct', 'nn-vi', 'nn-en'], HS = ['nd', 'vi-mb', 'vi-mc', 'vi-sh', 'trang-kq', 'trang-mb', 'trang-mc', 'trang-sh', 'dem-kq', 'dem-mb', 'dem-mc', 'dem-sh'];
const tr = i => $(i).hidden ? '' : $(i).textContent, hh = i => $(i).hidden ? '' : $(i).innerHTML;       // phần đang ẩn thì không ai thấy, khi hiện lại nó được viết mới
const chup = () => JSON.stringify([OS.map(tr), HS.map(hh), coDich.map(q => [q.textContent, q.getAttribute('aria-label')]), doc.title, doc.documentElement.lang, ['vi', 'en'].map(q => $('nn-' + q).getAttribute('aria-pressed')), S.chon, S.muc, S.cho, A.mb.trang, A.mc.trang, A.sh.trang, A.kq.trang]);
// khung giả ghi lại mọi chữ vẽ lên bản vẽ
const khungGia = () => { const ds = []; return { ds, c: new Proxy({}, { get: (o, k) => k === 'fillText' ? s => ds.push(s) : k === 'measureText' ? s => ({ width: s.length * 7 }) : k in o ? o[k] : () => { }, set: (o, k, v) => (o[k] = v, true) }) }; };
const nhanVe = chon => { const { c, ds } = khungGia(), P = (u, v) => [u, 800 - v], g = [1200, 900], cs = x.cho(...a.tach(chon)); for (const cho of [-1, ...cs.keys()]) for (const t of x.k.trang) { a.veMatBang(c, P, g, x, S.kq, chon, t.so, false, cho); a.veTrangKhac(c, P, g, x, S.kq, chon, t.so, cho); a.veKetQua(c, P, g, x, S.kq, chon, t.so, cho); } return ds.join('\n'); };
ok(coDich.length > 25 && doc.documentElement.lang === 'vi' && $('mo').textContent === 'Mở tệp PDF', 'mở bằng tiếng Việt');
for (const d of D) {
  const id = `${d.loai}:${d.id}`; await A.chon(id); const truoc = chup(); await bam('nn-en', { nn: 'en' });
  ok(a.ngonNgu() === 'en' && S.chon.split('#')[0] === id && JSON.parse(truoc).slice(6).join() === JSON.parse(chup()).slice(6).join(), 'đổi ngôn ngữ giữ nguyên chỗ đang xem: ' + id);
  for (const i of OS) sach(tr(i), `#${i} (${id})`); for (const i of HS) sach(hh(i), `#${i} (${id})`);
  for (const m of ['', ...Object.keys(S.kq.trangThai.get(d.id).muc)]) { sach(a.danhMucHtml(x, S.kq, id, m), `danh mục ${id} mục ${m}`); for (const n of x.k.noi.filter(q => q.doi_tuong === d.id && String(q.muc) === m)) { const q = id + '#' + n.dan_chung; sach(JSON.stringify(a.dichDen(x, S.kq, q).ten), 'tiêu đề ' + q); sach(nhanVe(q), 'nhãn ' + q); } }
  for (const [i] of x.cho(d.loai, d.id).entries()) { await A.chon(id, '', '', i); sach(HS.map(hh).join() + OS.map(tr).join(), `${id} chỗ ${i}`); } sach(nhanVe(id), 'nhãn trên bản vẽ ' + id);
  await A.chon(id); await bam('nn-vi', { nn: 'vi' }); { const sau = chup(), i = [...sau].findIndex((q, i) => q !== truoc[i]); ok(sau === truoc, `về tiếng Việt y như cũ: ${id}: ${truoc.slice(i - 60, i + 60)} | ${sau.slice(i - 60, i + 60)}`); }
}
await bam('nn-en', { nn: 'en' }); ok(kho_.get('nghiapdf-ngon-ngu') === 'en', 'nhớ lựa chọn'); ok(doc.documentElement.lang === 'en' && !viet(doc.title), 'trang ghi đúng ngôn ngữ'); for (const q of coDich) { sach(q.textContent, 'chữ tĩnh'); sach(q.getAttribute('aria-label') || '', 'aria-label'); }
for (const m of x.k.mat_cat) { sach(a.danhMucHtml(x, S.kq, 'mc:' + m.id, ''), 'mặt cắt ' + m.id); sach(nhanVe('mc:' + m.id), 'nhãn mặt cắt ' + m.id); } for (const l of S.kq.loi) sach(a.chuLoi(x, l).join(), 'lời báo ' + l.loai);
// cửa sổ rời cũng theo ngôn ngữ đang chọn
await A.chon(`${D[0].loai}:${D[0].id}`); await bam('tach-kq'); const cs = cuaSoGia.ds.at(-1); ok(A.ngoai && cs.document.documentElement.lang === 'en' && /^Result/.test(cs.document.title) && A.ngoai, 'cửa sổ rời bằng tiếng Anh: ' + cs.document.title);
await bam('nn-vi', { nn: 'vi' }); ok(cs.document.documentElement.lang === 'vi' && /^Kết quả/.test(cs.document.title) && coDich.find(q => q.id === 'vang-kq').textContent.startsWith('Chọn'), 'cửa sổ rời đổi theo'); await bam('nn-en', { nn: 'en' }); await bam('thu-het'); ok(!A.ngoai, 'đưa về');
// --- tệp không có bản dịch, bản dịch hỏng, bản dịch cài mã
const D1 = await A.moTep(await mau(`nghiapdf-mau-${so}.pdf`)), goc = await a.docKho(D1), voi = f => { const k = structuredClone(goc); f(k); a.soatSo(k); const y = a.lapChiMuc(k), q = a.kiemKho(y); return k.doi_tuong.map(d => a.danhMucHtml(y, q, `${d.loai}:${d.id}`, a.mucDau(y, q, `${d.loai}:${d.id}`)) + Object.keys(q.trangThai.get(d.id).muc).map(m => a.danhMucHtml(y, q, `${d.loai}:${d.id}`, m)).join('')).join(''); };
const khong = voi(k => delete k.dich); ok(viet(khong) && />Panels </.test(khong), 'không có bản dịch: nút tiếng Anh, chữ của tệp giữ nguyên');
const X = '<img src=x onerror=alert(1)>', doc_ = voi(k => { for (const s of Object.keys(k.dich.en)) k.dich.en[s] = X; }); ok(!doc_.includes('<img') && doc_.includes('&lt;img'), 'bản dịch cài mã chỉ hiện ra như chữ');
for (const [t, v] of [['mảng', []], ['số', 5], ['rỗng', null], ['giá trị lạ', { en: Object.fromEntries(Object.keys(goc.dich.en).map((s, i) => [s, [{}, 7, null, ['a'], ''][i % 5]])) }]]) { let r = ''; try { r = voi(k => k.dich = v); } catch (l) { r = ''; ok(false, 'bản dịch hỏng kiểu ' + t + ': ' + l.message); } ok(!r || viet(r) && !/\[object/.test(r), 'bản dịch hỏng thì dùng chữ gốc: ' + t); }
// --- lời báo lỗi cũng đổi theo
await A.mo_(new TextEncoder().encode('hỏng'), 'x.pdf'); ok(/^Could not open x\.pdf/.test($('bao').textContent), 'lời báo lỗi: ' + $('bao').textContent); await bam('nn-vi', { nn: 'vi' }); ok(/^Không mở được x\.pdf/.test($('bao').textContent), 'lời báo đổi theo');
await A.mo_(new Uint8Array(await a.banSach(A.lib, D1, A.moTep)), 'sach.pdf'); await bam('nn-en', { nn: 'en' }); for (const i of [...OS, ...HS]) sach(tr(i) + hh(i), 'tệp không có kho #' + i); ok(/No store/.test($('nd').innerHTML) && /plain PDF/.test($('bao').textContent), 'tệp không có kho'); await bam('nn-vi', { nn: 'vi' }); ok(/Không có kho/.test($('nd').innerHTML), 'tệp không có kho, về tiếng Việt');
// --- mở thẳng bằng tiếng Anh
doc.L = {}; dung(fs.readFileSync(G + 'web/index.html', 'utf8'), { 'cv-kq': [450, 320], 'cv-mb': [450, 280], 'cv-mc': [450, 320], 'cv-sh': [450, 280] }); await a.khoiDong({ diaChi: T + '?lang=en', pdfjs: L + 'pdf.min.mjs', worker: L + 'pdf.worker.min.mjs', mau }); await nghi(200);
for (const i of [...OS, ...HS]) sach(tr(i) + hh(i), 'mở bằng tiếng Anh #' + i); for (const q of coDich) sach(q.textContent + (q.getAttribute('aria-label') || ''), 'mở bằng tiếng Anh, chữ tĩnh'); ok($('thu').textContent === 'Collapse' && $('tach-kq').textContent === 'Detach' && $('lon-mb').textContent === 'Enlarge' && $('mo').textContent === 'Open a PDF', 'nút tiếng Anh khi mở');
console.log(`${n - sai}/${n} đạt`); process.exit(sai ? 1 : 0);
