# Tạo tệp thử cho góp ý 29/12 (link có sẵn trong PDF, chỗ đang chọn tô bút nhớ, hai kiểu trang kết quả). Tất cả là bản vẽ bịa: một trang hình ốp có 12 tấm sát nhau, mục lục và bảng dẫn chứng có link; T-01 đến T-04 chung một trang kết quả, T-05 dài hai trang, còn lại mỗi tấm một trang.
#   python3 tao_link.py thư-mục-ra      → nen.pdf, kho_tho.json, xoay-link.pdf (PDF thường, trang xoay và cắt mép)
# kiem-thu/dung_link.mjs chạy tệp này rồi nhúng kho.
import json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tao-mau'))
from phong import V
from pypdf import PdfReader, PdfWriter
from pypdf.generic import ArrayObject, DictionaryObject, FloatObject, NameObject, NullObject, NumberObject, TextStringObject
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
ra = sys.argv[1]; os.makedirs(ra, exist_ok=True); pdfmetrics.registerFont(TTFont('V', V)); W, H = 842, 595
c = canvas.Canvas(os.path.join(ra, 've.pdf'), pagesize=(W, H), invariant=1); link = []       # (trang, ô, đích)
XANH = HexColor('#1a4fb4'); TAM = ['T-%02d' % i for i in range(1, 13)]; TR = {t: 6 if i < 4 else 7 if i == 4 else 4 + i for i, t in enumerate(TAM)}       # trang 1 mục lục, 2 hình ốp, 3 mặt cắt, 4 chi tiết khe, 5 vật liệu; kết quả: 6 của T-01..04, 7 và 8 của T-05, 9..15 của T-06..12

def chu(x, y, s, co=10, mau=None): c.setFillColor(mau or HexColor('#111820')); c.setFont('V', co); c.drawString(x, y, s); return pdfmetrics.stringWidth(s, 'V', co)
def noi(tr, x, y, s, dich, co=10): w = chu(x, y, s, co, XANH); link.append((tr, [x - 2, y - 3, x + w + 2, y + co], dich)); return [x - 2, y - 3, x + w + 2, y + co]
def het(ten): c.setStrokeColor(HexColor('#111820')); c.setLineWidth(.8); c.rect(20, 20, W - 40, H - 40); chu(30, H - 40, ten, 13); chu(30, 27, 'BẢN VẼ GIẢ, chỉ để thử NghiaPDF.', 6, HexColor('#777777')); c.showPage()
def ngang(x, y, x2, s): c.setLineWidth(.6); c.line(x, y, x2, y); c.line(x, y - 4, x, y + 4); c.line(x2, y - 4, x2, y + 4); w = pdfmetrics.stringWidth(s, 'V', 9); chu((x + x2 - w) / 2, y + 3, s, 9)

# 1. mục lục và bảng dẫn chứng
chu(40, 520, 'Mục lục', 12); y = 500
for t, s in [(2, 'Hình ốp, 12 tấm'), (3, 'Mặt cắt A, B'), (4, 'Chi tiết khe giữa hai tấm'), (5, 'Vật liệu và bề mặt')]: noi(1, 40, y, 'tr.%d  %s' % (t, s), (t, 'Fit')); y -= 20
for t in TAM: noi(1, 40, y, 'tr.%d  Kết quả %s' % (TR[t], t), 'ten:' + t); y -= 20
chu(400, 520, 'Bảng dẫn chứng của T-06', 12)
for i, (s, d) in enumerate([('Bề rộng', (2, 'Fit')), ('Cao, cách tường', (3, 'XYZ')), ('Khe hở', (4, 'FitR', 120, 180, 420, 420)), ('Vật liệu', (5, 'Fit'))]): chu(400, 495 - 22 * i, s); noi(1, 560, 495 - 22 * i, 'tr.%d' % d[0], d)
chu(400, 380, 'Link hỏng, bấm không được gì:', 9); noi(1, 560, 380, 'tr.99', 'hong', 9); chu(400, 360, 'Link ra web, trang đọc không mở:', 9); noi(1, 560, 360, 'example.com', 'https://example.com/', 9)
het('Mục lục')
# 2. hình ốp: 12 tấm sát nhau, khe 10
O = {}; G = {}; x0, y0, r, cao, khe = 120, 150, 150, 110, 3.2
for i, t in enumerate(TAM):
    cot, hang = i % 4, i // 4; x = x0 + cot * r; y = y0 + (2 - hang) * cao; O[t] = [x + khe / 2, y + khe / 2, x + r - khe / 2, y + cao - khe / 2]
    c.setStrokeColor(HexColor('#111820')); c.setFillColor(HexColor(['#f4f6f7', '#e9eef1'][(cot + hang) % 2])); c.setLineWidth(1); a = O[t]; c.rect(a[0], a[1], a[2] - a[0], a[3] - a[1], fill=1)
    c.setLineWidth(.4); c.line(a[0] + 6, a[1] + 8, a[2] - 6, a[1] + 8); chu(a[0] + 40, a[1] + 11, '990 × 2700', 8); w = pdfmetrics.stringWidth(t, 'V', 14); chu(x + (r - w) / 2, y + 55, t, 14); G[t] = [round(x + (r - w) / 2 - 4, 1), y + 50, round(x + (r + w) / 2 + 4, 1), y + 70]
