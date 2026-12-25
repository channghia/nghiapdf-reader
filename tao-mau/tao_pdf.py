# Tạo bộ bản vẽ giả + kho (chưa có dấu vân trang). Toạ độ: điểm PDF, gốc dưới-trái.
import json, math, sys
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor, black, white
OUT = sys.argv[1]
from phong import J, V
pdfmetrics.registerFont(TTFont('J', J)); pdfmetrics.registerFont(TTFont('V', V))
W, H = 1190.55, 841.89
c = canvas.Canvas(OUT + '/nen.pdf', pagesize=(W, H), pageCompression=1, invariant=1)
c.setTitle('NghiaPDF - bộ bản vẽ mẫu (giả)'); c.setAuthor('Chân Nghĩa'); c.setSubject('Bản vẽ giả để thử kho nhúng')
GREY, BLUE = HexColor('#777777'), HexColor('#1a4fb4')

def txt(x, y, s, size=9, font='J', anchor='l', col=black):
    c.setFillColor(col); c.setFont(font, size)
    {'l': c.drawString, 'c': c.drawCentredString, 'r': c.drawRightString}[anchor](x, y, s); c.setFillColor(black)
def line(x0, y0, x1, y1, w=.5, dash=None, col=black):
    c.setStrokeColor(col); c.setLineWidth(w); c.setDash(*(dash or ([],))) if dash else c.setDash()
    c.line(x0, y0, x1, y1); c.setDash(); c.setStrokeColor(black)
def rect(x, y, w, h, lw=.5, fill=None):
    c.setLineWidth(lw)
    if fill: c.setFillColor(fill)
    c.rect(x, y, w, h, stroke=1, fill=1 if fill else 0); c.setFillColor(black)
def dimh(x0, x1, y, s, size=8, ext=6):
    line(x0, y, x1, y, .35); line(x0, y-ext, x0, y+ext, .35); line(x1, y-ext, x1, y+ext, .35)
    for x in (x0, x1): c.circle(x, y, 1.1, stroke=0, fill=1)
    txt((x0+x1)/2, y+3, s, size, anchor='c')
def dimv(y0, y1, x, s, size=8, ext=6):
    line(x, y0, x, y1, .35); line(x-ext, y0, x+ext, y0, .35); line(x-ext, y1, x+ext, y1, .35)
    for y in (y0, y1): c.circle(x, y, 1.1, stroke=0, fill=1)
    c.saveState(); c.translate(x-3, (y0+y1)/2); c.rotate(90); txt(0, 0, s, size, anchor='c'); c.restoreState()
def link(o, dest): c.linkRect('', dest, tuple(o), relative=0, Border='[0 0 0]')
def moc(key, o, pad=20):   # đích nhảy tới đúng vùng (FitR)
    c.bookmarkPage(key, fit='FitR', left=o[0]-pad, bottom=o[1]-pad, right=o[2]+pad, top=o[3]+pad)
def khung(no, ten, tile):
    rect(24, 24, W-48, H-48, 1.2)
    x, y = W-24-330, 24; rect(x, y, 330, 58, 1.0); line(x, y+29, x+330, y+29); line(x+225, y, x+225, y+58)
    txt(x+8, y+38, '見本ビル 新築工事（架空）', 11); txt(x+8, y+10, ten, 11)
    txt(x+233, y+38, '図番 K-%02d' % no, 11); txt(x+233, y+10, tile, 9)
    txt(36, 32, 'BẢN VẼ GIẢ, chỉ để thử NghiaPDF. Không dùng cho thi công.', 8, 'V', col=GREY)

# ---------------------------------------------------------------- mặt bằng
MM = 72/25.4/30           # tỉ lệ 1/30
X0, Y0 = 150.0, 262.0
LS, LE = 8000, 4000
P0, P1, P2 = (X0, Y0), (X0+LS*MM, Y0), (X0+LS*MM, Y0+LE*MM)
def diem(s, d=0):          # s: mm dọc tuyến; d: pt, dương = ra ngoài nhà
    return (X0+s*MM, Y0-d) if s <= LS else (P1[0]+d, Y0+(s-LS)*MM)
def hop(s0, s1, d0, d1):   # hộp bao của một đoạn trên một cạnh
    e = 1e-6; a = diem(s0+e, d0) if s0 >= LS else diem(s0, d0); b = diem(s1, d1)
    return [round(v, 1) for v in (min(a[0], b[0]), min(a[1], b[1]), max(a[0], b[0]), max(a[1], b[1]))]
TAM = [('P-%02d' % (i+1), i*1000, (i+1)*1000) for i in range(12)]
khung(1, '1階 外装パネル割付平面図', 'S=1/30')
txt(40, H-52, '1階 外装パネル割付平面図', 16); txt(260, H-52, 'S=1/30', 10)
moc('mat-bang', [40, 40, W-40, H-40], 0); c.addOutlineEntry('Mặt bằng 1F (trang 1)', 'mat-bang', 0)
# lưới trục
for i, s in enumerate((0, 4000, 8000)):
    x = X0+s*MM - (20 if i == 0 else 40 if i == 2 else 0); line(x, Y0-10, x, 700, .4, ([12, 3, 2, 3],), GREY); c.circle(x, 712, 11); txt(x, 708, 'X%d' % (i+1), 9, anchor='c')
