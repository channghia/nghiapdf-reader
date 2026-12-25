# Mở tệp bằng hai bộ đọc PDF thông thường (pypdf, và PDFium là bộ đọc trong Chrome) rồi kiểm trang, link, kho.
# Chạy sau kiem.mjs, vì kiem.mjs tạo các bản sạch trong out/.
import json, sys, os
from pypdf import PdfReader
import pypdfium2 as pdfium, pypdfium2.raw as raw
G=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')+'/'
WEB=json.load(open(G+'cau-hinh.json', encoding='utf-8'))['dia_chi_trang']
def soat(ten, co_kho, goc=None):
    f=G+ten; r=PdfReader(f, strict=True); bad=[]; n=0; web=[]; kho=json.loads(PdfReader(G+(goc or ten)).attachments['nghiapdf-kho.json'][0])
    ids={p.indirect_reference.idnum:i+1 for i,p in enumerate(r.pages)}; den=[]
    for i,p in enumerate(r.pages):
        for a in p.get('/Annots') or []:
            a=a.get_object()
            if a.get('/A',{}).get('/S')=='/URI': web.append((i+1,a['/A']['/URI'])); continue
            n+=1; d=a.get('/Dest') or a['/A']['/D']
            if isinstance(d,str): d=r.named_destinations[d].dest_array
            tr=ids.get(d[0].idnum); den.append((i+1,tr,str(d[1]),[float(v) for v in d[2:]],[float(v) for v in a['/Rect']]))
            if tr is None or d[1]!='/FitR': bad.append(a)
    # link ký hiệu cắt trên mặt bằng phải bao trọn đúng mặt cắt đó
    sai=0
    for m in kho['mat_cat']:
        for s in m['ky_hieu']:
            h=[x for x in den if x[0]==s['trang'] and all(abs(u-v)<1 for u,v in zip(x[4],s['o']))]
            ok=h and h[0][1]==m['trang'] and h[0][3][0]<=m['o'][0]+1 and h[0][3][2]>=m['o'][2]-1; sai+=not ok
    pd=pdfium.PdfDocument(f); k=0
    for i in range(len(pd)):
        pg=pd[i]; pos=__import__('ctypes').c_int(0); l=raw.FPDF_LINK()
        while raw.FPDFLink_Enumerate(pg.raw,pos,l):
            dst=raw.FPDFLink_GetDest(pd.raw,l); k+= raw.FPDFDest_GetDestPageIndex(pd.raw,dst)>=0
    nguon='Cấu trúc NghiaPDF, tác giả Chân Nghĩa'; co_nguon = nguon in r.pages[0].extract_text() and (not co_kho or nguon in str((r.metadata or {}).get('/Keywords')))
    link_web = web==[(1,WEB)] and 'Mở bằng NghiaPDF trên web' in r.pages[0].extract_text()
    att=dict(r.attachments); same=co_kho and json.loads(att['nghiapdf-kho.json'][0])==kho
    print(ten,'| trang',len(r.pages),'| link',n,'hỏng',len(bad),'| ký hiệu cắt sai đích',sai,'| PDFium: trang',len(pd),'link tới trang',k,'| link web', 'đúng' if link_web else web, '| nguồn', 'đủ' if co_nguon else 'THIẾU', '| mục lục',len(r.outline),'| kho',('khớp' if same else 'SAI') if co_kho else ('không có' if not att else 'CÒN SÓT'))
    return co_nguon and link_web and not bad and not sai and k==n and (same if co_kho else not att)
rs=[soat('web/mau/nghiapdf-mau-%d.pdf'%i, True) for i in (1,2,3)]+[soat('out/thu-sach-%d.pdf'%i, False, 'web/mau/nghiapdf-mau-%d.pdf'%i) for i in (1,2,3)]
sys.exit(not all(rs))