link.append((2, G['T-03'], 'ten:T-03')); link.append((2, G['T-07'], (5, 'Fit')))       # nhãn tấm có gắn link
for i in range(4): ngang(x0 + i * r, y0 - 22, x0 + (i + 1) * r, '1000')
c.setLineWidth(2); c.line(x0, 85, x0 + 4 * r, 85); chu(x0, 70, 'Mặt bằng tuyến ốp', 8)
KY = {}
for m, x in (('A', x0 + r), ('B', x0 + 3 * r)): c.setLineWidth(.8); c.circle(x, 103, 9, fill=0); chu(x - 3.5, 99.5, m, 10); KY[m] = [x - 10, 93, x + 10, 113]; link.append((2, [x - 6, 97, x + 6, 109], (3, 'Fit')))
het('Hình ốp, 12 tấm')
# 3. mặt cắt A, B
MC = {'A': [80, 90, 380, 500], 'B': [460, 90, 760, 500]}
for m, h, s in (('A', 100, 'S-1'), ('B', 120, 'S-2')):
    x = MC[m][0] + 40; c.setLineWidth(1); c.setFillColor(HexColor('#dddddd')); c.rect(x, 150, 40, 300, fill=1); c.setLineWidth(2.5); c.line(x + 40 + h, 150, x + 40 + h, 450); c.setLineWidth(1); c.rect(x + 40, 290, h, 12, fill=0); ngang(x + 40, 125, x + 40 + h, str(h)); ngang(x + 40, 470, x + 40 + h, 'H=2700'); chu(x + 60, 310, s, 10); chu(x, 100, 'Mặt cắt ' + m, 11); noi(3, x + 90, 100, 'khe: tr.4', (4, 'FitR', 120, 180, 420, 420), 9)
