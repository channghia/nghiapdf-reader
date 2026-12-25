# Nhúng kho vào PDF: python3 nhung.py nền.pdf kho.json ra.pdf. Ghi thêm nguồn cấu trúc vào từ khoá của tệp, để tìm được bằng ô tìm kiếm.
import json, sys
from pypdf import PdfReader, PdfWriter
from pypdf.generic import NameObject, ArrayObject, TextStringObject
nen, kho, ra = sys.argv[1:4]
ct = json.load(open(kho, encoding='utf-8')).get('cau_truc')
if not ct: sys.exit('Kho chưa ghi nguồn cấu trúc (cau_truc). Chạy ghi_van.mjs trước.')
w = PdfWriter(clone_from=nen)
cu = [t.strip() for t in str((w.metadata or {}).get('/Keywords', '')).split(',') if t.strip()]
w.add_metadata({'/Keywords': ', '.join(dict.fromkeys(cu + ['Cấu trúc %s' % ct['ten'], 'tác giả %s' % ct['tac_gia'], 'nghiapdf-kho']))})
f = w.add_attachment('nghiapdf-kho.json', open(kho, 'rb').read())
f.subtype = NameObject('/application/json'); f.associated_file_relationship = NameObject('/Data')
f.description = TextStringObject('Kho NghiaPDF: đối tượng, dẫn chứng, liên kết')
w.root_object[NameObject('/AF')] = ArrayObject([f.pdf_object.indirect_reference])
w.write(ra)
