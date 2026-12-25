// Phép thử đổi tệp: đang xem tệp này mà mở tệp khác thì không được còn sót gì của tệp cũ, ở cả bốn ô, danh mục và cửa sổ rời.
import fs from 'fs'; import { fileURLToPath } from 'url'; import { dung, $, doc, nghi, cuaSoGia } from './dom.mjs';
const G = fileURLToPath(new URL('..', import.meta.url)); let sai = 0, n = 0; const ok = (c, t) => { n++; if (!c) { sai++; console.log('SAI  ' + t); } }; process.on('unhandledRejection', l => ok(false, 'lỗi không bắt: ' + l.stack));
dung(fs.readFileSync(G + 'web/index.html', 'utf8'), { 'cv-kq': [450, 320], 'cv-mb': [450, 280], 'cv-mc': [450, 320], 'cv-sh': [450, 280] });
const a = await import('../web/app.js'), L = '../web/pdfjs/', tep = i => new Uint8Array(fs.readFileSync(G + `web/mau/nghiapdf-mau-${i}.pdf`)); let hong = false, cham = 0;
const A = await a.khoiDong({ ngonNgu: 'vi', diaChi: 'https://vi-du.test/web/', pdfjs: L + 'pdf.min.mjs', worker: L + 'pdf.worker.min.mjs', mau: async t => { if (hong) throw new Error('mất mạng'); if (t.includes('mau-1')) await nghi(cham); return tep(t.match(/\d/)[0]); } }); await nghi(300);
const { S } = A, KH = { kq: A.kq, mb: A.mb, mc: A.mc, sh: A.sh }, bam = async (id, d = {}) => { await doc.phat('click', { target: { closest: s => s === 'button' ? { dataset: d, id, classList: { contains: () => false } } : null } }); }, tha = f => doc.phat('drop', { preventDefault() { }, dataTransfer: { files: [f] } }), F = (ten, b) => ({ name: ten, type: 'application/pdf', arrayBuffer: async () => b });
const coHinh = w => { const cv = KH[w].cv, q = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; for (let i = 3; i < q.length; i += 4 * 97) if (q[i]) return true; return false; }, nhan = () => [1, 2, 3].filter(i => $('mau-' + i).thuoc?.['aria-pressed'] === 'true').join();
const D1 = await A.moTep(tep(1)), khongKho = new Uint8Array(await a.banSach(A.lib, D1, A.moTep));
// đợi tệp mới hiện xong; ngay lúc đổi tệp thì các ô, số trang và hộp chọn trang đã phải bỏ hết phần của tệp cũ
const doi = async (ten, t = '') => {
  const cu = S.doc; let i = 0; for (; i < 3000 && !(S.ten === ten && S.doc !== cu); i++) await new Promise(r => setImmediate(r)); for (let j = 0; j < 500 && !(S.ten === ten && S.doc !== cu); j++) await nghi(10);
  ok(S.ten === ten && !coHinh('kq') && Object.keys(KH).every(w => $('dem-' + w).hidden && [...$('trang-' + w).innerHTML.matchAll(/value="(\d+)"/g)].every(m => +m[1] <= S.doc.numPages && (!S.x || a.cuaCua(S.x, +m[1]) === w))), `${t}vừa đổi sang ${ten} đã bỏ số trang và hình cũ`);
  for (let j = 0; j < 500 && !['mb', 'mc', 'sh'].every(w => $('w-' + w).hidden || KH[w].trang); j++) await nghi(10); await nghi(30);
};
// chọn một tấm có đủ bốn ô, lật sang trang sau ở ô nào lật được, phóng to một ô
const xemCu = async () => { const d = S.x.tam.at(-1); await A.chon('tam:' + d.id); await nghi(30); A.moLon('mc'); ok(coHinh('kq') && A.kq.trang > 0 && $('vang-kq').hidden && $('ten-kq').textContent === d.id, 'tệp cũ đang hiện kết quả ' + d.id); };
// sau khi mở tệp mới, chưa chọn gì
const moiTinh = t => {
  ok(S.chon === '' && S.muc === '' && S.cho === -1 && S.lon === '' && !S.lonRoi, t + 'không còn lựa chọn cũ');
  ok(!coHinh('kq') && A.kq.trang === 0 && A.kq.toi === 0, `${t}ô Kết quả phải trống (hình ${coHinh('kq')}, trang ${A.kq.trang}, tới ${A.kq.toi})`);
  for (const w of ['mb', 'mc', 'sh']) { const k = KH[w]; if ($('w-' + w).hidden) ok(!coHinh(w) && !k.trang, `${t}ô ${w} đang ẩn thì trống`); else ok(k.doc === S.doc && coHinh(w) && k.trang >= 1 && k.trang <= S.doc.numPages && k.toi === k.trang && (!S.x || a.cuaCua(S.x, k.trang) === w), `${t}ô ${w} hiện trang của tệp mới: ${k.trang}`); ok($('vi-' + w).hidden && $('ten-' + w).textContent === '', `${t}ô ${w} không còn tiêu đề cũ: ${$('ten-' + w).textContent}`); }
  ok(Object.keys(KH).every(w => $('dem-' + w).hidden) && $('ten-kq').textContent === '', t + 'không còn số trang cũ'); ok($('ten-tep').textContent === S.ten, t + 'tên tệp');
  if (S.x) { ok(!$('vang-kq').hidden && !/aria-expanded="true"[^>]*><i/.test($('nd').innerHTML) && S.x.tam.every(d => $('nd').innerHTML.includes(`data-chon="tam:${d.id}"`)), t + 'danh mục của tệp mới, chưa mở dòng nào'); for (const w of Object.keys(KH)) { const so = [...$('trang-' + w).innerHTML.matchAll(/value="(\d+)"/g)].map(m => +m[1]); ok(so.every(i => a.cuaCua(S.x, i) === w), t + 'hộp chọn trang ' + w); } }
};
for (const roi of [false, true]) {
  const R = roi ? 'cửa sổ rời: ' : ''; if (roi) { await bam('tach-kq'); ok(!!A.ngoai, 'tách được'); } const cs = cuaSoGia.ds.at(-1), tua = () => { if (roi) ok(cs.document.title === 'Kết quả · ' + S.ten, R + 'tên cửa sổ theo tệp mới: ' + cs.document.title); };
  for (const [tu, den] of [[1, 2], [2, 3], [3, 1]]) {
    const t = `${R}mẫu ${tu} sang mẫu ${den}: `; if (S.ten !== `nghiapdf-mau-${tu}.pdf`) { await bam('mau-' + tu, { mau: '' + tu }); await doi(`nghiapdf-mau-${tu}.pdf`); } await xemCu(); await bam('mau-' + den, { mau: '' + den }); await doi(`nghiapdf-mau-${den}.pdf`, t); ok(S.ten === `nghiapdf-mau-${den}.pdf` && nhan() === '' + den, t + 'nút mẫu đang chọn: ' + nhan()); moiTinh(t); tua();
    // lăn chuột ở ô Kết quả còn trống thì phải bắt đầu từ kết quả đầu tiên của tệp mới
    if (KH.kq.lat(1, true)) { KH.kq.lat(1); for (let j = 0; j < 300 && !A.kq.trang; j++) await nghi(10); await nghi(30); const dau = Math.min(...S.x.k.ket_qua.map(q => q.trang)); ok(A.kq.trang === dau && coHinh('kq'), `${t}lăn chuột bắt đầu từ trang ${dau}, đang ở ${A.kq.trang}`); } else ok(false, t + 'lăn chuột được');
  }
  // tệp không có kho, rồi trở lại tệp có kho
  await xemCu(); tha(F('sach.pdf', khongKho)); await doi('sach.pdf'); ok(!S.x && S.ten === 'sach.pdf' && nhan() === '', R + 'mở tệp không có kho'); moiTinh(R + 'tệp không có kho: '); ok(/Không có kho/.test($('nd').innerHTML) && $('khop').hidden && $('nguon-ct').hidden && $('sach').hidden, R + 'tệp không có kho: không còn dấu của kho cũ'); tua();
  tha(F('ban-khac.pdf', tep(3))); await doi('ban-khac.pdf'); moiTinh(R + 'từ tệp không có kho sang tệp có kho: '); tua();
  // tệp hỏng: vẫn ở nguyên tệp đang xem, có báo lỗi, nút mẫu vẫn đúng
  await bam('mau-1', { mau: '1' }); await doi('nghiapdf-mau-1.pdf'); await xemCu(); const giu = () => JSON.stringify([S.ten, S.chon, A.kq.trang, A.mb.trang, A.mc.trang, A.sh.trang, $('nd').innerHTML, $('ten-tep').textContent, $('ten-kq').textContent, nhan()]), truoc = giu();
  await tha(F('hong.pdf', new TextEncoder().encode('hỏng'))); await nghi(80); ok(giu() === truoc && coHinh('kq') && /Không mở được hong\.pdf/.test($('bao').textContent), R + 'tệp hỏng thì giữ nguyên tệp đang xem');
  hong = true; await bam('mau-2', { mau: '2' }); hong = false; await nghi(80); ok(giu() === truoc && /Không nạp được bản mẫu/.test($('bao').textContent), R + 'mẫu không tải được thì giữ nguyên tệp đang xem, nút mẫu: ' + nhan());
}
// bấm mẫu 1 (tải chậm) rồi bấm ngay mẫu 2: phải ở lại mẫu 2
for (const ms of [0, 5, 60, 300]) { cham = ms; if (S.ten !== 'nghiapdf-mau-3.pdf') { await bam('mau-3', { mau: '3' }); await doi('nghiapdf-mau-3.pdf'); } await bam('mau-1', { mau: '1' }); await bam('mau-2', { mau: '2' }); await doi('nghiapdf-mau-2.pdf'); await nghi(ms + 250); ok(S.ten === 'nghiapdf-mau-2.pdf' && nhan() === '2' && $('bao').textContent === '', `bấm liền hai mẫu, mẫu đầu chậm ${ms} ms: đang hiện ${S.ten}, nút ${nhan()}`); moiTinh(`bấm liền hai mẫu, chậm ${ms} ms: `); } cham = 0;
// dấu "Kho khớp" của tệp cũ không được hiện trong lúc tệp mới còn đang kiểm
await bam('mau-1', { mau: '1' }); await nghi(100); for (let i = 0; i < 100 && !S.khop; i++) await nghi(20); ok(!$('khop').hidden && /21\/21/.test($('khop').textContent), 'mẫu 1 khớp'); let cuLot = 0; const p = bam('mau-2', { mau: '2' }); for (let i = 0; i < 400 && !(S.ten === 'nghiapdf-mau-2.pdf' && S.khop); i++) { if (S.ten === 'nghiapdf-mau-2.pdf' && !$('khop').hidden && /21\/21/.test($('khop').textContent)) cuLot++; await nghi(1); } await p; ok(!cuLot && !$('khop').hidden && /9\/9/.test($('khop').textContent), `dấu khớp: cũ còn hiện ${cuLot} lần, nay ghi "${$("khop").textContent}", ẩn ${$("khop").hidden}, tệp ${S.ten}`);
console.log(`${n - sai}/${n} phép thử đạt`); process.exit(sai ? 1 : 0);