het('Mặt cắt A, B')
# 4. chi tiết khe
c.setLineWidth(4); c.line(130, 300, 262, 300); c.line(272, 300, 410, 300); c.setLineWidth(.6); c.line(262, 306, 262, 350); c.line(272, 306, 272, 350); chu(278, 340, '10', 11); chu(150, 220, 'Khe giữa hai tấm, trám silicon', 10); noi(4, 600, 300, 'về hình ốp tr.2', (2, 'Fit')); het('Chi tiết khe')
# 5. vật liệu
VL, BM = [40, 460, 500, 485], [40, 425, 500, 450]; chu(50, 468, 'Vật liệu: nhôm A5052 t3.0', 11); chu(50, 433, 'Bề mặt: sơn flo 2C2B', 11); noi(5, 600, 468, 'mục lục tr.1', (1, 'Fit')); het('Vật liệu và bề mặt')
# kết quả
CT = []; KQ = []; ten_so = [('rong', 'Bề rộng', '990', 'vt'), ('cao', 'Chiều cao', '2700', 'mc'), ('gap', 'Cách tường', None, 'mc'), ('khe', 'Khe hở', '10', 'khe'), ('vl', 'Vật liệu', 'A5052 t3.0', 'vl'), ('bm', 'Bề mặt', 'Sơn flo 2C2B', 'bm')]
def so_lieu(t, tr, ds, x, y, buoc, x2, x3):       # một cột số: tên, giá trị, link tới trang dẫn chứng
    mc = 'A' if TAM.index(t) % 4 < 2 else 'B'
    for ma, ten, gt, dc in ds:
        gt = gt or ('100' if mc == 'A' else '120'); chu(x, y, ten, 11); w = pdfmetrics.stringWidth(gt, 'V', 12); chu(x2, y, gt, 12); o = [x2 - 6, y - 6, round(x2 + 6 + w, 1), y + 15]
        CT.append({'id': f'{t}-{ma}', 'doi_tuong': t, 'ten': ten, 'gia_tri': gt, 'trang': tr, 'o': o, 'dua_tren': ['DC-%s-%s' % (dc, t if dc == 'vt' else mc) if dc in ('vt', 'mc') else 'DC-' + dc]})
        d = {'vt': (2, 'Fit'), 'mc': (3, 'Fit'), 'khe': (4, 'Fit'), 'vl': (5, 'Fit'), 'bm': (5, 'Fit')}[dc]; noi(tr, x3, y, 'tr.%d' % d[0], d); y -= buoc
        if t == 'T-01' and ma == 'rong': link.append((tr, o, (5, 'Fit')))       # link nằm đúng trên một con số
def hinh(t, x, y, w, h): c.setLineWidth(1.2); c.setFillColor(HexColor('#eef3f6')); c.rect(x, y, w, h, fill=1); s = pdfmetrics.stringWidth(t, 'V', 14); chu(x + (w - s) / 2, y + h / 2, t, 14); return [x, y, x + w, y + h]
def ghi_kq(t, tr, o, mat=None): KQ.append({'doi_tuong': t, 'trang': tr, 'o': o, **({'mat_chinh': mat} if mat else {})})
for i, t in enumerate(TAM[:4]):       # một trang, bốn kết quả
    x, y = 30 + i % 2 * 395, 300 - i // 2 * 255; o = [x, y, x + 385, y + 245]; c.setLineWidth(.5); c.setStrokeColor(HexColor('#999999')); c.rect(*o[:2], 385, 245); c.setStrokeColor(HexColor('#111820')); chu(x + 12, y + 222, 'Kết quả ' + t, 12)
    ghi_kq(t, 6, o, hinh(t, x + 15, y + 20, 90, 185)); so_lieu(t, 6, ten_so, x + 125, y + 185, 32, x + 215, x + 335)
het('Kết quả T-01 đến T-04, chung một trang')
for i, t in enumerate(TAM[4:], 4):
    tr = TR[t]; dai = t == 'T-05'; ghi_kq(t, tr, [40, 60, 800, 520], hinh(t, 90, 120, 150, 370)); so_lieu(t, tr, ten_so[:3] if dai else ten_so, 320, 460, 40, 480, 640)
    if i < 11: noi(tr, 640, 180, 'tấm kế: %s, tr.%d' % (TAM[i + 1], TR[TAM[i + 1]]), 'ten:' + TAM[i + 1])
    noi(tr, 640, 150, 'mục lục tr.1', (1, 'Fit')); het('Kết quả ' + t + (', trang 1 trên 2' if dai else ''))
    if dai: ghi_kq(t, tr + 1, [40, 60, 800, 520]); so_lieu(t, tr + 1, ten_so[3:], 320, 460, 40, 480, 640); het('Kết quả T-05, trang 2 trên 2')
