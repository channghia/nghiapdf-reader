// Copyright 2026 Chân Nghĩa. SPDX-License-Identifier: Apache-2.0. Phát hành lại thì giữ kèm tệp NOTICE.
// NghiaPDF bản đọc hiểu (bản mẫu). Mã thuần, thư viện ngoài duy nhất là PDF.js (Mozilla).
// Phần 1: kho và phép kiểm. Phần 2: vẽ lên khung. Phần 3: giao diện.

// ============================================================ 1. KHO
export const TEN_KHO = 'nghiapdf-kho.json';
// Nguồn của cấu trúc, ghi vào mọi kho. Tệp nào thiếu thì trang web báo.
export const CAU_TRUC = { ten: 'NghiaPDF', tac_gia: 'Chân Nghĩa' };
// Hai ngôn ngữ của giao diện. Mỗi câu viết cặp đôi ngay tại chỗ dùng: L('tiếng Việt', 'English').
let NN = 'vi';
export const NGON_NGU = ['vi', 'en'], ngonNgu = () => NN, datNgonNgu = n => { if (NGON_NGU.includes(n)) NN = n; return NN; };
const L = (vi, en) => NN === 'en' ? en : vi, soIt = (n, mot, nhieu = mot + 's') => `${n} ${n === 1 ? mot : nhieu}`;
// Lỗi giữ cả hai thứ tiếng, để đổi ngôn ngữ thì câu báo lỗi đang hiện cũng đổi theo.
const loi2 = (vi, en) => Object.assign(new Error(L(vi, en)), { hai: [vi, en] }), chuL = l => l.hai ? L(...l.hai) : l.message;
// Chọn ngôn ngữ lúc mở trang: ?lang= trong địa chỉ, rồi lần chọn trước, rồi ngôn ngữ của trình duyệt.
export function chonNgonNgu(href, daLuu, trinhDuyet = []) {
  let q = ''; try { q = new URL(href).searchParams.get('lang') || ''; } catch { }
  for (const n of [q.toLowerCase().slice(0, 2), daLuu]) if (NGON_NGU.includes(n)) return n;
  return !trinhDuyet.length || trinhDuyet.some(n => /^vi\b/i.test(n)) ? 'vi' : 'en';
}
export const coNguon = k => k?.cau_truc?.ten === CAU_TRUC.ten && k.cau_truc.tac_gia === CAU_TRUC.tac_gia;
// Câu ghi nguồn giữ nguyên tiếng Việt trong mọi ngôn ngữ, vì đó là câu dùng để tìm.
export const chuNguon = k => { const c = `Cấu trúc ${CAU_TRUC.ten}, tác giả ${CAU_TRUC.tac_gia}`; return coNguon(k) ? c + L('', ` (${CAU_TRUC.ten} structure, by ${CAU_TRUC.tac_gia})`) : L('Tệp này chưa ghi nguồn: ', 'This file lacks the credit line: ') + c; };
export const MUC = {
  1: ['Vị trí trên mặt bằng', 'Position on the plan'], 2: ['Mặt cắt', 'Section'], 3: ['Shosai (詳細)', 'Shosai, detail (詳細)'], 4: ['Kích thước', 'Dimensions'],
  5: ['Cố định vào đâu', 'What it is fixed to'], 6: ['Shitaji nào giữ', 'Which shitaji holds it'], 7: ['Bộ phận tiếp xúc', 'Adjoining parts'],
  8: ['Khe hở, quan hệ', 'Gaps and relations'], 9: ['Vật liệu, độ dày', 'Material, thickness'], 10: ['Xử lý bề mặt', 'Surface treatment'],
};
export const MUC_SHITAJI = { S1: ['Aiban trên mặt cắt', 'Aiban on the section'], S2: ['Quy cách (下地材)', 'Specification (下地材)'] };
const tenMuc = m => { const q = MUC[m] || MUC_SHITAJI[m]; return q ? L(...q) : ''; };
// Tên ô mà tệp hay dùng, dịch được cả khi tệp không kèm bảng dịch.
const TEN_CHUNG = { 'Kết quả': 'Result', 'Mặt bằng': 'Plan', 'Mặt cắt': 'Section', 'Shosai': 'Shosai (details)', 'Dẫn chứng': 'Evidence' };
const MUC_THEO_MAT_CAT = [2, 4, 5, 6, 8];          // các mục phải có mặt cắt mới trả lời được
const NANG = { co: 0, thieu: 1, mau_thuan: 2 };

// Dấu vân của trang: băm cỡ trang và chữ trên trang. Để phát hiện lệch, không phải để bảo mật.
export function bam(s) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(16);
}
export async function vanTrang(page) {
  const t = await page.getTextContent(), v = page.getViewport({ scale: 1 });
  return bam(Math.round(v.width) + 'x' + Math.round(v.height) + '|' + t.items.map(i => i.str || '').join('').normalize('NFKC').replace(/\s+/g, ''));
}
export async function docKho(doc) {
  const ds = await doc.getAttachments();
  const co = ds && (ds instanceof Map ? ds.has(TEN_KHO) : TEN_KHO in ds);
  if (!co) return null;
  let nd = (ds instanceof Map ? ds.get(TEN_KHO) : ds[TEN_KHO]).content;
  if (!nd) nd = await doc.getAttachmentContent(TEN_KHO);
  const k = JSON.parse(new TextDecoder().decode(nd));
  if (k.dinh_dang !== 'nghiapdf-kho') throw loi2('Kho không đúng định dạng', 'the store is not in the right format');
  if (k.phien_ban > 1) throw loi2('Kho thuộc phiên bản mới hơn trang này đọc được', 'the store is a newer version than this page can read');
  soatSo(k);
  return k;
}
// Kho nằm trong tệp do người khác gửi, nên không tin sẵn: trường nào phải là số thì bắt buộc là số, để chữ lạ không lọt vào trang web.
const TRUONG_SO = new Set(['so', 'trang', 'rong', 'cao', 'dai', 'be_ngoai', 'be_trong', 'tu', 'den', 's', 'x', 'y', 'o', 'so_cho', 'mat_chinh', 'phien_ban']);
export function soatSo(q, trong = '') {
  if (Array.isArray(q)) return q.forEach(v => soatSo(v, trong));
  if (q && typeof q === 'object') return Object.entries(q).forEach(([k, v]) => { if (trong !== 'mui_ten' && TRUONG_SO.has(k) && !toanSo(v)) throw loi2(`trường "${k}" phải là số`, `field "${k}" must be a number`); if (k !== 'dich') soatSo(v, k); });
}
const toanSo = v => v === null || v === undefined || Number.isFinite(v) || (Array.isArray(v) && v.every(q => Number.isFinite(q) || (q && typeof q === 'object' && !Array.isArray(q)))) || (typeof v === 'object' && !Array.isArray(v));
// Đọc địa chỉ tệp trong ?tep=... Cùng trang web thì mở luôn. Nơi khác thì chỉ nhận https, và người đọc phải bấm đồng ý vì tệp có thể do người lạ gửi.
export function tepTuDiaChi(href) {
  const goc = new URL(href), t = goc.searchParams.get('tep'); if (!t) return null; let u; try { u = new URL(t, goc); } catch { return { loi: loi2('Địa chỉ tệp trong đường link không đọc được.', 'The file address in this link cannot be read.') }; }
  const cung = /^https?:$/.test(u.protocol) && u.origin === goc.origin; if (!cung && u.protocol !== 'https:') return { loi: loi2('Chỉ mở được tệp ở địa chỉ https.', 'Only files at an https address can be opened.') }; if (u.username || u.password) return { loi: loi2('Địa chỉ tệp có kèm tên đăng nhập nên không mở.', 'The file address contains a user name, so it was not opened.') };
  let ten = u.pathname.split('/').pop() || 'tep.pdf'; try { ten = decodeURIComponent(ten); } catch { } return { url: u.href, noi: u.host, cung, ten };
}
export const TOI_DA = 200e6;       // tệp trên mạng lớn hơn 200 MB thì không tải
export async function taiTep(d) {
  const r = await fetch(d.url, { credentials: 'omit', referrerPolicy: 'no-referrer', redirect: d.cung ? 'error' : 'follow' }); if (!r.ok) throw loi2('máy chủ trả lời ' + r.status, 'the server answered ' + r.status);
  if (+(r.headers.get('content-length') || 0) > TOI_DA) throw loi2('tệp quá lớn', 'the file is too large'); const b = new Uint8Array(await r.arrayBuffer()); if (b.length > TOI_DA) throw loi2('tệp quá lớn', 'the file is too large');
  if (!new TextDecoder('latin1').decode(b.subarray(0, 1024)).includes('%PDF-')) throw loi2('đây không phải tệp PDF', 'this is not a PDF file'); return b;
}
// So kho với trang thật: trang nào đổi, trang nào bị chuyển chỗ, trang nào mất.
export async function soVoiTrang(kho, doc) {
  const that = [];
  for (let i = 1; i <= doc.numPages; i++) that.push(await vanTrang(await doc.getPage(i)));
  const lech = [];
  for (const t of kho.trang) {
    if (that[t.so - 1] === t.van) continue;
    const moi = that.indexOf(t.van);
    lech.push({ so: t.so, ten: t.ten, moi: moi >= 0 ? moi + 1 : null, mat: t.so > doc.numPages });
  }
  return { tong: kho.trang.length, lech, thua: doc.numPages > kho.trang.length ? doc.numPages - kho.trang.length : 0 };
}

