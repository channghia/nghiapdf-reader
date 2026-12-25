// Copyright 2026 Chân Nghĩa. SPDX-License-Identifier: Apache-2.0. Phát hành lại thì giữ kèm tệp NOTICE.
// NghiaPDF bản đọc hiểu (bản mẫu). Mã thuần, thư viện ngoài duy nhất là PDF.js (Mozilla).
// Phần 1: kho và phép kiểm. Phần 2: vẽ lên khung. Phần 3: giao diện.

// ============================================================ 1. KHO
export const TEN_KHO = 'nghiapdf-kho.json';
// Nguồn của cấu trúc, ghi vào mọi kho. Tệp nào thiếu thì trang web báo.
export const CAU_TRUC = { ten: 'NghiaPDF', tac_gia: 'Chân Nghĩa' };
export const chuNguon = k => k?.cau_truc?.ten === CAU_TRUC.ten && k.cau_truc.tac_gia === CAU_TRUC.tac_gia ? `Cấu trúc ${CAU_TRUC.ten}, tác giả ${CAU_TRUC.tac_gia}` : `Tệp này chưa ghi nguồn: Cấu trúc ${CAU_TRUC.ten}, tác giả ${CAU_TRUC.tac_gia}`;
export const MUC = {
  1: 'Vị trí trên mặt bằng', 2: 'Mặt cắt', 3: 'Shosai (詳細)', 4: 'Kích thước',
  5: 'Cố định vào đâu', 6: 'Shitaji nào giữ', 7: 'Bộ phận tiếp xúc',
  8: 'Khe hở, quan hệ', 9: 'Vật liệu, độ dày', 10: 'Xử lý bề mặt',
};
export const MUC_SHITAJI = { S1: 'Aiban trên mặt cắt', S2: 'Quy cách (下地材)' };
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
  if (k.dinh_dang !== 'nghiapdf-kho') throw new Error('Kho không đúng định dạng');
  if (k.phien_ban > 1) throw new Error('Kho thuộc phiên bản mới hơn trang này đọc được');
  soatSo(k);
  return k;
}
// Kho nằm trong tệp do người khác gửi, nên không tin sẵn: trường nào phải là số thì bắt buộc là số, để chữ lạ không lọt vào trang web.
const TRUONG_SO = new Set(['so', 'trang', 'rong', 'cao', 'dai', 'be_ngoai', 'be_trong', 'tu', 'den', 's', 'x', 'y', 'o', 'so_cho', 'mat_chinh', 'phien_ban']);
export function soatSo(q, trong = '') {
  if (Array.isArray(q)) return q.forEach(v => soatSo(v, trong));
  if (q && typeof q === 'object') return Object.entries(q).forEach(([k, v]) => { if (trong !== 'mui_ten' && TRUONG_SO.has(k) && !toanSo(v)) throw new Error(`trường "${k}" phải là số`); soatSo(v, k); });
}
const toanSo = v => v === null || v === undefined || Number.isFinite(v) || (Array.isArray(v) && v.every(q => Number.isFinite(q) || (q && typeof q === 'object' && !Array.isArray(q)))) || (typeof v === 'object' && !Array.isArray(v));
// Đọc địa chỉ tệp trong ?tep=... Cùng trang web thì mở luôn. Nơi khác thì chỉ nhận https, và người đọc phải bấm đồng ý vì tệp có thể do người lạ gửi.
export function tepTuDiaChi(href) {
  const goc = new URL(href), t = goc.searchParams.get('tep'); if (!t) return null; let u; try { u = new URL(t, goc); } catch { return { loi: 'Địa chỉ tệp trong đường link không đọc được.' }; }
  const cung = /^https?:$/.test(u.protocol) && u.origin === goc.origin; if (!cung && u.protocol !== 'https:') return { loi: 'Chỉ mở được tệp ở địa chỉ https.' }; if (u.username || u.password) return { loi: 'Địa chỉ tệp có kèm tên đăng nhập nên không mở.' };
  let ten = u.pathname.split('/').pop() || 'tep.pdf'; try { ten = decodeURIComponent(ten); } catch { } return { url: u.href, noi: u.host, cung, ten };
}
export const TOI_DA = 200e6;       // tệp trên mạng lớn hơn 200 MB thì không tải
export async function taiTep(d) {
  const r = await fetch(d.url, { credentials: 'omit', referrerPolicy: 'no-referrer', redirect: d.cung ? 'error' : 'follow' }); if (!r.ok) throw new Error('máy chủ trả lời ' + r.status);
  if (+(r.headers.get('content-length') || 0) > TOI_DA) throw new Error('tệp quá lớn'); const b = new Uint8Array(await r.arrayBuffer()); if (b.length > TOI_DA) throw new Error('tệp quá lớn');
  if (!new TextDecoder('latin1').decode(b.subarray(0, 1024)).includes('%PDF-')) throw new Error('đây không phải tệp PDF'); return b;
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
      if (sot && (m === 2 || (sotCa && MUC_THEO_MAT_CAT.includes(m)))) { tt = 'thieu'; goc = false; vi = ps.length > 1 ? (m === 2 ? `Chỗ ${soSot.join(', ')} trong ${ps.length} chỗ chưa có mặt cắt nào` : `Chỗ ${soSot.join(', ')} chưa có mặt cắt nên chưa chắc cho mọi chỗ`) : m === 2 ? `Đoạn ${sot.tu}–${sot.den} mm không có mặt cắt nào` : 'Phải có mặt cắt mới trả lời được'; }
      else if (mt && dcs.filter(d => mt.mat_cat.includes(d.mat_cat)).length > 1) { tt = 'mau_thuan'; goc = false; vi = `Mặt cắt ${mt.mat_cat.join(' và ')} nói khác nhau ở cùng một chỗ`; }
      else if (!dcs.length) { tt = 'thieu'; vi = 'Kho chưa nối dẫn chứng nào cho mục này'; }
      else for (const d of dcs) if (NANG[d.trang_thai] > NANG[tt]) { tt = d.trang_thai; vi = d.ghi_chu || ''; }
      if (m === 2 && tt === 'co') { const thieuMc = [...new Set(x.vungCuaTam(t.id).map(v => v.mat_cat))].filter(c => !dcs.some(d => d.mat_cat === c)); if (thieuMc.length) { tt = 'thieu'; vi = `Chưa nối dẫn chứng mặt cắt ${thieuMc.join(', ')}`; } }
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
      o[m] = { tt, vi: dcs.length ? '' : 'Kho chưa nối dẫn chứng nào cho mục này', dcs, goc: true };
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
  for (const q of xau) loi.push({ loai: q.mat_cat.length ? 'mau_thuan' : 'sot', ...q, tam: [...new Set(x.tamTrong(q.tuyen, q.tu, q.den).map(p => p.doi_tuong))] });
  for (const q of k.chi_tieu || []) if (q.so_cho !== undefined && q.so_cho !== x.cho('tam', q.doi_tuong).length) loi.push({ loai: 'so_luong', dt: q.doi_tuong, ghi: q.so_cho, dem: x.cho('tam', q.doi_tuong).length });
  for (const c of k.mat_cat) if (!x.vungCuaMc(c.id).length) loi.push({ loai: 'thua', mat_cat: c.id });
  const thuTu = ['mau_thuan', 'mau_thuan_dc', 'sot', 'so_luong', 'thieu', 'chua_gt', 'chua_kl', 'lech_vung', 'thua'];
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
// Bản sạch: PDF.js dựng lại tệp chỉ từ các trang; ẩn mục tệp nhúng rồi dựng lại lần nữa để dữ liệu kho rơi hẳn ra.
export async function banSach(lib, doc, moTep) {
  let ra = await doc.extractPages([{ document: null }]);
  if (!ra) throw new Error('Không dựng lại được tệp');
  ra = new Uint8Array(ra);
  const kim = new TextEncoder().encode('/EmbeddedFiles');
  for (let i = 0; i + kim.length < ra.length; i++) { let j = 0; while (j < kim.length && ra[i + j] === kim[j]) j++; if (j === kim.length) ra[i + 1] = 88; }
  const d2 = await moTep(ra); ra = new Uint8Array(await d2.extractPages([{ document: null }]));
  const d3 = await moTep(ra.slice()), con = await d3.getAttachments();
  if (d3.numPages !== doc.numPages || (con && (con instanceof Map ? con.size : Object.keys(con).length))) throw new Error('Bản sạch không qua được bước kiểm lại');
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
  r.dc = dc ? dc.split(',') : []; const oY = () => uni(x.k.noi.filter(n => n.doi_tuong === id).map(n => n.dan_chung)).flatMap(d => x.nguon(d).map(n => ({ ...n, ten: x.dc.get(d).ten }))); if (loai === 'y') r.moi = oY();
  r.o = r.dc.flatMap(d => { if (!d.startsWith('vung!')) return x.nguon(d).map(n => ({ ...n, ten: x.dc.get(d.split('.')[0]).ten })); const v = x.vung.get(d.slice(5)); return [{ ...v.nguon, ten: 'Ghi cắt ' + v.mat_cat }]; }); if (loai === 'y' && !r.o.length) r.o = r.moi;
  return r;
}
// Một chỗ của tấm gồm những phần nào, mỗi phần theo mặt cắt nào. a, b: từ 0 (mép trái, nhìn từ ngoài nhà) đến 1 (mép phải).
export const phanTam = (kq, p) => kq.khuc.filter(q => q.tuyen === p.tuyen && giao(q.tu, q.den, p.tu, p.den)).map(q => ({ a: (Math.max(q.tu, p.tu) - p.tu) / (p.den - p.tu), b: (Math.min(q.den, p.den) - p.tu) / (p.den - p.tu), mc: q.mat_cat })).sort((u, v) => u.a - v.a);
// Mặt cắt m là phần nào của đối tượng: 'nửa trái', 'chỗ 1, 2, 3', 'vùng 2'.
export function laPhanNao(x, kq, chon, m) {
  const [loai, id] = tach(chon), ds = x.cho(loai, id); if (loai === 'mc') return '';
  const doan = p => { const c = phanTam(kq, p).filter(q => q.mc.includes(m)); if (!c.length) return ''; const a = c[0].a, b = c[c.length - 1].b, g = (u, v) => Math.abs(u - v) < .005, mm = u => Math.round(u * (p.den - p.tu)); return g(a, 0) && g(b, 1) ? 'cả tấm' : g(a, 0) && g(b, .5) ? 'nửa trái' : g(a, .5) && g(b, 1) ? 'nửa phải' : `${mm(a)}–${mm(b)} mm từ mép trái`; };
  if (loai === 'tam' && ds.length === 1) return doan(ds[0]);
  const cs = ds.map((p, i) => p.mc.includes(m) ? `${i + 1}${loai === 'tam' && doan(p) !== 'cả tấm' ? ` (${doan(p)})` : ''}` : '').filter(Boolean); return cs.length ? `${loai === 'tam' ? 'chỗ' : 'vùng'} ${cs.join(', ')}` : 'không có chỗ nào';
}
export const tach = s => { const [a, dc = ''] = (s || '').split('#'), i = a.indexOf(':'); return i < 0 ? ['', '', dc] : [a.slice(0, i), a.slice(i + 1), dc]; };

// Lớp phủ trên mặt bằng. T: đổi toạ độ PDF sang điểm trên khung. gh: [rộng, cao] của khung.
export function veMatBang(c, T, gh, x, kq, chon, trang, nho = false, cho = -1) {
  const lq = lienQuan(x, chon, cho), { loai, id } = lq, thuoc = (t, q) => lq.doan.some(p => p.tuyen === t.id && giao(q.tu, q.den, p.tu, p.den)), nhieu = lq.cho.length > 1, nh = Math.max(.45, Math.min(1, (T(1, 0)[0] - T(0, 0)[0]) * 1.1));       // nh: trang nhìn càng nhỏ thì nét đánh dấu càng mảnh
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
  // tấm được chọn: viền liền, vì vị trí xác định
  if (loai === 'tam') lq.cho.forEach((p, i) => {
    if (p.trang !== trang) return; const d = x.dt.get(id), o = p.o || (d.o?.trang === trang && d.o.o); if (!o) return;
    const dg = p === lq.dang, h = nho ? o : hopChung([o, ...(p.aiban ? [p.aiban] : d.aiban.filter(a => a.trang === trang).map(a => a.o))]);
    vien(c, T, h, MUC_DEN, nho ? 2 : (dg ? 5 : 3) * Math.max(.7, nh), nho ? 2 : 6 * nh, nho || dg ? [] : [9 * nh, 6 * nh]); if (nhieu && !nho) { const [X, Y] = T((h[0] + h[2]) / 2, h[1]); nhan(c, X, Y + 5 + 13 * nh, T(h[2], 0)[0] - T(h[0], 0)[0] < 56 ? String(i + 1) : `Chỗ ${i + 1}`, dg ? MUC_DEN : '#5b6670', gh); }
  });
  if (!nho && loai === 'mc') for (const m of lq.mc) for (const s of x.mc.get(m).ky_hieu) if (s.trang === trang) vien(c, T, s.o, mauMc(x.mau(m)), 3, 2);
  if (loai === 'shitaji' && !nho) for (const a of x.dt.get(id).aiban) if (a.trang === trang) vien(c, T, a.hinh || a.o, MUC_DEN, 3, 6, [9, 6]);
  // nhãn vùng, đặt phía trong nhà; khúc ngắn thì ghi gọn, đè nhau thì đẩy vào trong
  if (!nho && loai === 'y') for (const d of x.y) if (d.o?.trang === trang) { if (d.id === id) vien(c, T, d.o.o, VANG, 5, 5); else { const [X, Y] = T(d.o.o[0], d.o.o[3]), [U, V] = T(d.o.o[2], d.o.o[1]); c.fillStyle = '#ffffffa0'; c.fillRect(X, Y, U - X, V - Y); } }
  const ds = [];
  for (const t of x.k.tuyen.filter(t => t.trang === trang)) {
    const kh = loai === 'shitaji' && !nho ? [...lq.vung].map(v => x.vung.get(v)).filter(v => v.tuyen === t.id).map(v => ({ ...v, vung: [v.id], mat_cat: [v.mat_cat] })) : kq.khuc.filter(q => q.tuyen === t.id);
    for (const q of kh) {
      if (lq.co && !q.vung.some(v => lq.vung.has(v)) && !thuoc(t, q)) continue;
      const s = (q.tu + q.den) / 2, D = dai(t, s - 1, s + 1, 0, 0), h = hopDa(dai(t, q.tu, q.den, 0, 0).da.map(p => T(...p))), dai_ = Math.max(h[2] - h[0], h[3] - h[1]), tot = q.mat_cat.length === 1, mau = tot ? mauMc(x.mau(q.mat_cat[0])) : DO;
      const day = loai === 'shitaji' && !nho ? `${id} ở đâu đó trong đây` : tot ? `Cắt ${q.mat_cat[0]}` : q.mat_cat.length ? `Cắt ${q.mat_cat.join(' hay ')}?` : 'Chưa có cắt', gon = tot ? q.mat_cat[0] : q.mat_cat.length ? q.mat_cat.join('+') : '?';
      const trenDai = nho || dai_ < (loai === 'shitaji' ? 260 : 130), chu = trenDai ? gon : day, k = trenDai ? (nho ? 0 : (t.be_trong - t.be_ngoai) / 2) : t.be_trong;
      const [X, Y] = T(D.giua[0] - D.phap[0] * k, D.giua[1] - D.phap[1] * k); if (X < -40 || Y < -20 || X > gh[0] + 40 || Y > gh[1] + 20) continue;
      c.font = `600 12px ${CHU}`; const w = c.measureText(chu).width + 14; ds.push({ X: X - (trenDai ? 0 : D.phap[0] * (w / 2 + 3)), Y: Y + (trenDai ? 0 : D.phap[1] * 13), w, chu, mau, tot });
    }
  }
  const dat = [], cao = nho ? 16 : 22; for (const q of ds.sort((a, b) => a.tot - b.tot)) { for (let i = 0; i < 6 && dat.some(p => Math.abs(p.X - q.X) < (p.w + q.w) / 2 + 2 && Math.abs(p.Y - q.Y) < cao); i++) q.Y -= cao + 1; dat.push(q); nhan(c, q.X, q.Y, q.chu, q.mau, gh, nho ? 10 : 12); }
  if (!nho) { veO(c, T, gh, lq, trang); }
}
// Chỗ dẫn chứng đang xem sáng lên: tô vàng, viền đậm, có tên.
function veO(c, T, gh, lq, trang) {
  let cu = ''; const da = [];
  for (const o of lq.o) if (o.trang === trang) {
    const [x, y] = T(o.o[0], o.o[3]), [u, v] = T(o.o[2], o.o[1]); c.fillStyle = '#ffc83055'; c.fillRect(x, y, u - x, v - y); vien(c, T, o.o, VANG, 3, 3); if (o.ten === cu) continue; cu = o.ten;
    c.font = `600 12px ${CHU}`; const w = c.measureText(o.ten).width + 16, X = Math.max(4 + w / 2, Math.min(gh[0] - 4 - w / 2, x + 60)); let Y = y - 14; while (da.some(q => Math.abs(q[0] - X) < (q[2] + w) / 2 && Math.abs(q[1] - Y) < 23)) Y -= 23; da.push([X, Y, w]); nhan(c, X, Y, o.ten, VANG, gh);       // hai nhãn đè nhau thì đẩy lên
  }
}
// Lớp phủ trên bản vẽ kết quả: con số nào chắc thì viền xanh, chưa chắc thì viền đỏ, đang xem thì tô vàng.
export function veKetQua(c, T, gh, x, kq, chon, trang, cho = -1) {
  const lq = lienQuan(x, chon, cho); if (!kq.trangThai.has(lq.id)) return;
  // tấm có nhiều mặt cắt: tô từng phần của tấm theo màu mặt cắt của nó
  const K = x.kqua(lq.id), p = lq.dang || (lq.cho.length === 1 ? lq.cho[0] : null);
  if (lq.loai === 'tam' && p && K?.mat_chinh && K.trang === trang) { const ph = phanTam(kq, p), [u, d, v, t] = K.mat_chinh; if (lq.dang || ph.length > 1 || ph[0]?.mc.length > 1) for (const q of ph) { const tot = q.mc.length === 1, mau = tot ? mauMc(x.mau(q.mc[0])) : DO, o = [u + (v - u) * q.a, d, u + (v - u) * q.b, t], mo_ = lq.loc && !q.mc.includes(lq.loc), [X, Y] = T(o[0], o[3]), [U, V] = T(o[2], o[1]); c.fillStyle = mo(mau, mo_ ? .06 : .24); c.fillRect(X, Y, U - X, V - Y); c.strokeStyle = mo(mau, mo_ ? .4 : 1); c.lineWidth = 2.5; c.strokeRect(X, Y, U - X, V - Y); nhan(c, (X + U) / 2, Y + 16, tot ? (U - X < 62 ? q.mc[0] : 'Cắt ' + q.mc[0]) : q.mc.length ? q.mc.join(' hay ') + '?' : 'Chưa có cắt', mo_ ? '#8b959d' : mau, gh); } }
  for (const q of x.chiTieu(lq.id)) if (q.trang === trang) { const cv = q.chi_vao || q.dua_tren, xem = lq.dc.length && lq.dc.some(d => cv.some(v => v === d || v.startsWith(d + '.') || d.startsWith(v + '.'))), chac = ketLuanChac(x, kq, q); if (xem) { const [a, b] = T(q.o[0], q.o[3]), [u, v] = T(q.o[2], q.o[1]); c.fillStyle = '#ffc83055'; c.fillRect(a, b, u - a, v - b); } vien(c, T, q.o, xem ? VANG : chac ? '#23935a' : DO, xem ? 3 : 1.5); }
}
// Lớp phủ trên trang mặt cắt, chi tiết, ghi chú.
export function veTrangKhac(c, T, gh, x, kq, chon, trang, cho = -1) {
  const lq = lienQuan(x, chon, cho), { loai, id } = lq;
  for (const m of x.k.mat_cat.filter(m => m.trang === trang)) {
    const mau = mauMc(x.mau(m.id)), sang = !lq.co || lq.mc.includes(m.id), [X, Y] = T(m.o[0], m.o[3]), [U, V] = T(m.o[2], m.o[1]), co = x.vungCuaMc(m.id).length;
    if (!sang) { c.fillStyle = '#ffffffb8'; c.fillRect(X, Y, U - X, V - Y); continue; }
    if (lq.co && !lq.o.length) { c.fillStyle = mo(mau, .1); c.fillRect(X, Y, U - X, V - Y); }
    vien(c, T, m.o, mau, lq.co ? 4 : 2); nhan(c, X + 40, Y, co ? `Cắt ${m.id}` : `Cắt ${m.id}: thừa`, co ? mau : DO, gh);
  }
  for (const m of x.k.mat_cat) for (const q of m.chi_tiet || []) if (q.trang === trang) { const [X, Y] = T(q.o[0], q.o[3]), [U, V] = T(q.o[2], q.o[1]), mau = mauMc(x.mau(m.id)); if (lq.co && !lq.mc.includes(m.id)) { c.fillStyle = '#ffffffb8'; c.fillRect(X, Y, U - X, V - Y); continue; } if (lq.co && !lq.o.length) { c.fillStyle = mo(mau, .1); c.fillRect(X, Y, U - X, V - Y); } vien(c, T, q.o, mau, lq.co ? 4 : 2); nhan(c, X + 62, Y, q.ten, mau, gh); }
  if (loai === 'shitaji') for (const a of x.dt.get(id).aiban) if (a.trang === trang) { const [X, Y] = T((a.o[0] + a.o[2]) / 2, (a.o[1] + a.o[3]) / 2), r = (T(a.o[2], 0)[0] - T(a.o[0], 0)[0]) / 2 + 3; c.beginPath(); c.arc(X, Y, r, 0, 7); c.fillStyle = mo(mauMc(x.mau(a.mat_cat)), .25); c.fill(); c.strokeStyle = MUC_DEN; c.lineWidth = 4; c.stroke(); }
  // chưa chỉ dẫn chứng nào thì khung shosai của đối tượng sáng lên
  if (!lq.o.length && kq.trangThai.has(id)) for (const n of x.shosaiO(id)) if (n.trang === trang) { const [X, Y] = T(n.o[0], n.o[3]), [U, V] = T(n.o[2], n.o[1]); c.fillStyle = '#ffc83040'; c.fillRect(X, Y, U - X, V - Y); vien(c, T, n.o, VANG, 4); }
  veO(c, T, gh, lq, trang);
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
  const kqua = x.kqua(lq.id); if (kqua) r.kq = { trang: kqua.trang, o: kqua.o };
  if (lq.loai === 'y') { const dem = (w, t) => { const n = new Set(lq.moi.filter(q => cuaCua(x, q.trang) === w).map(q => q.dan_chung)).size; return n ? `${n} ${t}` : ''; }; return { ...r, ten: { mb: 'Câu hỏi ' + lq.id, mc: dem('mc', 'hình'), sh: dem('sh', 'trích dẫn') }, xau: { sh: false, mc: false, mb: false } }; }
  if (lq.co && !lq.mc.length) r.vang = 'mc'; else if (lq.co && !lq.vung.size) r.vang = 'mb';
  const tt2 = lq.loai === 'tam' ? kq.trangThai.get(lq.id).muc[2].tt : 'co', hai = tt2 === 'mau_thuan' && lq.mc.length > 1, soTr = new Set(lq.cho.map(p => p.trang)).size, dem = c => `${lq.cho.length} ${c}${soTr > 1 ? `, ${soTr} trang` : ''}`, mc = lq.mc.length ? 'Cắt ' + lq.mc.join(hai ? ' hay ' : ', ') + (hai ? '?' : '') + (!lq.dang && tt2 === 'thieu' && lq.cho.some(p => !p.mc.length) ? `, chỗ ${kq.trangThai.get(lq.id).choSot.join(', ')} chưa có` : '') + (new Set(lq.mc.map(m => x.mc.get(m).trang)).size > 1 ? `, ${new Set(lq.mc.map(m => x.mc.get(m).trang)).size} trang` : '') : 'Chưa có cắt';
  r.ten = !lq.co ? { mc: '', mb: '', sh: '' } : { mc, sh: soSh ? (lq.loai === 'tam' ? `${soSh} shosai` : 'Quy cách') : '', mb: lq.loai === 'tam' ? (lq.cho.length > 1 ? (lq.dang ? `Chỗ ${cho + 1}/${lq.cho.length}` : dem('chỗ')) : 'Vị trí') : lq.vung.size ? dem('vùng') : 'Không có vùng' };
  r.xau = { sh: false, mc: lq.co && (hai || (!!lq.loc && tt2 === 'mau_thuan') || !lq.mc.length), mb: lq.co && !lq.vung.size && lq.loai !== 'tam' };
  return r;
}

// ============================================================ 3. GIAO DIỆN
const e = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const TT = { co: ['ok', 'Có'], thieu: ['thieu', 'Thiếu'], mau_thuan: ['mt', 'Mâu thuẫn'] };
const cham = tt => `<i class="cham ${TT[tt][0]}" title="${TT[tt][1]}"></i>`;
const nut = (chon, chu, lop = '', them = '') => `<button type="button" class="${lop}" data-chon="${e(chon)}"${them}>${chu}</button>`;
const nutDt = (x, kq, id) => nut(`${x.dt.get(id).loai}:${id}`, cham(kq.trangThai.get(id).chung) + (x.dt.get(id).loai === 'y' ? 'Câu hỏi ' : '') + e(id), 'the');
const mauO = (x, m) => `<i class="mau" style="background:${mauMc(x.mau(m))}"></i>`;
export function chuLoi(x, l) {
  switch (l.loai) {
    case 'mau_thuan': return ['mt', 'Mâu thuẫn', `${l.tam.join(', ') || `${l.tu}–${l.den} mm`}: cắt ${l.mat_cat.join(' hay ')}?`];
    case 'sot': return ['mt', 'Sót', `${l.tam.join(', ') || `${l.tu}–${l.den} mm`}: chưa có mặt cắt`];
    case 'thua': return ['mt', 'Thừa', `Mặt cắt ${l.mat_cat}: không có vùng`];
    case 'so_luong': return ['mt', 'Số lượng', `${l.dt}: ghi ${l.ghi}, đếm được ${l.dem} chỗ`];
    case 'chua_gt': return ['thieu', 'Chưa giải thích', `${l.dt}: ${l.ds.join(', ')}`];
    case 'chua_kl': return ['thieu', 'Chưa kết luận', `${l.dt}: chưa có kết luận nào`];
    case 'lech_vung': return ['thieu', 'Lệch vùng', `${l.dt}: vùng chứa không khớp mặt cắt`];
    default: if (l.ten) return [l.loai === 'thieu' ? 'thieu' : 'mt', l.loai === 'thieu' ? 'Thiếu' : 'Mâu thuẫn', `Câu hỏi ${l.dt}: ${l.ten[0].toLowerCase() + l.ten.slice(1)}`]; return ['thieu', l.loai === 'thieu' ? 'Thiếu' : 'Mâu thuẫn', `${l.dt}: ${(MUC[l.muc] || MUC_SHITAJI[l.muc] || '').toLowerCase()}`];
  }
}
export const mucDau = (x, kq, chon) => { const [loai, id] = tach(chon), t = kq.trangThai.get(id); if (!t || loai === 'mc' || loai === 'y') return ''; return Object.keys(t.muc).find(m => t.muc[m].tt === 'mau_thuan') || Object.keys(t.muc).find(m => t.muc[m].tt !== 'co') || Object.keys(t.muc).find(m => t.muc[m].chuaGt?.length) || (loai === 'tam' && x.cho('tam', id).length === 1 && x.vungCuaTam(id).length > 1 ? '2' : ''); };
export const dcDau = (x, kq, chon, muc) => { const [loai, id] = tach(chon), q = kq.trangThai.get(id)?.muc[muc]; if (!q) return ''; if (loai === 'tam' && String(muc) === '2' && (q.tt === 'mau_thuan' || x.cho('tam', id).length > 1)) return ''; const d = q.dcs.find(d => x.nguon(d.id).length); return d ? d.id : ''; };
// Danh mục: mỗi đối tượng một dòng, bấm vào thì mở ra các mục dẫn chứng của nó.
// thu: { gon: đang giấu phần chi tiết của đối tượng đang chọn, nhom: các nhóm đang thu }
export function danhMucHtml(x, kq, chon, muc, cho = -1, thu = {}) {
  const [loai, id, dc] = tach(chon), k = x.k, cac = ds => `<div class="cac">${ds.map(d => nutDt(x, kq, d)).join('')}</div>`;
  const lyDo = d => { const l = kq.loi.find(l => l.dt === d || l.tam?.includes(d)); return l?.ten ? (l.loai === 'thieu' ? 'còn thiếu' : 'mâu thuẫn') : l ? { mau_thuan: `cắt ${l.mat_cat?.join(' hay ')}?`, sot: (kq.trangThai.get(d).choSot?.length ? `chỗ ${kq.trangThai.get(d).choSot.join(', ')} ` : '') + 'chưa có cắt', thieu: 'thiếu ' + (MUC[l.muc] || MUC_SHITAJI[l.muc] || '').toLowerCase(), chua_gt: 'còn dữ kiện chưa giải thích', chua_kl: 'chưa có kết luận', lech_vung: 'lệch vùng', so_luong: `ghi ${l.ghi}, đếm được ${l.dem} chỗ` }[l.loai] || 'mâu thuẫn' : ''; };
  const than = d => {
    const tt = kq.trangThai.get(d), tam = loai === 'tam', ten = tam ? MUC : loai === 'y' ? Object.fromEntries(Object.entries(tt.muc).map(([m, q]) => [m, q.dcs[0].ten])) : MUC_SHITAJI, vs = tam ? x.vungCuaTam(d) : [];
    const nguonNut = (key, n) => `<button type="button" class="nguon" data-dc="${e(key)}" aria-pressed="${dc.split(',').some(d => d === key || key.startsWith(d + '.'))}">Trang ${n.trang}: ${e(n.doc)}</button>`;
    const cs = x.cho(loai, d), dsCho = loc => cs.map((p, i) => loc(p) ? `<button type="button" class="nguon" data-cho="${i}" aria-pressed="${i === cho}">${cham(p.mc.length === 1 ? 'co' : p.mc.length ? 'mau_thuan' : 'thieu')}Chỗ ${i + 1}, ${e(x.trang.get(p.trang)?.ten || 'trang ' + p.trang)}: ${p.mc.length ? 'cắt ' + e(p.mc.join(', ')) : 'chưa có cắt'}</button>` : '').join('');
    const trong = m => {
      const q = tt.muc[m]; let h = (q.vi ? `<p>${e(q.vi)}.</p>` : '') + (q.chuaGt?.length ? `<p class="ly">Chưa kết luận nào giải thích: ${e(q.chuaGt.map(d => d.ten).join(', '))}.</p>` : '');
      if (tam && m === '1' && cs.length > 1) return h + dsCho(() => true);
      if (tam && m === '2' && cs.length > 1) h += dsCho(p => !p.mc.length);
      if (tam && m === '2' && q.tt === 'mau_thuan') return h + vs.map(v => nguonNut('vung!' + v.id, v.nguon)).join('');
      const mcs = [...new Set(vs.map(v => v.mat_cat))]; if (tam && m === '2' && mcs.length > 1) h += mcs.map(q => `<p>${mauO(x, q)}Cắt ${e(q)}: ${e(laPhanNao(x, kq, 'tam:' + d, q))}</p>`).join('');
      h += q.dcs.map(d => { const ds = x.nguon(d.id); return ds.map((n, i) => nguonNut(ds.length > 1 ? `${d.id}.${i + 1}` : d.id, n)).join(''); }).join('');
      const chung = [...new Set(q.dcs.flatMap(q => x.dungDc(q.id)))].filter(q => q !== d);
      return h + (chung.length ? `<details><summary>Dùng chung với ${chung.length} đối tượng khác</summary>${cac(chung)}</details>` : '');
    };
    return `<div class="muc">${Object.keys(ten).map(m => `<button type="button" class="dong" data-muc="${m}" aria-expanded="${m === String(muc)}">${cham(tt.muc[m].tt === 'co' && tt.muc[m].chuaGt?.length ? 'thieu' : tt.muc[m].tt)}${tam || loai === 'y' ? m : m.slice(1)}. ${e(ten[m])}</button>${m === String(muc) ? `<div class="than">${trong(m)}</div>` : ''}`).join('')}` +
      k.ket_luan.filter(q => q.doi_tuong === d && !ketLuanChac(x, kq, q)).map(q => `<p class="hd hoi"><b>Kết luận chưa chắc.</b> ${e(q.noi_dung)}</p>`).join('') + (tt.chuaGt ? `<p class="hd hoi"><b>Kết luận chưa đứng vững.</b> Còn dữ kiện chưa giải thích: ${e(tt.chuaGt.join(', '))}.</p>` : '') + k.hanh_dong.filter(q => q.doi_tuong === d).map(q => `<p class="hd ${q.loai === 'hoi' ? 'hoi' : ''}" title="Quyết định: áp dụng lời giải để xử lý công việc cần làm"><b>Quyết định.</b> ${e(q.noi_dung)}</p>`).join('') + '</div>';
  };
  const dong = d => { const mo = d.id === id && loai !== 'mc', l = lyDo(d.id), mr = mo && !thu.gon; return nut(`${d.loai}:${d.id}`, `${cham(kq.trangThai.get(d.id).chung)}<b>${e(d.id)}${d.loai === 'y' ? '.' : ''}</b>${d.loai === 'y' ? ' ' + e(d.ten) : ''}${x.cho(d.loai, d.id).length > 1 ? ` <span class="so">${x.cho(d.loai, d.id).length} ${d.loai === 'tam' ? 'chỗ' : 'vùng'}</span>` : ''}${l ? ` <span class="ly">${e(l)}</span>` : ''}`, mo ? 'dt chon' : 'dt', ` aria-expanded="${mr}"`) + (mr ? than(d.id) : ''); };
  const nhom = (ma, ten, n, html) => { const g = thu.nhom?.has(ma); return `<h3><button type="button" class="nhom" data-nhom="${e(ma)}" aria-expanded="${!g}">${ten} <span class="so">${n}</span></button></h3>${g ? '' : html}`; };
  const thua = kq.loi.filter(l => l.loai === 'thua').map(l => nut('mc:' + l.mat_cat, `${cham('mau_thuan')}<b>Cắt ${e(l.mat_cat)}</b> <span class="ly">thừa</span>`, 'dt', ` aria-expanded="${chon === 'mc:' + l.mat_cat}"`)).join('');
  const mcChon = loai === 'mc' ? (() => { const vs = x.vungCuaMc(id); return `<div class="hd"><b>Mặt cắt ${e(id)}</b>${vs.length ? cac([...new Set(vs.flatMap(v => x.tamTrong(v.tuyen, v.tu, v.den).map(p => p.doi_tuong)))].concat(x.shitaji.filter(q => x.mcCuaShitaji(q.id).includes(id)).map(q => q.id))) : '<p>Không gắn với chỗ nào trên mặt bằng.</p>'}</div>`; })() : '';
  return `<p class="nhe">${kq.loi.length ? `${kq.loi.length} chỗ cần xem, ghi chữ đỏ` : 'Không có chỗ sót, mâu thuẫn hay thừa'}</p>${mcChon}${x.tam.length ? nhom('tam', 'Tấm', x.tam.length, x.tam.map(dong).join('')) : ''}${(k.nhom || []).map(g => { const ds = x.y.filter(d => d.nhom === g.ma); return nhom('y-' + g.ma, e(g.ten), ds.length, ds.map(dong).join('')); }).join('')}${x.shitaji.length ? nhom('shitaji', 'Shitaji', x.shitaji.length, x.shitaji.map(dong).join('')) : ''}${thua ? nhom('thua', 'Mặt cắt thừa', kq.loi.filter(l => l.loai === 'thua').length, thua) : ''}`;
}

// ---- khung nhìn một trang PDF: kéo, phóng to, vẽ nét
const bo = cv => { if (cv) cv.width = cv.height = 0; };      // trả bộ nhớ ngay, Safari giữ khung cũ rất lâu
export class Khung {
  constructor(cv, ve, bam_, lat) { this.lat = lat; this.toi = 0; this.cv = cv; this.c = cv.getContext('2d'); this.ve = ve; this.bam = bam_; this.trang = 0; this.v = { x: 0, y: 0, k: 1 }; this.nen = new Map(); this.doc = null; this.w = 0; this.h = 0; this.dich = null; this.suKien(); }
  datTep(doc) { this.doc = doc; for (const n of this.nen.values()) n.then(q => bo(q.cv), () => {}); this.nen.clear(); this.n = null; this.boNet(); this.trang = 0; this.dich = null; }
  // Đổi sang một khung vẽ mới. Trình duyệt xóa khung cũ khi nó bị chuyển từ cửa sổ này sang cửa sổ khác, nên không bao giờ chuyển khung cũ đi.
  doiCv(cv) { this.nhip = null; this.viec?.cancel(); this.viec = null; this.henXoa?.(); bo(this.net?.cv); this.net = null; this.cv = cv; this.c = cv.getContext('2d'); this.w = this.h = 0; this.suKien(); }
  get cs() { return this.cv.ownerDocument?.defaultView || globalThis; }      // cửa sổ đang chứa khung này, có thể là cửa sổ rời
  boNet() { bo(this.net?.cv); this.net = null; }
  T = (x, y) => [(x - this.v.x) * this.v.k + this.w / 2, (this.v.y - y) * this.v.k + this.h / 2];
  N = (px, py) => [(px - this.w / 2) / this.v.k + this.v.x, this.v.y - (py - this.h / 2) / this.v.k];
  doCo() { const r = this.cv.getBoundingClientRect(), d = Math.min(this.cs.devicePixelRatio || 1, 2.5), w = Math.round(r.width), h = Math.round(r.height); if (w < 10 || h < 10) return; if (w !== this.w || h !== this.h || d !== this.d) { this.w = w; this.h = h; this.d = d; this.cv.width = Math.round(w * d); this.cv.height = Math.round(h * d); this.boNet(); if (this.dich) this.nhay(this.dich, false); } this.vlai(); }
  async nenTrang(so) {
    if (!this.nen.has(so)) this.nen.set(so, (async () => { const p = await this.doc.getPage(so), v1 = p.getViewport({ scale: 1 }), s = Math.min(2, 3000 / Math.max(v1.width, v1.height)), v = p.getViewport({ scale: s }), cv = document.createElement('canvas'); cv.width = Math.ceil(v.width); cv.height = Math.ceil(v.height); await p.render({ intent: 'print', canvas: null, canvasContext: cv.getContext('2d'), viewport: v, annotationMode: 0 }).promise; return { cv, W: v1.width, H: v1.height, p }; })());
    return this.nen.get(so);
  }
  // Sang trang so và để cả trang trong khung; ô o chỉ được đánh dấu, không phóng to. Người đọc đang tự phóng to đúng chỗ đó thì giữ nguyên.
  async den(so, o, em = true) {
    this.toi = so; const doc = this.doc, luot = this.luot = (this.luot || 0) + 1, n = await this.nenTrang(so); if (doc !== this.doc || luot !== this.luot) return;
    const cung = this.trang === so; this.trang = so; this.n = n; this.boNet(); const cu = this.dich; this.dich = [0, 0, n.W, n.H]; this.dau = o || this.dich; if (cung && cu && this.w && o) { const [a, b] = this.T(o[0], o[3]), [c, d] = this.T(o[2], o[1]); if (a >= 0 && b >= 0 && c <= this.w && d <= this.h) return this.vlai(); } this.nhay(this.dich, em && cung);
  }
  nhay(o, em) {
    if (!this.w) return; const k = Math.min(this.w / (o[2] - o[0]), this.h / (o[3] - o[1]), 6), d = { x: (o[0] + o[2]) / 2, y: (o[1] + o[3]) / 2, k };
    if (!em || globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { this.v = d; return this.vlai(); }
    let t0; const a = { ...this.v }, l = this.nhip = {}; const buoc = t => { if (l !== this.nhip) return; t0 ??= t; const u = Math.min(1, Math.max(0, (t - t0) / 260)), q = 1 - (1 - u) ** 3; this.v = { x: a.x + (d.x - a.x) * q, y: a.y + (d.y - a.y) * q, k: a.k * (d.k / a.k) ** q }; this.vlai(); if (u < 1) this.cs.requestAnimationFrame(buoc); }; this.cs.requestAnimationFrame(buoc);
  }
  phong(f, px = this.w / 2, py = this.h / 2) { this.nhip = null; const [x, y] = this.N(px, py), k = Math.max(.15, Math.min(12, this.v.k * f)); this.v.k = k; this.v.x = x - (px - this.w / 2) / k; this.v.y = y + (py - this.h / 2) / k; this.vlai(); }
  vlai() {
    const { c, d, v, n } = this; if (!this.w) return; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, this.w, this.h); if (!n || !this.trang) return;
    const [X, Y] = this.T(0, n.H); c.fillStyle = '#fff'; c.fillRect(X, Y, n.W * v.k, n.H * v.k);
    const g = this.net; if (g && g.x === v.x && g.y === v.y && g.k === v.k) { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(g.cv, 0, 0); c.setTransform(d, 0, 0, d, 0, 0); } else { c.imageSmoothingQuality = 'high'; c.drawImage(n.cv, X, Y, n.W * v.k, n.H * v.k); this.henNet(); }
    this.ve?.(c, this.T, [this.w, this.h], this.trang);
  }
  henNet() { this.henXoa?.(); const cs = this.cs, h = cs.setTimeout(() => this.lamNet().catch(() => {}), 140); this.henXoa = () => cs.clearTimeout(h); }
  async lamNet() {                   // vẽ lại phần đang nhìn ở độ nét thật
    const { d, n } = this, v = { ...this.v }, [X, Y] = this.T(0, n.H), cv = document.createElement('canvas'); cv.width = this.cv.width; cv.height = this.cv.height;
    this.viec?.cancel(); const viec = this.viec = n.p.render({ intent: 'print', canvas: null, canvasContext: cv.getContext('2d'), viewport: n.p.getViewport({ scale: v.k * d, offsetX: X * d, offsetY: Y * d }), annotationMode: 0 }); try { await viec.promise; } catch { return bo(cv); }
    if (this.viec !== viec || this.n !== n) return bo(cv); this.viec = null; if (cv.width !== this.cv.width || cv.height !== this.cv.height) return bo(cv); bo(this.net?.cv); this.net = { cv, ...v }; if (v.x === this.v.x && v.y === this.v.y && v.k === this.v.k) this.vlai();
  }
  suKien() {
    const cv = this.cv, ds = new Map(); let di = 0, kc = 0; const tai = q => { const r = cv.getBoundingClientRect(); return [q.clientX - r.left, q.clientY - r.top]; };
    cv.addEventListener('pointerdown', q => { ds.set(q.pointerId, tai(q)); di = ds.size > 1 ? 99 : 0; cv.setPointerCapture?.(q.pointerId); kc = 0; });
    cv.addEventListener('pointermove', q => {
      const p = tai(q), a = ds.get(q.pointerId); if (!a) { cv.style.cursor = this.n && this.bam && this.bam(...this.N(...p), this.trang, true) ? 'pointer' : 'grab'; return; }
      if (ds.size === 2) { ds.set(q.pointerId, p); const [m, l] = [...ds.values()], K = Math.hypot(m[0] - l[0], m[1] - l[1]); if (kc) this.phong(K / kc, (m[0] + l[0]) / 2, (m[1] + l[1]) / 2); kc = K; return; }
      di += Math.hypot(p[0] - a[0], p[1] - a[1]); if (di < 4) return; ds.set(q.pointerId, p); this.nhip = null; this.v.x -= (p[0] - a[0]) / this.v.k; this.v.y += (p[1] - a[1]) / this.v.k; cv.style.cursor = 'grabbing'; this.vlai();
    });
    const het = q => { const co = ds.delete(q.pointerId); if (co && q.type === 'pointerup' && di < 4 && this.n) this.bam?.(...this.N(...tai(q)), this.trang); };
    cv.addEventListener('pointerup', het); cv.addEventListener('pointercancel', het);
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
  const the = new Map(), $ = i => the.get(i) || (the.set(i, document.getElementById(i)), the.get(i)), S = { chon: '', muc: '', cho: -1, lon: '', lonRoi: false, thu: { gon: false, nhom: new Set() }, x: null, kq: null, doc: null, ten: '' };
  const bao = (c, lop = '') => { const b = $('bao'); b.textContent = c; b.className = lop; b.hidden = !c; };
  for (const n of document.querySelectorAll('[id]')) the.set(n.id, n);       // nhớ sẵn mọi phần tử trước khi có ô nào sang cửa sổ khác
  bao('Đang mở bản vẽ mẫu…');
  let lib; try { const w = await import(cauHinh.worker || './pdfjs/pdf.worker.min.mjs'); globalThis.pdfjsWorker = w; lib = await import(cauHinh.pdfjs || './pdfjs/pdf.min.mjs'); lib.GlobalWorkerOptions.workerSrc = cauHinh.worker || './pdfjs/pdf.worker.min.mjs'; }
  catch (l) { bao('Không nạp được PDF.js nên chưa mở được tệp nào. Lỗi: ' + l.message, 'xau'); throw l; }
  const moTep = b => lib.getDocument({ data: b, disableFontFace: true, isEvalSupported: false, verbosity: 0 }).promise;
  // Ô đang nhỏ thì bấm vào chỉ để ô đó to lên; ô đang to thì bấm trúng cái gì chọn cái đó.
  const bamKhung = w => (x, y, tr, thu) => { if (!S.x) return ''; const t = trung(S.x, S.kq, tr, x, y); if (thu) return t; if (t.startsWith('ct:')) chonCt(t.slice(3)); else if (t) { const i = x_ => cuaCua(S.x, tr) === 'mb' ? choTai(S.x, x_, tr, x, y) : -1; chon(t, undefined, undefined, i(t)); } else moLon(w); return t; };
  const mb = new Khung($('cv-mb'), (c, T, g, t) => S.x && veMatBang(c, T, g, S.x, S.kq, S.chon, t, false, S.cho), bamKhung('mb'));
  const mc = new Khung($('cv-mc'), (c, T, g, t) => S.x && veTrangKhac(c, T, g, S.x, S.kq, S.chon, t, S.cho), bamKhung('mc'));
  const kq_ = new Khung($('cv-kq'), (c, T, g, t) => S.x && veKetQua(c, T, g, S.x, S.kq, S.chon, t, S.cho), bamKhung('kq'));
  const sh = new Khung($('cv-sh'), (c, T, g, t) => S.x && veTrangKhac(c, T, g, S.x, S.kq, S.chon, t, S.cho), bamKhung('sh'));
  const cacKhung = [mb, mc, sh, kq_], cua = { kq: kq_, mb, mc, sh };
  const trangCua = w => [...Array(S.doc?.numPages || 0)].map((_, i) => i + 1).filter(i => !S.x || cuaCua(S.x, i) === w);
  // Lật trang trong một ô: đang chọn gì thì chỉ đi trong các trang của nó, chưa chọn gì thì đi mọi trang. Riêng ô Kết quả lật hết các trang của mình rồi sang đối tượng kế, các ô dẫn chứng đổi theo.
  const trangLat = w => { const ds = w !== 'kq' && S.x && S.chon ? trangLienQuan(S.x, S.chon, S.cho, w) : null; return !ds ? trangCua(w) : ds.length ? ds : [cua[w].toi]; };
  async function lat(w, h, thu) {
    const ds = trangLat(w), i = ds.indexOf(cua[w].toi), so = ds[i + h]; if (thu || !so) return !!so; const { x, kq } = S, goc = S.chon.split('#')[0];
    if (w === 'kq') { const q = x?.k.ket_qua?.find(q => q.trang === so), c = q && `${x.dt.get(q.doi_tuong).loai}:${q.doi_tuong}`; if (c && c !== goc) { kq_.toi = so; return chon(c, undefined, undefined, -1, 0, so); } }
    let o; if (x && goc) { if (w === 'mb') { const d = dichDen(x, kq, goc, -1, so).mb; if (d.trang === so && x.cho(...tach(goc)).length) o = d.o; } else { const ms = lienQuan(x, goc).mc.map(m => x.mc.get(m)).flatMap(m => [m, ...(m.chi_tiet || [])]).filter(m => m.trang === so); if (w === 'mc' && ms.length) o = hopChung(ms.map(m => m.o)); } if (w === 'mb' || w === 'mc') $('vang-' + w).hidden = true; }
    await cua[w].den(so, o); theTrang(); if (x) veVi();
  }
  for (const [w, k] of Object.entries(cua)) k.lat = (h, thu) => { if (!thu) { lat(w, h); return true; } const ds = trangLat(w); return !!ds[ds.indexOf(k.toi) + h]; };
  // Bình thường các ô chia đều. Nút Phóng to, hay bấm vào chỗ trống của ô: ô đó chiếm trọn cửa sổ của nó, bấm lần nữa thì thu về.
  // Cửa sổ rời của Kết quả có trạng thái riêng.
  const dangLon = w => ngoai && w === 'kq' ? S.lonRoi : S.lon === w;
  function moLon(w) { if (ngoai && w === 'kq') S.lonRoi = !S.lonRoi; else S.lon = S.lon === w ? '' : w; veCo(); }
  function veCo() {
    for (const v of ['kq', 'mb', 'mc', 'sh']) { const n = $('lon-' + v), o = $('w-' + v).classList, l = dangLon(v); o.toggle('day', l); n.textContent = l ? 'Thu nhỏ' : 'Phóng to'; n.setAttribute('aria-pressed', l); }
  }
  function hienBoCuc() {       // hiện đúng các ô mà tệp có
    const x = S.x, co = w => x ? x.boCuc.cua_so.some(c => O[c.vai] === w) : w === 'mc' || w === 'mb';
    for (const w of Object.keys(cua)) { $('w-' + w).hidden = !co(w); $('ten-' + w).textContent = ''; $('tieu-' + w).textContent = x ? x.boCuc.cua_so.find(c => O[c.vai] === w)?.ten || '' : w === 'mb' ? 'Cửa sổ 1' : 'Cửa sổ 2'; }
    $('nhom-xem').dataset.so = ['mb', 'mc', 'sh'].filter(co).length; S.lon = ''; S.lonRoi = false; veCo();
  }
  const cacCho = () => { const [l, id] = tach(S.chon); return S.x ? S.x.cho(l, id) : []; }, soCho = i => { const ds = cacCho(); return ds.length > 1 ? ds.filter(p => p.trang === i).length : 0; };
  // Thanh dưới tiêu đề ô Bằng: đối tượng có mấy chỗ, nằm ở những trang nào, đi qua từng chỗ
  function veVi() {
    // thanh ở ô Cắt: đối tượng dùng những mặt cắt nào, mỗi mặt cắt ở trang nào
    const goc = S.chon.split('#')[0], [loai, id, dcs] = tach(S.chon), ms = S.x && goc ? lienQuan(S.x, goc).mc : [], dang = cacCho()[S.cho], v = $('vi-mc'), nghi = loai === 'tam' && S.kq.trangThai.get(id).muc[2].tt === 'mau_thuan', nut2 = (d, an, chu) => `<button type="button" ${d} aria-pressed="${!!an}" title="${chu.replace(/<[^>]*>/g, '')}">${chu}</button>`;
    const ds1 = ms.flatMap(m => { const q = S.x.mc.get(m), p = laPhanNao(S.x, S.kq, goc, m); return [nut2(`data-loc="${e(m)}"`, S.cho === 'mc:' + m || dang?.mc.includes(m), `${mauO(S.x, m)}<b>Cắt ${e(m)}</b>${p && ms.length > 1 ? ': ' + e(p + (nghi ? '?' : '')) : ''} <span class="so">trang ${q.trang}</span>`), ...(q.chi_tiet || []).map((t, i) => nut2(`data-loc="${e(m)}|${i}"`, S.cho === `mc:${m}|${i}`, `${mauO(S.x, m)}${e(t.ten)} <span class="so">trang ${t.trang}</span>`))]; });
    if (loai === 'y') ds1.push(...[...new Map(lienQuan(S.x, goc).moi.filter(n => cuaCua(S.x, n.trang) === 'mc').map(n => [n.dan_chung, n])).values()].map(n => nut2(`data-dcsh="${e(n.dan_chung)}"`, dcs.split(',').includes(n.dan_chung), `${e(n.ten)} <span class="so">trang ${n.trang}</span>`)));
    v.hidden = ds1.length < 2; if (!v.hidden) v.innerHTML = ds1.join('') + (typeof S.cho === 'string' ? '<button type="button" data-loc="">Bỏ lọc</button>' : '');
    // thanh ở ô Shosai: những chỗ của đối tượng nằm trong ô này
    const os = S.x?.cua('chi_tiet') && S.kq.trangThai.has(id) ? S.x.oShosai(id) : [], z = $('vi-sh'); z.hidden = os.length < 2; if (!z.hidden) z.innerHTML = os.map(d => nut2(`data-dcsh="${e(d.id)}"`, dcs.split(',').some(q => q.split('.')[0] === d.id), `${e(d.ten)} <span class="so">trang ${S.x.nguon(d.id)[0].trang}</span>`)).join(''); for (const h of [v, z]) { const n = h.querySelector?.('[aria-pressed=true]'); if (n) h.scrollLeft = Math.max(0, n.offsetLeft - h.offsetLeft - 40); }       // nút đang chọn luôn nằm trong tầm nhìn
    const ds = cacCho(), b = $('vi-mb'); b.hidden = ds.length < 2; if (b.hidden) return; const ten = tach(S.chon)[0] === 'tam' ? 'Chỗ' : 'Vùng', tr = [...new Set(ds.map(p => p.trang))];
    b.innerHTML = `<button type="button" data-di="-1" aria-label="${ten} trước">‹</button><b>${!(S.cho >= 0) ? `${ds.length} ${ten.toLowerCase()}` : `${ten} ${S.cho + 1}/${ds.length}`}</b><button type="button" data-di="1" aria-label="${ten} sau">›</button>` + tr.map(i => { const o = ds.filter(p => p.trang === i); return `<button type="button" data-trmb="${i}" aria-pressed="${i === mb.trang}">${o.some(p => !p.mc.length) ? cham('mau_thuan') : ''}${e(S.x.trang.get(i)?.ten || 'Trang ' + i)}: ${o.length}</button>`; }).join('');
  }
  function theTrang() {       // hộp chọn trang trên tiêu đề cửa sổ
    for (const [w, k] of Object.entries(cua)) { const ds = trangCua(w); $('trang-' + w).innerHTML = ds.map(i => `<option value="${i}"${i === k.trang ? ' selected' : ''}>Trang ${i}${S.x ? ': ' + e(S.x.trang.get(i)?.ten || '') : ''}${w === 'mb' && soCho(i) ? ` (${soCho(i)} chỗ)` : ''}</option>`).join(''); $('trang-' + w).hidden = ds.length < 2 || !!(S.x && S.chon);
      const cua_ = S.x && S.chon ? (w === 'kq' ? trangLienQuan(S.x, S.chon, S.cho, w) : trangLat(w)) : [], d = $('dem-' + w), i = cua_.indexOf(k.toi); d.hidden = !cua_.length || i < 0; if (d.hidden) continue;
      let chu = `Trang ${i + 1}/${cua_.length}`, lui = i > 0, toi = i < cua_.length - 1;
      if (w === 'kq') { const dt = [...new Set([...S.x.k.ket_qua].sort((a, b) => a.trang - b.trang).map(q => q.doi_tuong))]; chu = `${dt.indexOf(tach(S.chon)[1]) + 1}/${dt.length}${cua_.length > 1 ? ', trang ' + (i + 1) + '/' + cua_.length : ''}`; lui = ds.indexOf(k.toi) > 0; toi = ds.indexOf(k.toi) < ds.length - 1; }       // ô Kết quả: kết luận thứ mấy trên tổng số
      const t = w === 'kq' ? 'Kết luận' : 'Trang'; d.innerHTML = lui || toi ? `<button type="button" data-lat="${w}:-1" aria-label="${t} trước"${lui ? '' : ' disabled'}>‹</button><b>${chu}</b><button type="button" data-lat="${w}:1" aria-label="${t} sau"${toi ? '' : ' disabled'}>›</button>` : `<b>${chu}</b>`; }
  }
  // c: đối tượng; muc: mục dẫn chứng đang mở; dc: dẫn chứng đang chỉ trên bản vẽ. Không truyền muc thì tự mở chỗ yếu nhất.
  const veDanhMuc = () => { $('nd').innerHTML = danhMucHtml(S.x, S.kq, S.chon, S.muc, S.cho, S.thu); };
  async function chon(c, muc, dc, cho = -1, trangMb = 0, trangKq = 0) {
    if (cho >= 0) { muc ??= ''; dc ??= ''; }
    const { x, kq } = S; if (!x) return; const goc = c.split('#')[0], doi = goc !== S.chon.split('#')[0];
    S.muc = String(muc ?? mucDau(x, kq, goc)); dc ??= muc ? dcDau(x, kq, goc, S.muc) : ''; S.chon = goc + (dc ? '#' + dc : ''); S.cho = cho; const c1 = S.chon, d = dichDen(x, kq, c1, cho, trangMb);
    if (doi) S.thu.gon = false; if (doi && goc) S.thu.nhom.delete(tach(goc)[0] === 'y' ? 'y-' + x.dt.get(tach(goc)[1]).nhom : tach(goc)[0]); veDanhMuc(); if (doi) $('nd').querySelector?.('.dt.chon')?.scrollIntoView({ block: 'nearest' });
    for (const w of ['mc', 'mb', 'sh']) { $('ten-' + w).textContent = d.ten[w].replace(/^Vị trí$/, ''); $('ten-' + w).classList.toggle('chu-do', d.xau[w]); if (w !== 'sh') $('vang-' + w).hidden = d.vang !== w; }
    if (dc) { const co = lienQuan(x, c1).o.map(o => cuaCua(x, o.trang)).filter(w => w && w !== 'kq'); if (co.length && S.lon && !co.includes(S.lon)) { S.lon = ''; veCo(); } }       // chỗ vừa bấm đang nhỏ hay đang bị che thì cho hiện ra
    if (d.kq) { const ds = trangLienQuan(x, c1, cho, 'kq'), ct = dc ? x.chiTieu(tach(goc)[1]).filter(q => (q.chi_vao || q.dua_tren).some(v => dc.split(',').some(u => u.split('.')[0] === v.split('.')[0]))).map(q => q.trang) : []; if (ct.length && !(ct.includes(kq_.toi) && !doi)) d.kq = { trang: ct.includes(d.kq.trang) ? d.kq.trang : ct[0] }; else if (!doi && ds.includes(kq_.toi)) d.kq = { trang: kq_.toi }; }       // bản kết quả nhiều trang: ở nguyên trang đang xem, hoặc tới trang có con số vừa chọn
    if (trangKq && d.kq) d.kq = { trang: trangKq };
    $('vang-kq').hidden = !!d.kq; $('ten-kq').textContent = d.kq ? tach(goc)[1] : '';
    await Promise.all([d.kq && kq_.den(d.kq.trang, d.kq.o), d.mb && mb.den(d.mb.trang, d.mb.o), x.cua('chi_tiet') && (d.sh ? sh.den(d.sh.trang, d.sh.o) : sh.den(x.cua('chi_tiet').trang[0])), d.mc ? mc.den(d.mc.trang, d.mc.o) : mc.den(x.k.mat_cat[0]?.trang || x.cua('mat_cat').trang[0])]);
    if (S.chon !== c1 || S.cho !== cho) return; theTrang(); veVi();
  }
  // Bấm một con số trên bản vẽ kết quả: mọi chỗ chứng minh nó sáng lên cùng lúc.
  function chonCt(ma) { const q = S.x.k.chi_tieu.find(q => q.id === ma), loai = S.x.dt.get(q.doi_tuong).loai, muc = S.x.k.noi.find(n => n.doi_tuong === q.doi_tuong && q.dua_tren.includes(n.dan_chung))?.muc; return chon(`${loai}:${q.doi_tuong}`, muc ?? { cao: 4, gap: 4, khe: 4, st: 6 }[ma.split('-').pop()] ?? '', (q.chi_vao || q.dua_tren).filter(d => S.x.nguon(d).length).join(',')); }
  async function mo_(bytes, ten) {
    bao('Đang mở ' + ten + '…'); let doc; try { doc = await moTep(bytes); } catch (l) { return bao(`Không mở được ${ten}. Tệp có thể hỏng hoặc có mật khẩu.`, 'xau'); }
    let kho = null, loiKho = ''; try { kho = await docKho(doc); if (kho) { const x = lapChiMuc(kho); S.x = x; S.kq = kiemKho(x); danhMucHtml(x, S.kq, '', ''); } } catch (l) { kho = null; loiKho = l.message; }
    if (!kho) { S.x = null; S.kq = null; } S.doc?.loadingTask.destroy?.(); S.doc = doc; S.ten = ten; S.chon = ''; S.muc = ''; S.cho = -1; $('vi-mb').hidden = $('vi-mc').hidden = $('vi-sh').hidden = true; cacKhung.forEach(k => k.datTep(doc)); $('ten-tep').textContent = ten; document.body.classList.toggle('khong-kho', !kho); hienBoCuc();
    $('sach').hidden = !kho; $('khop').hidden = !kho; $('nguon-ct').hidden = !kho; $('nguon-ct').textContent = kho ? chuNguon(kho) : ''; $('nguon-ct').classList.toggle('chu-do', !!kho && /chưa ghi nguồn/.test(chuNguon(kho)));
    if (!kho) { bao(loiKho ? `Kho trong tệp này không đọc được (${loiKho}). Đang xem như PDF thường.` : 'Tệp này không có kho, nên đang xem như PDF thường.', 'vang'); $('vang-mb').hidden = $('vang-mc').hidden = true; $('nd').innerHTML = '<h2>Không có kho</h2><p>Tệp này không có đối tượng hay dẫn chứng để hiện.</p>'; await Promise.all([mb.den(1), mc.den(Math.min(2, doc.numPages))]); theTrang(); return; }
    bao(''); await chon('');
    const so = await soVoiTrang(kho, doc), gay = lienKetGay(S.x), xau = so.lech.length || so.thua || gay.length; if (S.doc !== doc) return;
    $('khop').textContent = xau ? 'Kho không khớp' : `Kho khớp ${so.tong}/${so.tong} trang`; $('khop').className = 'tag ' + (xau ? 'mt' : 'ok');
    if (xau) bao(['Kho không còn khớp với bản vẽ, đừng tin các liên kết cho tới khi kiểm lại.', ...so.lech.map(l => l.moi ? `Trang ${l.so} (${l.ten}) nay nằm ở trang ${l.moi}.` : l.mat ? `Trang ${l.so} (${l.ten}) đã mất.` : `Trang ${l.so} (${l.ten}) đã đổi nội dung.`), so.thua ? `Có thêm ${so.thua} trang kho không biết.` : '', gay.length ? `Liên kết gãy: ${gay.join(', ')}.` : ''].filter(Boolean).join(' '), 'xau');
  }
  const MAU_SO = [1, 2, 3];
  const moFile = async f => { if (!f) return; $('mo-web').hidden = true; if (!/\.pdf$/i.test(f.name) && f.type !== 'application/pdf') return bao('Hãy chọn một tệp PDF.', 'xau'); for (const i of MAU_SO) $('mau-' + i).setAttribute('aria-pressed', false); await mo_(new Uint8Array(await f.arrayBuffer()), f.name); };
  const moMau = async so => { const t = `nghiapdf-mau-${so}.pdf`; $('mo-web').hidden = true; for (const i of MAU_SO) $('mau-' + i).setAttribute('aria-pressed', i === so); try { await mo_(new Uint8Array(await cauHinh.mau(t)), t); } catch (l) { bao('Không nạp được bản mẫu. Bấm "Mở tệp PDF" và chọn tệp mẫu đã tải về.', 'xau'); } };
  // Mở tệp ghi trong địa chỉ trang (?tep=...).
  let web = null;
  async function moWeb() { const d = web; $('mo-web').hidden = true; for (const i of MAU_SO) $('mau-' + i).setAttribute('aria-pressed', false); bao(`Đang tải ${d.ten} từ ${d.noi}…`); let b; try { b = await taiTep(d); } catch (l) { return bao(`Không tải được ${d.ten} từ ${d.noi} (${l.message}). Nơi để tệp phải cho phép trang web khác đọc. Bạn vẫn có thể tải tệp về máy rồi thả vào đây.`, 'xau'); } await mo_(b, d.ten); }
  const luuDuoc = async (t, b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([b], { type: 'application/pdf' })); a.download = t; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };
  async function xuatSach() {
    bao('Đang tạo bản sạch…'); try { const b = await banSach(lib, S.doc, moTep), t = S.ten.replace(/\.pdf$/i, '') + '-sach.pdf'; await luuDuoc(t, b); bao(`Đã tạo ${t}: còn đủ trang và link, không còn kho.`, 'tot'); }
    catch (l) { bao(/declin|cancel|denied/i.test(l.code + ' ' + l.message) ? 'Bạn chưa lưu bản sạch.' : 'Chưa tạo được bản sạch: ' + l.message, 'xau'); }
  }
  for (const w of ['mc', 'sh', 'mb']) $('vi-' + w).addEventListener('wheel', q => { const h = $('vi-' + w); if (h.scrollWidth > h.clientWidth && Math.abs(q.deltaY) > Math.abs(q.deltaX)) { q.preventDefault(); h.scrollLeft += q.deltaMode ? q.deltaY * 30 : q.deltaY; } }, { passive: false });
  for (const [w, k] of Object.entries(cua)) $('trang-' + w).addEventListener('change', async q => { if (w === 'kq' && S.x) { const g = S.x.k.ket_qua?.find(g => g.trang === +q.target.value); if (g) return chon(`${S.x.dt.get(g.doi_tuong).loai}:${g.doi_tuong}`); } k.den(+q.target.value).then(() => S.x && veVi()); if (w !== 'sh') $('vang-' + w).hidden = true; });
  $('tep').addEventListener('change', q => { moFile(q.target.files[0]); q.target.value = ''; });
  const khiBam = q => {
    const n = q.target.closest?.('button'); if (!n) return; const d = n.dataset, goc = S.chon.split('#')[0];
    if (d.chon !== undefined) { if (d.chon === goc && n.classList.contains('dt') && !goc.startsWith('mc:')) { S.thu.gon = !S.thu.gon; if (S.thu.gon) chon(goc, '', '', S.cho); else veDanhMuc(); } else chon(d.chon === goc && n.classList.contains('dt') ? '' : d.chon); }
    else if (d.nhom) { const g = S.thu.nhom; g.has(d.nhom) ? g.delete(d.nhom) : g.add(d.nhom); veDanhMuc(); }
    else if (n.id === 'thu') { const v = $('nhom-kq').dataset, dong = v.thu !== '1'; v.thu = dong ? '1' : '0'; n.textContent = dong ? 'Mở' : 'Thu lại'; n.setAttribute('aria-expanded', !dong); }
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
    if (!daGan.has(t)) { daGan.add(t); const st = t.createElement('style'); st.textContent = document.querySelector('style').textContent; t.head.append(st); const m = document.documentElement.dataset.theme; if (m) t.documentElement.dataset.theme = m; t.documentElement.lang = 'vi'; t.body.className = 'roi'; ganSuKien(t); }
    t.body.append($('nhom-kq')); khungMoi(t); t.title = 'Kết quả · ' + S.ten; ngoai.td = new cs.ResizeObserver(() => kq_.doCo()); ngoai.td.observe(kq_.cv); kq_.doCo();
  }
  function tachRa() {
    const m = globalThis.screen || {}, W = m.availWidth || 1440, H = m.availHeight || 860; let cs = null;
    try { cs = window.open('', 'nghiapdf-ket-qua', `popup,width=${Math.round(W * .5)},height=${H - 60},left=${m.availLeft || 0},top=${m.availTop || 0}`); if (cs) void cs.document.body; } catch { cs = null; }
    if (!cs) return bao('Trình duyệt chặn cửa sổ rời ở trang này. Hãy cho phép cửa sổ bật lên, hoặc tải tệp NghiaPDF-doc-hieu-ban-mau.html (thư mục tai-ve) về máy và mở bằng Chrome hay Safari.', 'vang');
    if ($('bao').className === 'vang') bao(''); ngoai = { cs }; giu = setInterval(soat, 300); datVao(); hienTach(); cs.focus?.();
  }
  function hienTach() { $('tach-kq').textContent = ngoai ? 'Đưa về' : 'Tách ra'; $('thu-het').hidden = $('goi').hidden = !ngoai; $('chinh').dataset.tach = ngoai ? '1' : '0'; S.lon = ''; S.lonRoi = false; veCo(); }
  function duaVe() {
    const n = ngoai; if (!n) return; ngoai = null; clearInterval(giu); n.td?.disconnect(); $('chinh').prepend($('nhom-kq')); theoDoi.observe(khungMoi(document)); if (!n.cs.closed) n.cs.close(); hienTach(); kq_.doCo();
  }
  // người đọc đóng cửa sổ rời thì đưa về chỗ cũ; tải lại cửa sổ rời thì đặt vào lại
  function soat() { if (!ngoai) return; if (ngoai.cs.closed) return duaVe(); try { if ($('nhom-kq').ownerDocument !== ngoai.cs.document) datVao(); } catch { duaVe(); } }
  globalThis.addEventListener?.('pagehide', () => ngoai?.cs.close());
  const theoDoi = new ResizeObserver(() => cacKhung.forEach(k => k.doCo())); cacKhung.forEach(k => { theoDoi.observe(k.cv); k.doCo(); });
  web = tepTuDiaChi(cauHinh.diaChi || globalThis.location?.href || 'about:blank');
  if (!web) await moMau(1); else if (web.loi) { await moMau(1); bao(web.loi, 'xau'); } else if (web.cung) await moWeb();
  else { $('mo-web').textContent = 'Mở tệp từ ' + web.noi; $('mo-web').hidden = false; bao(`Đường link này muốn mở tệp ${web.ten} để ở ${web.noi}. Chỉ bấm mở nếu bạn tin nơi đó.`, 'vang'); }
  return { S, chon, chonCt, moLon, get ngoai() { return ngoai; }, soat, mo_, xuatSach, mb, mc, sh, kq: kq_, lib, moTep };
}