c.save()
# gắn link: đích là mảng [trang, kiểu...], hoặc tên đặt sẵn
w = PdfWriter(clone_from=PdfReader(os.path.join(ra, 've.pdf'))); P = [p.indirect_reference for p in w.pages]; so_ = lambda v: FloatObject(round(v, 2))
def den(d): tr, kieu, *o = d; return ArrayObject([P[tr - 1], NameObject('/' + kieu), *([FloatObject(0), FloatObject(H), NullObject()] if kieu == 'XYZ' else map(so_, o))])
for t in TAM: w.add_named_destination_array(TextStringObject(t), den((TR[t], 'FitR', *next(q['o'] for q in KQ if q['doi_tuong'] == t)) if TR[t] == 6 else (TR[t], 'Fit')))
def gan(w, tr, o, dich, co=4):
    a = DictionaryObject({NameObject('/Type'): NameObject('/Annot'), NameObject('/Subtype'): NameObject('/Link'), NameObject('/Rect'): ArrayObject(map(so_, o)), NameObject('/Border'): ArrayObject([NumberObject(0)] * 3), NameObject('/F'): NumberObject(co)})
    if dich == 'hong': a[NameObject('/Dest')] = TextStringObject('không có tên này')
    elif isinstance(dich, str) and dich.startswith('ten:'): a[NameObject('/Dest')] = TextStringObject(dich[4:])
    elif isinstance(dich, str): a[NameObject('/A')] = DictionaryObject({NameObject('/S'): NameObject('/URI'), NameObject('/URI'): TextStringObject(dich)})
    elif tr % 2: a[NameObject('/A')] = DictionaryObject({NameObject('/S'): NameObject('/GoTo'), NameObject('/D'): dich if isinstance(dich, ArrayObject) else den(dich)})
    else: a[NameObject('/Dest')] = dich if isinstance(dich, ArrayObject) else den(dich)
    p = w.pages[tr - 1]; cu = p.get('/Annots'); p[NameObject('/Annots')] = ArrayObject([*(cu.get_object() if cu is not None else []), w._add_object(a)])
for tr, o, d in link: gan(w, tr, o, d)
w.write(os.path.join(ra, 'nen.pdf')); os.remove(os.path.join(ra, 've.pdf'))
# kho
ten = ['Mục lục', 'Hình ốp', 'Mặt cắt A, B', 'Chi tiết khe', 'Vật liệu'] + ['Kết quả T-01 đến T-04', 'Kết quả T-05, trang 1', 'Kết quả T-05, trang 2'] + ['Kết quả ' + t for t in TAM[5:]]; loai = ['chi_tiet', 'mat_bang', 'mat_cat', 'chi_tiet', 'chi_tiet'] + ['ket_qua'] * 10; mcua = lambda i: 'A' if i % 4 < 2 else 'B'
k = {'dinh_dang': 'nghiapdf-kho', 'phien_ban': 1, 'cong_trinh': {'ten': 'Tệp thử link và bút nhớ (bịa)'}, 'trang': [{'so': i + 1, 'ten': n, 'loai': l, 'rong': W, 'cao': H} for i, (n, l) in enumerate(zip(ten, loai))],
     'tuyen': [{'id': 'T1', 'ten': 'Mặt ngoài', 'trang': 2, 'dai': 4000, 'diem': [{'s': 0, 'x': x0, 'y': 85}, {'s': 4000, 'x': x0 + 4 * r, 'y': 85}], 'be_ngoai': 5, 'be_trong': 5}],
     'mat_cat': [{'id': m, 'ten': 'Mặt cắt ' + m, 'trang': 3, 'o': MC[m], 'ky_hieu': [{'trang': 2, 'o': KY[m]}]} for m in 'AB'],
     'vung': [{'id': 'V' + m, 'tuyen': 'T1', 'tu': a, 'den': b, 'mat_cat': m, 'nguon': {'trang': 2, 'o': KY[m], 'doc': 'Ký hiệu cắt ' + m}} for m, a, b in (('A', 0, 2000), ('B', 2000, 4000))],
     'doi_tuong': [{'id': t, 'loai': 'tam', 'aiban': [{'trang': 2, 'o': G[t]}], 'o': {'trang': 2, 'o': O[t]}} for t in TAM], 'vi_tri': [{'doi_tuong': t, 'kieu': 'chinh_xac', 'tuyen': 'T1', 'tu': i % 4 * 1000, 'den': i % 4 * 1000 + 1000, 'o': O[t], 'aiban': G[t]} for i, t in enumerate(TAM)],
     'dan_chung': [{'id': 'DC-vt-' + t, 'ten': 'Vị trí ' + t, 'trang_thai': 'co'} for t in TAM] + [{'id': 'DC-mc-' + m, 'ten': 'Mặt cắt ' + m, 'trang_thai': 'co', 'mat_cat': m} for m in 'AB'] + [{'id': 'DC-' + a, 'ten': b, 'trang_thai': 'co'} for a, b in (('khe', 'Khe giữa hai tấm'), ('vl', 'Vật liệu'), ('bm', 'Bề mặt'))],
     'nguon': [{'dan_chung': 'DC-vt-' + t, 'trang': 2, 'o': O[t], 'doc': t + ' trên hình ốp'} for t in TAM] + [{'dan_chung': 'DC-mc-' + m, 'trang': 3, 'o': MC[m], 'doc': 'Hình cắt ' + m} for m in 'AB'] + [{'dan_chung': 'DC-khe', 'trang': 4, 'o': [120, 180, 420, 420], 'doc': 'Khe 10'}, {'dan_chung': 'DC-vl', 'trang': 5, 'o': VL, 'doc': 'A5052 t3.0'}, {'dan_chung': 'DC-bm', 'trang': 5, 'o': BM, 'doc': 'Sơn flo'}],
     'noi': [{'doi_tuong': t, 'dan_chung': d, 'muc': m} for i, t in enumerate(TAM) for m, d in [(1, 'DC-vt-' + t), (2, 'DC-mc-' + mcua(i)), (3, 'DC-khe'), (4, 'DC-mc-' + mcua(i)), (5, 'DC-mc-' + mcua(i)), (6, 'DC-mc-' + mcua(i)), (7, 'DC-khe'), (8, 'DC-khe'), (9, 'DC-vl'), (10, 'DC-bm')]],
     'ket_qua': KQ, 'chi_tieu': CT, 'ket_luan': [{'doi_tuong': t, 'noi_dung': 'Đủ số để vẽ.', 'dua_tren': ['DC-vt-' + t, 'DC-mc-' + mcua(i), 'DC-khe']} for i, t in enumerate(TAM)], 'hanh_dong': [{'doi_tuong': t, 'loai': 've', 'noi_dung': 'Vẽ tấm ' + t + '.'} for t in TAM]}