const giao = (a, b, c, d) => Math.min(b, d) - Math.max(a, c) > 1e-6;
export function lapChiMuc(k) {
  const m = (ds, f = 'id') => new Map(ds.map(x => [x[f], x]));
  const x = { k, dt: m(k.doi_tuong), dc: m(k.dan_chung), mc: m(k.mat_cat), vung: m(k.vung), tuyen: m(k.tuyen), trang: m(k.trang, 'so') };
  // Chữ do tệp mang theo: đang xem tiếng Anh thì lấy bản dịch trong kho nếu có, không có thì giữ nguyên chữ gốc.
  x.D = s => { if (NN === 'vi' || typeof s !== 'string') return s; const b = k.dich?.[NN], d = b && Object.hasOwn(b, s) ? b[s] : NN === 'en' && Object.hasOwn(TEN_CHUNG, s) ? TEN_CHUNG[s] : ''; return typeof d === 'string' && d || s; };
  x.tam = k.doi_tuong.filter(d => d.loai === 'tam'); x.shitaji = k.doi_tuong.filter(d => d.loai === 'shitaji'); x.y = k.doi_tuong.filter(d => d.loai === 'y');       // 'y': câu hỏi trong tệp tài liệu, dẫn chứng của nó là các dòng nối, theo thứ tự muc
  x.viTri = id => k.vi_tri.filter(v => v.doi_tuong === id);
  // 'DC-12' là mọi chỗ của dẫn chứng đó, 'DC-12.2' là chỗ thứ hai
  x.nguon = id => { const [g, i] = id.split('.'), ds = k.nguon.filter(n => n.dan_chung === g); return i ? ds.slice(i - 1, i) : ds; };
  x.dungDc = id => [...new Set(k.noi.filter(n => n.dan_chung === id).map(n => n.doi_tuong))];
  x.vungCuaMc = id => k.vung.filter(v => v.mat_cat === id);
  // Mọi chỗ của một đối tượng trên các trang mặt bằng, xếp theo trang. Mỗi chỗ có mặt cắt riêng của nó.
  const veCho = (v, them) => { const t = x.tuyen.get(v.tuyen); return t ? [{ tuyen: v.tuyen, tu: v.tu, den: v.den, trang: t.trang, ...them }] : []; }, nhoCho = new Map();
  x.cho = (loai, id) => { const kh = loai + ':' + id; if (!nhoCho.has(kh)) nhoCho.set(kh, (loai === 'tam' ? x.viTri(id).flatMap(v => { const vs = k.vung.filter(q => q.tuyen === v.tuyen && giao(q.tu, q.den, v.tu, v.den)); return veCho(v, { o: v.o, aiban: v.aiban, vung: vs.map(q => q.id), mc: [...new Set(vs.map(q => q.mat_cat))] }); })
    : (loai === 'shitaji' ? x.viTri(id).map(v => x.vung.get(v.vung)).filter(Boolean) : loai === 'mc' ? x.vungCuaMc(id) : []).flatMap(q => veCho(q, { vung: [q.id], mc: [q.mat_cat] }))).sort((a, b) => a.trang - b.trang || (a.tuyen === b.tuyen ? a.tu - b.tu : 0))); return nhoCho.get(kh); };
  x.vungCuaTam = id => [...new Set(x.cho('tam', id).flatMap(c => c.vung))].map(v => x.vung.get(v));
  x.tamTrong = (tuyen, a, b) => k.vi_tri.filter(p => p.kieu === 'chinh_xac' && x.dt.get(p.doi_tuong)?.loai === 'tam' && p.tuyen === tuyen && giao(p.tu, p.den, a, b));
  x.mcCuaShitaji = id => [...new Set(x.dt.get(id).aiban.map(a => a.mat_cat).filter(Boolean))];
  // Bố cục cửa sổ do tệp quyết định. Tệp không ghi thì dùng bố cục chung.
  // Tệp không ghi thì xếp theo loại trang: mặt cắt và 断面詳細 chung một ô, mọi shosai khác chung một ô, mặt bằng riêng.
  const VAI = { ket_qua: 'ket_qua', mat_bang: 'mat_bang', mat_cat: 'mat_cat' };
  x.boCuc = k.bo_cuc || { cua_so: [['ket_qua', 'Kết quả'], ['mat_bang', 'Mặt bằng'], ['mat_cat', 'Mặt cắt'], ['chi_tiet', 'Shosai']].map(([vai, ten]) => ({ vai, ten, trang: k.trang.filter(t => (VAI[t.loai] || 'chi_tiet') === vai).map(t => t.so) })).filter(c => c.trang.length), mui_ten: [] };
  x.cua = vai => x.boCuc.cua_so.find(c => c.vai === vai);
  x.kqua = id => (k.ket_qua || []).find(q => q.doi_tuong === id); x.chiTieu = id => (k.chi_tieu || []).filter(q => q.doi_tuong === id);
  // shosai của tấm (mục 3), hoặc dòng quy cách của shitaji
  x.shosai = id => [...new Set(k.noi.filter(n => n.doi_tuong === id && (n.muc === 3 || n.muc === 'S2')).map(n => n.dan_chung))].flatMap(d => x.nguon(d));
  const cuaTrang = so => x.boCuc.cua_so.find(c => c.trang.includes(so))?.vai;
  // Mọi dẫn chứng của đối tượng nằm trong ô Shosai: shosai trước, rồi vật liệu, bề mặt
  x.oShosai = id => [...new Map(k.noi.filter(n => n.doi_tuong === id).sort((a, b) => (a.muc === 3 ? 0 : 1) - (b.muc === 3 ? 0 : 1)).map(n => [n.dan_chung, x.dc.get(n.dan_chung)])).values()].filter(d => d && x.nguon(d.id).some(n => cuaTrang(n.trang) === 'chi_tiet'));
  x.shosaiO = id => x.shosai(id).filter(n => cuaTrang(n.trang) === 'chi_tiet');
  x.mau = id => k.mat_cat.findIndex(q => q.id === id);
  return x;
}
// Chia tuyến tường thành từng khúc nhỏ, ở mỗi khúc đếm xem có mấy mặt cắt: 1 là đúng, 0 là sót, từ 2 là mâu thuẫn.
export function chiaKhuc(k, tuyen) {
  const vs = k.vung.filter(v => v.tuyen === tuyen.id);
  const moc = [...new Set([0, tuyen.dai, ...vs.flatMap(v => [v.tu, v.den])])].filter(s => s >= 0 && s <= tuyen.dai).sort((a, b) => a - b);
  const ra = [];
  for (let i = 0; i + 1 < moc.length; i++) {
    const [a, b] = [moc[i], moc[i + 1]], co = vs.filter(v => giao(v.tu, v.den, a, b)), mcs = [...new Set(co.map(v => v.mat_cat))];
    const truoc = ra[ra.length - 1], khoa = mcs.join('|');
    if (truoc && truoc.khoa === khoa && mcs.length !== 1) truoc.den = b;
    else ra.push({ tuyen: tuyen.id, tu: a, den: b, mat_cat: mcs, vung: co.map(v => v.id), khoa });
  }
  return ra;
}
export function kiemKho(x) {
  const { k } = x, khuc = k.tuyen.flatMap(t => chiaKhuc(k, t)), loi = [];
  const xau = khuc.filter(q => q.mat_cat.length !== 1);
  const trangThai = new Map();
  for (const t of x.tam) {
    const ps = x.cho('tam', t.id), o = {}, dinh = (q, p) => q.tuyen === p.tuyen && giao(q.tu, q.den, p.tu, p.den), cham = xau.filter(q => ps.some(p => dinh(q, p)));
    const sot = cham.find(q => !q.mat_cat.length), mt = cham.find(q => q.mat_cat.length > 1), soSot = ps.map((p, i) => xau.some(q => !q.mat_cat.length && dinh(q, p)) ? i + 1 : 0).filter(Boolean), sotCa = sot && !ps.some(p => p.mc.length);       // chỉ một vài chỗ thiếu thì bản kết quả vẫn dựa được vào các chỗ còn lại
    for (const m of Object.keys(MUC).map(Number)) {
      const dcs = k.noi.filter(n => n.doi_tuong === t.id && n.muc === m).map(n => x.dc.get(n.dan_chung)).filter(Boolean);
      let tt = 'co', vi = '', goc = true;
      if (sot && (m === 2 || (sotCa && MUC_THEO_MAT_CAT.includes(m)))) { tt = 'thieu'; goc = false; vi = ps.length > 1 ? (m === 2 ? L(`Chỗ ${soSot.join(', ')} trong ${ps.length} chỗ chưa có mặt cắt nào`, `No section for place ${soSot.join(', ')} of ${ps.length}`) : L(`Chỗ ${soSot.join(', ')} chưa có mặt cắt nên chưa chắc cho mọi chỗ`, `Place ${soSot.join(', ')} has no section, so this is not certain for every place`)) : m === 2 ? L(`Đoạn ${sot.tu}–${sot.den} mm không có mặt cắt nào`, `No section covers ${sot.tu}–${sot.den} mm`) : L('Phải có mặt cắt mới trả lời được', 'This cannot be answered without a section'); }
      else if (mt && dcs.filter(d => mt.mat_cat.includes(d.mat_cat)).length > 1) { tt = 'mau_thuan'; goc = false; vi = L(`Mặt cắt ${mt.mat_cat.join(' và ')} nói khác nhau ở cùng một chỗ`, `Sections ${mt.mat_cat.join(' and ')} disagree at the same place`); }
      else if (!dcs.length) { tt = 'thieu'; vi = L('Kho chưa nối dẫn chứng nào cho mục này', 'The store links no evidence to this item'); }
      else for (const d of dcs) if (NANG[d.trang_thai] > NANG[tt]) { tt = d.trang_thai; vi = d.ghi_chu || ''; }
      if (m === 2 && tt === 'co') { const thieuMc = [...new Set(x.vungCuaTam(t.id).map(v => v.mat_cat))].filter(c => !dcs.some(d => d.mat_cat === c)); if (thieuMc.length) { tt = 'thieu'; vi = L(`Chưa nối dẫn chứng mặt cắt ${thieuMc.join(', ')}`, `Evidence for section ${thieuMc.join(', ')} is not linked`); } }
      o[m] = { tt, vi, dcs, goc, sot: !!sotCa && !goc, motCho: !!sot && !sotCa && m === 2 };
      if (tt !== 'co' && goc) loi.push({ loai: tt === 'thieu' ? 'thieu' : 'mau_thuan_dc', dt: t.id, muc: m, vi });
    }
    trangThai.set(t.id, { muc: o, choSot: ps.length > 1 ? soSot : [], chung: Object.values(o).filter(q => !q.motCho).reduce((a, b) => NANG[b.tt] > NANG[a] ? b.tt : a, 'co') });
  }
  for (const s of x.shitaji) {
    const o = {};
    for (const m of Object.keys(MUC_SHITAJI)) {
      const dcs = k.noi.filter(n => n.doi_tuong === s.id && n.muc === m).map(n => x.dc.get(n.dan_chung)).filter(Boolean);
      const tt = dcs.length ? dcs.reduce((a, d) => NANG[d.trang_thai] > NANG[a] ? d.trang_thai : a, 'co') : 'thieu';
      o[m] = { tt, vi: dcs.length ? '' : L('Kho chưa nối dẫn chứng nào cho mục này', 'The store links no evidence to this item'), dcs, goc: true };
      if (tt !== 'co') loi.push({ loai: 'thieu', dt: s.id, muc: m, vi: o[m].vi });
    }
    const ghi = new Set(x.viTri(s.id).map(v => v.vung)), phai = new Set(x.mcCuaShitaji(s.id).flatMap(c => x.vungCuaMc(c).map(v => v.id)));
    const lech = [...ghi].filter(v => !phai.has(v)).concat([...phai].filter(v => !ghi.has(v)));
    if (!ghi.size || lech.length) loi.push({ loai: 'lech_vung', dt: s.id, vung: lech });
    trangThai.set(s.id, { muc: o, chung: ghi.size && !lech.length && Object.values(o).every(q => q.tt === 'co') ? 'co' : 'thieu' });
  }
  for (const s of x.y) {
    const o = {}, ds = k.noi.filter(n => n.doi_tuong === s.id).sort((a, b) => a.muc - b.muc).map(n => x.dc.get(n.dan_chung)).filter(Boolean);
    ds.forEach((d, i) => { o[i + 1] = { tt: d.trang_thai, vi: d.trang_thai === 'co' ? '' : d.ghi_chu || '', dcs: [d], goc: true }; if (d.trang_thai !== 'co') loi.push({ loai: d.trang_thai === 'thieu' ? 'thieu' : 'mau_thuan_dc', dt: s.id, muc: i + 1, vi: d.ghi_chu, ten: d.ten }); });
    if (!ds.length) loi.push({ loai: 'thieu', dt: s.id, ten: 'Dẫn chứng' }); trangThai.set(s.id, { muc: o, chung: ds.length ? ds.reduce((a, d) => NANG[d.trang_thai] > NANG[a] ? d.trang_thai : a, 'co') : 'thieu' });
  }
  // Kết luận là lời giải tốt nhất giải thích được tất cả dữ kiện: dữ kiện nào chưa có kết luận hay con số nào dựa vào thì báo.
  for (const [id, t] of trangThai) {
    const kls = [...(k.chi_tieu || []), ...k.ket_luan].filter(q => q.doi_tuong === id), dung = new Set(kls.flatMap(q => [...(q.chi_vao || []), ...q.dua_tren]).map(d => d.split('.')[0])), con = new Set();
    if (!kls.length) { loi.push({ loai: 'chua_kl', dt: id }); t.chung = NANG[t.chung] > NANG.thieu ? t.chung : 'thieu'; continue; }
    for (const q of Object.values(t.muc)) { q.chuaGt = q.dcs.filter(d => d.trang_thai !== 'thieu' && !dung.has(d.id)); q.chuaGt.forEach(d => con.add(d.ten)); }
    if (con.size) { t.chuaGt = [...con]; loi.push({ loai: 'chua_gt', dt: id, ds: t.chuaGt }); if (NANG[t.chung] < NANG.thieu) t.chung = 'thieu'; }
  }
  // Con số mà kho ghi là lệch hay chưa kiểm thì đối tượng của nó không được xanh trong Danh mục.
  for (const [id, t] of trangThai) for (const [loai, tt, loc] of [['lech_so', 'mau_thuan', q => q.kiem === 'lech'], ['chua_kiem', 'thieu', q => q.kiem === 'chua' || kiemLa(q)]]) { const ds = x.chiTieu(id).filter(loc).map(q => q.ten); if (!ds.length) continue; loi.push({ loai, dt: id, ds }); if (NANG[t.chung] < NANG[tt]) t.chung = tt; }
  for (const q of xau) loi.push({ loai: q.mat_cat.length ? 'mau_thuan' : 'sot', ...q, tam: [...new Set(x.tamTrong(q.tuyen, q.tu, q.den).map(p => p.doi_tuong))] });
  for (const q of k.chi_tieu || []) if (q.so_cho !== undefined && q.so_cho !== x.cho('tam', q.doi_tuong).length) loi.push({ loai: 'so_luong', dt: q.doi_tuong, ghi: q.so_cho, dem: x.cho('tam', q.doi_tuong).length });
  for (const c of k.mat_cat) if (!x.vungCuaMc(c.id).length) loi.push({ loai: 'thua', mat_cat: c.id });
  const thuTu = ['mau_thuan', 'mau_thuan_dc', 'lech_so', 'sot', 'so_luong', 'thieu', 'chua_gt', 'chua_kl', 'lech_vung', 'chua_kiem', 'thua'];
  loi.sort((a, b) => thuTu.indexOf(a.loai) - thuTu.indexOf(b.loai));
  return { khuc, loi, trangThai };
}
// Kết luận chưa chắc khi không có dẫn chứng, hoặc dựa vào dẫn chứng thiếu hay mâu thuẫn.
export function ketLuanChac(x, kq, kl) {
  if (!kl.dua_tren.length) return false;
  const muc = Object.values(kq.trangThai.get(kl.doi_tuong)?.muc || {});
  const mt = kq.khuc.filter(q => q.mat_cat.length > 1).flatMap(q => q.mat_cat);
  return kl.dua_tren.every(id => { const d = x.dc.get(id); if (!d || d.trang_thai !== 'co') return false; if (d.mat_cat && muc.some(m => m.sot && m.dcs.includes(d))) return false; return !(d.mat_cat && mt.includes(d.mat_cat) && muc.some(m => m.tt === 'mau_thuan' && m.dcs.includes(d))); });
}
// Trạng thái một con số trên bản kết quả. 'chua' (chưa kiểm) chỉ có khi kho ghi vậy; thiếu dẫn chứng là chuyện khác, vẫn là chưa chắc.
// Kho ghi 'dung' cũng không che được dẫn chứng đang thiếu hay mâu thuẫn. Giá trị lạ thì coi là chưa kiểm, không bao giờ thành xanh.
export const KIEM = ['dung', 'lech', 'chua'];
const kiemLa = q => q.kiem !== undefined && q.kiem !== null && !KIEM.includes(q.kiem), lechCho = (x, q) => q.so_cho !== undefined && q.so_cho !== x.cho('tam', q.doi_tuong).length;
export function trangThaiSo(x, kq, q) {
  if (q.kiem === 'lech') return { ma: 'lech', ly: L('Lệch với bản vẽ', 'Differs from the drawing') };
  if (kiemLa(q)) return { ma: 'chua', ly: L('Chưa kiểm: kho ghi một trạng thái lạ', 'Not checked: the store has an unknown status') };
  if (q.kiem === 'chua') return { ma: 'chua', ly: L('Chưa kiểm', 'Not checked yet') };
  if (lechCho(x, q)) return { ma: 'lech', ly: L('Lệch: ', 'Mismatch: ') + soLuong({ ghi: q.so_cho, dem: x.cho('tam', q.doi_tuong).length }) };
  if (!ketLuanChac(x, kq, q)) return { ma: 'lech', ly: q.dua_tren.length ? L('Chưa chắc: dẫn chứng thiếu hoặc mâu thuẫn', 'Uncertain: evidence missing or contradictory') : L('Chưa chắc: chưa có dẫn chứng', 'Uncertain: no evidence') };
  return { ma: 'dung', ly: q.kiem ? L('Đúng, đã so với bản vẽ', 'Correct, checked against the drawing') : L('Chắc: đủ dẫn chứng', 'Certain: evidence complete') };
}
export function demSo(x, kq, ds) { const r = { dung: 0, lech: 0, chua: 0 }; for (const q of ds) r[trangThaiSo(x, kq, q).ma]++; return r; }
// Câu ghi chú của con số. Tệp cũ ghi ở x_ghi_chu thì vẫn đọc được.
export const ghiChuSo = q => [q.ghi_chu, q.x_ghi_chu].find(s => typeof s === 'string' && s.trim()) || '';
// Liên kết gãy: chỗ nào trong kho trỏ tới thứ không tồn tại.
export function lienKetGay(x) {
  const { k } = x, g = [];
  for (const n of k.noi) { if (!x.dt.has(n.doi_tuong)) g.push(n.doi_tuong); if (!x.dc.has(n.dan_chung)) g.push(n.dan_chung); }
  for (const n of k.nguon) { if (!x.dc.has(n.dan_chung)) g.push(n.dan_chung); if (!x.trang.has(n.trang)) g.push('trang ' + n.trang); }
  for (const v of k.vung) { if (!x.mc.has(v.mat_cat)) g.push(v.mat_cat); if (!x.tuyen.has(v.tuyen)) g.push(v.tuyen); }
  for (const p of k.vi_tri) { if (!x.dt.has(p.doi_tuong)) g.push(p.doi_tuong); if (p.vung && !x.vung.has(p.vung)) g.push(p.vung); }
  for (const l of [...k.ket_luan, ...(k.chi_tieu || [])]) for (const d of l.dua_tren) if (!x.dc.has(d)) g.push(d);
  return [...new Set(g)];
}
// ---- Lớp (layer) của PDF. PDF.js dựng lại tệp thì bỏ mất bảng ghi lớp nào đang tắt, nên lớp ẩn sẽ hiện ra. Ở đây ghi bảng đó trở lại vào cuối tệp.
const loiLop = () => loi2('không giữ được trạng thái của các lớp đang tắt', 'the switched-off layers could not be kept off');
const chuTho = b => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return s; };
const boNen = async b => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
// xem, giay: lớp có hiện khi xem trên màn hình, khi in hay không
async function trangThaiLop(doc) {
  const [xem, giay] = await Promise.all(['display', 'print'].map(intent => doc.getOptionalContentConfig({ intent })));
  return { xem, giay, ds: [...xem].map(([id, g]) => ({ id, ten: g.name, xem: g.visible, giay: giay.getGroup(id).visible })) };
}
export const soLopTat = async doc => (await trangThaiLop(doc)).ds.filter(l => !l.xem || !l.giay).length;
// Đọc cấu trúc của tệp do chính PDF.js vừa ghi: mục lục đối tượng, gốc tệp, và số hiệu của mọi đối tượng là một lớp.
async function docCauTruc(b) {
  const so = (s, k) => +(s.match(new RegExp(`/${k} (\\d+)`))?.[1] ?? NaN), laLop = s => /^\s*<<[^]*\/Type\s*\/OCG(?![A-Za-z0-9])/.test(s);
  const dong = async vt => {        // một dòng dữ liệu (stream): phần khai báo và nội dung đã bỏ nén
    const s = chuTho(b.subarray(vt, vt + 4096)), i = s.indexOf('>> stream\n'), khai = s.slice(0, i), dai = so(khai, 'Length'); if (i < 0 || !(dai >= 0)) throw loiLop();
    const d = b.subarray(vt + i + 10, vt + i + 10 + dai); return [khai, /\/Filter\s*\/FlateDecode/.test(khai) ? await boNen(d) : d];
  };
  const truoc = +(chuTho(b.subarray(-64)).match(/startxref\s+(\d+)\s+%%EOF\s*$/)?.[1] ?? NaN); if (!(truoc < b.length)) throw loiLop();
  const [khai, bang] = await dong(truoc), goc = so(khai, 'Root'), size = so(khai, 'Size'), W = khai.match(/\/W \[(\d+) (\d+) (\d+)\]/)?.slice(1).map(Number); if (!W || !(size > goc) || /\/Encrypt /.test(khai) || !/\/Index \[0 \d+\]/.test(khai)) throw loiLop();
  const muc = []; for (let p = 0; p < bang.length;) muc.push(W.map(n => { let v = 0; while (n--) v = v * 256 + bang[p++]; return v; }));
  const lop = [], vt = muc.filter(m => m[0] === 1).map(m => m[1]).concat(b.length).sort((x, y) => x - y), sau = new Map(vt.map((v, i) => [v, vt[i + 1]])); let chuGoc = '';
  for (const [i, [loai, cho]] of muc.entries()) if (loai === 1) {
    const s = chuTho(b.subarray(cho, i === goc ? sau.get(cho) : Math.min(sau.get(cho), cho + 65536))).replace(/^\d+ \d+ obj\s/, '');
    if (i === goc) chuGoc = s.slice(0, s.lastIndexOf('>>')); else if (!s.includes('>> stream\n') && laLop(s)) lop.push(i);
  }
  for (const n of new Set(muc.filter(m => m[0] === 2).map(m => m[1]))) {      // các đối tượng gói chung trong một dòng dữ liệu
    const [kh, nd] = await dong(muc[n][1]), s = chuTho(nd), F = so(kh, 'First'), hs = s.slice(0, F).trim().split(/\s+/).map(Number);
    for (let i = 0; i < hs.length; i += 2) if (laLop(s.slice(F + hs[i + 1], i + 3 < hs.length ? F + hs[i + 3] : undefined))) lop.push(hs[i]);
  }
  if (!/^<<[^]*\/Type\s*\/Catalog/.test(chuGoc) || /\/OCProperties/.test(chuGoc)) throw loiLop(); return { lop, goc, size, truoc, chuGoc, info: khai.match(/\/Info \d+ \d+ R/)?.[0] || '' };
}
// Ghi thêm vào cuối tệp một gốc mới có bảng lớp, và một mục lục trỏ về mục lục cũ. Phần đã có trong tệp không bị đụng tới.
function themBangLop(b, c, bangLop) {
  const g = `${c.goc} 0 obj\n${c.chuGoc} /OCProperties ${bangLop}>>\nendobj\n`, x = b.length + g.length, dong = v => String.fromCharCode(1, ...[4, 3, 2, 1, 0].map(k => Math.floor(v / 256 ** k) % 256));
  const duoi = `${g}${c.size} 0 obj\n<< /Type /XRef /Size ${c.size + 1} /Root ${c.goc} 0 R ${c.info} /Prev ${c.truoc} /Index [${c.goc} 1 ${c.size} 1] /W [1 5 0] /Length 12>> stream\n${dong(b.length)}${dong(x)}\nendstream\nendobj\nstartxref\n${x}\n%%EOF\n`;
  const ra = new Uint8Array(b.length + duoi.length); ra.set(b); for (let i = 0; i < duoi.length; i++) ra[b.length + i] = duoi.charCodeAt(i); return ra;
}
// Phần nào trong từng trang đang hiện, phần nào đang ẩn, theo đúng thứ tự vẽ. Dùng để so bản sạch với bản gốc.
async function dauAnHien(lib, doc, t) {
  const ra = [];
  for (let i = 1; i <= doc.numPages; i++) { const p = await doc.getPage(i), l = await p.getOperatorList({ annotationMode: 0 }); l.fnArray.forEach((f, j) => { const [ten, q] = l.argsArray[j] || []; if (f === lib.OPS.beginMarkedContentProps && ten === 'OC') ra.push(`${i}${t.xem.isVisible(q) ? 'h' : 'a'}${t.giay.isVisible(q) ? 'h' : 'a'}`); }); p.cleanup(); }
  return ra.join();
}
async function giuLop(lib, ra, doc, moTep) {
  const cu = await trangThaiLop(doc); if (cu.ds.every(l => l.xem && l.giay)) return ra;       // không có lớp nào tắt thì không cần làm gì
  const c = await docCauTruc(ra), R = ds => `[${ds.map(n => n + ' 0 R').join(' ')}]`; if (!c.lop.length) return ra;       // lớp tắt không dùng ở trang nào
  // Số hiệu trong tệp mới khác tệp cũ nên nhận lớp theo tên. Hai lớp trùng tên mà một tắt một bật thì không đoán.
  const d = await moTep(themBangLop(ra, c, `<</OCGs ${R(c.lop)} /D <</BaseState /ON>>>>`)), moi = (await trangThaiLop(d)).ds.filter(l => l.ten !== null).map(l => ({ so: parseInt(l.id), ten: l.ten })); d.loadingTask.destroy?.(); const theoTen = new Map();
  for (const l of cu.ds) { const q = theoTen.get(l.ten); if (q && (q.xem !== l.xem || q.giay !== l.giay)) theoTen.set(l.ten, { lech: true }); else if (!q) theoTen.set(l.ten, l); }
  if (moi.some(l => theoTen.get(l.ten)?.lech)) throw loi2('có hai lớp trùng tên, một đang tắt một đang bật', 'two layers share a name, one off and one on');
  const tt = moi.map(l => ({ ...l, ...(theoTen.get(l.ten) ? { xem: theoTen.get(l.ten).xem, giay: theoTen.get(l.ten).giay } : { xem: true, giay: true }) })), khac = R(tt.filter(l => l.xem !== l.giay).map(l => l.so));
  // lớp chỉ hiện khi in, hoặc chỉ hiện khi xem: thêm luật tự đổi theo việc đang làm
  const AS = khac === '[]' ? '' : ` /AS [<</Event /View /Category [/View] /OCGs ${khac}>> <</Event /Print /Category [/Print] /OCGs ${khac}>>]`;
  const xong = themBangLop(ra, c, `<</OCGs ${R(tt.map(l => l.so))} /D <</BaseState /ON /OFF ${R(tt.filter(l => !l.xem && !l.giay).map(l => l.so))} /Order ${R(tt.map(l => l.so))}${AS}>>>>`);
  const k = await moTep(xong.slice()), kt = await trangThaiLop(k), khop = await dauAnHien(lib, doc, cu) === await dauAnHien(lib, k, kt); k.loadingTask.destroy?.(); if (!khop) throw loiLop();       // không khớp thì thà không xuất
  return xong;
}
// Bản sạch: PDF.js dựng lại tệp chỉ từ các trang; ẩn mục tệp nhúng rồi dựng lại lần nữa để dữ liệu kho rơi hẳn ra.
export async function banSach(lib, doc, moTep) {
  let ra = await doc.extractPages([{ document: null }]);
  if (!ra) throw loi2('Không dựng lại được tệp', 'the file could not be rebuilt');
  ra = new Uint8Array(ra);
  const kim = new TextEncoder().encode('/EmbeddedFiles');
  for (let i = 0; i + kim.length < ra.length; i++) { let j = 0; while (j < kim.length && ra[i + j] === kim[j]) j++; if (j === kim.length) ra[i + 1] = 88; }
  const d2 = await moTep(ra); ra = new Uint8Array(await d2.extractPages([{ document: null }]));
  ra = await giuLop(lib, ra, doc, moTep);
  const d3 = await moTep(ra.slice()), con = await d3.getAttachments();
  if (d3.numPages !== doc.numPages || (con && (con instanceof Map ? con.size : Object.keys(con).length))) throw loi2('Bản sạch không qua được bước kiểm lại', 'the clean copy failed its re-check');
  return ra;
}

// ============================================================ 2. VẼ
export const MAU = ['#1f66d1', '#8a3fd1', '#0b8794', '#c2358c', '#80604a', '#4a5a9a', '#5f7f0f', '#a0527a'];
const DO = '#d42a20', VANG = '#b97800', MUC_DEN = '#111820';
export const mauMc = i => MAU[((i % MAU.length) + MAU.length) % MAU.length];
const mo = (h, a) => h + Math.round(a * 255).toString(16).padStart(2, '0');

// Điểm trên tuyến tường tại s (mm), lệch d (điểm PDF, dương là ra ngoài nhà).
export function dai(tuyen, a, b, ngoai, trong) {
  const D = tuyen.diem, n = [];
  for (let i = 0; i + 1 < D.length; i++) { const dx = D[i + 1].x - D[i].x, dy = D[i + 1].y - D[i].y, l = Math.hypot(dx, dy); n.push([dy / l, -dx / l]); }
  const P = [];
  for (let i = 0; i + 1 < D.length; i++) {
    const p = D[i], q = D[i + 1], u = Math.max(a, p.s), v = Math.min(b, q.s); if (v - u <= 1e-6) continue;
    const tai = s => { const t = (s - p.s) / (q.s - p.s); return [p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t]; };
    if (!P.length) P.push([...tai(u), n[i]]);
    if (v === q.s && b > q.s + 1e-6 && n[i + 1]) { const s = 1 + n[i][0] * n[i + 1][0] + n[i][1] * n[i + 1][1]; P.push([q.x, q.y, [(n[i][0] + n[i + 1][0]) / s, (n[i][1] + n[i + 1][1]) / s]]); }
    else P.push([...tai(v), n[i]]);
  }
  const da = P.map(([x, y, m]) => [x + m[0] * ngoai, y + m[1] * ngoai]).concat(P.slice().reverse().map(([x, y, m]) => [x - m[0] * trong, y - m[1] * trong]));
  const g = P.reduce((r, [x, y]) => [r[0] + x / P.length, r[1] + y / P.length], [0, 0]);
  return { da, giua: g, phap: P.length ? P[0][2] : [0, 0] };
}
export const hopDa = ds => ds.reduce((r, [x, y]) => [Math.min(r[0], x), Math.min(r[1], y), Math.max(r[2], x), Math.max(r[3], y)], [1e9, 1e9, -1e9, -1e9]);
const hopChung = hs => hs.reduce((r, h) => [Math.min(r[0], h[0]), Math.min(r[1], h[1]), Math.max(r[2], h[2]), Math.max(r[3], h[3])], [1e9, 1e9, -1e9, -1e9]);
const trongDa = (x, y, da) => { let r = false; for (let i = 0, j = da.length - 1; i < da.length; j = i++) { const [a, b] = da[i], [c, d] = da[j]; if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) r = !r; } return r; };
const trongO = (x, y, o, p = 0) => x >= o[0] - p && x <= o[2] + p && y >= o[1] - p && y <= o[3] + p;