for i, y in enumerate((Y0+40, Y0+LE*MM-30)):
    line(112, y, P1[0], y, .4, ([12, 3, 2, 3],), GREY); c.circle(100, y, 11); txt(100, y-4, 'Y%d' % (i+1), 9, anchor='c')
# tường bê tông (nằm trong, cách mặt tấm ~100mm)
G, T = 100*MM+4, 16
c.setFillColor(HexColor('#dcdcdc')); p = c.beginPath()
xi, yi = P1[0]-G, Y0+G
p.moveTo(X0, yi); p.lineTo(xi, yi); p.lineTo(xi, P2[1]); p.lineTo(xi-T, P2[1]); p.lineTo(xi-T, yi+T); p.lineTo(X0, yi+T); p.close(); c.setLineWidth(1); c.drawPath(p, fill=1)
for x in (X0-6, X0+4000*MM-14, xi-T-14):
    for y in (yi+T-4, P2[1]-40): rect(x, y, 30, 30, 1, HexColor('#bdbdbd'))
txt(X0+190, Y0+190, '事務室', 15, col=GREY); txt(X0+560, Y0+190, 'ホール', 15, col=GREY)
line(X0+4000*MM, yi+T, X0+4000*MM, P2[1], 1.4)
line(X0+4000*MM-3, yi+T, X0+4000*MM-3, P2[1], .5)
# tấm + aiban
oTam, oAiban = {}, {}
for ten, a, b in TAM:
    o = hop(a+5, b-5, -2, 3); oTam[ten] = o; rect(o[0], o[1], o[2]-o[0], o[3]-o[1], .9, white)
    m = diem((a+b)/2, 40 if a < LS else 44); q = [m[0]-19, m[1]-8, m[0]+19, m[1]+8]; oAiban[ten] = [round(v, 1) for v in q]
    n = diem((a+b)/2, 3); e = diem((a+b)/2, 32 if a < LS else 25); line(*n, *e, .35)
    c.setLineWidth(.8); c.roundRect(q[0], q[1], 38, 16, 5); txt(m[0], m[1]-3.6, ten, 10, anchor='c')
# kích thước bề rộng tấm
for ten, a, b in TAM:
    if a < LS: dimh(diem(a)[0], diem(b)[0], Y0-74, '1000')
    else: dimv(diem(a+1e-6)[1], diem(b)[1], P1[0]+88, '1000')
oRong = [X0-6, Y0-82, P1[0]+6, Y0-62]
# phạm vi áp dụng mặt cắt ghi trên mặt bằng (đoạn P-10 cố ý để trống)
PV = [('A', 0, 3000, 'A断面'), ('B', 3000, 5500, 'B断面'), ('C', 5500, 8000, 'C断面'), ('D', 8000, 9000, 'D断面'), (None, 9000, 10000, ''), ('A', 10000, 12000, 'A断面')]
oPV = {}
for k, a, b, t in PV:
    if a < LS: dimh(diem(a)[0], diem(b)[0], Y0-102, t, 10); o = [diem(a)[0], Y0-110, diem(b)[0], Y0-88]
    else: dimv(diem(a+1e-6)[1], diem(b)[1], P1[0]+118, t, 10); o = [P1[0]+102, diem(a+1e-6)[1], P1[0]+126, diem(b)[1]]
    oPV[(k, a)] = [round(v, 1) for v in o]
txt(X0-10, Y0-99, '断面適用範囲', 8, anchor='r'); txt(X0-10, Y0-71, 'パネル幅', 8, anchor='r')
# điểm đổi mặt cắt giữa P-06
q = diem(5500); line(q[0], Y0-14, q[0], Y0+42, 1, ([4, 2],)); txt(q[0]+4, Y0+46, '断面切替（P-06中央）', 8)
oDoi = [round(v, 1) for v in (q[0]-8, Y0-14, q[0]+100, Y0+58)]
# ký hiệu cắt
TR = {'A': 2, 'B': 2, 'C': 3, 'D': 3, 'E': 3}; oKH = {}
def kyhieu(k, s):
    a, b = diem(s, 18), diem(s, -62); line(*a, *b, 1.1, ([10, 3, 2, 3],))
    m = diem(s, -78); c.setLineWidth(1); c.setFillColor(white); c.circle(m[0], m[1], 15, fill=1); c.setFillColor(black); line(m[0]-15, m[1], m[0]+15, m[1])
    txt(m[0], m[1]+3, k, 11, anchor='c'); txt(m[0], m[1]-10, 'K-%02d' % TR[k], 7, anchor='c', col=BLUE)
    o = [round(v, 1) for v in (m[0]-15, m[1]-15, m[0]+15, m[1]+15)]; oKH.setdefault(k, []).append(o); link(o, 'mc-'+k)
for k, s in (('A', 1500), ('B', 3700), ('C', 6500), ('D', 8450), ('A', 11000)): kyhieu(k, s)
for ten, a, b in TAM:      # aiban nhảy tới mặt cắt ghi trên mặt bằng
    k = next((k for k, x, y, _ in PV if x <= a < y), None)
    if k: link(oAiban[ten], 'mc-'+k)
