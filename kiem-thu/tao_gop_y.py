# Tạo tệp thử cho góp ý 28/12: từ bản mẫu 1, thêm trạng thái kiểm và ghi chú cho vài con số, thêm ghi chú (annotation) lên trang. Tất cả là dữ liệu bịa.
# python3 tao_gop_y.py nguồn.pdf thư-mục-ra
import json, os, sys
from pypdf import PdfReader, PdfWriter
from pypdf.generic import ArrayObject, DictionaryObject, FloatObject, NameObject, NumberObject, TextStringObject
nguon, ra = sys.argv[1:3]; os.makedirs(ra, exist_ok=True)

def ghi(w, so, loai, o, chu, ai, co=4, them=None):
    d = DictionaryObject({NameObject('/Type'): NameObject('/Annot'), NameObject('/Subtype'): NameObject('/' + loai), NameObject('/Rect'): ArrayObject([FloatObject(v) for v in o]), NameObject('/F'): NumberObject(co),
                          NameObject('/Contents'): TextStringObject(chu), NameObject('/T'): TextStringObject(ai), NameObject('/C'): ArrayObject([FloatObject(v) for v in (1, .85, .2)])})
    if loai == 'Highlight': a, b, c, e = o; d[NameObject('/QuadPoints')] = ArrayObject([FloatObject(v) for v in (a, e, c, e, a, b, c, b)])
    for k, v in (them or {}).items(): d[NameObject(k)] = v
    p = w.pages[so - 1]; r = w._add_object(d); cu = p.get('/Annots'); cu = cu.get_object() if cu is not None else ArrayObject(); p[NameObject('/Annots')] = ArrayObject([*cu, r]); return r

def tao(ten, sua, ghi_chu):
    w = PdfWriter(clone_from=nguon); f = w.root_object['/AF'][0].get_object()['/EF']['/F'].get_object(); k = json.loads(f.get_data()); sua(k)
    f.set_data(json.dumps(k, ensure_ascii=False).encode()); f[NameObject('/Params')] = DictionaryObject(); ghi_chu(w, k); w.write(os.path.join(ra, ten))

def so(k, i): return next(q for q in k['chi_tieu'] if q['id'] == i)
def sua(k):
    so(k, 'P-01-rong').update(kiem='dung', ghi_chu='Đã so với mặt bằng, trang 1: khớp 990, lệch 0.')
    so(k, 'P-01-cao').update(kiem='lech', ghi_chu='Mặt cắt A ghi khác bản kết quả, lệch 5 mm. Cần hỏi lại.')
    so(k, 'P-01-gap').update(kiem='chua', x_ghi_chu='Chưa so với tờ nào.')
    so(k, 'P-02-rong').update(kiem='chua'); so(k, 'P-08-cao').update(kiem='dung')
def chu_thich(w, k):
    o = so(k, 'P-01-rong')['o']; tr = so(k, 'P-01-rong')['trang']; m = next(q for q in k['mat_cat'] if q['id'] == 'A'); a, b, c, d = m['o']; cao = w.pages[0].mediabox
    x, y = a + (c - a) * .3, b + (d - b) * .5
    r = ghi(w, m['trang'], 'Highlight', [x, y, x + 120, y + 16], 'Xem lại khoảng này trước khi đặt tấm.', 'Người kiểm A')
    ghi(w, m['trang'], 'Text', [x, y, x + 16, y + 16], 'Đã xem lại, giữ nguyên.', 'Người kiểm B', them={'/IRT': r})
    ghi(w, m['trang'], 'Text', [a + 20, b + 20, a + 36, b + 36], 'Giấy ghi chú rời: hỏi lại khe hở.', 'Người kiểm A')
    ghi(w, m['trang'], 'Highlight', [x, y - 40, x + 120, y - 24], 'Không có cờ in, vẫn phải thấy.', 'Người kiểm A', co=0)
    ghi(w, m['trang'], 'Highlight', [x, y - 80, x + 120, y - 64], 'GHI CHÚ ẨN', 'Ẩn', co=2)
    ghi(w, m['trang'], 'Highlight', [x, y - 120, x + 120, y - 104], 'CHỈ ĐỂ IN', 'In', co=36)
    json.dump({'trang': m['trang'], 'to': [x, y, x + 120, y + 16], 'roi': [a + 20, b + 20, a + 36, b + 36], 'khong_co_in': [x, y - 40, x + 120, y - 24], 'an': [x, y - 80, x + 120, y - 64], 'chi_in': [x, y - 120, x + 120, y - 104]}, open(os.path.join(ra, 'cho.json'), 'w'))
tao('thu-gop-y.pdf', sua, chu_thich)
def ac(k):
    so(k, 'P-01-rong').update(kiem='<b>x</b>', ghi_chu='<img src=x onerror=alert(1)>'); so(k, 'P-01-cao').update(ghi_chu={'a': 1}, kiem='đúng')
tao('thu-la.pdf', ac, lambda w, k: ghi(w, 2, 'Highlight', [100, 100, 200, 120], '<script>alert(1)</script>', '<i>ai</i>'))
# PDF thường, trang xoay 90 độ và cắt mép
w = PdfWriter(); p = w.add_blank_page(400, 300); p.cropbox.lower_left = (20, 10); p.cropbox.upper_right = (400, 300); p.rotate(90); ghi(w, 1, 'Highlight', [100, 100, 200, 120], 'Trang xoay', 'A'); w.write(os.path.join(ra, 'xoay.pdf'))