function duong(c, T, da) { c.beginPath(); da.forEach((p, i) => { const [x, y] = T(p[0], p[1]); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); }
function gach(c, T, da, mau, buoc, day) {       // gạch chéo trong một đa giác
  c.save(); duong(c, T, da); c.clip(); const h = hopDa(da.map(p => T(p[0], p[1]))), H = h[3] - h[1];
  c.strokeStyle = mau; c.lineWidth = day; c.beginPath(); for (let x = h[0] - H; x < h[2]; x += buoc) { c.moveTo(x, h[3]); c.lineTo(x + H, h[1]); } c.stroke(); c.restore();
}
function vien(c, T, o, mau, day, p = 0, net = []) { const [x, y] = T(o[0], o[3]), [u, v] = T(o[2], o[1]); c.setLineDash(net); c.strokeStyle = '#ffffffd0'; c.lineWidth = day + 3; c.strokeRect(x - p, y - p, u - x + 2 * p, v - y + 2 * p); c.strokeStyle = mau; c.lineWidth = day; c.strokeRect(x - p, y - p, u - x + 2 * p, v - y + 2 * p); c.setLineDash([]); }
// Tô như bút nhớ cho chỗ đang chọn: nhân màu với hình bên dưới nên nét và chữ vẫn đậm như cũ, không kẻ khung nào che mép hình. Các ô tô chung một lượt để chỗ chồng nhau không bị sậm.
// Màu cam nhạt, khác màu vàng chanh có viền nét đứt của con số chưa kiểm ở ô Kết quả. Ô quá nhỏ thì tô rộng ra cho dễ thấy.
export const BUT_XEM = '#ffd27d'; const BUT_PHU = '#ffeccb', BUT_LINK = '#cfe4ff';
const oBut = (T, o, nho = 12) => { const [x, y] = T(o[0], o[3]), [u, v] = T(o[2], o[1]), p = Math.max(0, (nho - u + x) / 2), q = Math.max(0, (nho - v + y) / 2); return [x - p, y - q, u - x + 2 * p, v - y + 2 * q]; };
function chua(c, T, gh, cac) { for (const o of cac) { c.beginPath(); c.rect(0, 0, ...gh); c.rect(...oBut(T, o)); c.clip('evenodd'); } }       // từ đây chỉ vẽ ngoài các ô này
function toBut(c, T, cac, mau = BUT_XEM) { if (!cac.length) return; c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = mau; c.beginPath(); for (const o of cac) c.rect(...oBut(T, o)); c.fill(); c.restore(); }
// Chỗ mà link vừa bấm chỉ tới: tô xanh nhạt để khác chỗ đang chọn.
export const veDichLink = (c, T, o) => toBut(c, T, [o], BUT_LINK);
const CHU = 'system-ui, "Segoe UI", Roboto, "DejaVu Sans", sans-serif';
function nhan(c, x, y, s, mau, gh, co = 12) {    // nhãn chữ trắng trên nền màu, luôn nằm trong khung
  c.font = `600 ${co}px ${CHU}`; const w = c.measureText(s).width + 12, h = co + 8;
  x = Math.max(4, Math.min(gh[0] - w - 4, x - w / 2)); y = Math.max(4, Math.min(gh[1] - h - 4, y - h / 2));
  c.fillStyle = '#fff'; c.fillRect(x - 1.5, y - 1.5, w + 3, h + 3); c.fillStyle = mau; c.fillRect(x, y, w, h); c.fillStyle = '#fff'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText(s, x + 6, y + h / 2 + .5);
}
// Đang chọn gì: 'tam:P-08', 'shitaji:S-1', 'mc:A'; thêm '#DC-31' (hoặc '#DC-32,DC-42') khi đang xem dẫn chứng, '#vung!V3' khi xem nguồn của một vùng.
export function lienQuan(x, chon, cho = -1) {       // cho: đang xem chỗ thứ mấy, -1 là mọi chỗ, 'mc:B' là chỉ xem phần theo mặt cắt B
  const [loai, id, dc] = tach(chon), r = { loai, id, vung: new Set(), mc: [], tam: new Set(), cho: x.cho(loai, id), doan: [], o: [], dc: [], co: !!loai, dan: loai === 'tam' ? 'mb' : loai ? 'mc' : '' };
  const uni = a => [...new Set(a)];
  if (loai === 'tam') { r.tam.add(id); const v = x.vungCuaTam(id); v.forEach(q => r.vung.add(q.id)); r.mc = uni(v.map(q => q.mat_cat)); r.doan = r.cho; }
  else if (loai === 'shitaji') { x.viTri(id).forEach(v => r.vung.add(v.vung)); r.mc = x.mcCuaShitaji(id); }
  else if (loai === 'mc') { r.mc = [id]; x.vungCuaMc(id).forEach(v => r.vung.add(v.id)); }
  r.dang = r.cho[cho] || null; if (r.dang) r.mc = r.dang.mc;
  [r.loc, r.ct = ''] = typeof cho === 'string' ? cho.slice(3).split('|') : ['']; if (r.loc) { r.mc = [r.loc]; r.doan = []; r.vung = new Set([...r.vung].filter(v => x.vung.get(v).mat_cat === r.loc)); }
  r.dc = dc ? dc.split(',') : []; const oY = () => uni(x.k.noi.filter(n => n.doi_tuong === id).map(n => n.dan_chung)).flatMap(d => x.nguon(d).map(n => ({ ...n, ten: x.D(x.dc.get(d).ten) }))); if (loai === 'y') r.moi = oY();
  r.o = r.dc.flatMap(d => { if (!d.startsWith('vung!')) return x.nguon(d).map(n => ({ ...n, ten: x.D(x.dc.get(d.split('.')[0]).ten) })); const v = x.vung.get(d.slice(5)); return [{ ...v.nguon, ten: L('Ghi cắt ', 'Section mark ') + v.mat_cat }]; }); if (loai === 'y' && !r.o.length) r.o = r.moi;
  return r;
}
// Một chỗ của tấm gồm những phần nào, mỗi phần theo mặt cắt nào. a, b: từ 0 (mép trái, nhìn từ ngoài nhà) đến 1 (mép phải).
export const phanTam = (kq, p) => kq.khuc.filter(q => q.tuyen === p.tuyen && giao(q.tu, q.den, p.tu, p.den)).map(q => ({ a: (Math.max(q.tu, p.tu) - p.tu) / (p.den - p.tu), b: (Math.min(q.den, p.den) - p.tu) / (p.den - p.tu), mc: q.mat_cat })).sort((u, v) => u.a - v.a);
// Mặt cắt m là phần nào của đối tượng: 'nửa trái', 'chỗ 1, 2, 3', 'vùng 2'.
export function laPhanNao(x, kq, chon, m) {
  const [loai, id] = tach(chon), ds = x.cho(loai, id), CA = () => L('cả tấm', 'whole panel'); if (loai === 'mc') return '';
  const doan = p => { const c = phanTam(kq, p).filter(q => q.mc.includes(m)); if (!c.length) return ''; const a = c[0].a, b = c[c.length - 1].b, g = (u, v) => Math.abs(u - v) < .005, mm = u => Math.round(u * (p.den - p.tu)); return g(a, 0) && g(b, 1) ? CA() : g(a, 0) && g(b, .5) ? L('nửa trái', 'left half') : g(a, .5) && g(b, 1) ? L('nửa phải', 'right half') : L(`${mm(a)}–${mm(b)} mm từ mép trái`, `${mm(a)}–${mm(b)} mm from the left edge`); };
  if (loai === 'tam' && ds.length === 1) return doan(ds[0]);
  const cs = ds.map((p, i) => p.mc.includes(m) ? `${i + 1}${loai === 'tam' && doan(p) !== CA() ? ` (${doan(p)})` : ''}` : '').filter(Boolean); return cs.length ? `${loai === 'tam' ? L('chỗ', 'place') : L('vùng', 'region')} ${cs.join(', ')}` : L('không có chỗ nào', 'nowhere');
}
export const tach = s => { const [a, dc = ''] = (s || '').split('#'), i = a.indexOf(':'); return i < 0 ? ['', '', dc] : [a.slice(0, i), a.slice(i + 1), dc]; };

const catMc = m => L('Cắt ', 'Section ') + m, HAY = () => L(' hay ', ' or '), chuaCat = () => L('Chưa có cắt', 'No section');
// Lớp phủ trên mặt bằng. T: đổi toạ độ PDF sang điểm trên khung. gh: [rộng, cao] của khung.
export function veMatBang(c, T, gh, x, kq, chon, trang, nho = false, cho = -1) {
  const lq = lienQuan(x, chon, cho), { loai, id } = lq, thuoc = (t, q) => lq.doan.some(p => p.tuyen === t.id && giao(q.tu, q.den, p.tu, p.den)), nhieu = lq.cho.length > 1, nh = Math.max(.45, Math.min(1, (T(1, 0)[0] - T(0, 0)[0]) * 1.1));       // nh: trang nhìn càng nhỏ thì nét đánh dấu càng mảnh
  // Chỗ đang chọn (tấm, aiban, dẫn chứng) tô bút nhớ. Dải màu của mặt cắt chừa các chỗ này ra để bên trong chỉ còn đúng hình của bản vẽ.
  const cua1 = loai === 'tam' ? lq.cho.filter(p => p.trang === trang).map(p => { const d = x.dt.get(id), o = p.o || (d.o?.trang === trang && d.o.o); return { p, ds: [o, ...(p.aiban ? [p.aiban] : d.aiban.filter(a => a.trang === trang).map(a => a.o))].filter(Boolean) }; }) : [];
  // Đang chỉ một dẫn chứng ngay trên trang này thì dẫn chứng tô đậm, tấm tô nhạt; đang xem một chỗ thì các chỗ khác tô nhạt.
  const dcDay = lq.o.some(o => o.trang === trang), nhat = q => dcDay || (lq.dang && q.p !== lq.dang), phu = cua1.filter(nhat).flatMap(q => q.ds), chinh = cua1.filter(q => !nhat(q)).flatMap(q => q.ds).concat(loai === 'shitaji' ? x.dt.get(id).aiban.filter(a => a.trang === trang).map(a => a.hinh || a.o) : [], loai === 'y' && x.dt.get(id).o?.trang === trang ? [x.dt.get(id).o.o] : [], lq.o.filter(o => o.trang === trang).map(o => o.o));
  toBut(c, T, chinh); c.save(); chua(c, T, gh, chinh); toBut(c, T, phu, BUT_PHU); chua(c, T, gh, phu);
  for (const t of x.k.tuyen.filter(t => t.trang === trang)) {
    const ng = nho ? 30 : t.be_ngoai, tr = nho ? 30 : t.be_trong;
    for (const q of kq.khuc.filter(q => q.tuyen === t.id)) {
      const D = dai(t, q.tu, q.den, ng, tr), sang = !lq.co || q.vung.some(v => lq.vung.has(v)) || thuoc(t, q);
      const a = nho ? (sang ? .9 : .22) : (sang ? .3 : .08);
      if (q.mat_cat.length === 1) { duong(c, T, D.da); c.fillStyle = mo(mauMc(x.mau(q.mat_cat[0])), a); c.fill(); c.strokeStyle = mo(mauMc(x.mau(q.mat_cat[0])), sang ? 1 : .3); c.lineWidth = sang ? 1.5 : 1; c.stroke(); }
      else if (!q.mat_cat.length) { duong(c, T, D.da); c.fillStyle = '#ffffffb0'; c.fill(); gach(c, T, D.da, mo(DO, sang ? .8 : .3), 9, 1.5); duong(c, T, D.da); c.setLineDash([7, 4]); c.strokeStyle = mo(DO, sang ? 1 : .4); c.lineWidth = 2; c.stroke(); c.setLineDash([]); }
      else { duong(c, T, D.da); c.fillStyle = '#ffffffb0'; c.fill(); duong(c, T, D.da); c.fillStyle = mo(mauMc(x.mau(q.mat_cat[0])), a); c.fill(); gach(c, T, D.da, mo(mauMc(x.mau(q.mat_cat[1])), nho ? a : sang ? .75 : .25), nho ? 8 : 12, nho ? 4 : 5); duong(c, T, D.da); c.strokeStyle = mo(DO, sang ? 1 : .4); c.lineWidth = 2.5; c.stroke(); }
    }
    if (loai === 'shitaji') for (const v of lq.vung) { const q = x.vung.get(v); if (q.tuyen !== t.id) continue; const D = dai(t, q.tu, q.den, ng, tr); gach(c, T, D.da, mo(mauMc(x.mau(q.mat_cat)), .7), 11, 1.5); duong(c, T, D.da); const dg = lq.dang?.vung[0] === v; c.setLineDash(dg ? [] : [10, 5]); c.strokeStyle = dg ? MUC_DEN : mauMc(x.mau(q.mat_cat)); c.lineWidth = dg ? 5 : 3; c.stroke(); c.setLineDash([]); }
  }
  c.restore();
  if (nhieu && !nho) for (const { p, ds } of cua1) if (ds.length) { const h = hopChung(ds), dg = p === lq.dang, i = lq.cho.indexOf(p), [X, Y] = T((h[0] + h[2]) / 2, h[1]); nhan(c, X, Y + 5 + 13 * nh, T(h[2], 0)[0] - T(h[0], 0)[0] < 56 ? String(i + 1) : L('Chỗ ', 'Place ') + (i + 1), dg ? MUC_DEN : '#5b6670', gh); }
  if (!nho && loai === 'mc') for (const m of lq.mc) toBut(c, T, x.mc.get(m).ky_hieu.filter(q => q.trang === trang).map(q => q.o), mo(mauMc(x.mau(m)), .35));
  // nhãn vùng, đặt phía trong nhà; khúc ngắn thì ghi gọn, đè nhau thì đẩy vào trong
  if (!nho && loai === 'y') for (const d of x.y) if (d.o?.trang === trang && d.id !== id) { const [X, Y] = T(d.o.o[0], d.o.o[3]), [U, V] = T(d.o.o[2], d.o.o[1]); c.fillStyle = '#ffffffa0'; c.fillRect(X, Y, U - X, V - Y); }
  const ds = [];
  for (const t of x.k.tuyen.filter(t => t.trang === trang)) {
    const kh = loai === 'shitaji' && !nho ? [...lq.vung].map(v => x.vung.get(v)).filter(v => v.tuyen === t.id).map(v => ({ ...v, vung: [v.id], mat_cat: [v.mat_cat] })) : kq.khuc.filter(q => q.tuyen === t.id);
    for (const q of kh) {
      if (lq.co && !q.vung.some(v => lq.vung.has(v)) && !thuoc(t, q)) continue;
      const s = (q.tu + q.den) / 2, D = dai(t, s - 1, s + 1, 0, 0), h = hopDa(dai(t, q.tu, q.den, 0, 0).da.map(p => T(...p))), dai_ = Math.max(h[2] - h[0], h[3] - h[1]), tot = q.mat_cat.length === 1, mau = tot ? mauMc(x.mau(q.mat_cat[0])) : DO;
      const day = loai === 'shitaji' && !nho ? L(`${id} ở đâu đó trong đây`, `${id} is somewhere in here`) : tot ? catMc(q.mat_cat[0]) : q.mat_cat.length ? catMc(q.mat_cat.join(HAY())) + '?' : chuaCat(), gon = tot ? q.mat_cat[0] : q.mat_cat.length ? q.mat_cat.join('+') : '?';
      const trenDai = nho || dai_ < (loai === 'shitaji' ? 260 : 130), chu = trenDai ? gon : day, k = trenDai ? (nho ? 0 : (t.be_trong - t.be_ngoai) / 2) : t.be_trong;
      const [X, Y] = T(D.giua[0] - D.phap[0] * k, D.giua[1] - D.phap[1] * k); if (X < -40 || Y < -20 || X > gh[0] + 40 || Y > gh[1] + 20) continue;
      c.font = `600 12px ${CHU}`; const w = c.measureText(chu).width + 14; ds.push({ X: X - (trenDai ? 0 : D.phap[0] * (w / 2 + 3)), Y: Y + (trenDai ? 0 : D.phap[1] * 13), w, chu, mau, tot });
    }
  }
  const dat = [], cao = nho ? 16 : 22; for (const q of ds.sort((a, b) => a.tot - b.tot)) { for (let i = 0; i < 6 && dat.some(p => Math.abs(p.X - q.X) < (p.w + q.w) / 2 + 2 && Math.abs(p.Y - q.Y) < cao); i++) q.Y -= cao + 1; dat.push(q); nhan(c, q.X, q.Y, q.chu, q.mau, gh, nho ? 10 : 12); }
  if (!nho) tenO(c, T, gh, lq, trang);
}
// Tên của chỗ dẫn chứng đang xem, đặt ngay trên chỗ được tô.
function tenO(c, T, gh, lq, trang) {
  let cu = ''; const da = [];
  for (const o of lq.o) if (o.trang === trang) {
    const [x, y] = T(o.o[0], o.o[3]); if (o.ten === cu) continue; cu = o.ten;
    c.font = `600 12px ${CHU}`; const w = c.measureText(o.ten).width + 16, X = Math.max(4 + w / 2, Math.min(gh[0] - 4 - w / 2, x + 60)); let Y = y - 14; while (da.some(q => Math.abs(q[0] - X) < (q[2] + w) / 2 && Math.abs(q[1] - Y) < 23)) Y -= 23; da.push([X, Y, w]); nhan(c, X, Y, o.ten, VANG, gh);       // hai nhãn đè nhau thì đẩy lên
  }
}
// Lớp phủ trên bản vẽ kết quả: tô nền như bút nhớ, xanh là chắc, đỏ là lệch hay chưa chắc, vàng (viền nét đứt) là chưa kiểm. Con số đang xem thì có khung đen, nền giữ nguyên.
const BUT = { dung: ['#c4f0d2', '#23935a', []], lech: ['#ffc9c4', DO, []], chua: ['#fff09a', VANG, [5, 3]] };
export function veKetQua(c, T, gh, x, kq, chon, trang, cho = -1) {
  const lq = lienQuan(x, chon, cho); if (!kq.trangThai.has(lq.id)) return;
  // Trang có nhiều kết quả: tô nhạt phần của đối tượng đang xem, chừa các con số ra để màu trạng thái của chúng giữ nguyên.
  const cung = (x.k.ket_qua || []).filter(q => q.trang === trang), nay = cung.filter(q => q.doi_tuong === lq.id && q.o).map(q => q.o); if (nay.length && !cung.some(q => q.doi_tuong !== lq.id && String(q.o) === String(nay[0])) && cung.some(q => q.doi_tuong !== lq.id)) { c.save(); chua(c, T, gh, x.chiTieu(lq.id).filter(q => q.trang === trang).map(q => q.o)); toBut(c, T, nay, BUT_PHU); c.restore(); }
  // tấm có nhiều mặt cắt: tô từng phần của tấm theo màu mặt cắt của nó
  const K = x.kqua(lq.id), p = lq.dang || (lq.cho.length === 1 ? lq.cho[0] : null);
  if (lq.loai === 'tam' && p && K?.mat_chinh && K.trang === trang) { const ph = phanTam(kq, p), [u, d, v, t] = K.mat_chinh; if (lq.dang || ph.length > 1 || ph[0]?.mc.length > 1) for (const q of ph) { const tot = q.mc.length === 1, mau = tot ? mauMc(x.mau(q.mc[0])) : DO, o = [u + (v - u) * q.a, d, u + (v - u) * q.b, t], mo_ = lq.loc && !q.mc.includes(lq.loc), [X, Y] = T(o[0], o[3]), [U, V] = T(o[2], o[1]); toBut(c, T, [o], mo(mau, mo_ ? .08 : .3)); nhan(c, (X + U) / 2, Y + 16, tot ? (U - X < 62 ? q.mc[0] : catMc(q.mc[0])) : q.mc.length ? q.mc.join(HAY()) + '?' : chuaCat(), mo_ ? '#8b959d' : mau, gh); } }
  for (const q of x.chiTieu(lq.id)) if (q.trang === trang) {
    const cv = q.chi_vao || q.dua_tren, xem = lq.dc.length && lq.dc.some(d => cv.some(v => v === d || v.startsWith(d + '.') || d.startsWith(v + '.'))), [nen, mau, net] = BUT[trangThaiSo(x, kq, q).ma], [a, b] = T(q.o[0], q.o[3]), [u, v] = T(q.o[2], q.o[1]);
    c.globalCompositeOperation = 'multiply'; c.fillStyle = nen; c.fillRect(a, b, u - a, v - b); c.globalCompositeOperation = 'source-over'; if (xem) vien(c, T, q.o, MUC_DEN, 3.5, 3); else { c.setLineDash(net); c.strokeStyle = mau; c.lineWidth = 1.5; c.strokeRect(a, b, u - a, v - b); c.setLineDash([]); }
  }
}
// Lớp phủ trên trang mặt cắt, chi tiết, ghi chú. Chưa chọn gì thì chỉ có nhãn tên mặt cắt, không tô và không khung.
export function veTrangKhac(c, T, gh, x, kq, chon, trang, cho = -1) {
  const lq = lienQuan(x, chon, cho), { loai, id } = lq, chu = [];       // chu: nhãn, viết sau cùng để màu tô không phủ lên
  for (const m of x.k.mat_cat.filter(m => m.trang === trang)) {
    const mau = mauMc(x.mau(m.id)), sang = !lq.co || lq.mc.includes(m.id), [X, Y] = T(m.o[0], m.o[3]), [U, V] = T(m.o[2], m.o[1]), co = x.vungCuaMc(m.id).length;
    if (!sang) { c.fillStyle = '#ffffffb8'; c.fillRect(X, Y, U - X, V - Y); continue; }
    if (lq.co && !lq.o.length) toBut(c, T, [m.o], mo(mau, .16)); chu.push([X + 40, Y, catMc(m.id) + (co ? '' : L(': thừa', ': surplus')), co ? mau : DO]);
  }
  for (const m of x.k.mat_cat) for (const q of m.chi_tiet || []) if (q.trang === trang) { const [X, Y] = T(q.o[0], q.o[3]), [U, V] = T(q.o[2], q.o[1]), mau = mauMc(x.mau(m.id)); if (lq.co && !lq.mc.includes(m.id)) { c.fillStyle = '#ffffffb8'; c.fillRect(X, Y, U - X, V - Y); continue; } if (lq.co && !lq.o.length) toBut(c, T, [q.o], mo(mau, .16)); chu.push([X + 62, Y, x.D(q.ten), mau]); }
  const day = ds => ds.filter(n => n.trang === trang).map(n => n.o);       // chỗ vừa bấm tới thì tô đậm; shosai hay dẫn chứng tự sáng theo đối tượng, chưa ai bấm, thì tô nhạt
  toBut(c, T, day([...(loai === 'shitaji' ? x.dt.get(id).aiban.map(a => ({ trang: a.trang, o: a.hinh || a.o })) : []), ...(lq.dc.length ? lq.o : [])])); if (!lq.dc.length) toBut(c, T, day(lq.o.length ? lq.o : kq.trangThai.has(id) ? x.shosaiO(id) : []), BUT_PHU);
  for (const n of chu) nhan(c, ...n, gh); tenO(c, T, gh, lq, trang);
}
// Bấm vào điểm (px, py) theo toạ độ PDF thì trúng cái gì.
export function trung(x, kq, trang, px, py) {
  if (x.cua('ket_qua')?.trang.includes(trang)) { const q = (x.k.chi_tieu || []).find(q => q.trang === trang && trongO(px, py, q.o, 4)); return q ? 'ct:' + q.id : ''; }
  for (const d of x.y) if (d.o?.trang === trang && trongO(px, py, d.o.o)) return 'y:' + d.id;
  for (const s of x.shitaji) for (const a of s.aiban) if (a.trang === trang && trongO(px, py, a.hinh || a.o, 4)) return 'shitaji:' + s.id;
  for (const m of x.k.mat_cat) for (const s of m.ky_hieu) if (s.trang === trang && trongO(px, py, s.o, 3)) return 'mc:' + m.id;
  for (const t of x.tam) if (t.aiban.some(a => a.trang === trang && trongO(px, py, a.o, 4)) || (t.o?.trang === trang && trongO(px, py, t.o.o, 4))) return 'tam:' + t.id;
  for (const m of x.k.mat_cat) if ((m.trang === trang && trongO(px, py, m.o)) || (m.chi_tiet || []).some(q => q.trang === trang && trongO(px, py, q.o))) return 'mc:' + m.id;
  for (const t of x.k.tuyen) if (t.trang === trang) for (const p of x.k.vi_tri) if (p.kieu === 'chinh_xac' && p.tuyen === t.id && trongDa(px, py, dai(t, p.tu, p.den, t.be_ngoai, t.be_trong).da)) return 'tam:' + p.doi_tuong;
  return '';
}
// Bấm đúng vào chỗ thứ mấy của đối tượng đang chọn.
export function choTai(x, chon, trang, px, py) {
  const [loai, id] = tach(chon), ds = x.cho(loai, id); if (ds.length < 2 || loai === 'mc') return -1;
  return ds.findIndex(p => { if (p.trang !== trang) return false; if ((p.o && trongO(px, py, p.o, 4)) || (p.aiban && trongO(px, py, p.aiban, 4))) return true; const t = x.tuyen.get(p.tuyen); return trongDa(px, py, dai(t, p.tu, p.den, t.be_ngoai, t.be_trong).da); });
}
// Khi chọn xong, mỗi cửa sổ tới trang nào, đánh dấu chỗ nào, và tiêu đề ghi gì.
// Trang nào mở ở cửa sổ nào: theo danh sách trang ghi trong bố cục của tệp.
const O = { ket_qua: 'kq', mat_bang: 'mb', mat_cat: 'mc', chi_tiet: 'sh' };
export const cuaCua = (x, so) => O[x.boCuc.cua_so.find(c => c.trang.includes(so))?.vai] || '';
// Những trang của ô w có liên quan tới đối tượng, kết luận đang chọn. Lăn chuột chỉ đi trong các trang này. null: chưa chọn gì, xem được mọi trang.
export function trangLienQuan(x, chon, cho, w) {
  const lq = lienQuan(x, chon, cho); if (!lq.co) return null; const id = lq.id, cuaW = ds => [...new Set(ds)].filter(i => i && cuaCua(x, i) === w).sort((a, b) => a - b);
  if (w === 'kq') return cuaW([...(x.k.ket_qua || []), ...(x.k.chi_tieu || [])].filter(q => q.doi_tuong === id).map(q => q.trang));
  const chi = cuaW(lq.o.map(n => n.trang)); if (lq.dc.length && chi.length) return chi;       // đang xem dẫn chứng của một kết luận
  const cat = lq.mc.map(m => x.mc.get(m)).flatMap(m => [m, ...(m.chi_tiet || [])]).map(m => m.trang), cs = lq.loc ? lq.cho.filter(p => p.mc.includes(lq.loc)) : lq.cho; if (w === 'mc' && lq.loc) return cuaW(cat);
  return cuaW([...cat, ...cs.map(p => p.trang), ...(x.dt.get(id)?.aiban || []).map(a => a.trang), ...x.k.noi.filter(n => n.doi_tuong === id).flatMap(n => x.nguon(n.dan_chung).map(q => q.trang))]);
}
// Thứ tự lăn ở ô Kết quả: từng đối tượng theo đúng thứ tự Danh mục, mỗi đối tượng đi hết các trang của nó.
// Vì vậy hai kiểu tệp dùng chung một luật: một trang có nhiều kết quả thì mỗi bước sang đối tượng kế mà trang đứng yên; một kết quả dài nhiều trang thì đi hết trang rồi mới sang.
// Trang kết quả chưa ghi của đối tượng nào vẫn có một bước riêng (id rỗng), đặt sau trang đứng ngay trước nó, để không trang nào bị bỏ qua.
export function buocKq(x) {
  const tr = [...(x.cua('ket_qua')?.trang || [])].sort((a, b) => a - b), co = new Set(tr), cua = new Map(), thay = new Set(); for (const q of [...(x.k.ket_qua || []), ...(x.k.chi_tieu || [])]) if (co.has(q.trang) && x.dt.has(q.doi_tuong)) { if (!cua.has(q.doi_tuong)) cua.set(q.doi_tuong, new Set()); cua.get(q.doi_tuong).add(q.trang); thay.add(q.trang); }
  const ds = [...new Set([...x.tam, ...(x.k.nhom || []).flatMap(g => x.y.filter(d => d.nhom === g.ma)), ...x.shitaji, ...x.k.doi_tuong].map(d => d.id))], buoc = ds.filter(id => cua.has(id)).flatMap(id => [...cua.get(id)].sort((a, b) => a - b).map(trang => ({ id, trang })));
  for (const t of tr) if (!thay.has(t)) { let i = -1; buoc.forEach((b, j) => { if (b.trang < t && (i < 0 || b.trang >= buoc[i].trang)) i = j; }); buoc.splice(i + 1, 0, { id: '', trang: t }); }
  return { ds, buoc, dt: ds.filter(id => cua.has(id)) };
}
// Tệp phải theo một trong hai kiểu. Báo ba chỗ sai: trang kết quả không có dòng ket_qua nào; đối tượng có con số trên trang mà thiếu dòng ket_qua ở trang đó; và trang trộn hai kiểu (một kết quả dài nhiều trang lại dùng chung trang với đối tượng khác).
export function loiTrangKq(x) {
  const tr = new Set(x.cua('ket_qua')?.trang || []), theo = new Map(), so = new Map(); for (const q of x.k.ket_qua || []) if (tr.has(q.trang) && x.dt.has(q.doi_tuong)) { for (const [m, a, b] of [[theo, q.trang, q.doi_tuong], [so, q.doi_tuong, q.trang]]) { if (!m.has(a)) m.set(a, new Set()); m.get(a).add(b); } }
  const thieu = new Set((x.k.chi_tieu || []).filter(q => theo.has(q.trang) && x.dt.has(q.doi_tuong) && !theo.get(q.trang).has(q.doi_tuong)).map(q => q.doi_tuong));
  return { thieu: [...thieu], chuaGhi: [...tr].filter(t => !theo.has(t)).sort((a, b) => a - b), tron: [...theo].filter(([, ds]) => ds.size > 1 && [...ds].some(id => so.get(id).size > 1)).map(([t]) => t).sort((a, b) => a - b) };
}
// '6, 8–12 và 3 trang khác'
export function chuTrang(ds, toiDa = 6) { const g = []; for (const t of ds) { const c = g.at(-1); if (c && t === c[1] + 1) c[1] = t; else g.push([t, t]); } const con = g.slice(toiDa).reduce((n, [a, b]) => n + b - a + 1, 0); return g.slice(0, toiDa).map(([a, b]) => a === b ? a : `${a}–${b}`).join(', ') + (con ? L(` và ${con} trang khác`, ` and ${con} more`) : ''); }
export function chuLoiKq(x) {
  const { chuaGhi, thieu, tron } = loiTrangKq(x), nhieu = ds => ds.length > 1; if (!chuaGhi.length && !thieu.length && !tron.length) return ''; const con = thieu.length - 6, ten = thieu.slice(0, 6).join(', ') + (con > 0 ? L(` và ${con} đối tượng khác`, ` and ${con} more`) : '');
  return L('Ô Kết quả, người làm tệp cần sửa.', 'Result pane: the file needs fixing by its maker.') + (chuaGhi.length ? ' ' + L(`Chưa ghi là kết quả của đối tượng nào: trang ${chuTrang(chuaGhi)}.`, `Not recorded as the result of any object: page${nhieu(chuaGhi) ? 's' : ''} ${chuTrang(chuaGhi)}.`) : '') + (thieu.length ? ' ' + L(`Có con số nhưng thiếu dòng kết quả: ${ten}.`, `Has numbers but no result entry: ${ten}.`) : '') + (tron.length ? ' ' + L(`Trộn hai kiểu, một kết quả dài nhiều trang lại chung trang với đối tượng khác: trang ${chuTrang(tron)}.`, `Two kinds mixed, a result spanning several pages shares a page with another object: page${nhieu(tron) ? 's' : ''} ${chuTrang(tron)}.`) : '');
}
export function dichDen(x, kq, chon, cho = -1, trangMb = 0) {
  const lq = lienQuan(x, chon, cho), r = { mb: null, mc: null, sh: null, dan: lq.dan, vang: null };
  const doan = (t, a, b, p) => { const h = hopDa(dai(x.tuyen.get(t), a, b, 60, 60).da); return { trang: x.tuyen.get(t).trang, o: [h[0] - p, h[1] - p, h[2] + p, h[3] + p] }; };
  for (const w of ['mb', 'mc', 'sh']) { const loc = q => q.filter(n => cuaCua(x, n.trang) === w), ds = loc(lq.o).length ? loc(lq.o) : loc(lq.moi || []), n = ds.filter(q => q.trang === ds[0].trang); if (n.length) { const o = hopChung(n.map(q => q.o)); const ng = Math.max(45, (420 - o[2] + o[0]) / 2), d = Math.max(45, (260 - o[3] + o[1]) / 2); r[w] = { trang: n[0].trang, o: [o[0] - ng, o[1] - d, o[2] + ng, o[3] + d] }; } }
  const cs = lq.loc ? lq.cho.filter(p => p.mc.includes(lq.loc)) : lq.cho;       // mặt cắt thừa thì không có chỗ nào
  if (lq.dang) r.mb = doan(lq.dang.tuyen, lq.dang.tu, lq.dang.den, lq.loai === 'tam' ? 60 : 10);
  else if (cs.length && (trangMb || !r.mb)) { const so = cs.some(p => p.trang === trangMb) ? trangMb : cs[0].trang; r.mb = { trang: so, o: hopChung(cs.filter(p => p.trang === so).map(p => doan(p.tuyen, p.tu, p.den, lq.loai === 'tam' ? 60 : 10).o)) }; }
  else if (lq.loai === 'y') r.mb = x.dt.get(lq.id).o || null;
  else if (!r.mb && x.cua('mat_bang')) { const t = x.k.tuyen[0]; r.mb = t ? doan(t.id, 0, t.dai, 0) : { trang: x.cua('mat_bang').trang[0] }; }
  if (!r.mc && lq.mc.length) { const ds = lq.mc.map(m => x.mc.get(m)), n = ds.filter(m => m.trang === ds[0].trang); r.mc = { trang: n[0].trang, o: hopChung(n.map(m => m.o)) }; }
  if (lq.ct) { const q = x.mc.get(lq.loc).chi_tiet[lq.ct]; r.mc = { trang: q.trang, o: q.o }; }
  const ds = x.shosaiO(lq.id), soSh = ds.length;
  if (!r.sh && soSh) { const n = ds.filter(q => q.trang === ds[0].trang), o = hopChung(n.map(q => q.o)); r.sh = { trang: n[0].trang, o: [o[0] - 15, o[1] - 15, o[2] + 15, o[3] + 15] }; }
  const kqua = x.kqua(lq.id) || (lq.loai !== 'mc' && x.dt.has(lq.id) && x.chiTieu(lq.id).filter(q => cuaCua(x, q.trang) === 'kq').sort((a, b) => a.trang - b.trang)[0]); if (kqua) r.kq = { trang: kqua.trang };       // thiếu dòng ket_qua thì theo trang có con số của nó
  if (lq.loai === 'y') { const dem = (w, t, en) => { const n = new Set(lq.moi.filter(q => cuaCua(x, q.trang) === w).map(q => q.dan_chung)).size; return n ? L(`${n} ${t}`, soIt(n, en)) : ''; }; return { ...r, ten: { mb: L('Câu hỏi ', 'Question ') + lq.id, mc: dem('mc', 'hình', 'figure'), sh: dem('sh', 'trích dẫn', 'quote') }, xau: { sh: false, mc: false, mb: false } }; }
  if (lq.co && !lq.mc.length) r.vang = 'mc'; else if (lq.co && !lq.vung.size) r.vang = 'mb';
  const tt2 = lq.loai === 'tam' ? kq.trangThai.get(lq.id).muc[2].tt : 'co', hai = tt2 === 'mau_thuan' && lq.mc.length > 1, soTr = new Set(lq.cho.map(p => p.trang)).size, trangSo = n => n > 1 ? L(`, ${n} trang`, `, ${n} pages`) : '', dem = (vi, en) => L(`${lq.cho.length} ${vi}`, soIt(lq.cho.length, en)) + trangSo(soTr), mc = lq.mc.length ? L('Cắt ', lq.mc.length > 1 && !hai ? 'Sections ' : 'Section ') + lq.mc.join(hai ? HAY() : ', ') + (hai ? '?' : '') + (!lq.dang && tt2 === 'thieu' && lq.cho.some(p => !p.mc.length) ? L(`, chỗ ${kq.trangThai.get(lq.id).choSot.join(', ')} chưa có`, `, none for place ${kq.trangThai.get(lq.id).choSot.join(', ')}`) : '') + trangSo(new Set(lq.mc.map(m => x.mc.get(m).trang)).size) : chuaCat();
  r.ten = !lq.co ? { mc: '', mb: '', sh: '' } : { mc, sh: soSh ? (lq.loai === 'tam' ? `${soSh} shosai` : L('Quy cách', 'Specification')) : '', mb: lq.loai === 'tam' ? (lq.cho.length > 1 ? (lq.dang ? L('Chỗ ', 'Place ') + `${cho + 1}/${lq.cho.length}` : dem('chỗ', 'place')) : L('Vị trí', 'Position')) : lq.vung.size ? dem('vùng', 'region') : L('Không có vùng', 'No region') };
  r.xau = { sh: false, mc: lq.co && (hai || (!!lq.loc && tt2 === 'mau_thuan') || !lq.mc.length), mb: lq.co && !lq.vung.size && lq.loai !== 'tam' };
  return r;
}

// ============================================================ 3. GIAO DIỆN
const e = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const LOP_SO = { dung: 'ok', lech: 'mt', chua: 'thieu' };
const TT = { co: ['ok', 'Có', 'Present'], thieu: ['thieu', 'Thiếu', 'Missing'], mau_thuan: ['mt', 'Mâu thuẫn', 'Contradiction'] };
const cham = tt => `<i class="cham ${TT[tt][0]}" title="${L(TT[tt][1], TT[tt][2])}"></i>`;
const nut = (chon, chu, lop = '', them = '') => `<button type="button" class="${lop}" data-chon="${e(chon)}"${them}>${chu}</button>`;
const nutDt = (x, kq, id) => nut(`${x.dt.get(id).loai}:${id}`, cham(kq.trangThai.get(id).chung) + (x.dt.get(id).loai === 'y' ? L('Câu hỏi ', 'Question ') : '') + e(id), 'the');
const mauO = (x, m) => `<i class="mau" style="background:${mauMc(x.mau(m))}"></i>`;
export function chuLoi(x, l) {
  const o = l.tam?.join(', ') || `${l.tu}–${l.den} mm`, thieu = l.loai === 'thieu', nh = thieu ? L('Thiếu', 'Missing') : L('Mâu thuẫn', 'Contradiction');
  switch (l.loai) {
    case 'mau_thuan': return ['mt', nh, `${o}: ${L('cắt', 'section')} ${l.mat_cat.join(HAY())}?`];
    case 'sot': return ['mt', L('Sót', 'Missed'), `${o}: ${L('chưa có mặt cắt', 'no section')}`];
    case 'thua': return ['mt', L('Thừa', 'Surplus'), L(`Mặt cắt ${l.mat_cat}: không có vùng`, `Section ${l.mat_cat}: no region`)];
    case 'so_luong': return ['mt', L('Số lượng', 'Quantity'), `${l.dt}: ${soLuong(l)}`];
    case 'chua_gt': return ['thieu', L('Chưa giải thích', 'Unexplained'), `${l.dt}: ${l.ds.map(x.D).join(', ')}`];
    case 'chua_kl': return ['thieu', L('Chưa kết luận', 'No conclusion'), `${l.dt}: ${L('chưa có kết luận nào', 'no conclusion yet')}`];
    case 'lech_so': return ['mt', L('Lệch', 'Mismatch'), `${l.dt}: ${l.ds.map(x.D).join(', ')}`];
    case 'chua_kiem': return ['thieu', L('Chưa kiểm', 'Not checked'), `${l.dt}: ${l.ds.map(x.D).join(', ')}`];
    case 'lech_vung': return ['thieu', L('Lệch vùng', 'Region mismatch'), `${l.dt}: ${L('vùng chứa không khớp mặt cắt', 'its regions do not match its sections')}`];
    default: if (l.ten) { const t = x.D(l.ten); return [thieu ? 'thieu' : 'mt', nh, `${L('Câu hỏi', 'Question')} ${l.dt}: ${t[0].toLowerCase() + t.slice(1)}`]; } return ['thieu', nh, `${l.dt}: ${tenMuc(l.muc).toLowerCase()}`];
  }
}
const soLuong = l => L(`ghi ${l.ghi}, đếm được ${l.dem} chỗ`, `states ${l.ghi}, counted ${soIt(l.dem, 'place')}`);
export const mucDau = (x, kq, chon) => { const [loai, id] = tach(chon), t = kq.trangThai.get(id); if (!t || loai === 'mc' || loai === 'y') return ''; return Object.keys(t.muc).find(m => t.muc[m].tt === 'mau_thuan') || Object.keys(t.muc).find(m => t.muc[m].tt !== 'co') || Object.keys(t.muc).find(m => t.muc[m].chuaGt?.length) || (loai === 'tam' && x.cho('tam', id).length === 1 && x.vungCuaTam(id).length > 1 ? '2' : ''); };
export const dcDau = (x, kq, chon, muc) => { const [loai, id] = tach(chon), q = kq.trangThai.get(id)?.muc[muc]; if (!q) return ''; if (loai === 'tam' && String(muc) === '2' && (q.tt === 'mau_thuan' || x.cho('tam', id).length > 1)) return ''; const d = q.dcs.find(d => x.nguon(d.id).length); return d ? d.id : ''; };
// Danh mục: mỗi đối tượng một dòng, bấm vào thì mở ra các mục dẫn chứng của nó.
// thu: { gon: đang giấu phần chi tiết của đối tượng đang chọn, nhom: các nhóm đang thu }
export function danhMucHtml(x, kq, chon, muc, cho = -1, thu = {}) {
  const [loai, id, dc] = tach(chon), k = x.k, cac = ds => `<div class="cac">${ds.map(d => nutDt(x, kq, d)).join('')}</div>`;
  const lyDo = d => {
    const l = kq.loi.find(l => l.dt === d || l.tam?.includes(d)), so = kq.trangThai.get(d).choSot, mt = L('mâu thuẫn', 'contradiction'); if (!l) return ''; if (l.ten) return l.loai === 'thieu' ? L('còn thiếu', 'incomplete') : mt;
    return { mau_thuan: `${L('cắt', 'section')} ${l.mat_cat?.join(HAY())}?`, sot: so?.length ? L(`chỗ ${so.join(', ')} chưa có cắt`, `no section for place ${so.join(', ')}`) : L('chưa có cắt', 'no section'), thieu: L('thiếu ', 'missing: ') + tenMuc(l.muc).toLowerCase(), chua_gt: L('còn dữ kiện chưa giải thích', 'facts left unexplained'), chua_kl: L('chưa có kết luận', 'no conclusion'), lech_vung: L('lệch vùng', 'region mismatch'), so_luong: soLuong(l), lech_so: L(`${l.ds?.length} số lệch`, soIt(l.ds?.length, 'mismatch', 'mismatches')), chua_kiem: L(`${l.ds?.length} số chưa kiểm`, `${l.ds?.length} not checked`) }[l.loai] || mt;
  };
  const than = d => {
    const tt = kq.trangThai.get(d), tam = loai === 'tam', ten = Object.fromEntries(Object.entries(loai === 'y' ? tt.muc : tam ? MUC : MUC_SHITAJI).map(([m, q]) => [m, loai === 'y' ? x.D(q.dcs[0].ten) : L(...q)])), vs = tam ? x.vungCuaTam(d) : [];
    const nguonNut = (key, n) => `<button type="button" class="nguon" data-dc="${e(key)}" aria-pressed="${dc.split(',').some(d => d === key || key.startsWith(d + '.'))}">${L('Trang', 'Page')} ${n.trang}: ${e(x.D(n.doc))}</button>`;
    const cs = x.cho(loai, d), dsCho = loc => cs.map((p, i) => loc(p) ? `<button type="button" class="nguon" data-cho="${i}" aria-pressed="${i === cho}">${cham(p.mc.length === 1 ? 'co' : p.mc.length ? 'mau_thuan' : 'thieu')}${L('Chỗ', 'Place')} ${i + 1}, ${e(x.D(x.trang.get(p.trang)?.ten) || L('trang ', 'page ') + p.trang)}: ${p.mc.length ? L('cắt ', 'section ') + e(p.mc.join(', ')) : L('chưa có cắt', 'no section')}</button>` : '').join('');
    const trong = m => {
      const q = tt.muc[m]; let h = (q.vi ? `<p>${e(x.D(q.vi).replace(/\.$/, ''))}.</p>` : '') + (q.chuaGt?.length ? `<p class="ly">${L('Chưa kết luận nào giải thích', 'No conclusion explains')}: ${e(q.chuaGt.map(d => x.D(d.ten)).join(', '))}.</p>` : '');
      if (tam && m === '1' && cs.length > 1) return h + dsCho(() => true);
      if (tam && m === '2' && cs.length > 1) h += dsCho(p => !p.mc.length);
      if (tam && m === '2' && q.tt === 'mau_thuan') return h + vs.map(v => nguonNut('vung!' + v.id, v.nguon)).join('');
      const mcs = [...new Set(vs.map(v => v.mat_cat))]; if (tam && m === '2' && mcs.length > 1) h += mcs.map(q => `<p>${mauO(x, q)}${e(catMc(q))}: ${e(laPhanNao(x, kq, 'tam:' + d, q))}</p>`).join('');
      h += q.dcs.map(d => { const ds = x.nguon(d.id); return ds.map((n, i) => nguonNut(ds.length > 1 ? `${d.id}.${i + 1}` : d.id, n)).join(''); }).join('');
      const chung = [...new Set(q.dcs.flatMap(q => x.dungDc(q.id)))].filter(q => q !== d);
      return h + (chung.length ? `<details><summary>${L(`Dùng chung với ${chung.length} đối tượng khác`, `Shared with ${soIt(chung.length, 'other object')}`)}</summary>${cac(chung)}</details>` : '');
    };
    return `<div class="muc">${Object.keys(ten).map(m => `<button type="button" class="dong" data-muc="${m}" aria-expanded="${m === String(muc)}">${cham(tt.muc[m].tt === 'co' && tt.muc[m].chuaGt?.length ? 'thieu' : tt.muc[m].tt)}${tam || loai === 'y' ? m : m.slice(1)}. ${e(ten[m])}</button>${m === String(muc) ? `<div class="than">${trong(m)}</div>` : ''}`).join('')}` +
      k.ket_luan.filter(q => q.doi_tuong === d && !ketLuanChac(x, kq, q)).map(q => `<p class="hd hoi"><b>${L('Kết luận chưa chắc.', 'Uncertain conclusion.')}</b> ${e(x.D(q.noi_dung))}</p>`).join('') + (tt.chuaGt ? `<p class="hd hoi"><b>${L('Kết luận chưa đứng vững.', 'The conclusion does not stand yet.')}</b> ${L('Còn dữ kiện chưa giải thích', 'Facts left unexplained')}: ${e(tt.chuaGt.map(x.D).join(', '))}.</p>` : '') + k.hanh_dong.filter(q => q.doi_tuong === d).map(q => `<p class="hd ${q.loai === 'hoi' ? 'hoi' : ''}" title="${L('Quyết định: áp dụng lời giải để xử lý công việc cần làm', 'Decision: applying the explanation to the work at hand')}"><b>${L('Quyết định.', 'Decision.')}</b> ${e(x.D(q.noi_dung))}</p>`).join('') + '</div>';
  };
  const dong = d => { const mo = d.id === id && loai !== 'mc', l = lyDo(d.id), mr = mo && !thu.gon; return nut(`${d.loai}:${d.id}`, `${cham(kq.trangThai.get(d.id).chung)}<b>${e(d.id)}${d.loai === 'y' ? '.' : ''}</b>${d.loai === 'y' ? ' ' + e(x.D(d.ten)) : ''}${x.cho(d.loai, d.id).length > 1 ? ` <span class="so">${x.cho(d.loai, d.id).length} ${d.loai === 'tam' ? L('chỗ', 'places') : L('vùng', 'regions')}</span>` : ''}${l ? ` <span class="ly">${e(l)}</span>` : ''}`, mo ? 'dt chon' : 'dt', ` aria-expanded="${mr}"`) + (mr ? than(d.id) : ''); };
  const nhom = (ma, ten, n, html) => { const g = thu.nhom?.has(ma); return `<h3><button type="button" class="nhom" data-nhom="${e(ma)}" aria-expanded="${!g}">${ten} <span class="so">${n}</span></button></h3>${g ? '' : html}`; };
  const thua = kq.loi.filter(l => l.loai === 'thua').map(l => nut('mc:' + l.mat_cat, `${cham('mau_thuan')}<b>${e(catMc(l.mat_cat))}</b> <span class="ly">${L('thừa', 'surplus')}</span>`, 'dt', ` aria-expanded="${chon === 'mc:' + l.mat_cat}"`)).join('');
  const mcChon = loai === 'mc' ? (() => { const vs = x.vungCuaMc(id); return `<div class="hd"><b>${L('Mặt cắt', 'Section')} ${e(id)}</b>${vs.length ? cac([...new Set(vs.flatMap(v => x.tamTrong(v.tuyen, v.tu, v.den).map(p => p.doi_tuong)))].concat(x.shitaji.filter(q => x.mcCuaShitaji(q.id).includes(id)).map(q => q.id))) : `<p>${L('Không gắn với chỗ nào trên mặt bằng.', 'Not tied to any place on the plan.')}</p>`}</div>`; })() : '';
  return `<p class="nhe">${kq.loi.length ? L(`${kq.loi.length} chỗ cần xem, ghi chữ đỏ`, `${soIt(kq.loi.length, 'item')} to check, in red`) : L('Không có chỗ sót, mâu thuẫn hay thừa', 'Nothing missed, contradictory or surplus')}</p>${mcChon}${x.tam.length ? nhom('tam', L('Tấm', 'Panels'), x.tam.length, x.tam.map(dong).join('')) : ''}${(k.nhom || []).map(g => { const ds = x.y.filter(d => d.nhom === g.ma); return nhom('y-' + g.ma, e(x.D(g.ten)), ds.length, ds.map(dong).join('')); }).join('')}${x.shitaji.length ? nhom('shitaji', 'Shitaji', x.shitaji.length, x.shitaji.map(dong).join('')) : ''}${thua ? nhom('thua', L('Mặt cắt thừa', 'Surplus sections'), kq.loi.filter(l => l.loai === 'thua').length, thua) : ''}`;
}

// ---- khung nhìn một trang PDF: kéo, phóng to, vẽ nét
// Ghi chú (annotation) có sẵn trong trang PDF: đọc chữ, và cho PDF.js biết cái nào phải vẽ.
// Trang vẽ ở chế độ 'print' để không bị khựng khi cửa sổ bị che, mà chế độ đó bỏ qua ghi chú không có cờ in. Nên ở đây báo riêng cho từng cái: xem được trên màn hình thì vẽ, chỉ để in thì không.
const oNhin = v => (a, b, c, d) => { const [x, y] = v.convertToViewportPoint(a, b), [z, w] = v.convertToViewportPoint(c, d); return [Math.min(x, z), v.height - Math.max(y, w), Math.max(x, z), v.height - Math.min(y, w)]; };
// các ô của một ghi chú hay một link; chữ xuống dòng thì có nhiều ô
const oGhiChu = (g, o) => { const q = g.quadPoints, cac = []; for (let i = 0; q && i + 7 < q.length; i += 8) { const X = [0, 2, 4, 6].map(k => q[i + k]), Y = [1, 3, 5, 7].map(k => q[i + k]); cac.push(o(Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y))); } return cac.length ? cac : [o(...g.rect)]; };
export async function docGhiChu(doc, p) {
  const ds = await p.getAnnotations({ intent: 'any' }), v = p.getViewport({ scale: 1 }), xem = g => !((g.annotationFlags || 0) & 35), inRa = g => ((g.annotationFlags || 0) & 7) === 4, kho = doc.annotationStorage, lech = ds.filter(g => g.id && xem(g) !== inRa(g) && !kho.has(g.id));
  for (const g of lech) kho.setValue(g.id, { noPrint: !xem(g) }); const ve = lech.length ? { annotationMode: 3, printAnnotationStorage: kho.print } : { annotationMode: 1 }; for (const g of lech) kho.remove(g.id);
  // ô trên trang như người đọc thấy, kể cả khi trang bị xoay hay cắt mép; gốc dưới-trái như toạ độ của kho
  const o = oNhin(v);
  const chu = g => String(g.contentsObj?.str || g.richText?.str || '').replace(/\r\n?/g, '\n').trim(), theoId = new Map(ds.map(g => [g.id, g])), ra = new Map();
  const goc = g => { const da = new Set(); while (g.inReplyTo && theoId.has(g.inReplyTo) && !da.has(g.id)) { da.add(g.id); g = theoId.get(g.inReplyTo); } return g; };
  for (const g of ds) if (xem(g) && !['Popup', 'Link', 'Widget', 'FreeText'].includes(g.subtype) && g.rect) {
    const r = goc(g); if (!xem(r) || !r.rect) continue; if (!ra.has(r.id)) { ra.set(r.id, { o: oGhiChu(r, o), dau: r.subtype === 'Text' && !r.hasAppearance, cau: [] }); }
    if (chu(g)) ra.get(r.id).cau[g === r ? 'unshift' : 'push']({ ai: String(g.titleObj?.str || '').trim(), chu: chu(g) });
  }
  return { ve, cac: [...ra.values()].filter(g => g.cau.length), link: docLink(doc, p.pageNumber, ds, o) };
}
// Link nội bộ có sẵn trong trang PDF: ô bấm được, và trang đích (điền sau, vì mục lục có thể có hàng trăm link). Link ra web hay sang tệp khác thì bỏ qua.
export function docLink(doc, so, ds, o) {
  const lenh = { NextPage: so + 1, PrevPage: so - 1, FirstPage: 1, LastPage: doc.numPages }, ra = [];
  for (const g of ds) {
    const nd = g.dest?.length ? g.dest : null; if (g.subtype !== 'Link' || !g.rect || ((g.annotationFlags || 0) & 35) || g.url || g.unsafeUrl || (!nd && !Object.hasOwn(lenh, g.action))) continue;
    const l = { o: oGhiChu(g, o), trang: 0, dich: null }; ra.push(l); l.xong = (async () => {
      let d = nd; if (typeof d === 'string') d = await doc.getDestination(d); const n = !nd ? lenh[g.action] : !Array.isArray(d) ? 0 : Number.isInteger(d[0]) ? d[0] + 1 : d[0] ? await doc.getPageIndex(d[0]) + 1 : 0; if (!(n >= 1 && n <= doc.numPages)) return l;
      if (d?.[1]?.name === 'FitR' && d.length >= 6 && d.slice(2, 6).every(Number.isFinite)) { const v = (await doc.getPage(n)).getViewport({ scale: 1 }), h = oNhin(v)(...d.slice(2, 6)); h[0] = Math.max(0, h[0]); h[1] = Math.max(0, h[1]); h[2] = Math.min(v.width, h[2]); h[3] = Math.min(v.height, h[3]); if (h[2] > h[0] && h[3] > h[1] && dt(h) < .6 * v.width * v.height) l.dich = h; }       // link chỉ đúng một vùng trên trang đích; vùng gần bằng cả trang thì khỏi đánh dấu
      l.trang = n; return l;
    })().catch(() => l);
  }
  return ra;
}
const dt = o => (o[2] - o[0]) * (o[3] - o[1]);
// Link ngay dưới điểm bấm; nhiều link chồng nhau thì lấy ô nhỏ nhất.
export const linkTai = (n, x, y) => { let q = null, be = Infinity; for (const l of n?.link || []) if (l.trang) for (const o of l.o) if (trongO(x, y, o, 1) && dt(o) < be) { q = l; be = dt(o); } return q && { ...q, be }; };
const bo = cv => { if (cv) cv.width = cv.height = 0; };      // trả bộ nhớ ngay, Safari giữ khung cũ rất lâu
export class Khung {
  constructor(cv, ve, bam_, lat) { this.lat = lat; this.toi = 0; this.cv = cv; this.c = cv.getContext('2d'); this.ve = ve; this.bam = bam_; this.re = this.roi = null; this.trang = 0; this.v = { x: 0, y: 0, k: 1 }; this.nen = new Map(); this.doc = null; this.w = 0; this.h = 0; this.dich = null; this.suKien(); }
  // Đổi tệp thì xóa hình ngay: ô nào chưa có trang mới để vẽ phải trống, không được giữ hình của tệp cũ.
  datTep(doc) { this.roi?.(); this.doc = doc; this.nhip = null; for (const n of this.nen.values()) n.then(q => bo(q.cv), () => {}); this.nen.clear(); this.n = null; this.boNet(); this.trang = this.toi = 0; this.dich = null; this.vlai(); }
  // Đổi sang một khung vẽ mới. Trình duyệt xóa khung cũ khi nó bị chuyển từ cửa sổ này sang cửa sổ khác, nên không bao giờ chuyển khung cũ đi.
  doiCv(cv) { this.nhip = null; this.viec?.cancel(); this.viec = null; this.henXoa?.(); bo(this.net?.cv); this.net = null; this.cv = cv; this.c = cv.getContext('2d'); this.w = this.h = 0; this.suKien(); }
  get cs() { return this.cv.ownerDocument?.defaultView || globalThis; }      // cửa sổ đang chứa khung này, có thể là cửa sổ rời
  boNet() { bo(this.net?.cv); this.net = null; }
  T = (x, y) => [(x - this.v.x) * this.v.k + this.w / 2, (this.v.y - y) * this.v.k + this.h / 2];
  N = (px, py) => [(px - this.w / 2) / this.v.k + this.v.x, this.v.y - (py - this.h / 2) / this.v.k];
  doCo() { const r = this.cv.getBoundingClientRect(), d = Math.min(this.cs.devicePixelRatio || 1, 2.5), w = Math.round(r.width), h = Math.round(r.height); if (w < 10 || h < 10) return; if (w !== this.w || h !== this.h || d !== this.d) { this.roi?.(); this.w = w; this.h = h; this.d = d; this.cv.width = Math.round(w * d); this.cv.height = Math.round(h * d); this.boNet(); if (this.dich) this.nhay(this.dich, false); } this.vlai(); }
  async nenTrang(so) {
    if (!this.nen.has(so)) this.nen.set(so, (async () => { const p = await this.doc.getPage(so), v1 = p.getViewport({ scale: 1 }), s = Math.min(2, 3000 / Math.max(v1.width, v1.height)), v = p.getViewport({ scale: s }), cv = document.createElement('canvas'); cv.width = Math.ceil(v.width); cv.height = Math.ceil(v.height); const g = await docGhiChu(this.doc, p).catch(() => ({ ve: { annotationMode: 1 }, cac: [], link: [] })); await p.render({ intent: 'print', canvas: null, canvasContext: cv.getContext('2d'), viewport: v, ...g.ve }).promise; return { cv, W: v1.width, H: v1.height, p, ...g }; })());
    return this.nen.get(so);
  }
  // Sang trang so và để cả trang trong khung; ô o chỉ được đánh dấu, không phóng to. Người đọc đang tự phóng to đúng chỗ đó thì giữ nguyên.
  async den(so, o, em = true) {
    this.roi?.(); this.toi = so; const doc = this.doc, luot = this.luot = (this.luot || 0) + 1, n = await this.nenTrang(so); if (doc !== this.doc || luot !== this.luot) return;
    const cung = this.trang === so; this.trang = so; this.n = n; this.boNet(); const cu = this.dich; this.dich = [0, 0, n.W, n.H]; this.dau = o || this.dich; if (cung && cu && this.w && o) { const [a, b] = this.T(o[0], o[3]), [c, d] = this.T(o[2], o[1]); if (a >= 0 && b >= 0 && c <= this.w && d <= this.h) return this.vlai(); } this.nhay(this.dich, em && cung);
  }
  // Cùng trang, sang chỗ khác: giữ độ phóng to. Chỗ mới đang thấy trọn thì đứng yên; không thì dời sang, đang nhìn góc nào của chỗ cũ thì tới đúng góc đó của chỗ mới.
  giu(o, cu) {
    this.roi?.(); if (!o || !this.w) return this.vlai(); const [a, b] = this.T(o[0], o[3]), [c, d] = this.T(o[2], o[1]); if (a >= -1 && b >= -1 && c <= this.w + 1 && d <= this.h + 1) return this.vlai();
    const { x, y, k } = this.v, g = q => [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2], [u, v] = g(o), [p, q] = cu && trongO(x, y, cu) ? g(cu) : [x, y]; this.dau = o; this.nhay([u + x - p, v + y - q, u + x - p, v + y - q], true, k);
  }
  nhay(o, em, k = Math.min(this.w / (o[2] - o[0]), this.h / (o[3] - o[1]), 6)) {
    if (!this.w) return; const d = { x: (o[0] + o[2]) / 2, y: (o[1] + o[3]) / 2, k };
    if (!em || globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { this.v = d; return this.vlai(); }
    let t0; const a = { ...this.v }, l = this.nhip = {}; const buoc = t => { if (l !== this.nhip) return; t0 ??= t; const u = Math.min(1, Math.max(0, (t - t0) / 260)), q = 1 - (1 - u) ** 3; this.v = { x: a.x + (d.x - a.x) * q, y: a.y + (d.y - a.y) * q, k: a.k * (d.k / a.k) ** q }; this.vlai(); if (u < 1) this.cs.requestAnimationFrame(buoc); }; this.cs.requestAnimationFrame(buoc);
  }
  phong(f, px = this.w / 2, py = this.h / 2) { this.roi?.(); this.nhip = null; const [x, y] = this.N(px, py), k = Math.max(.15, Math.min(12, this.v.k * f)); this.v.k = k; this.v.x = x - (px - this.w / 2) / k; this.v.y = y + (py - this.h / 2) / k; this.vlai(); }
  vlai() {
    const { c, d, v, n } = this; if (!this.w) return; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, this.w, this.h); if (!n || !this.trang) return;
    const [X, Y] = this.T(0, n.H); c.fillStyle = '#fff'; c.fillRect(X, Y, n.W * v.k, n.H * v.k);
    const g = this.net; if (g && g.x === v.x && g.y === v.y && g.k === v.k) { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(g.cv, 0, 0); c.setTransform(d, 0, 0, d, 0, 0); } else { c.imageSmoothingQuality = 'high'; c.drawImage(n.cv, X, Y, n.W * v.k, n.H * v.k); this.henNet(); }
    this.ve?.(c, this.T, [this.w, this.h], this.trang);
    for (const g of n.cac) if (g.dau) { const [x, y] = this.T(g.o[0][0], g.o[0][3]); c.fillStyle = '#ffd84d'; c.fillRect(x, y, 16, 16); c.strokeStyle = MUC_DEN; c.lineWidth = 1.5; c.strokeRect(x, y, 16, 16); c.beginPath(); for (const k of [5, 8, 11]) { c.moveTo(x + 3, y + k); c.lineTo(x + 13, y + k); } c.stroke(); }       // giấy ghi chú không kèm hình thì tự vẽ dấu
  }
  henNet() { this.henXoa?.(); const cs = this.cs, h = cs.setTimeout(() => this.lamNet().catch(() => {}), 140); this.henXoa = () => cs.clearTimeout(h); }
  async lamNet() {                   // vẽ lại phần đang nhìn ở độ nét thật
    const { d, n } = this, v = { ...this.v }, [X, Y] = this.T(0, n.H), cv = document.createElement('canvas'); cv.width = this.cv.width; cv.height = this.cv.height;
    this.viec?.cancel(); const viec = this.viec = n.p.render({ intent: 'print', canvas: null, canvasContext: cv.getContext('2d'), viewport: n.p.getViewport({ scale: v.k * d, offsetX: X * d, offsetY: Y * d }), ...n.ve }); try { await viec.promise; } catch { return bo(cv); }
    if (this.viec !== viec || this.n !== n) return bo(cv); this.viec = null; if (cv.width !== this.cv.width || cv.height !== this.cv.height) return bo(cv); bo(this.net?.cv); this.net = { cv, ...v }; if (v.x === this.v.x && v.y === this.v.y && v.k === this.v.k) this.vlai();
  }
  suKien() {
    const cv = this.cv, ds = new Map(); let di = 0, kc = 0; const tai = q => { const r = cv.getBoundingClientRect(); return [q.clientX - r.left, q.clientY - r.top]; };
    cv.addEventListener('pointerdown', q => { this.re?.(null); ds.set(q.pointerId, tai(q)); di = ds.size > 1 ? 99 : 0; cv.setPointerCapture?.(q.pointerId); kc = 0; });
    cv.addEventListener('pointermove', q => {
      const p = tai(q), a = ds.get(q.pointerId); if (!a) { cv.style.cursor = this.n && this.bam && this.bam(...this.N(...p), this.trang, true) ? 'pointer' : 'grab'; this.re?.(p); return; }
      if (ds.size === 2) { ds.set(q.pointerId, p); const [m, l] = [...ds.values()], K = Math.hypot(m[0] - l[0], m[1] - l[1]); if (kc) this.phong(K / kc, (m[0] + l[0]) / 2, (m[1] + l[1]) / 2); kc = K; return; }
      di += Math.hypot(p[0] - a[0], p[1] - a[1]); if (di < 4) return; this.roi?.(); ds.set(q.pointerId, p); this.nhip = null; this.v.x -= (p[0] - a[0]) / this.v.k; this.v.y += (p[1] - a[1]) / this.v.k; cv.style.cursor = 'grabbing'; this.vlai();
    });
    const het = q => { const co = ds.delete(q.pointerId); if (co && q.type === 'pointerup' && di < 4 && this.n) { const p = tai(q), hien = q.pointerType === 'touch' && this.re?.(p); this.bam?.(...this.N(...p), this.trang, false, p, hien); } };       // màn hình chạm không có rê chuột nên chạm là hiện ghi chú
    cv.addEventListener('pointerup', het); cv.addEventListener('pointercancel', het);
    cv.addEventListener('pointerleave', q => { if (q.pointerType !== 'touch') this.re?.(null); });       // nhấc ngón tay cũng tính là rời ô, lúc đó ghi chú vừa hiện phải còn lại
    cv.addEventListener('contextrestored', () => { if (cv !== this.cv || !this.trang) return; this.nen.clear(); this.net = null; this.den(this.trang, this.dau, false); });      // máy lấy lại bộ nhớ hình rồi trả thì vẽ lại
    // lăn: lật trang; giữ Ctrl hoặc ⌘ rồi lăn, hay chụm hai ngón: phóng to. Hết trang thì để trang web tự cuộn.
    let tich = 0, cuoi = 0, vua = 0;
    cv.addEventListener('wheel', q => {
      if (q.ctrlKey || q.metaKey) { q.preventDefault(); return this.phong(Math.exp(-q.deltaY * (q.deltaMode ? .05 : q.ctrlKey ? .01 : .0025)), ...tai(q)); }
      const h = Math.sign(q.deltaY), t = performance.now(), hep = this.cs.matchMedia?.('(max-width: 699px)').matches; if (!h || Math.abs(q.deltaX || 0) > Math.abs(q.deltaY)) return;
      const moi = t - cuoi > 160 || h !== Math.sign(tich || h); cuoi = t; if (!this.lat?.(h, true)) { if (!hep || t - vua < 600) q.preventDefault(); return; }
      q.preventDefault(); if (moi) tich = 0; tich += q.deltaMode ? h * 60 : q.deltaY; if (!moi && (t - vua < 300 || Math.abs(tich) < 120)) return; tich = h; vua = t; this.lat(h);       // cú lăn đầu lật ngay, lăn liên tục thì lật đều
    }, { passive: false });
  }
}