n1 = [P1[0]-150, Y0-150, P1[0]-20, Y0-132]; txt(n1[0]+4, n1[1]+5, '出隅 → 詳細1（K-04）', 9, col=BLUE); link(n1, 'ct-1')
n2 = [X0, Y0-150, X0+150, Y0-132]; txt(n2[0]+4, n2[1]+5, '目地 → 詳細2（K-04）', 9, col=BLUE); link(n2, 'ct-2')
n3 = [X0+190, Y0-150, X0+390, Y0-132]; txt(n3[0]+4, n3[1]+5, '材料・表面処理 → K-05', 9, col=BLUE); link(n3, 'vat-lieu')
VG = [('V1', 0, 3000, 'A'), ('V2', 3000, 5500, 'B'), ('V3', 5500, 8000, 'C'), ('V4', 7000, 9000, 'D'), ('V5', 10000, 12000, 'A')]
def hopVung(a, b):
    ps = [diem(a, 20) if a < LS else diem(a+1e-6, 20), diem(a, -40) if a < LS else diem(a+1e-6, -40), diem(b, 20), diem(b, -40)]
    if a < LS < b: ps += [(P1[0]+20, Y0-20)]
    return [min(p[0] for p in ps), min(p[1] for p in ps), max(p[0] for p in ps), max(p[1] for p in ps)]
for v, a, b, _ in VG: moc('vung-'+v, hopVung(a, b), 60)
for ten, a, b in TAM: moc('tam-'+ten, hopVung(a, b), 60)
c.showPage()

# ---------------------------------------------------------------- mặt cắt
K = .95   # pt mỗi mm trong hình mặt cắt
oMC, oKT, oCD, oTX, oS = {}, {}, {}, {}, {}
def bong(x, y, tx, ty, s, k):        # bong bóng aiban shitaji
    line(x, y, tx, ty, .5); c.circle(x, y, 1.6, fill=1)
    c.setFillColor(white); c.setLineWidth(.9); c.circle(tx, ty, 13, fill=1); c.setFillColor(black); txt(tx, ty-3.4, s, 9, anchor='c')
    oS.setdefault(s, []).append((k, [round(v, 1) for v in (tx-13, ty-13, tx+13, ty+13)]))
def bulong(x, y, l=34): line(x, y, x+l, y, 1.6); line(x, y-6, x, y+6, 2.2); line(x+l, y-5, x+l, y+5, 1.4)
def thepL(x, y, a=50, t=6):          # L: cánh đứng áp tường, cánh ngang ra ngoài
    p = c.beginPath(); a, t = a*K, t*K
    p.moveTo(x, y); p.lineTo(x, y+a); p.lineTo(x+t, y+a); p.lineTo(x+t, y+t); p.lineTo(x+a, y+t); p.lineTo(x+a, y); p.close(); c.setFillColor(HexColor('#c9c9c9')); c.setLineWidth(.9); c.drawPath(p, fill=1); c.setFillColor(black)
def thepC(x, y, h=60, w=30, t=3):
    p = c.beginPath(); h, w, t = h*K, w*K, t*K
    p.moveTo(x, y); p.lineTo(x+w, y); p.lineTo(x+w, y+t); p.lineTo(x+t, y+t); p.lineTo(x+t, y+h-t); p.lineTo(x+w, y+h-t); p.lineTo(x+w, y+h); p.lineTo(x, y+h); p.close(); c.setFillColor(HexColor('#c9c9c9')); c.setLineWidth(.9); c.drawPath(p, fill=1); c.setFillColor(black)
def thepZ(x, y, w, h=50, t=4):
    h, t = h*K, t*K; p = c.beginPath()
    p.moveTo(x, y); p.lineTo(x+t, y); p.lineTo(x+t, y+h-t); p.lineTo(x+w, y+h-t); p.lineTo(x+w, y+h*1.7); p.lineTo(x+w-t, y+h*1.7); p.lineTo(x+w-t, y+h); p.lineTo(x, y+h); p.close(); c.setFillColor(HexColor('#c9c9c9')); c.setLineWidth(.9); c.drawPath(p, fill=1); c.setFillColor(black)
MCS = {  # khe tường-tấm, vật liệu tấm, độ dày, kết cấu, shitaji, phạm vi ghi dưới tên
 'A': dict(khe=100, t='3.0', vl='アルミ', nen='RC', s=['S-1', 'S-2'], pv='適用：P-01〜P-03、P-11・P-12', d='V1'),
 'B': dict(khe=120, t='3.0', vl='アルミ', nen='RC', s=['S-1', 'S-3'], pv='適用：P-04・P-05、P-06左半分', d='V2'),
 'C': dict(khe=100, t='3.0', vl='アルミ', nen='S', s=['S-1', 'S-4'], pv='適用：P-06右半分、P-07', d='V3'),
 'D': dict(khe=90, t='1.5', vl='SUS', nen='RC', s=['S-2', 'S-4'], pv='適用：P-08・P-09', d='V4'),
 'E': dict(khe=100, t='3.0', vl='アルミ', nen='RC', s=['S-1'], pv='適用：記載なし', d=None)}
