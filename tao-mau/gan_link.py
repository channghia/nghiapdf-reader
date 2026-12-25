# Gắn link "Mở bằng NghiaPDF trên web" và dòng ghi nguồn cấu trúc vào trang đầu của một tệp PDF chưa nhúng kho. App đọc PDF nào cũng thấy và bấm được.
#   python3 gan_link.py vào.pdf ra.pdf [--tep https://noi-de-tep/ten.pdf]
# Địa chỉ trang web lấy ở cau-hinh.json, chỉ sửa một chỗ đó.
# Không có --tep: link chỉ mở trang web, người đọc tự thả tệp vào, vì trang web không được phép tự đọc tệp trên máy.
# Có --tep: link mở thẳng tệp để trên mạng.
# Phải chạy TRƯỚC ghi_van.mjs, vì dòng chữ thêm vào làm đổi dấu vân của trang đầu.
import argparse, io, json, os
from urllib.parse import quote, urlsplit
from pypdf import PdfReader, PdfWriter
from pypdf.generic import ArrayObject, DictionaryObject, FloatObject, NameObject, TextStringObject
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
from phong import V
NGUON = 'Cấu trúc NghiaPDF, tác giả Chân Nghĩa'       # khớp với CAU_TRUC trong web/app.js

def dia_chi(tep=None):
    goc = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'cau-hinh.json')
    trang = json.load(open(goc, encoding='utf-8'))['dia_chi_trang']
    if urlsplit(trang).scheme != 'https': raise SystemExit('dia_chi_trang trong cau-hinh.json phải bắt đầu bằng https://')
    if tep and urlsplit(tep).scheme != 'https': raise SystemExit('--tep phải là địa chỉ https://')
    return trang + ('?tep=' + quote(tep, safe='') if tep else ''), urlsplit(trang).hostname.endswith('.invalid')

def gan(vao, ra, tep=None):
    url, tam = dia_chi(tep); goc = PdfReader(vao); w = PdfWriter(clone_from=goc); p = w.pages[0]
    if 'nghiapdf-kho.json' in goc.attachments: raise SystemExit('Tệp này đã nhúng kho. Gắn link vào bản chưa nhúng kho, rồi tính dấu vân và nhúng lại (thứ tự ở lam.sh)')
    if p.rotation: raise SystemExit('Trang đầu đang bị xoay, chưa gắn link được')
    x0, y0, x1, y1 = (float(v) for v in p.cropbox); chu = 'Mở bằng NghiaPDF trên web' + (' (chưa có địa chỉ)' if tam else '')
    phu = '' if tep else 'Trang mở ra rồi thì thả tệp này vào.'
    pdfmetrics.registerFont(TTFont('NV', V)); b = io.BytesIO(); c = canvas.Canvas(b, pagesize=(x1, y1), invariant=1)
    rong = pdfmetrics.stringWidth(chu, 'NV', 9) + 16; o = [x1-40-rong, y1-60, x1-40, y1-42]
    c.setStrokeColor(HexColor('#1a4fb4')); c.setFillColor(HexColor('#1a4fb4')); c.setLineWidth(.8); c.roundRect(o[0], o[1], rong, 18, 4)
    c.setFont('NV', 9); c.drawString(o[0]+8, o[1]+5.5, chu)
    c.setFillColor(HexColor('#777777')); c.setFont('NV', 7)
    for i, d in enumerate([phu, NGUON] if phu else [NGUON]): c.drawRightString(x1-40, o[1]-10-10*i, d)
    c.save(); p.merge_page(PdfReader(b).pages[0])
    lk = w._add_object(DictionaryObject({NameObject('/Type'): NameObject('/Annot'), NameObject('/Subtype'): NameObject('/Link'), NameObject('/Rect'): ArrayObject(FloatObject(round(v, 2)) for v in o), NameObject('/Border'): ArrayObject(FloatObject(0) for _ in range(3)),
        NameObject('/A'): DictionaryObject({NameObject('/S'): NameObject('/URI'), NameObject('/URI'): TextStringObject(url)})}))
    cu = p.get('/Annots'); p[NameObject('/Annots')] = ArrayObject([*(cu.get_object() if cu is not None else []), lk]); w.write(ra)

if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('vao'); a.add_argument('ra'); a.add_argument('--tep'); q = a.parse_args(); gan(q.vao, q.ra, q.tep)