export async function khoiDong(cauHinh = {}) {
  const the = new Map(), $ = i => the.get(i) || (the.set(i, document.getElementById(i)), the.get(i)), S = { chon: '', muc: '', cho: -1, lon: '', lonRoi: false, thu: { gon: false, nhom: new Set() }, x: null, kq: null, doc: null, ten: '', mau: 0 };
  let loiNhan = () => '';       // câu đang báo, viết lại được khi đổi ngôn ngữ
  const bao = (vi, en = vi, lop = '') => { loiNhan = typeof vi === 'function' ? vi : () => L(vi, en); const b = $('bao'), c = loiNhan(); b.textContent = c; b.className = lop; b.hidden = !c; };
  const luu = { doc: () => { try { return localStorage.getItem('nghiapdf-ngon-ngu'); } catch { return null; } }, ghi: n => { try { localStorage.setItem('nghiapdf-ngon-ngu', n); } catch { } } }, diaChi = cauHinh.diaChi || globalThis.location?.href || 'about:blank';
  datNgonNgu(cauHinh.ngonNgu || chonNgonNgu(diaChi, luu.doc(), [...(globalThis.navigator?.languages || [])]));
  for (const n of document.querySelectorAll('[id]')) the.set(n.id, n);       // nhớ sẵn mọi phần tử trước khi có ô nào sang cửa sổ khác
  chuTinh(document); if (NN === 'en') for (const n of the.values()) if (n.dataset?.enDau) n.textContent = n.dataset.enDau;       // nút đổi chữ theo trạng thái: data-en-dau chỉ dùng lúc mở trang
  bao('Đang mở bản vẽ mẫu…', 'Opening the sample drawing…');
  let lib; try { const w = await import(cauHinh.worker || './pdfjs/pdf.worker.min.mjs'); globalThis.pdfjsWorker = w; lib = await import(cauHinh.pdfjs || './pdfjs/pdf.min.mjs'); lib.GlobalWorkerOptions.workerSrc = cauHinh.worker || './pdfjs/pdf.worker.min.mjs'; }
  catch (l) { bao('Không nạp được PDF.js nên chưa mở được tệp nào. Lỗi: ' + l.message, 'PDF.js could not be loaded, so no file can be opened. Error: ' + l.message, 'xau'); throw l; }
  const moTep = b => lib.getDocument({ data: b, disableFontFace: true, isEvalSupported: false, verbosity: 0 }).promise;
  // Bấm trúng cái gì chọn cái đó, bấm chỗ trống thì phóng to ô. Đang xem một đối tượng thì ba ô dẫn chứng không tự đổi sang đối tượng khác: chỉ hiện nút "Mở tấm này" cạnh chỗ bấm.
  const bamKhung = w => (x, y, tr, thu, p, hien) => {
    const l = linkTai(cua[w].n, x, y); if (!S.x) { if (thu) return l; if (l) moLink(w, l); return l; } const t = trung(S.x, S.kq, tr, x, y); if (thu) return t || l; anMo();
    if (l && !nhanThang(t, l, tr, x, y)) { moLink(w, l, p); return l; } if (!t && !hien) { moLon(w); return t; } const lan = ++luotBam, xong = t && bamVat(w, t, x, y, tr, p); if (l) Promise.resolve(xong).then(() => { if (lan === luotBam && cua[w].toi === tr && !dangMo(l.trang) && !chuTrangKq(S.x, l.trang).includes(t)) hienLink(w, l, p); }); return t;
  };
  // Link nằm trên một nhãn (tấm, shitaji, ký hiệu cắt, câu hỏi) hay một con số: nhãn và con số thắng, trừ khi link nhỏ hơn hẳn. Link vẫn mở được bằng nút "Mở trang ..." cạnh chỗ bấm. Link nằm trong một hình lớn thì link thắng.
  let luotBam = 0; const dangMo = so => { const d = S.x && cuaCua(S.x, so); return !!d && cua[d].toi === so; };
  function nhanThang(t, l, tr, x, y) {
    const [loai, id] = tach(t), { k, dt: ds, mc: mcs } = S.x, d = ds.get(id), o = (loai === 'ct' ? k.chi_tieu.filter(q => q.id === id) : loai === 'mc' ? mcs.get(id).ky_hieu : loai === 'y' ? [d.o] : d ? [...d.aiban.map(a => ({ trang: a.trang, o: a.hinh || a.o })), d.o] : []).find(q => q?.trang === tr && trongO(x, y, q.o));
    return !!o && l.be >= dt(o.o) / 2;
  }
  function bamVat(w, t, x, y, tr, p) {
    if (t.startsWith('ct:')) return chonCt(t.slice(3));
    const i = cuaCua(S.x, tr) === 'mb' ? choTai(S.x, t, tr, x, y) : -1, goc = S.chon.split('#')[0], [loai, id] = tach(t); if (!S.kq.trangThai.has(tach(goc)[1]) || goc.startsWith('mc:') || t === goc) return chon(t, undefined, undefined, i);
    if (loai === 'mc' && lienQuan(S.x, goc).mc.includes(id)) {       // hình hay ký hiệu của mặt cắt mà chính đối tượng này dùng: như bấm nút của mặt cắt đó ở thanh trên ô Cắt
      const ct = (S.x.mc.get(id).chi_tiet || []).findIndex(q => q.trang === tr && trongO(x, y, q.o)), loc = 'mc:' + id + (ct >= 0 ? '|' + ct : ''), nhieu = lienQuan(S.x, goc).mc.flatMap(m => [m, ...(S.x.mc.get(m).chi_tiet || [])]).length > 1; return chon(goc, S.muc, '', !nhieu ? S.cho : S.cho === loc ? -1 : loc, mb.trang);
    }
    hienMo(w, t, i, p);
  }
  // Mở trang đích ở đúng ô của trang đó (tệp không có kho, hay trang không thuộc ô nào, thì mở ngay tại ô vừa bấm). Lựa chọn trong Danh mục giữ nguyên.
  // Trang đích là bản kết quả của đối tượng khác: đang xem một đối tượng thì chỉ hiện nút "Mở tấm này", chưa chọn gì thì chọn luôn. Trả về true khi đã mở trang.
  const vang = w => w === 'sh' ? null : $('vang-' + w);       // dòng báo đỏ của ô; ô Shosai không có
  const lk = {};       // ô nào đang xem trang do link mở: { trang, dich, truoc: những chỗ đã xem trước đó }
  const quaLink = w => lk[w]?.trang === cua[w].toi ? lk[w] : null;
  // Trang so là kết quả của những đối tượng nào; link nên hiểu là của ai: đúng vùng link chỉ tới, rồi đối tượng đang xem, rồi cái đầu tiên.
  const chuTrangKq = (x, so) => [...(x.k.ket_qua || []), ...(x.k.chi_tieu || [])].filter(q => q.trang === so && x.dt.has(q.doi_tuong)).map(q => `${x.dt.get(q.doi_tuong).loai}:${q.doi_tuong}`);
  const cuaTrang_ = (x, so, dich) => { const goc = S.chon.split('#')[0], q = dich && (x.k.ket_qua || []).find(q => q.trang === so && q.o && x.dt.has(q.doi_tuong) && trongO((dich[0] + dich[2]) / 2, (dich[1] + dich[3]) / 2, q.o)), ds = chuTrangKq(x, so); return q ? `${x.dt.get(q.doi_tuong).loai}:${q.doi_tuong}` : ds.includes(goc) ? goc : ds[0] || ''; };
  async function moLink(w, l, p) {
    const x = S.x, so = l.trang, d = x && cuaCua(x, so) || w, k = cua[d], c = d === 'kq' && x ? cuaTrang_(x, so, l.dich) : '', goc = S.chon.split('#')[0];
    if (c && c !== goc) { if (S.kq.trangThai.has(tach(goc)[1]) && !goc.startsWith('mc:')) hienMo(w, c, -1, p, so); else await chon(c, undefined, undefined, -1, 0, so); return false; }
    const cu = quaLink(d), yen = k.toi === so && d !== w; lk[d] = { trang: so, dich: l.dich, truoc: [...(cu?.truoc || []), { trang: k.toi, v: { ...k.v }, dich: cu?.dich, link: !!cu, vang: vang(d)?.hidden }] };
    if (S.lon && S.lon !== d && !(ngoai && d === 'kq')) { S.lon = ''; veCo(); } if (vang(d)) vang(d).hidden = true; if (yen) k.vlai(); else await k.den(so); if (k.toi === so) { theTrang(); if (x) veVi(); } return true;
  }
  async function veLink(w) {
    const q = quaLink(w), t = q?.truoc.at(-1); if (!t) return; if (t.link) lk[w] = { trang: t.trang, dich: t.dich, truoc: q.truoc.slice(0, -1) }; else delete lk[w];
    const k = cua[w]; if (vang(w)) vang(w).hidden = t.vang; if (!t.trang) { k.toi = k.trang = 0; k.n = k.dich = null; k.vlai(); return theTrang(); } if (t.trang !== k.toi) await k.den(t.trang, undefined, false); if (k.toi !== t.trang) return; k.nhip = null; k.v = { ...t.v }; k.vlai(); theTrang(); if (S.x) veVi();
  }
  // Trang do link mở mà không thuộc đối tượng đang chọn, hay link chỉ đúng một vùng: hiện như lúc chưa chọn gì, để không bị phủ trắng. Còn lại vẫn đánh dấu đối tượng đang chọn.
  const chonVe = w => { const q = cua[w].trang === cua[w].toi && quaLink(w); return q && S.chon && (q.dich || !(trangLienQuan(S.x, S.chon, S.cho, w) || []).includes(q.trang)) ? ['', -1] : [S.chon, S.cho]; };
  const veDich = (w, c, T) => { const q = quaLink(w); if (q?.dich && cua[w].trang === q.trang) veDichLink(c, T, q.dich); };
  // Nút "Mở tấm này": dùng data-chon như mọi nút chọn đối tượng, data-cho là chỗ vừa bấm
  const anMo = () => { for (const w of ['kq', 'mb', 'mc', 'sh']) $('mo-' + w).hidden = $('lk-' + w).hidden = true; };
  const hienLink = (w, l, p = [0, 0]) => { const n = $('lk-' + w); n.dataset.link = l.trang; n.dataset.tu = w; n.dataset.dich = l.dich ? l.dich.join() : ''; n.textContent = L('Mở trang ', 'Open page ') + l.trang; n.hidden = false; datCanh(n, cua[w], $('mo-' + w).hidden ? p : [p[0], p[1] + 38]); };
  function hienMo(w, t, i, p, trkq) {       // trkq: mở đúng trang này của bản kết quả
    const [loai, id] = tach(t), n = $('mo-' + w); n.dataset.chon = t; n.dataset.cho = i; if (trkq) n.dataset.trkq = trkq; else delete n.dataset.trkq; n.textContent = (loai === 'tam' ? L('Mở tấm này: ', 'Open this panel: ') : loai === 'shitaji' ? L('Mở shitaji này: ', 'Open this shitaji: ') : loai === 'mc' ? L('Xem mặt cắt này: ', 'View this section: ') : L('Mở câu hỏi này: ', 'Open this question: ')) + id; n.hidden = false; datCanh(n, cua[w], p);
  }
  // đặt một mảnh nhỏ cạnh điểm p trong ô, không để tràn ra ngoài
  const datCanh = (n, k, p) => { const r = n.offsetWidth || 0, c = n.offsetHeight || 0, x = p ? p[0] : 0, y = p ? p[1] : 0; n.style.left = Math.max(4, Math.min(k.w - r - 4, x + 14)) + 'px'; n.style.top = Math.max(4, y + 16 + c > k.h ? y - c - 10 : y + 16) + 'px'; };
  // Rê chuột: hiện ghi chú của con số, và ghi chú có sẵn trong tệp PDF. Chỉ để đọc.
  const reKhung = w => p => {
    const n = $('ghi-' + w), k = cua[w]; if (!p || !k.n || !k.trang) { n.hidden = true; return; } const [x, y] = k.N(...p); let h = '';
    if (S.x && w === 'kq') { const t = trung(S.x, S.kq, k.trang, x, y), q = t.startsWith('ct:') && S.x.k.chi_tieu.find(q => q.id === t.slice(3)); if (q) { const tt = trangThaiSo(S.x, S.kq, q), gc = ghiChuSo(q); h += `<b>${e(S.x.D(q.ten))}: ${e(S.x.D(q.gia_tri))}</b><span class="tag ${LOP_SO[tt.ma]}">${e(tt.ly)}</span>${gc ? `<p>${e(S.x.D(gc))}</p>` : ''}`; } }
    for (const g of k.n.cac) if (g.o.some(o => trongO(x, y, o, 2)) || (g.dau && x >= g.o[0][0] && x <= g.o[0][0] + 16 / k.v.k && y <= g.o[0][3] && y >= g.o[0][3] - 16 / k.v.k)) h += g.cau.map((c, i) => `<p${i ? ' class="tra"' : ''}>${c.ai ? `<b>${e(c.ai)}:</b> ` : ''}${e(c.chu)}</p>`).join('');
    const l = linkTai(k.n, x, y); if (l) h += `<p>${L('Link tới trang', 'Link to page')} ${l.trang}${S.x?.trang.get(l.trang)?.ten ? ': ' + e(S.x.D(S.x.trang.get(l.trang).ten)) : ''}</p>`;
    n.hidden = !h; if (h) { n.innerHTML = h; datCanh(n, k, p); } return !!h;
  };
  const mb = new Khung($('cv-mb'), (c, T, g, t) => { veDich('mb', c, T); if (!S.x) return; const [h, i] = chonVe('mb'); veMatBang(c, T, g, S.x, S.kq, h, t, false, i); }, bamKhung('mb'));
  const mc = new Khung($('cv-mc'), (c, T, g, t) => { veDich('mc', c, T); if (!S.x) return; const [h, i] = chonVe('mc'); veTrangKhac(c, T, g, S.x, S.kq, h, t, i); }, bamKhung('mc'));
  const kq_ = new Khung($('cv-kq'), (c, T, g, t) => { veDich('kq', c, T); if (S.x) veKetQua(c, T, g, S.x, S.kq, S.chon, t, S.cho); }, bamKhung('kq'));
  const sh = new Khung($('cv-sh'), (c, T, g, t) => { veDich('sh', c, T); if (!S.x) return; const [h, i] = chonVe('sh'); veTrangKhac(c, T, g, S.x, S.kq, h, t, i); }, bamKhung('sh'));
  const cacKhung = [mb, mc, sh, kq_], cua = { kq: kq_, mb, mc, sh }; for (const [w, k] of Object.entries(cua)) { k.re = reKhung(w); k.roi = () => { $('ghi-' + w).hidden = $('mo-' + w).hidden = $('lk-' + w).hidden = true; }; }
  const trangCua = w => [...Array(S.doc?.numPages || 0)].map((_, i) => i + 1).filter(i => !S.x || cuaCua(S.x, i) === w);
  // Lật trang trong một ô: đang chọn gì thì chỉ đi trong các trang của nó, chưa chọn gì thì đi mọi trang. Riêng ô Kết quả đi theo buocKq, các ô dẫn chứng đổi theo.
  const trangLat = w => { const ds = w !== 'kq' && S.x && S.chon ? trangLienQuan(S.x, S.chon, S.cho, w) : null; return !ds ? trangCua(w) : ds.length ? ds : [cua[w].toi]; };
  // Đang ở một trang do link mở, ngoài các trang của đối tượng: lăn hay lật thì về lại các trang của nó.
  const trangKe = (w, h) => { const ds = trangLat(w), i = ds.indexOf(cua[w].toi); return i < 0 ? ds[h > 0 ? 0 : ds.length - 1] : ds[i + h]; };
  // Ô Kết quả đang ở bước nào. Đối tượng đang chọn không có trang kết quả thì tính từ chỗ của nó trong Danh mục.
  function buocKe(h) {
    const { ds, buoc } = buocKq(S.x), id = tach(S.chon)[1], co = S.kq.trangThai.has(id) && !S.chon.startsWith('mc:'), t = co && !$('vang-kq').hidden ? 0 : kq_.toi; let i = co ? buoc.findIndex(b => b.id === id && b.trang === t) : -1; if (i < 0) i = buoc.findIndex(b => !b.id && b.trang === t);
    if (i < 0 && co && buoc.some(b => b.id === id)) return h > 0 ? buoc.find(b => b.id === id) : buoc.filter(b => b.id === id).at(-1);       // đang xem một trang khác qua link: về lại trang của nó
    if (i < 0 && co) { const v = ds.indexOf(id); let truoc = -1; buoc.forEach((b, j) => { if (b.id && ds.indexOf(b.id) < v) truoc = j; }); return buoc[h > 0 ? truoc + 1 : truoc]; }
    if (i < 0) i = buoc.findIndex(b => b.trang === t); return buoc[i + h];
  }
  async function lat(w, h, thu) {
    if (w === 'kq' && S.x) {
      const b = buocKe(h); if (thu || !b) return !!b; const goc = S.chon.split('#')[0], c = b.id && `${S.x.dt.get(b.id).loai}:${b.id}`; if (c && c !== goc) return chon(c, undefined, undefined, -1, 0, b.trang);
      delete lk.kq; $('vang-kq').hidden = true; await kq_.den(b.trang); theTrang(); return veVi();
    }
    const so = trangKe(w, h); if (thu || !so) return !!so; delete lk[w]; const { x, kq } = S, goc = S.chon.split('#')[0];
    let o; if (x && goc) { if (w === 'mb') { const d = dichDen(x, kq, goc, -1, so).mb; if (d.trang === so && x.cho(...tach(goc)).length) o = d.o; } else { const ms = lienQuan(x, goc).mc.map(m => x.mc.get(m)).flatMap(m => [m, ...(m.chi_tiet || [])]).filter(m => m.trang === so); if (w === 'mc' && ms.length) o = hopChung(ms.map(m => m.o)); } if (w === 'mb' || w === 'mc') $('vang-' + w).hidden = true; }
    await cua[w].den(so, o); theTrang(); if (x) veVi();
  }
  for (const [w, k] of Object.entries(cua)) k.lat = (h, thu) => { if (!thu) { lat(w, h); return true; } return w === 'kq' && S.x ? !!buocKe(h) : !!trangKe(w, h); };
  // Bình thường các ô chia đều. Nút Phóng to, hay bấm vào chỗ trống của ô: ô đó chiếm trọn cửa sổ của nó, bấm lần nữa thì thu về.
  // Cửa sổ rời của Kết quả có trạng thái riêng.
  const dangLon = w => ngoai && w === 'kq' ? S.lonRoi : S.lon === w;
  function moLon(w) { if (ngoai && w === 'kq') S.lonRoi = !S.lonRoi; else S.lon = S.lon === w ? '' : w; veCo(); }
  function veCo() {
    for (const v of ['kq', 'mb', 'mc', 'sh']) { const n = $('lon-' + v), o = $('w-' + v).classList, l = dangLon(v); o.toggle('day', l); n.textContent = l ? L('Thu nhỏ', 'Shrink') : L('Phóng to', 'Enlarge'); n.setAttribute('aria-pressed', l); }
  }
  const tenCua = () => { const x = S.x; for (const w of Object.keys(cua)) $('tieu-' + w).textContent = x ? x.D(x.boCuc.cua_so.find(c => O[c.vai] === w)?.ten) || '' : L('Cửa sổ ', 'Window ') + (w === 'mb' ? 1 : 2); };
  function hienBoCuc() {       // hiện đúng các ô mà tệp có
    const x = S.x, co = w => x ? x.boCuc.cua_so.some(c => O[c.vai] === w) : w === 'mc' || w === 'mb';
    for (const w of Object.keys(cua)) { $('w-' + w).hidden = !co(w); $('ten-' + w).textContent = ''; } tenCua();
    $('nhom-xem').dataset.so = ['mb', 'mc', 'sh'].filter(co).length; S.lon = ''; S.lonRoi = false; veCo();
  }
  const cacCho = () => { const [l, id] = tach(S.chon); return S.x ? S.x.cho(l, id) : []; }, soCho = i => { const ds = cacCho(); return ds.length > 1 ? ds.filter(p => p.trang === i).length : 0; };
  // Thanh dưới tiêu đề ô Bằng: đối tượng có mấy chỗ, nằm ở những trang nào, đi qua từng chỗ
  function veVi() {
    // thanh ở ô Cắt: đối tượng dùng những mặt cắt nào, mỗi mặt cắt ở trang nào
    const goc = S.chon.split('#')[0], [loai, id, dcs] = tach(S.chon), ms = S.x && goc ? lienQuan(S.x, goc).mc : [], dang = cacCho()[S.cho], v = $('vi-mc'), nghi = loai === 'tam' && S.kq.trangThai.get(id).muc[2].tt === 'mau_thuan', nut2 = (d, an, chu) => `<button type="button" ${d} aria-pressed="${!!an}" title="${chu.replace(/<[^>]*>/g, '')}">${chu}</button>`;
    const ds1 = ms.flatMap(m => { const q = S.x.mc.get(m), p = laPhanNao(S.x, S.kq, goc, m); return [nut2(`data-loc="${e(m)}"`, S.cho === 'mc:' + m || dang?.mc.includes(m), `${mauO(S.x, m)}<b>${e(catMc(m))}</b>${p && ms.length > 1 ? ': ' + e(p + (nghi ? '?' : '')) : ''} <span class="so">${L('trang', 'page')} ${q.trang}</span>`), ...(q.chi_tiet || []).map((t, i) => nut2(`data-loc="${e(m)}|${i}"`, S.cho === `mc:${m}|${i}`, `${mauO(S.x, m)}${e(S.x.D(t.ten))} <span class="so">${L('trang', 'page')} ${t.trang}</span>`))]; });
    if (loai === 'y') ds1.push(...[...new Map(lienQuan(S.x, goc).moi.filter(n => cuaCua(S.x, n.trang) === 'mc').map(n => [n.dan_chung, n])).values()].map(n => nut2(`data-dcsh="${e(n.dan_chung)}"`, dcs.split(',').includes(n.dan_chung), `${e(n.ten)} <span class="so">${L('trang', 'page')} ${n.trang}</span>`)));
    v.hidden = ds1.length < 2; if (!v.hidden) v.innerHTML = ds1.join('') + (typeof S.cho === 'string' ? '<button type="button" data-loc="">' + L('Bỏ lọc', 'Clear filter') + '</button>' : '');
    // thanh ở ô Shosai: những chỗ của đối tượng nằm trong ô này
    const os = S.x?.cua('chi_tiet') && S.kq.trangThai.has(id) ? S.x.oShosai(id) : [], z = $('vi-sh'); z.hidden = os.length < 2; if (!z.hidden) z.innerHTML = os.map(d => nut2(`data-dcsh="${e(d.id)}"`, dcs.split(',').some(q => q.split('.')[0] === d.id), `${e(S.x.D(d.ten))} <span class="so">${L('trang', 'page')} ${S.x.nguon(d.id)[0].trang}</span>`)).join(''); for (const h of [v, z]) { const n = h.querySelector?.('[aria-pressed=true]'); if (n) h.scrollLeft = Math.max(0, n.offsetLeft - h.offsetLeft - 40); }       // nút đang chọn luôn nằm trong tầm nhìn
    const ds = cacCho(), b = $('vi-mb'); b.hidden = ds.length < 2; if (b.hidden) return; const tam = tach(S.chon)[0] === 'tam', ten = tam ? L('Chỗ', 'Place') : L('Vùng', 'Region'), tr = [...new Set(ds.map(p => p.trang))];
    b.innerHTML = `<button type="button" data-di="-1" aria-label="${L(ten + ' trước', 'Previous ' + ten.toLowerCase())}">‹</button><b>${!(S.cho >= 0) ? L(`${ds.length} ${ten.toLowerCase()}`, soIt(ds.length, ten.toLowerCase())) : `${ten} ${S.cho + 1}/${ds.length}`}</b><button type="button" data-di="1" aria-label="${L(ten + ' sau', 'Next ' + ten.toLowerCase())}">›</button>` + tr.map(i => { const o = ds.filter(p => p.trang === i); return `<button type="button" data-trmb="${i}" aria-pressed="${i === mb.trang}">${o.some(p => !p.mc.length) ? cham('mau_thuan') : ''}${e(S.x.D(S.x.trang.get(i)?.ten) || L('Trang ', 'Page ') + i)}: ${o.length}</button>`; }).join('');
  }
  // Số đếm trên đầu ô Kết quả: đang chọn gì thì đếm của nó, chưa chọn thì đếm cả tệp
  function veDemSo() {
    const n = $('dem-so'), { x, kq } = S; n.hidden = !x?.k.chi_tieu?.length; if (n.hidden) return; const id = tach(S.chon)[1], co = kq.trangThai.has(id) && !S.chon.startsWith('mc:'), d = co ? demSo(x, kq, x.chiTieu(id)) : kq.demSo ??= demSo(x, kq, x.k.chi_tieu);
    n.innerHTML = `<b>${co ? e(id) : L('Cả tệp', 'Whole file')}</b>` + [['dung', L('Chắc', 'Certain')], ['lech', L('Lệch, chưa chắc', 'Mismatch, uncertain')], ['chua', L('Chưa kiểm', 'Not checked')]].map(([m, t]) => `<span class="tag ${LOP_SO[m]}">${t}: ${d[m]}</span>`).join('');
  }
  // ô Kết quả đang ở trang chưa ghi của đối tượng nào
  const trangLe = () => !!S.x && !!S.chon && kq_.toi > 0 && buocKq(S.x).buoc.some(b => !b.id && b.trang === kq_.toi);
  function theTrang() {       // hộp chọn trang trên tiêu đề cửa sổ
    veDemSo(); tenPhu();
    for (const [w, k] of Object.entries(cua)) { const tu = quaLink(w), nutVe = tu ? `<button type="button" data-ve="${w}">${L('Quay lại', 'Back')}</button>` : ''; $('w-' + w).classList.toggle('tu-link', !!tu); const ds = trangCua(w); $('trang-' + w).innerHTML = ds.map(i => `<option value="${i}"${i === k.trang ? ' selected' : ''}>${L('Trang', 'Page')} ${i}${S.x ? ': ' + e(S.x.D(S.x.trang.get(i)?.ten) || '') : ''}${w === 'mb' && soCho(i) ? ` (${L(soCho(i) + ' chỗ', soIt(soCho(i), 'place'))})` : ''}</option>`).join(''); $('trang-' + w).hidden = ds.length < 2 || !!(S.x && S.chon);
      const cua_ = S.x && S.chon ? (w === 'kq' ? trangLienQuan(S.x, S.chon, S.cho, w) : trangLat(w)) : [], d = $('dem-' + w), i = cua_.indexOf(k.toi), le = w === 'kq' && trangLe(); d.hidden = !tu && !le && (!cua_.length || i < 0); if (d.hidden) continue; if (!cua_.length || i < 0) { d.innerHTML = ($('trang-' + w).hidden ? `<b>${L('Trang', 'Page')} ${k.toi}</b>` : '') + (le && !tu ? `<button type="button" data-lat="kq:-1" aria-label="${L('Trang trước', 'Previous page')}"${buocKe(-1) ? '' : ' disabled'}>‹</button><button type="button" data-lat="kq:1" aria-label="${L('Trang sau', 'Next page')}"${buocKe(1) ? '' : ' disabled'}>›</button>` : '') + nutVe; continue; }
      let chu = `${L('Trang', 'Page')} ${i + 1}/${cua_.length}`, lui = i > 0, toi = i < cua_.length - 1;
      if (w === 'kq') { const { dt } = buocKq(S.x); chu = `${dt.indexOf(tach(S.chon)[1]) + 1}/${dt.length}${cua_.length > 1 ? L(', trang ', ', page ') + (i + 1) + '/' + cua_.length : ''}`; lui = !!buocKe(-1); toi = !!buocKe(1); }       // ô Kết quả: kết luận thứ mấy trên tổng số, theo thứ tự Danh mục
      const t = w === 'kq' ? L('Kết luận', 'conclusion') : L('Trang', 'page'), truoc = L(t + ' trước', 'Previous ' + t), sau = L(t + ' sau', 'Next ' + t); d.innerHTML = lui || toi ? `<button type="button" data-lat="${w}:-1" aria-label="${truoc}"${lui ? '' : ' disabled'}>‹</button><b>${chu}</b><button type="button" data-lat="${w}:1" aria-label="${sau}"${toi ? '' : ' disabled'}>›</button>` : `<b>${chu}</b>`; d.innerHTML += nutVe; }
  }
  // c: đối tượng; muc: mục dẫn chứng đang mở; dc: dẫn chứng đang chỉ trên bản vẽ. Không truyền muc thì tự mở chỗ yếu nhất.
  const veDanhMuc = () => { $('nd').innerHTML = !S.x ? (S.doc ? `<h2>${L('Không có kho', 'No store')}</h2><p>${L('Tệp này không có đối tượng hay dẫn chứng để hiện.', 'This file has no objects or evidence to show.')}</p>` : '') : danhMucHtml(S.x, S.kq, S.chon, S.muc, S.cho, S.thu); };
  // Chữ cạnh tên ô. Ô đang xem trang do link mở thì ghi tên trang đó, vì chữ cũ nói về trang khác.
  let phuCu = null; const tenPhu = (d = phuCu) => {
    if (!S.x || !d) return; phuCu = d; for (const w of ['mc', 'mb', 'sh', 'kq']) { const q = quaLink(w), n = $('ten-' + w); n.textContent = q ? L('Từ link', 'From link') + (S.x.trang.get(q.trang)?.ten ? ': ' + S.x.D(S.x.trang.get(q.trang).ten) : '') : w === 'kq' ? (trangLe() ? L('Chưa ghi của đối tượng nào', 'No object recorded') : d.kq ? tach(S.chon)[1] : '') : d.ten[w] === L('Vị trí', 'Position') ? '' : d.ten[w]; if (w !== 'kq') n.classList.toggle('chu-do', !q && d.xau[w]); }
  };
  async function chon(c, muc, dc, cho = -1, trangMb = 0, trangKq = 0) {
    if (cho >= 0) { muc ??= ''; dc ??= ''; }
    const { x, kq } = S; if (!x) return; const truocDo = tach(S.chon)[1], goc = c.split('#')[0], doi = goc !== S.chon.split('#')[0];
    for (const w in lk) if (doi || w !== 'kq' || (trangKq && trangKq !== kq_.toi)) delete lk[w]; S.muc = String(muc ?? mucDau(x, kq, goc)); dc ??= muc ? dcDau(x, kq, goc, S.muc) : ''; S.chon = goc + (dc ? '#' + dc : ''); S.cho = cho; const c1 = S.chon, d = dichDen(x, kq, c1, cho, trangMb);
    if (doi) S.thu.gon = false; if (doi && goc) S.thu.nhom.delete(tach(goc)[0] === 'y' ? 'y-' + x.dt.get(tach(goc)[1]).nhom : tach(goc)[0]); veDanhMuc(); if (doi) $('nd').querySelector?.('.dt.chon')?.scrollIntoView({ block: 'nearest' });
    tenPhu(d); for (const w of ['mc', 'mb']) $('vang-' + w).hidden = d.vang !== w;
    if (dc) { const co = lienQuan(x, c1).o.map(o => cuaCua(x, o.trang)).filter(w => w && w !== 'kq'); if (co.length && S.lon && !co.includes(S.lon)) { S.lon = ''; veCo(); } }       // chỗ vừa bấm đang nhỏ hay đang bị che thì cho hiện ra
    // Ô Kết quả chỉ đổi khi sang đối tượng khác, hoặc khi được bảo tới đúng một trang (trangKq). Còn lại đứng yên: giữ trang, chỗ đang xem và độ phóng to, chỉ vẽ lại dấu.
    const yen = !!d.kq && !doi && (!!quaLink('kq') || trangLienQuan(x, c1, cho, 'kq').includes(kq_.toi)) && (!trangKq || trangKq === kq_.toi); if (trangKq) d.kq = { trang: trangKq };
    const oKq = i => d.kq && x.k.ket_qua?.find(q => q.doi_tuong === i && q.trang === d.kq.trang)?.o, cungTrang = !!d.kq && doi && kq_.trang === d.kq.trang && kq_.toi === d.kq.trang;       // sang đối tượng khác ngay trên trang này: giữ độ phóng to
    $('vang-kq').hidden = !!d.kq || !!quaLink('kq');
    anMo(); if (yen) kq_.vlai(); else if (cungTrang) kq_.giu(oKq(tach(goc)[1]), oKq(truocDo)); await Promise.all([d.kq && !yen && !cungTrang && kq_.den(d.kq.trang), d.mb && mb.den(d.mb.trang, d.mb.o), x.cua('chi_tiet') && (d.sh ? sh.den(d.sh.trang, d.sh.o) : sh.den(x.cua('chi_tiet').trang[0])), d.mc ? mc.den(d.mc.trang, d.mc.o) : mc.den(x.k.mat_cat[0]?.trang || x.cua('mat_cat').trang[0])]);
    if (S.chon !== c1 || S.cho !== cho) return; theTrang(); veVi();
  }
  // Bấm một con số trên bản vẽ kết quả: mọi chỗ chứng minh nó sáng lên cùng lúc.
  function chonCt(ma) { const q = S.x.k.chi_tieu.find(q => q.id === ma), loai = S.x.dt.get(q.doi_tuong).loai, muc = S.x.k.noi.find(n => n.doi_tuong === q.doi_tuong && q.dua_tren.includes(n.dan_chung))?.muc; return chon(`${loai}:${q.doi_tuong}`, muc ?? { cao: 4, gap: 4, khe: 4, st: 6 }[ma.split('-').pop()] ?? '', (q.chi_vao || q.dua_tren).filter(d => S.x.nguon(d).length).join(','), -1, 0, q.trang); }
  const nutMau = so => { for (const i of MAU_SO) $('mau-' + i).setAttribute('aria-pressed', i === so); };       // mở không được thì nút trở về đúng mẫu đang xem
  // Mở liền hai tệp thì chỉ tệp bấm sau cùng được hiện, dù tệp trước tải xong muộn hơn.
  let luotMo = 0;
  async function mo_(bytes, ten, mau = 0, luot = ++luotMo) {
    if (luot !== luotMo) return;
    bao(`Đang mở ${ten}…`, `Opening ${ten}…`); let doc; try { doc = await moTep(bytes); } catch (l) { if (luot !== luotMo) return; nutMau(S.mau); return bao(`Không mở được ${ten}. Tệp có thể hỏng hoặc có mật khẩu.`, `Could not open ${ten}. The file may be damaged or password-protected.`, 'xau'); }
    let kho = null, loiKho = null; try { kho = await docKho(doc); if (luot !== luotMo) return doc.loadingTask.destroy?.(); if (kho) { const x = lapChiMuc(kho); S.x = x; S.kq = kiemKho(x); danhMucHtml(x, S.kq, '', ''); } } catch (l) { kho = null; loiKho = l; }
    if (luot !== luotMo) return doc.loadingTask.destroy?.(); if (!kho) { S.x = null; S.kq = null; } S.doc?.loadingTask.destroy?.(); S.doc = doc; S.ten = ten; S.chon = ''; S.muc = ''; S.cho = -1; phuCu = null; for (const w in lk) delete lk[w]; $('vi-mb').hidden = $('vi-mc').hidden = $('vi-sh').hidden = true; cacKhung.forEach(k => k.datTep(doc)); S.mau = mau; nutMau(mau); if (ngoai) chuTen(ngoai.cs.document); $('ten-tep').textContent = ten; document.body.classList.toggle('khong-kho', !kho); hienBoCuc(); theTrang();
    $('sach').hidden = !kho; $('khop').hidden = true; $('nguon-ct').hidden = !kho; $('nguon-ct').textContent = kho ? chuNguon(kho) : ''; $('nguon-ct').classList.toggle('chu-do', !!kho && !coNguon(kho)); S.khop = null;
    if (!kho) { bao(() => loiKho ? L(`Kho trong tệp này không đọc được (${chuL(loiKho)}). Đang xem như PDF thường.`, `The store in this file could not be read (${chuL(loiKho)}). Showing it as a plain PDF.`) : L('Tệp này không có kho, nên đang xem như PDF thường.', 'This file has no store, so it is shown as a plain PDF.'), '', 'vang'); $('vang-mb').hidden = $('vang-mc').hidden = true; veDanhMuc(); await Promise.all([mb.den(1), mc.den(Math.min(2, doc.numPages))]); theTrang(); return; }
    bao(''); await chon('');
    const so = await soVoiTrang(kho, doc), gay = lienKetGay(S.x), xau = so.lech.length || so.thua || gay.length; if (S.doc !== doc) return;
    S.khop = { xau, tong: so.tong }; chuKhop(); $('khop').hidden = false; $('khop').className = 'tag ' + (xau ? 'mt' : 'ok');
    if (xau) bao(() => [L('Kho không còn khớp với bản vẽ, đừng tin các liên kết cho tới khi kiểm lại.', 'The store no longer matches the drawing. Do not trust the links until they are checked again.'), ...so.lech.map(l => { const t = `${L('Trang', 'Page')} ${l.so} (${S.x?.D(l.ten) ?? l.ten})`; return l.moi ? L(`${t} nay nằm ở trang ${l.moi}.`, `${t} is now page ${l.moi}.`) : l.mat ? L(`${t} đã mất.`, `${t} is gone.`) : L(`${t} đã đổi nội dung.`, `${t} has changed.`); }), so.thua ? L(`Có thêm ${so.thua} trang kho không biết.`, `The store does not know ${soIt(so.thua, 'extra page')}.`) : '', gay.length ? L(`Liên kết gãy: ${gay.join(', ')}.`, `Broken links: ${gay.join(', ')}.`) : '', S.x ? chuLoiKq(S.x) : ''].filter(Boolean).join(' '), '', 'xau'); else if (chuLoiKq(S.x)) bao(() => S.x ? chuLoiKq(S.x) : '', '', 'vang');
  }
  const chuKhop = () => { const q = S.khop; $('khop').textContent = !q ? '' : q.xau ? L('Kho không khớp', 'Store does not match') : L(`Kho khớp ${q.tong}/${q.tong} trang`, `Store matches ${q.tong}/${q.tong} pages`); };
  const MAU_SO = [1, 2, 3];
  const moFile = async f => { if (!f) return; $('mo-web').hidden = true; if (!/\.pdf$/i.test(f.name) && f.type !== 'application/pdf') return bao('Hãy chọn một tệp PDF.', 'Please choose a PDF file.', 'xau'); nutMau(0); const l = ++luotMo; await mo_(new Uint8Array(await f.arrayBuffer()), f.name, 0, l); };
  const moMau = async so => { const t = `nghiapdf-mau-${so}.pdf`; $('mo-web').hidden = true; nutMau(so); const luot = ++luotMo; try { await mo_(new Uint8Array(await cauHinh.mau(t)), t, so, luot); } catch (l) { if (luot !== luotMo) return; nutMau(S.mau); bao('Không nạp được bản mẫu. Bấm "Mở tệp PDF" và chọn tệp mẫu đã tải về.', 'The sample could not be loaded. Press "Open a PDF" and choose a sample you have downloaded.', 'xau'); } };
  // Mở tệp ghi trong địa chỉ trang (?tep=...).
  let web = null;
  async function moWeb() { const d = web; $('mo-web').hidden = true; nutMau(0); const luot = ++luotMo; bao(`Đang tải ${d.ten} từ ${d.noi}…`, `Downloading ${d.ten} from ${d.noi}…`); let b; try { b = await taiTep(d); } catch (l) { if (luot !== luotMo) return; nutMau(S.mau); return bao(() => L(`Không tải được ${d.ten} từ ${d.noi} (${chuL(l)}). Nơi để tệp phải cho phép trang web khác đọc. Bạn vẫn có thể tải tệp về máy rồi thả vào đây.`, `Could not download ${d.ten} from ${d.noi} (${chuL(l)}). The host must allow other sites to read the file. You can still download it yourself and drop it here.`), '', 'xau'); } await mo_(b, d.ten, 0, luot); }
  const luuDuoc = async (t, b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([b], { type: 'application/pdf' })); a.download = t; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };
  async function xuatSach() {
    bao('Đang tạo bản sạch…', 'Making a clean copy…'); try { const b = await banSach(lib, S.doc, moTep), t = S.ten.replace(/\.pdf$/i, '') + L('-sach.pdf', '-clean.pdf'), n = await soLopTat(S.doc); await luuDuoc(t, b); bao(`Đã tạo ${t}: còn đủ trang và link, không còn kho.${n ? ` Tệp có ${n} lớp đang tắt: trong bản sạch vẫn tắt, nhưng người nhận bật lại được.` : ''}`, `Created ${t}: all pages and links kept, store removed.${n ? ` ${soIt(n, 'layer')} switched off: still off in the clean copy, but the recipient can switch ${n === 1 ? 'it' : 'them'} on.` : ''}`, 'tot'); }
    catch (l) { bao(() => /declin|cancel|denied/i.test(l.code + ' ' + l.message) ? L('Bạn chưa lưu bản sạch.', 'The clean copy was not saved.') : L('Chưa tạo được bản sạch: ', 'Could not make the clean copy: ') + chuL(l), '', 'xau'); }
  }
  for (const w of ['mc', 'sh', 'mb']) $('vi-' + w).addEventListener('wheel', q => { const h = $('vi-' + w); if (h.scrollWidth > h.clientWidth && Math.abs(q.deltaY) > Math.abs(q.deltaX)) { q.preventDefault(); h.scrollLeft += q.deltaMode ? q.deltaY * 30 : q.deltaY; } }, { passive: false });
  for (const [w, k] of Object.entries(cua)) $('trang-' + w).addEventListener('change', async q => { delete lk[w]; if (w === 'kq' && S.x) { const g = S.x.k.ket_qua?.find(g => g.trang === +q.target.value); if (g) return chon(`${S.x.dt.get(g.doi_tuong).loai}:${g.doi_tuong}`); } k.den(+q.target.value).then(() => { theTrang(); if (S.x) veVi(); }); if (w !== 'sh') $('vang-' + w).hidden = true; });
  $('tep').addEventListener('change', q => { moFile(q.target.files[0]); q.target.value = ''; });
  const khiBam = q => {
    const n = q.target.closest?.('button'); if (!n) return; const d = n.dataset, goc = S.chon.split('#')[0];
    if (d.chon !== undefined) { if (d.chon === goc && n.classList.contains('dt') && !goc.startsWith('mc:')) { S.thu.gon = !S.thu.gon; if (S.thu.gon) chon(goc, '', '', S.cho); else veDanhMuc(); } else chon(d.chon === goc && n.classList.contains('dt') ? '' : d.chon, undefined, undefined, d.cho === undefined ? -1 : +d.cho, 0, +d.trkq || 0); }
    else if (d.link) { anMo(); moLink(d.tu, { trang: +d.link, dich: d.dich ? d.dich.split(',').map(Number) : null }); }
    else if (d.ve) veLink(d.ve);
    else if (d.nhom) { const g = S.thu.nhom; g.has(d.nhom) ? g.delete(d.nhom) : g.add(d.nhom); veDanhMuc(); }
    else if (n.id === 'thu') { const v = $('nhom-kq').dataset, dong = v.thu !== '1'; v.thu = dong ? '1' : '0'; chuThu(); n.setAttribute('aria-expanded', !dong); }
    else if (d.nn) doiNgonNgu(d.nn);
    else if (d.muc) chon(goc, d.muc === S.muc ? '' : d.muc);
    else if (d.dc) chon(goc, S.muc, d.dc);
    else if (d.loc !== undefined) chon(goc, S.muc, '', d.loc && S.cho !== 'mc:' + d.loc ? 'mc:' + d.loc : -1);
    else if (d.dcsh) chon(goc, S.muc, S.chon.split('#')[1] === d.dcsh ? '' : d.dcsh, S.cho);
    else if (d.cho !== undefined) chon(goc, S.muc, '', +d.cho);
    else if (d.di) { const ds = cacCho(), n = ds.length, b = +d.di; chon(goc, S.muc, '', S.cho >= 0 ? (S.cho + b + n) % n : b > 0 ? Math.max(0, ds.findIndex(p => p.trang === mb.trang)) : n - 1); }
    else if (d.trmb) chon(goc, S.muc, '', -1, +d.trmb);
    else if (d.lat) { const [w, h] = d.lat.split(':'); lat(w, +h); }
    else if (d.phong) { const [w, f] = d.phong.split(':'), k = cua[w]; if (!S.doc) return; f === '0' ? k.den(k.trang) : k.phong(+f); }
    else if (n.id === 'goi') ngoai?.cs.focus();
    else if (n.id === 'thu-het' || n.id === 'tach-kq') ngoai ? duaVe() : tachRa();
    else if (d.to) moLon(d.to);
    else if (n.id === 'mo') $('tep').click(); else if (n.id === 'mo-web') moWeb(); else if (d.mau) moMau(+d.mau); else if (n.id === 'sach') xuatSach();
    if (n.id === 'sach') $('khac').open = false;
  };
  function ganSuKien(t) {
    t.addEventListener('click', khiBam);
    for (const s of ['dragenter', 'dragover']) t.addEventListener(s, q => { q.preventDefault(); t.body.classList.add('keo'); });
    t.addEventListener('dragleave', q => { if (!q.relatedTarget) t.body.classList.remove('keo'); });
    t.addEventListener('drop', q => { q.preventDefault(); t.body.classList.remove('keo'); moFile(q.dataTransfer.files[0]); });
    t.addEventListener('keydown', q => { if (q.key !== 'Escape') return; const l = t !== document ? S.lonRoi && 'kq' : S.lon; if (l) moLon(l); else if (S.x && S.chon) chon(''); });
  }
  ganSuKien(document);

  // ---- cửa sổ rời: Danh mục và Kết quả sang một cửa sổ trình duyệt khác. Mã vẫn chạy ở trang chính nên hai cửa sổ luôn cùng một lựa chọn.
  let ngoai = null, giu = null; const daGan = new WeakSet();
  function khungMoi(t) { const cu = kq_.cv, moi = t.createElement('canvas'); moi.id = 'cv-kq'; cu.replaceWith(moi); the.set('cv-kq', moi); kq_.doiCv(moi); return moi; }
  function datVao() {
    const { cs } = ngoai, t = cs.document; if (!t.body) return; ngoai.td?.disconnect();
    if (!daGan.has(t)) { daGan.add(t); const st = t.createElement('style'); st.textContent = document.querySelector('style').textContent; t.head.append(st); const m = document.documentElement.dataset.theme; if (m) t.documentElement.dataset.theme = m; t.body.className = 'roi'; ganSuKien(t); }
    t.body.append($('nhom-kq')); khungMoi(t); chuTinh(t); ngoai.td = new cs.ResizeObserver(() => kq_.doCo()); ngoai.td.observe(kq_.cv); kq_.doCo();
  }
  function tachRa() {
    const m = globalThis.screen || {}, W = m.availWidth || 1440, H = m.availHeight || 860; let cs = null;
    try { cs = window.open('', 'nghiapdf-ket-qua', `popup,width=${Math.round(W * .5)},height=${H - 60},left=${m.availLeft || 0},top=${m.availTop || 0}`); if (cs) void cs.document.body; } catch { cs = null; }
    if (!cs) return bao('Trình duyệt chặn cửa sổ rời ở trang này. Hãy cho phép cửa sổ bật lên, hoặc tải tệp NghiaPDF-doc-hieu-ban-mau.html (thư mục tai-ve) về máy và mở bằng Chrome hay Safari.', 'The browser blocked the separate window. Allow pop-ups for this page, or download NghiaPDF-doc-hieu-ban-mau.html (folder tai-ve) and open it in Chrome or Safari.', 'vang');
    if ($('bao').className === 'vang') bao(''); ngoai = { cs }; giu = setInterval(soat, 300); datVao(); hienTach(); cs.focus?.();
  }
  const chuTach = () => { $('tach-kq').textContent = ngoai ? L('Đưa về', 'Bring back') : L('Tách ra', 'Detach'); }, chuThu = () => { $('thu').textContent = $('nhom-kq').dataset.thu === '1' ? L('Mở', 'Open') : L('Thu lại', 'Collapse'); };
  const chuWeb = () => { if (web && !web.loi) $('mo-web').textContent = L('Mở tệp từ ', 'Open the file from ') + web.noi; };
  function chuTen(t) { t.title = t === document ? L('NghiaPDF đọc hiểu, bản mẫu', 'NghiaPDF reader, prototype') : L('Kết quả · ', 'Result · ') + S.ten; }
  // Chữ viết sẵn trong index.html: bản tiếng Anh nằm ở data-en (chữ) và data-en-nhan (tên cho trình đọc màn hình).
  function chuTinh(t) {
    for (const n of t.querySelectorAll('[data-en],[data-en-nhan]')) {
      const d = n.dataset; if (d.en !== undefined) { d.vi ??= n.textContent; n.textContent = L(d.vi, d.en); }
      if (d.enNhan !== undefined) { d.viNhan ??= n.getAttribute('aria-label'); n.setAttribute('aria-label', L(d.viNhan, d.enNhan)); }
    }
    t.documentElement.lang = NN; chuTen(t);
    if (t === document) for (const n of NGON_NGU) $('nn-' + n).setAttribute('aria-pressed', n === NN);
  }
  // Đổi ngôn ngữ ngay tại chỗ: giữ nguyên tệp, lựa chọn, trang và độ phóng to đang xem.
  function doiNgonNgu(n) {
    if (n === NN || !NGON_NGU.includes(n)) return; datNgonNgu(n); luu.ghi(n); chuTinh(document); if (ngoai) chuTinh(ngoai.cs.document); $('bao').textContent = loiNhan(); chuTach(); chuThu(); chuWeb(); veCo(); tenCua(); chuKhop();
    const { x } = S; if (x) { S.kq = kiemKho(x); $('nguon-ct').textContent = chuNguon(x.k); } if (S.doc) veDanhMuc(); if (x) { phuCu = dichDen(x, S.kq, S.chon, S.cho); veVi(); } theTrang(); cacKhung.forEach(k => { k.roi(); k.vlai(); });
  }
  function hienTach() { chuTach(); $('thu-het').hidden = $('goi').hidden = !ngoai; $('chinh').dataset.tach = ngoai ? '1' : '0'; S.lon = ''; S.lonRoi = false; veCo(); }
  function duaVe() {
    const n = ngoai; if (!n) return; ngoai = null; clearInterval(giu); n.td?.disconnect(); $('chinh').prepend($('nhom-kq')); theoDoi.observe(khungMoi(document)); if (!n.cs.closed) n.cs.close(); hienTach(); kq_.doCo();
  }
  // người đọc đóng cửa sổ rời thì đưa về chỗ cũ; tải lại cửa sổ rời thì đặt vào lại
  function soat() { if (!ngoai) return; if (ngoai.cs.closed) return duaVe(); try { if ($('nhom-kq').ownerDocument !== ngoai.cs.document) datVao(); } catch { duaVe(); } }
  globalThis.addEventListener?.('pagehide', () => ngoai?.cs.close());
  const theoDoi = new ResizeObserver(() => cacKhung.forEach(k => k.doCo())); cacKhung.forEach(k => { theoDoi.observe(k.cv); k.doCo(); });
  web = tepTuDiaChi(diaChi);
  if (!web) await moMau(1); else if (web.loi) { await moMau(1); { const l = web.loi; bao(() => chuL(l), '', 'xau'); }; } else if (web.cung) await moWeb();
  else { chuWeb(); $('mo-web').hidden = false; bao(`Đường link này muốn mở tệp ${web.ten} để ở ${web.noi}. Chỉ bấm mở nếu bạn tin nơi đó.`, `This link wants to open ${web.ten}, stored at ${web.noi}. Only open it if you trust that site.`, 'vang'); }
  return { S, chon, chonCt, doiNgonNgu, moLon, get ngoai() { return ngoai; }, soat, mo_, xuatSach, mb, mc, sh, kq: kq_, lib, moTep };
}