def matcat(k, x, w):
    m = MCS[k]; yb, yt = 210, 640; wx = x+62; ww = 62; px = wx+ww+m['khe']*K
    if m['nen'] == 'RC':
        rect(wx, yb, ww, yt-yb, 1.2, HexColor('#ececec'))
        for i in range(26):
            a = wx+8+(i*37) % 46; b = yb+10+i*16; c.setLineWidth(.4); c.line(a, b, a+5, b+7); c.line(a+5, b+7, a+9, b); c.line(a, b, a+9, b)
        txt(wx+ww/2, yt+8, 'RC壁', 9, anchor='c')
    else:
        c.setFillColor(HexColor('#cfcfcf'))
        for r in ((wx, yb+150, ww, 9), (wx, yb+290, ww, 9), (wx+ww/2-3, yb+159, 6, 131)): c.rect(*r, fill=1)
        c.setFillColor(black); txt(wx+ww/2, yb+306, 'H-150 梁', 9, anchor='c')
    e = wx+ww
    ys = [yb+300, yb+150] if m['nen'] == 'RC' else [yb+246, yb+168]
    # shitaji trên
    s = m['s']
    if s[0] == 'S-1': thepL(e, ys[0]); line(e+47, ys[0]+3, px, ys[0]+3, 2.4)
    else: thepC(e, ys[0]); line(e+28, ys[0]+30, px, ys[0]+30, 2.4)
    bulong(e-26, ys[0]+32); bong(e+20, ys[0]+4, e+34, ys[0]+88, s[0], k)
    if len(s) > 1:
        if s[1] == 'S-2': thepC(e, ys[1]); line(e+28, ys[1]+30, px, ys[1]+30, 2.4)
        elif s[1] == 'S-3': thepZ(e, ys[1]-10, px-e-1)
        else: rect(e, ys[1]+10, px-e-2, 6, .9, HexColor('#c9c9c9')); rect(e, ys[1]-6, 6, 38, .9, HexColor('#c9c9c9'))
        bulong(e-26, ys[1]+20); bong(*{'S-2': (e+18, ys[1]+1.5), 'S-3': (e+2, ys[1]-2), 'S-4': (e+16, ys[1]+13)}[s[1]], e+34, ys[1]-46, s[1], k)
    # tấm: tôn gập mép 30
    c.setLineWidth(3.2 if m['t'] == '3.0' else 2); r = 30*K; p = c.beginPath()
    y0, y1 = yb+30, yt-20
    p.moveTo(px-r, y1); p.lineTo(px, y1); p.lineTo(px, y0); p.lineTo(px-r, y0); c.drawPath(p, fill=0)
    if k == 'E': c.setLineWidth(3.2); c.line(wx-4, yt+26, px+2, yt+26); c.line(px, yt+26, px, y1); txt(px+8, yt+14, '笠木', 9)
    c.setLineWidth(.6); c.setFillColor(HexColor('#8c8c8c')); c.rect(px-14, y1+2, 14, 8, fill=1); c.setFillColor(black)
    for z in (-4, 2): line(px-10, (y0+y1)/2-30+z, px+10, (y0+y1)/2-24+z, .6)
    # kích thước
    dimh(e, px, yb-14, str(m['khe']), 10); dimh(px-r, px, y0-22 if k != 'E' else y0-22, '30', 8, 4); dimv(y0, y1, px+92, 'H=2700', 9)
    line(px, y1-70, px+20, y1-52, .5); txt(px+22, y1-52, '%s t%s' % (m['vl'], m['t']), 9)
    line(px-7, y1+8, px+16, y1+30, .5); 
    if k != 'E': txt(px+18, y1+28, 'シール 10', 9)
    # tên
    cx = x+w/2; c.setLineWidth(1.4); c.circle(x+84, 158, 17); txt(x+84, 152.5, k, 16, anchor='c'); txt(x+110, 158, k+' 断面図', 14); txt(x+198, 158, 'S=1/5', 9)
    opv = [x+108, 136, x+w-6, 152]; txt(x+110, 140, m['pv'], 9, col=BLUE if m['d'] else black)
    if m['d']: link(opv, 'vung-'+m['d'])
    o = [x+30, 128, x+min(w, 372)-4, 690]; oMC[k] = o; moc('mc-'+k, o, 8); c.addOutlineEntry('Mặt cắt %s (trang %d)' % (k, TR[k]), 'mc-'+k, 1)
    R = lambda *v: [round(z, 1) for z in v]
    oKT[k] = [R(e-8, yb-22, px+8, yb+6), R(px+78, y0, px+100, y1), R(px-r-6, y0-28, px+8, y0-8)]
    oCD[k] = R(wx-4, ys[-1]-62 if len(s) > 1 else ys[0]-10, px+6, ys[0]+104); oTX[k] = R(px-r-10, y1-14, px+72, y1+42); oMC[k+'_pv'] = R(*opv); oMC[k+'_t'] = R(px+14, y1-60, px+82, y1-38)
for no, ks, ten in ((2, 'AB', 'A・B 断面図'), (3, 'CDE', 'C・D・E 断面図')):
    khung(no, ten, 'S=1/5'); txt(40, H-52, ten, 16); moc('trang-%d' % no, [30, 30, W-30, H-30], 0); c.addOutlineEntry('Trang %d: %s' % (no, 'mặt cắt '+' · '.join(ks)), 'trang-%d' % no, 0)
    b = [W-200, H-60, W-40, H-42]; txt(b[0]+4, b[1]+5, '← 平面図へ戻る（K-01）', 9, col=BLUE); link(b, 'mat-bang')
    w = (W-80)/len(ks)
    for i, k in enumerate(ks): matcat(k, 40+i*w, w); (i and line(40+i*w, 110, 40+i*w, 735, .4, ([4, 4],), GREY))
    c.showPage()

