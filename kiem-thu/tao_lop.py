# Tạo các tệp PDF giả có lớp (layer) đang tắt để thử nút "Xuất bản sạch":  python3 tao_lop.py thư_mục
#   và kiểm bằng PDFium, một bộ đọc PDF khác PDF.js:                         python3 tao_lop.py thư_mục kiem
import json, os, sys
from pypdf import PdfReader, PdfWriter
from pypdf.generic import ArrayObject as A, DictionaryObject as D, FloatObject as F, NameObject as N, StreamObject, TextStringObject as T
def tep(ra, lops, dung=None, nen='ON', trang=2, khoa=False):
    """lops: [(tên, bật)]; dung: {tên: (khi xem, khi in)}. Mỗi lớp vẽ một ô đỏ; trang nào cũng có một ô đen không thuộc lớp nào."""
    w, os_ = PdfWriter(), []
    for ten, _ in lops:
        d = D({N('/Type'): N('/OCG'), N('/Name'): T(ten)}); u = (dung or {}).get(ten)
        if u: d[N('/Usage')] = D({N('/View'): D({N('/ViewState'): N('/' + u[0])}), N('/Print'): D({N('/PrintState'): N('/' + u[1])})})
        os_.append(w._add_object(d))
    tat = [o for o, (_, b) in zip(os_, lops) if not b]; bat = [o for o, (_, b) in zip(os_, lops) if b]
    nhom = w._add_object(D({N('/Type'): N('/OCMD'), N('/OCGs'): A((tat or os_)[:1]), N('/P'): N('/AnyOn')}))      # nhóm lớp, theo lớp tắt đầu tiên
    for _ in range(trang):
        p, s, x = w.add_blank_page(400, 300), StreamObject(), StreamObject()
        s._data = ('0 g 380 280 10 10 re f 1 0 0 rg ' + ' '.join('/OC /L%d BDC %d %d 10 10 re f EMC' % (i, 10 + i % 25 * 15, 10 + i // 25 * 15) for i in range(len(os_))) + ' /OC /NHOM BDC 10 280 10 10 re f EMC /HINH Do').encode()
        x._data = b'1 0 0 rg 0 0 10 10 re f'; x.update({N('/Type'): N('/XObject'), N('/Subtype'): N('/Form'), N('/BBox'): A([F(v) for v in (0, 0, 10, 10)]), N('/Matrix'): A([F(v) for v in (1, 0, 0, 1, 40, 280)]), N('/OC'): (tat or os_)[0]})
        p[N('/Contents')] = w._add_object(s); p[N('/Resources')] = D({N('/XObject'): D({N('/HINH'): w._add_object(x)}), N('/Properties'): D({**{N('/L%d' % i): o for i, o in enumerate(os_)}, N('/NHOM'): nhom})})
    m = D({N('/OFF'): A(tat)}) if nen == 'ON' else D({N('/BaseState'): N('/OFF'), N('/ON'): A(bat)})
    if dung: m[N('/AS')] = A([D({N('/Event'): N('/' + e), N('/Category'): A([N('/' + e)]), N('/OCGs'): A(os_)}) for e in ('View', 'Print')])
    w._root_object[N('/OCProperties')] = D({N('/OCGs'): A(os_), N('/D'): m}); w.add_metadata({'/Title': 'Bản thử lớp'}); w.add_attachment('nghiapdf-kho.json', b'{"a":"KHO-PHAI-MAT"}')
    if khoa: w.encrypt('', 'chu', algorithm='RC4-128')
    w.write(ra)
def o_do(f):      # những ô đang hiện trên từng trang, theo PDFium
    import pypdfium2 as P
    d = P.PdfDocument(f); return [[im.getpixel((x, 300 - y))[1] < 128 for x, y in [(385, 285), (15, 285), (45, 285)] + [(15 + i % 25 * 15, 15 + i // 25 * 15) for i in range(250)]] for im in (d[i].render(scale=1).to_pil().convert('RGB') for i in range(len(d)))]
os.makedirs(sys.argv[1], exist_ok=True); os.chdir(sys.argv[1])
if sys.argv[2:] == ['kiem']:
    sai = 0
    for f in json.load(open('xuat.json')):
        g = f.replace('-sach.pdf', '.pdf'); r = PdfReader(f, strict=True); b = open(f, 'rb').read()
        for dat, ten in [(o_do(f) == o_do(g), 'PDFium thấy giống bản gốc'), (len(r.pages) == len(PdfReader(g).pages), 'đủ trang'), (b'KHO-PHAI-MAT' not in b and not r.attachments, 'không còn kho'), (any(o_do(f)[0]), 'có hình')]:
            if not dat: sai += 1; print('SAI ', f, ten)
    print('PDFium: %d tệp, %d chỗ sai' % (len(json.load(open('xuat.json'))), sai)); sys.exit(1 if sai else 0)
tep('mot-lop.pdf', [('Hien', 1), ('An', 0)]); tep('nen-tat.pdf', [('Hien', 1), ('An', 0), ('An 2', 0)], nen='OFF')
tep('ten-kho.pdf', [('寸法 (内)', 1), ('下地) \\ 隠し', 0), ('Lớp ẩn', 0), ('/Type /OCG', 1)]); tep('nhieu-lop.pdf', [('Lop %03d' % i, i % 3) for i in range(250)], trang=3)
tep('trung-ten.pdf', [('A', 0), ('A', 0), ('B', 1)]); tep('trung-ten-lech.pdf', [('A', 0), ('A', 1), ('B', 1)])
tep('theo-luc-in.pdf', [('Chi in', 1), ('Chi xem', 1), ('Tat', 0), ('Thuong', 1)], {'Chi in': ('OFF', 'ON'), 'Chi xem': ('ON', 'OFF')})
tep('hien-het.pdf', [('A', 1), ('B', 1)]); tep('co-khoa.pdf', [('Hien', 1), ('An', 0)], khoa=True)