# cách làm tạm của tệp cũ: chỉ khai báo một ô nhỏ cạnh hình
next(n for n in k['nguon'] if n['dan_chung'] == 'DC-vt-T-12')['o'] = [O['T-12'][2] + 6, O['T-12'][1] + 40, O['T-12'][2] + 12, O['T-12'][1] + 46]
json.dump(k, open(os.path.join(ra, 'kho_tho.json'), 'w'), ensure_ascii=False)
json.dump({'tr': TR, 'tam': O, 'nhan': G, 'link': [[tr, o, d if isinstance(d, str) else d[0]] for tr, o, d in link]}, open(os.path.join(ra, 'cho.json'), 'w'), ensure_ascii=False)
# PDF thường: trang 1 xoay 90 độ và cắt mép, có link sang vùng của trang 2 (cũng xoay), và lệnh "trang sau"
w = PdfWriter(); [w.add_blank_page(400, 300) for _ in range(3)]
for i, g in ((0, 90), (1, 270)): p = w.pages[i]; p.cropbox.lower_left = (20, 10); p.cropbox.upper_right = (400, 300); p.rotate(g)
P = [p.indirect_reference for p in w.pages]; gan(w, 1, [100, 100, 200, 120], den((2, 'FitR', 50, 50, 150, 100))); gan(w, 1, [100, 200, 200, 220], den((3, 'Fit')), 2)
w.pages[1][NameObject('/Annots')] = ArrayObject([w._add_object(DictionaryObject({NameObject('/Type'): NameObject('/Annot'), NameObject('/Subtype'): NameObject('/Link'), NameObject('/Rect'): ArrayObject(map(so_, [300, 200, 380, 280])), NameObject('/A'): DictionaryObject({NameObject('/S'): NameObject('/Named'), NameObject('/N'): NameObject('/NextPage')})}))])
w.write(os.path.join(ra, 'xoay-link.pdf'))