# ---------------------------------------------------------------- shosai
khung(4, '平面詳細図 1・2', 'S=1/2'); txt(40, H-52, '平面詳細図（詳細1・詳細2）', 16); moc('trang-4', [30, 30, W-30, H-30], 0); c.addOutlineEntry('Trang 4: chi tiết (shosai)', 'trang-4', 0)
b = [W-200, H-60, W-40, H-42]; txt(b[0]+4, b[1]+5, '← 平面図へ戻る（K-01）', 9, col=BLUE); link(b, 'mat-bang')
oCT = {'1': [60, 170, 580, 720], '2': [610, 170, 1130, 720]}
# chi tiết 1: góc ngoài, nhìn từ trên
x, y = 130, 300; g = HexColor('#ececec')
rect(x, y+190, 190, 130, 1.2, g); txt(x+60, y+250, 'RC柱', 11)
c.setLineWidth(3); p = c.beginPath(); p.moveTo(x, y+90); p.lineTo(x+276, y+90); p.lineTo(x+276, y+126); c.drawPath(p); p = c.beginPath(); p.moveTo(x+290, y+320); p.lineTo(x+290, y+104); p.lineTo(x+254, y+104); c.drawPath(p)
c.setFillColor(HexColor('#8c8c8c')); c.setLineWidth(.5); c.rect(x+278, y+88, 12, 14, fill=1); c.setFillColor(black)
line(x+190, y+230, x+290, y+230, 2.4); line(x+100, y+190, x+100, y+90, 2.4)
txt(x+20, y+70, 'P-08', 12); txt(x+302, y+240, 'P-09', 12); line(x+286, y+94, x+330, y+60, .5); txt(x+332, y+54, 'シール 10', 10)
dimh(x+190, x+290, y+345, '90', 10); dimv(y+90, y+190, x-22, '90', 10)
txt(180, 196, '詳細1  出隅（P-08／P-09）', 14)
# chi tiết 2: khe nối hai tấm
x, y = 690, 330
c.setLineWidth(3.4)
for a, b_ in ((x, x+165), (x+185, x+350)):
    p = c.beginPath(); m_ = b_ if a == x else a; p.moveTo(a if a == x else b_, y); p.lineTo(m_, y); p.lineTo(m_, y+70); c.drawPath(p)
c.setLineWidth(.6); c.setFillColor(HexColor('#8c8c8c')); c.rect(x+167, y-1, 16, 14, fill=1); c.setFillColor(HexColor('#dddddd')); c.circle(x+175, y+24, 9, fill=1); c.setFillColor(black)
dimh(x+165, x+185, y-34, '10', 11); dimv(y, y+70, x+215, '30', 10); line(x+175, y+6, x+110, y-60, .5); txt(x+40, y-72, 'シーリング', 10); line(x+178, y+28, x+230, y+120, .5); txt(x+232, y+120, 'バックアップ材', 10)
txt(x+30, y+14, 'パネル', 11); txt(x+260, y+14, 'パネル', 11)
txt(720, 196, '詳細2  パネル目地（全パネル共通）', 14)
for k in '12': moc('ct-'+k, oCT[k], 8); c.addOutlineEntry('Chi tiết '+k, 'ct-'+k, 1)
c.showPage()

# ---------------------------------------------------------------- vật liệu, xử lý bề mặt
khung(5, '材料・表面処理表', '—'); txt(40, H-52, '材料・表面処理表', 16); moc('trang-5', [30, 30, W-30, H-30], 0); moc('vat-lieu', [50, 330, 1140, 760], 0); c.addOutlineEntry('Trang 5: vật liệu, xử lý bề mặt', 'trang-5', 0)
b = [W-200, H-60, W-40, H-42]; txt(b[0]+4, b[1]+5, '← 平面図へ戻る（K-01）', 9, col=BLUE); link(b, 'mat-bang')
def bang(x, y, ws, rows, h=30):
    out = []
    for i, r in enumerate(rows):
        yy = y-i*h; xx = x
        for w_, t_ in zip(ws, r): rect(xx, yy-h, w_, h, .6, HexColor('#e9e9e9') if i == 0 else white); txt(xx+8, yy-h+10, t_, 11); xx += w_
        out.append([x, yy-h, xx, yy])
    return out
txt(60, 748, '1. 材料', 13); rVL = bang(60, 738, [90, 380, 600], [('記号', '材料', '対象パネル'), ('M1', 'アルミ板 A5052 t3.0', 'P-01〜P-07、P-11・P-12'), ('M2', 'ステンレス SUS304 t1.5', 'P-08〜P-10')])
txt(60, 608, '2. 表面処理', 13); rBM = bang(60, 598, [90, 380, 600], [('記号', '仕様', '対象パネル'), ('F1', 'フッ素樹脂焼付塗装 2C2B', 'P-01〜P-04、P-06・P-07、P-11・P-12'), ('F2', 'ヘアライン仕上（HL）', 'P-08〜P-10')])
txt(60, 468, '3. 下地材', 13); rST = bang(60, 458, [90, 380, 600], [('合番', '部材', '表面処理'), ('S-1', 'L-50×50×6 SS400', '溶融亜鉛めっき'), ('S-2', 'C-60×30×10×2.3 SSC400', '溶融亜鉛めっき'), ('S-3', 'Z形 PL-3.2 曲げ', '溶融亜鉛めっき'), ('S-4', 'PL-6 ブラケット', '溶融亜鉛めっき')])
txt(60, 280, '注記：シーリングは変成シリコーン系とする。寸法は特記なき限り mm とする。', 10)
c.showPage()

