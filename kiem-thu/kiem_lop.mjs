// Phép thử "Xuất bản sạch" với PDF có lớp đang tắt: lớp tắt phải vẫn tắt, không giữ được thì phải báo lỗi chứ không xuất.
import fs from 'fs'; import { fileURLToPath } from 'url'; import { execFileSync, spawnSync } from 'child_process'; import { dung, $, doc, nghi } from './dom.mjs';
const G = fileURLToPath(new URL('..', import.meta.url)), O = G + 'out/lop/', PY = process.env.PYTHON || 'python3'; let sai = 0, n = 0; const ok = (c, t) => { n++; if (!c) { sai++; console.log('SAI  ' + t); } }; process.on('unhandledRejection', l => ok(false, 'lỗi không bắt: ' + l.stack));
execFileSync(PY, [G + 'kiem-thu/tao_lop.py', O]); dung(fs.readFileSync(G + 'web/index.html', 'utf8'), { 'cv-kq': [450, 320], 'cv-mb': [450, 280], 'cv-mc': [450, 320], 'cv-sh': [450, 280] });
const a = await import('../web/app.js'), L = '../web/pdfjs/', A = await a.khoiDong({ ngonNgu: 'vi', diaChi: 'https://vi-du.test/web/', pdfjs: L + 'pdf.min.mjs', worker: L + 'pdf.worker.min.mjs', mau: async t => new Uint8Array(fs.readFileSync(G + 'web/mau/' + t)) }); await nghi(200);
const doc_ = f => new Uint8Array(fs.readFileSync(O + f)), lop = async (d, intent) => [...await d.getOptionalContentConfig({ intent })].map(([, g]) => `${g.name}=${g.visible}`).sort().join('|'), xuat = [];
for (const f of ['mot-lop', 'nen-tat', 'ten-kho', 'nhieu-lop', 'trung-ten', 'theo-luc-in', 'hien-het']) {
  const d = await A.moTep(doc_(f + '.pdf')); let b; try { b = await a.banSach(A.lib, d, A.moTep); } catch (l) { ok(false, `${f}: ${l.message}`); continue; }
  const k = await A.moTep(b.slice()); if (f !== 'hien-het') for (const y of ['display', 'print']) ok(await lop(d, y) === await lop(k, y), `${f}, khi ${y}: lớp nào tắt vẫn tắt`);
  ok(k.numPages === d.numPages && (await k.getMetadata()).info.Title === 'Bản thử lớp', f + ': đủ trang, còn tựa đề'); fs.writeFileSync(O + f + '-sach.pdf', b); xuat.push(f + '-sach.pdf');
}
fs.writeFileSync(O + 'xuat.json', JSON.stringify(xuat)); const r = spawnSync(PY, [G + 'kiem-thu/tao_lop.py', O, 'kiem'], { encoding: 'utf8' }); ok(r.status === 0, 'kiểm bằng PDFium: ' + r.stdout + r.stderr); console.log(r.stdout.trim());
for (const f of ['trung-ten-lech', 'co-khoa']) { let loi = ''; try { await a.banSach(A.lib, await A.moTep(doc_(f + '.pdf')), A.moTep); } catch (l) { loi = l.hai?.join(' / ') || 'lỗi lạ: ' + l.message; } ok(/lớp.*layers/.test(loi), `${f}: không chắc thì không xuất, báo rõ: ${loi}`); }
// bấm nút thật
const bam = async id => { await doc.phat('click', { target: { closest: s => s === 'button' ? { dataset: {}, id, classList: { contains: () => false } } : null } }); }, sach = async () => { const truoc = doc.taiXuong.length; await A.xuatSach(); await nghi(20); return doc.taiXuong.length - truoc; };
ok(await sach() === 1 && /^Đã tạo nghiapdf-mau-1-sach\.pdf/.test($('bao').textContent) && !/lớp/.test($('bao').textContent), 'tệp không có lớp: báo như cũ: ' + $('bao').textContent);
await A.mo_(doc_('nen-tat.pdf'), 'nen-tat.pdf'); ok(await sach() === 1 && /Tệp có 2 lớp đang tắt: trong bản sạch vẫn tắt, nhưng người nhận bật lại được/.test($('bao').textContent), 'báo có lớp tắt: ' + $('bao').textContent);
A.doiNgonNgu('en'); ok(/2 layers switched off: still off in the clean copy, but the recipient can switch them on/.test($('bao').textContent), 'báo bằng tiếng Anh: ' + $('bao').textContent); A.doiNgonNgu('vi');
await A.mo_(doc_('trung-ten-lech.pdf'), 'lech.pdf'); ok(await sach() === 0 && /Chưa tạo được bản sạch: có hai lớp trùng tên/.test($('bao').textContent), 'không xuất và báo lỗi: ' + $('bao').textContent);
console.log(`${n - sai}/${n} phép thử đạt`); process.exit(sai ? 1 : 0);
