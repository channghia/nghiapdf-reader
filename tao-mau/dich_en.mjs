// Bản tiếng Anh cho chữ trong kho của ba tệp mẫu. Trả về bảng { câu tiếng Việt: câu tiếng Anh } để ghi vào kho.dich.en.
// Chữ Nhật và con số chép nguyên từ bản vẽ thì không dịch. Câu tiếng Việt nào chưa có bản dịch thì báo lỗi, để không sót.
const VAT = { 'tường bê tông (RC壁)': 'concrete wall (RC壁)', 'tường bê tông': 'concrete wall', 'dầm thép H-150': 'steel beam H-150' };
const HINH = { 'bát đỡ (bracket) tôn dày 6': '6 mm steel bracket', 'bát đỡ tôn dày 6': '6 mm steel bracket', 'thanh z tôn 3.2 gập': 'Z-bar folded from 3.2 mm steel', 'thép c-60×30×10×2.3': 'steel channel C-60×30×10×2.3', 'thép góc l-50×50×6': 'steel angle L-50×50×6', 'thép góc l-50×50×6 có gân': 'steel angle L-50×50×6 with rib' };
const hoa = s => s[0].toUpperCase() + s.slice(1), va = s => s.replace(/ và /g, ' and '), hinh = s => HINH[s.toLowerCase()];
const MAU = [
  [/^(\dF|Mặt bằng) có aiban (\S+)$/, (_, a, b) => `${tang(a)} shows aiban ${b}`],
  [/^(\dF|Mặt bằng|Trang \d+) ghi phạm vi (.断面)$/, (_, a, b) => `${tang(a)} marks the range of ${b}`],
  [/^(?:(\dF): m|M)ỗi tấm chiếm 1000 mm( tính tới tim khe)?$/, (_, a, b) => `${a ? a + ': e' : 'E'}ach panel takes up 1000 mm${b ? ', measured to the joint centre' : ''}`],
  [/^Aiban (P\S+)$/, 'Aiban $1'],
  [/^Bắt vào (.+?) bằng (.+)$/, (_, a, b) => `Fixed to the ${VAT[a]} with ${va(b)}`],
  [/^Hình dạng: (.+)\.$/, (_, a) => `Shape: ${hinh(a)}.`],
  [/^Cao 2700, gập mép 30, mặt tấm cách (.+) (\d+) mm, bắt qua (.+)\.$/, (_, a, b, c) => `Height 2700, edge return 30, panel face ${b} mm from the ${VAT[a]}, fixed through ${va(c)}.`],
  [/^Cao 2700, cách tường 100 mm, bắt qua (.+)\.$/, (_, a) => `Height 2700, 100 mm from the wall, fixed through ${va(a)}.`],
  [/^Chi tiết (\d), (góc ngoài|khe nối tấm)$/, (_, a, b) => `Detail ${a}, ${GOC[b]}`],
  [/^Chi tiết (?:mặt cắt|cắt) (\w)$/, 'Detail of section $1'],
  [/^Cụm cố định (?:trên )?mặt cắt (\w)$/, 'Fixing on section $1'],
  [/^Hình dáng (và mép )?theo mặt cắt (.+)\.$/, (_, a, b) => `Shape ${a ? 'and edges follow' : 'follows'} section${/ và /.test(b) ? 's' : ''} ${va(b)}.`],
  [/^Hình mặt cắt (\w)(, 適用 ghi dưới tên)?$/, (_, a, b) => `Drawing of section ${a}${b ? ', 適用 written under its name' : ''}`],
  [/^Kiểm số lượng và bước đặt (\S+) ở từng vùng chứa\.$/, 'Check the quantity and spacing of $1 in each containing region.'],
  [/^Kích thước (?:trên )?mặt cắt (\w)$/, 'Dimensions on section $1'],
  [/^Kết quả (\S+)$/, 'Result $1'],
  [/^Mép tấm (và keo )?(?:trên )?mặt cắt (\w)$/, (_, a, b) => `Panel edge ${a ? 'and sealant ' : ''}on section ${b}`],
  [/^Mặt bằng (\dF)$/, 'Plan $1'], [/^Mặt cắt (.+)$/, (_, a) => `Section${a.length > 1 ? 's' : ''} ${a}`], [/^Mặt ngoài (\dF)$/, 'Outer face $1'],
  [/^(P\S+) đến (P\S+), mỗi tấm một vị trí$/, '$1 to $2, one position per panel'],
  [/^Quy cách (S\S+)( đến S-4)?$/, (_, a, b) => `Specification of ${a}${b ? ' to S-4' : ''}`],
  [/^Tấm cách (nền đỡ|tường) (\d+) mm$/, (_, a, b) => `Panel ${b} mm from the ${a === 'tường' ? 'wall' : 'supporting base'}`],
  [/^Vật liệu (M\d)$/, 'Material $1'], [/^Xử lý bề mặt (F\d)$/, 'Surface treatment $1'],
  [/^Vẽ tấm (\S+) theo kết luận trên\.$/, 'Draw panel $1 following the conclusion above.'],
  [/^Đặt theo aiban trên mặt bằng, hình dáng và mép theo mặt cắt (.+)\.$/, (_, a) => `Placed by its aiban on the plan; shape and edges follow section${/ và /.test(a) ? 's' : ''} ${va(a)}.`],
  [/^断面詳細 của cắt (\w)$/, '断面詳細 of section $1'],
];
const tang = a => a === 'Mặt bằng' ? 'The plan' : a.replace('Trang', 'Page'), GOC = { 'góc ngoài': 'outside corner', 'khe nối tấm': 'panel joint' };
const RIENG = {
  'Bát đỡ (bracket) tôn dày 6': '6 mm steel bracket', 'Bát đỡ tôn dày 6': '6 mm steel bracket', 'Thanh Z tôn 3.2 gập': 'Z-bar folded from 3.2 mm steel', 'Thép C-60×30×10×2.3': 'Steel channel C-60×30×10×2.3', 'Thép góc L-50×50×6': 'Steel angle L-50×50×6', 'L-50×50×6, có gân': 'L-50×50×6, with rib',
  'Bảng shitaji (下地材)': 'Shitaji table (下地材)', 'Bề mặt: sơn sấy flo 2C2B.': 'Surface: baked fluoropolymer paint 2C2B.', 'Bề mặt: đánh xước mờ HL.': 'Surface: hairline finish HL.',
  'Bề rộng': 'Width', 'Bề rộng tấm': 'Panel width', 'Bề rộng tấm trên mặt bằng': 'Panel width on the plan', 'Cao 2700': 'Height 2700', 'Chiều cao': 'Height', 'Cách nền': 'Distance from the base', 'Mép gập': 'Edge return', 'Gập mép 30': 'Edge return 30', 'Quy cách': 'Specification', 'Số lượng': 'Quantity',
  'Cao 2700, cách tường 100 mm ở 5 chỗ đã có mặt cắt.': 'Height 2700, 100 mm from the wall at the 5 places that have a section.', 'Cao 2700, cách tường 100 mm ở mọi chỗ.': 'Height 2700, 100 mm from the wall at every place.',
  'Chi tiết mặt cắt (断面詳細)': 'Section details (断面詳細)',
  'Chưa biết hình dạng mép, khoảng cách tới nền và cách cố định, vì không có mặt cắt.': 'Edge shape, distance from the base and fixing are unknown, because there is no section.', 'Chưa biết xử lý bề mặt.': 'Surface treatment unknown.', 'chưa biết': 'unknown',
  'Chưa chọn được mặt cắt. Theo C thì cách nền 100, theo D thì cách nền 90. Vật liệu dày 1.5 khớp với D, nhưng mặt bằng lại ghi C.': 'The section cannot be chosen yet. Section C puts the panel 100 from the base, D puts it 90. The 1.5 mm material matches D, but the plan says C.',
  'Dãy aiban tấm trên mặt bằng': 'Row of panel aiban on the plan', 'Dưới tên mặt cắt D ghi 適用：P-08・P-09': 'Under the name of section D it says 適用：P-08・P-09', 'Dữ liệu giả để thử': 'Made-up test data',
  'Góc P-08 / P-09, keo 10, cách cột 90': 'Corner P-08 / P-09, sealant 10, 90 from the column',
  'Hỏi chủ đầu tư: tấm P1 đầu tiên ở 3F dùng mặt cắt nào?': 'Ask the client: which section applies to the first P1 on 3F?', 'Hỏi: P-05 có sơn F1 như các tấm nhôm khác không? Chưa đặt hàng tấm này.': 'Ask: does P-05 get finish F1 like the other aluminium panels? Do not order this panel yet.', 'Hỏi: P-08 theo mặt cắt C (mặt bằng) hay D (trang 3)? Chưa vẽ.': 'Ask: does P-08 follow section C (plan) or D (page 3)? Do not draw it yet.', 'Hỏi: góc ngoài của P-09 có làm theo Chi tiết 1 không? Chưa vẽ.': 'Ask: is the outside corner of P-09 made to Detail 1? Do not draw it yet.', 'Hỏi: đoạn P-10 dùng mặt cắt nào? Chưa vẽ.': 'Ask: which section applies to the P-10 stretch? Do not draw it yet.',
  'Inox SUS304 dày 1.5': 'Stainless steel SUS304, 1.5 mm', 'Nhôm A5052 dày 3.0': 'Aluminium A5052, 3.0 mm', 'Nhôm A5052 dày 3.0, sơn sấy flo 2C2B.': 'Aluminium A5052, 3.0 mm, baked fluoropolymer paint 2C2B.', 'Vật liệu: inox SUS304 dày 1.5.': 'Material: stainless steel SUS304, 1.5 mm.', 'Vật liệu: nhôm A5052 dày 3.0.': 'Material: aluminium A5052, 3.0 mm.',
  'Khe 10, keo và xốp chèn': 'Joint 10, sealant and backer rod', 'Khe 10, keo và xốp chèn, dùng cho mọi tấm': 'Joint 10, sealant and backer rod, for every panel', 'Mép trên bơm keo 10 mm': 'Top edge sealed, 10 mm', 'Mép trên tấm bơm keo 10 mm; inox t1.5': 'Top edge of the panel sealed, 10 mm; stainless steel t1.5', 'Mép trên tấm bơm keo 10 mm; nhôm t3.0': 'Top edge of the panel sealed, 10 mm; aluminium t3.0',
  'Kết quả': 'Result', 'Mặt bằng': 'Plan', 'Mặt cắt': 'Section', 'Mặt ngoài': 'Outer face', 'Shosai': 'Shosai (details)', 'Mặt ngoài 1F, nam rồi đông': 'Outer face 1F, south then east', 'Mặt bằng ghi phạm vi C断面, kéo tới hết P-08': 'The plan marks the range of C断面, running to the end of P-08',
  'Nửa trái 500 mm theo mặt cắt B, cách nền 120. Nửa phải theo mặt cắt C, cách nền 100. Khoảng cách tới nền lệch nhau 20 mm tại điểm đổi.': 'The left 500 mm follows section B, 120 from the base. The right half follows section C, 100 from the base. The distance changes by 20 mm where the section changes.',
  'Shosai mặt bằng (平面詳細)': 'Plan details (平面詳細)', 'Shosai, vật liệu': 'Shosai, materials', 'Sơn sấy flo 2 lớp (フッ素樹脂焼付塗装 2C2B)': 'Two-coat baked fluoropolymer paint (フッ素樹脂焼付塗装 2C2B)', 'Sơn sấy flo 2C2B': 'Baked fluoropolymer paint 2C2B', 'Đánh xước mờ (ヘアライン, HL)': 'Hairline finish (ヘアライン, HL)',
  'Tấm rộng 990 mm (1000 trừ khe 10).': 'Panel width 990 mm (1000 minus the 10 joint).', 'Tấm trên trang 1': 'Panels on page 1', 'Tấm và shitaji': 'Panels and shitaji', 'Vùng dùng': 'Where used', 'Vật liệu': 'Material', 'Vật liệu, bề mặt': 'Materials, surfaces', 'Xử lý bề mặt': 'Surface treatment', 'Xử lý bề mặt của P-05': 'Surface treatment of P-05',
  'Điểm đổi mặt cắt giữa P-06': 'Section change in the middle of P-06', '断面切替（P-06中央）: đổi từ B sang C': '断面切替（P-06中央）: changes from B to C', '適用：記載なし (không ghi áp dụng cho tấm nào)': '適用：記載なし (does not say which panels it applies to)',
  'Đã tìm ở bảng 表面処理 trang 5 và trang 1 đến 4. Bảng ghi P-01〜P-04 rồi nhảy sang P-06.': 'Looked in the 表面処理 table on page 5 and on pages 1 to 4. The table lists P-01〜P-04, then jumps to P-06.',
  'Đặt theo aiban trên mặt bằng, hình dáng và mép chưa chắc theo mặt cắt C hay D, có tính tới chi tiết 1, góc ngoài.': 'Placed by its aiban on the plan; it is not certain whether shape and edges follow section C or D. Detail 1, outside corner, is taken into account.', 'Đặt theo aiban trên mặt bằng.': 'Placed by its aiban on the plan.',
};
export const CO_DAU = /[ăâđêôơưàảãáạằẳẵắặầẩẫấậèẻẽéẹềểễếệìỉĩíịòỏõóọồổỗốộờởỡớợùủũúụừửữứựỳỷỹýỵ]/i;
export function dichCau(s) { if (Object.hasOwn(RIENG, s)) return RIENG[s]; for (const [m, r] of MAU) if (m.test(s)) return s.replace(m, r); return null; }
export function bangDich(kho) {
  const ra = {}, sot = new Set(), TRUONG = new Set(['ten', 'doc', 'ghi_chu', 'noi_dung', 'gia_tri', 'cong_trinh']);
  (function di(q, k) {
    if (typeof q === 'string') { if (!q || !TRUONG.has(k)) return; const d = dichCau(q); if (d && d !== q) ra[q] = d; else if (!d && CO_DAU.test(q)) sot.add(q); }
    else if (Array.isArray(q)) q.forEach(v => di(v, k)); else if (q && typeof q === 'object') for (const [a, v] of Object.entries(q)) if (a !== 'cau_truc' && a !== 'dich') di(v, a);
  })(kho, '');
  const xau = Object.entries(ra).filter(([, d]) => CO_DAU.test(d) || /undefined/.test(d)).map(([s]) => s);
  if (sot.size || xau.length) throw new Error('Chưa có bản tiếng Anh cho: ' + [...sot, ...xau].join(' | '));
  return ra;
}