# ---------------------------------------------------------------- bản vẽ kết quả
import os
goc_ve = txt; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 've_ket_qua.py'), encoding='utf-8').read())
c.bookmarkPage('ket-qua'); c.addOutlineEntry('Bản vẽ kết quả', 'ket-qua', 0)
dungMc = {t: [k for _, a0, b0, k in VG if min(b, b0) > max(a, a0)] for t, a, b in TAM}; no = 6
for t, a, b in TAM:
    ks = dungMc[t]; D = lambda i: ['DC-%d' % (10*('ABCD'.index(k)+1)+i) for k in ks]; nghi = set(); inox = t in ('P-08', 'P-09', 'P-10')
    khe = str(MCS[ks[0]]['khe']) if ks else ''; st = '、'.join(MCS[ks[0]]['s']) if ks else ''
    if t == 'P-06': khe, st = '左120／右100', 'S-1、S-3／S-1、S-4'
    if t == 'P-08': khe, st = '100？ 90？', 'S-1、S-4？ S-2、S-4？'; nghi |= {'khe', 'st', 'cao', 'gap'}
    if t == 'P-10': nghi |= {'cao', 'gap', 'khe', 'st'}
    if t == 'P-05': nghi |= {'bm'}
    ketQuaTam(no, t, dict(rong=('990', ['DC-02', 'DC-62']), cao=('2700' if ks else '', D(2), [i+'.2' for i in D(2)]), gap=('30' if ks else '', D(2), [i+'.3' for i in D(2)]), khe=(khe, (['DC-03'] if t == 'P-06' else [])+D(2), (['DC-03'] if t == 'P-06' else [])+[i+'.1' for i in D(2)]), vl=('SUS304 t1.5' if inox else 'A5052 t3.0', ['DC-72' if inox else 'DC-71']),
        bm=('' if t == 'P-05' else 'ヘアライン HL' if inox else 'フッ素焼付 2C2B', ['DC-83' if t == 'P-05' else 'DC-82' if inox else 'DC-81']), st=(st, D(3)), nghi=nghi), 'tam-'+t); no += 1
for s, h_, q, v, ks in (('S-1', 'L', 'L-50×50×6', 'P-01〜P-08、P-11・P-12', 'ABC'), ('S-2', 'C', 'C-60×30×10×2.3', 'P-01〜P-03、P-08・P-09、P-11・P-12', 'AD'), ('S-3', 'Z', 'Z形 PL-3.2', 'P-04〜P-06', 'B'), ('S-4', 'PL', 'PL-6 ブラケット', 'P-06〜P-09', 'CD')):
    ketQuaSt(no, s, HINH[h_], q, v, ['DC-91'], ['DC-%d' % (10*('ABCD'.index(k)+1)+3) for k in ks], 'mat-bang'); no += 1
c.save()

# ================================================================= KHO
kho = dict(dinh_dang='nghiapdf-kho', phien_ban=1, cong_trinh=dict(ten='見本ビル 新築工事', ghi_chu='Dữ liệu giả để thử', lap_luc='2026-12-24'))
R = lambda o: [round(v, 1) for v in o]
kho['trang'] = [dict(so=i+1, ten=t, loai=l, rong=W, cao=H) for i, (t, l) in enumerate([('Mặt bằng 1F', 'mat_bang'), ('Mặt cắt A · B', 'mat_cat'), ('Mặt cắt C · D · E', 'mat_cat'), ('Shosai mặt bằng (平面詳細)', 'chi_tiet'), ('Vật liệu, bề mặt', 'ghi_chu')])]
kho['tuyen'] = [dict(id='T1', ten='Mặt ngoài 1F, nam rồi đông', trang=1, dai=LS+LE, diem=[dict(s=0, x=round(P0[0], 2), y=P0[1]), dict(s=LS, x=round(P1[0], 2), y=P1[1]), dict(s=LS+LE, x=round(P2[0], 2), y=round(P2[1], 2))], be_ngoai=18, be_trong=34)]
kho['mat_cat'] = [dict(id=k, ten='Mặt cắt '+k, trang=TR[k], o=R(oMC[k]), ky_hieu=[dict(trang=1, o=o) for o in oKH.get(k, [])]) for k in 'ABCDE']
src = {'V1': (1, oPV[('A', 0)], 'Mặt bằng ghi phạm vi A断面'), 'V2': (1, oPV[('B', 3000)], 'Mặt bằng ghi phạm vi B断面'), 'V3': (1, oPV[('C', 5500)], 'Mặt bằng ghi phạm vi C断面, kéo tới hết P-08'),
       'V4': (3, oMC['D_pv'], 'Dưới tên mặt cắt D ghi 適用：P-08・P-09'), 'V5': (1, oPV[('A', 10000)], 'Mặt bằng ghi phạm vi A断面')}
kho['vung'] = [dict(id=v, tuyen='T1', tu=a, den=b, mat_cat=k, nguon=dict(trang=src[v][0], o=src[v][1], doc=src[v][2])) for v, a, b, k in VG]
ST = {'S-1': ('Thép góc L-50×50×6', 'ABCE'), 'S-2': ('Thép C-60×30×10×2.3', 'AD'), 'S-3': ('Thanh Z tôn 3.2 gập', 'B'), 'S-4': ('Bát đỡ (bracket) tôn dày 6', 'CD')}
kho['doi_tuong'] = [dict(id=t, loai='tam', aiban=[dict(trang=1, o=oAiban[t])], o=dict(trang=1, o=oTam[t])) for t, _, _ in TAM] + \
                   [dict(id=s, loai='shitaji', ten=ST[s][0], aiban=[dict(trang=TR[k], o=o, mat_cat=k) for k, o in oS[s]]) for s in ST]
kho['vi_tri'] = [dict(doi_tuong=t, kieu='chinh_xac', tuyen='T1', tu=a, den=b) for t, a, b in TAM] + \
                [dict(doi_tuong=s, kieu='vung_chua', vung=v) for s in ST for v, _, _, k in VG if k in ST[s][1]]
DC, NG, NOI = [], [], []
def dc(i, ten, *ng, tt='co', ghi=None, mc=None):
    DC.append(dict(id=i, ten=ten, trang_thai=tt, **({'mat_cat': mc} if mc else {}), **({'ghi_chu': ghi} if ghi else {})))
    for tr, o, doc in ng: NG.append(dict(dan_chung=i, trang=tr, o=R(o), doc=doc))
def noi(i, muc, *dts):
    for d in dts: NOI.append(dict(doi_tuong=d, dan_chung=i, muc=muc))
al = [t for t, _, _ in TAM]; P = lambda *n: ['P-%02d' % i for i in n]
dc('DC-01', 'Dãy aiban tấm trên mặt bằng', (1, [X0-6, Y0-52, P1[0]+6, Y0-26], 'P-01 đến P-08, mỗi tấm một vị trí'), (1, [P1[0]+20, Y0+4, P1[0]+68, P2[1]], 'P-09 đến P-12, mỗi tấm một vị trí')); noi('DC-01', 1, *al)
dc('DC-02', 'Bề rộng tấm trên mặt bằng', (1, oRong, 'Mỗi tấm chiếm 1000 mm tính tới tim khe')); noi('DC-02', 4, *al)
dc('DC-03', 'Điểm đổi mặt cắt giữa P-06', (1, oDoi, '断面切替（P-06中央）: đổi từ B sang C')); noi('DC-03', 2, 'P-06')
NEN = {'RC': 'tường bê tông (RC壁)', 'S': 'dầm thép H-150'}
dung = {'A': P(1, 2, 3, 11, 12), 'B': P(4, 5, 6), 'C': P(6, 7, 8), 'D': P(8, 9), 'E': []}
for n, k in enumerate('ABCD'):
    m = MCS[k]; b = 10*(n+1); t = TR[k]
    dc('DC-%d' % (b+1), 'Mặt cắt %s' % k, (t, oMC[k], 'Hình mặt cắt %s, 適用 ghi dưới tên' % k), mc=k); noi('DC-%d' % (b+1), 2, *dung[k])
    dc('DC-%d' % (b+2), 'Kích thước trên mặt cắt %s' % k, (t, oKT[k][0], 'Tấm cách nền đỡ %d mm' % m['khe']), (t, oKT[k][1], 'Cao 2700'), (t, oKT[k][2], 'Gập mép 30'), mc=k); noi('DC-%d' % (b+2), 4, *dung[k])
    dc('DC-%d' % (b+3), 'Cụm cố định trên mặt cắt %s' % k, (t, oCD[k], 'Bắt vào %s bằng %s' % (NEN[m['nen']], ' và '.join(m['s']))), mc=k); noi('DC-%d' % (b+3), 5, *dung[k]); noi('DC-%d' % (b+3), 6, *dung[k]); noi('DC-%d' % (b+3), 'S1', *m['s'])
    dc('DC-%d' % (b+4), 'Mép tấm và keo trên mặt cắt %s' % k, (t, oTX[k], 'Mép trên tấm bơm keo 10 mm; %s t%s' % ('nhôm' if m['vl'] == 'アルミ' else 'inox', m['t'])), mc=k); noi('DC-%d' % (b+4), 8, *dung[k])
dc('DC-51', 'Mặt cắt E', (3, oMC['E'], '適用：記載なし (không ghi áp dụng cho tấm nào)'), mc='E'); noi('DC-51', 'S1', 'S-1')
dc('DC-61', 'Chi tiết 1, góc ngoài', (4, oCT['1'], 'Góc P-08 / P-09, keo 10, cách cột 90')); noi('DC-61', 3, *P(8, 9)); noi('DC-61', 7, *P(8, 9)); noi('DC-61', 8, *P(8, 9))
dc('DC-62', 'Chi tiết 2, khe nối tấm', (4, oCT['2'], 'Khe 10, keo và xốp chèn, dùng cho mọi tấm')); noi('DC-62', 3, *al); noi('DC-62', 7, *al)
dc('DC-71', 'Vật liệu M1', (5, rVL[1], 'Nhôm A5052 dày 3.0')); noi('DC-71', 9, *P(1, 2, 3, 4, 5, 6, 7, 11, 12))
dc('DC-72', 'Vật liệu M2', (5, rVL[2], 'Inox SUS304 dày 1.5')); noi('DC-72', 9, *P(8, 9, 10))
dc('DC-81', 'Xử lý bề mặt F1', (5, rBM[1], 'Sơn sấy flo 2 lớp (フッ素樹脂焼付塗装 2C2B)')); noi('DC-81', 10, *P(1, 2, 3, 4, 6, 7, 11, 12))
dc('DC-82', 'Xử lý bề mặt F2', (5, rBM[2], 'Đánh xước mờ (ヘアライン, HL)')); noi('DC-82', 10, *P(8, 9, 10))
dc('DC-83', 'Xử lý bề mặt của P-05', tt='thieu', ghi='Đã tìm ở bảng 表面処理 trang 5 và trang 1 đến 4. Bảng ghi P-01〜P-04 rồi nhảy sang P-06.'); noi('DC-83', 10, 'P-05')
dc('DC-91', 'Bảng shitaji (下地材)', (5, [rST[1][0], rST[-1][1], rST[1][2], rST[1][3]], 'Quy cách S-1 đến S-4')); noi('DC-91', 'S2', *ST)
kho['dan_chung'], kho['nguon'], kho['noi'] = DC, NG, NOI
KL, HD = [], []
def kl(d, s, *b): KL.append(dict(doi_tuong=d, noi_dung=s, dua_tren=list(b)))
def hd(d, loai, s): HD.append(dict(doi_tuong=d, loai=loai, noi_dung=s))
for t in al:
    ks = [k for k in 'ABCD' if t in dung[k]]; n = {k: 10*(i+1) for i, k in enumerate('ABCD')}
    vl = 'DC-72' if t in P(8, 9, 10) else 'DC-71'; vs = 'inox SUS304 dày 1.5' if vl == 'DC-72' else 'nhôm A5052 dày 3.0'
    kl(t, 'Tấm rộng 990 mm (1000 trừ khe 10).', 'DC-02', 'DC-62'); kl(t, 'Vật liệu: %s.' % vs, vl)
    if t == 'P-06':
        kl(t, 'Nửa trái 500 mm theo mặt cắt B, cách nền 120. Nửa phải theo mặt cắt C, cách nền 100. Khoảng cách tới nền lệch nhau 20 mm tại điểm đổi.', 'DC-03', 'DC-22', 'DC-32')
    elif t == 'P-08':
        kl(t, 'Chưa chọn được mặt cắt. Theo C thì cách nền 100, theo D thì cách nền 90. Vật liệu dày 1.5 khớp với D, nhưng mặt bằng lại ghi C.', 'DC-31', 'DC-41', 'DC-72')
    elif t == 'P-10': kl(t, 'Chưa biết hình dạng mép, khoảng cách tới nền và cách cố định, vì không có mặt cắt.', )
    else:
        k = ks[0]; kl(t, 'Cao 2700, gập mép 30, mặt tấm cách %s %d mm, bắt qua %s.' % (NEN[MCS[k]['nen']], MCS[k]['khe'], ' và '.join(MCS[k]['s'])), 'DC-%d' % (n[k]+2), 'DC-%d' % (n[k]+3))
    if t == 'P-05': kl(t, 'Chưa biết xử lý bề mặt.', 'DC-83'); hd(t, 'hoi', 'Hỏi: P-05 có sơn F1 như các tấm nhôm khác không? Chưa đặt hàng tấm này.')
    elif t == 'P-08': kl(t, 'Bề mặt: đánh xước mờ HL.', 'DC-82'); hd(t, 'hoi', 'Hỏi: P-08 theo mặt cắt C (mặt bằng) hay D (trang 3)? Chưa vẽ.')
    elif t == 'P-10': kl(t, 'Bề mặt: đánh xước mờ HL.', 'DC-82'); hd(t, 'hoi', 'Hỏi: đoạn P-10 dùng mặt cắt nào? Chưa vẽ.')
    elif t == 'P-09': kl(t, 'Bề mặt: %s.' % ('đánh xước mờ HL' if vl == 'DC-72' else 'sơn sấy flo 2C2B'), 'DC-82' if vl == 'DC-72' else 'DC-81'); hd(t, 'hoi', 'Hỏi: góc ngoài của P-09 có làm theo Chi tiết 1 không? Chưa vẽ.')
    else: kl(t, 'Bề mặt: %s.' % ('đánh xước mờ HL' if vl == 'DC-72' else 'sơn sấy flo 2C2B'), 'DC-82' if vl == 'DC-72' else 'DC-81'); hd(t, 've', 'Vẽ tấm %s theo kết luận trên.' % t)
for s, (ten, ks) in ST.items():
    kl(s, 'Hình dạng: %s.' % ten, 'DC-91', *['DC-%d' % (10*('ABCD'.index(k)+1)+3) for k in ks if k in 'ABCD'])
    hd(s, 'kiem', 'Kiểm số lượng và bước đặt %s ở từng vùng chứa.' % s)
kho['ket_luan'], kho['hanh_dong'] = KL, HD
kho['trang'] += TRANG_KQ; kho['ket_qua'], kho['chi_tieu'] = KQ, CT
kho['bo_cuc'] = dict(cua_so=[dict(vai='ket_qua', ten='Kết quả', trang=[t['so'] for t in TRANG_KQ]), dict(vai='mat_bang', ten='Mặt bằng', trang=[1]), dict(vai='mat_cat', ten='Mặt cắt', trang=[2, 3]), dict(vai='chi_tiet', ten='Shosai', trang=[4, 5])], mui_ten=[dict(tu='ket_qua', den='mat_cat'), dict(tu='ket_qua', den='mat_bang'), dict(tu='mat_cat', den='mat_bang', hai_chieu=True), dict(tu='mat_bang', den='chi_tiet')])
from giai_thich import giai_thich; giai_thich(kho, {('P-09', 'DC-61')})
json.dump(kho, open(OUT + '/kho_tho.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
