# Tệp mẫu 2, bố cục gọn: một trang có cả tấm P1 đến P4 và shitaji, một trang mặt cắt, một trang shosai.
import os
ma = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tao_pdf.py'), encoding='utf-8').read()
dau, giua = ma.index('# ---------------------------------------------------------------- mặt bằng'), ma.index('# ---------------------------------------------------------------- mặt cắt')
cuoi = ma.index("for no, ks, ten in ((2, 'AB'")
exec(ma[:dau])                                              # hàm vẽ chung
MM = 72/25.4/20; X0, Y0 = 170.0, 560.0; TR = {'A': 2, 'B': 2}; L = 4000
khung(1, 'パネル・下地割付図', 'S=1/20'); txt(40, H-52, 'パネル・下地割付図', 16); moc('mat-bang', [40, 40, W-40, H-40], 0); c.addOutlineEntry('Trang 1: tấm và shitaji', 'mat-bang', 0)
R = lambda *v: [round(z, 1) for z in v]
rect(X0, Y0+100*MM, L*MM, 24, 1, HexColor('#dcdcdc')); txt(X0+L*MM/2, Y0+100*MM+8, 'RC壁', 10, anchor='c')
TAM = [('P%d' % (i+1), i*1000, (i+1)*1000) for i in range(4)]; oT, oA = {}, {}
for t, a, b in TAM:
    o = R(X0+a*MM+3, Y0-4, X0+b*MM-3, Y0+3); oT[t] = o; rect(o[0], o[1], o[2]-o[0], o[3]-o[1], 1.2, white); m = (o[0]+o[2])/2
    oA[t] = R(m-20, Y0-46, m+20, Y0-28); line(m, Y0-4, m, Y0-28, .4); c.roundRect(m-20, Y0-46, 40, 18, 5); txt(m, Y0-41, t, 11, anchor='c'); dimh(X0+a*MM, X0+b*MM, Y0-72, '1000'); link(oA[t], 'mc-A' if b <= 3000 else 'mc-B')
oPV = {}
for k, a, b in (('A', 0, 3000), ('B', 3000, 4000)): dimh(X0+a*MM, X0+b*MM, Y0-100, k+'断面', 10); oPV[k] = R(X0+a*MM, Y0-108, X0+b*MM, Y0-86)
oKH = {}
for k, s in (('A', 1300), ('B', 3300)):
    x = X0+s*MM; line(x, Y0-20, x, Y0+70, 1.1, ([10, 3, 2, 3],)); c.circle(x, Y0+86, 15); line(x-15, Y0+86, x+15, Y0+86); txt(x, Y0+89, k, 11, anchor='c'); txt(x, Y0+76, 'K-02', 7, anchor='c', col=BLUE); oKH[k] = R(x-15, Y0+71, x+15, Y0+101); link(oKH[k], 'mc-'+k)
# shitaji vẽ ngay trên trang này
txt(170, 392, '下地部材', 12)
def L_(x, y):
    p = c.beginPath(); p.moveTo(x, y); p.lineTo(x, y+100); p.lineTo(x+9, y+100); p.lineTo(x+9, y+9); p.lineTo(x+84, y+9); p.lineTo(x+84, y); p.close(); c.setFillColor(HexColor('#c9c9c9')); c.setLineWidth(1.2); c.drawPath(p, fill=1); p = c.beginPath(); p.moveTo(x+9, y+62); p.lineTo(x+60, y+9); p.lineTo(x+9, y+9); p.close(); c.drawPath(p, fill=1); c.setFillColor(black)
L_(330, 250); rect(680, 250, 9, 110, 1.2, HexColor('#c9c9c9')); rect(689, 300, 90, 9, 1.2, HexColor('#c9c9c9'))
oH = {'S1': R(322, 212, 424, 360), 'S2': R(672, 212, 790, 370)}; oSA = {'S1': R(352, 214, 388, 236), 'S2': R(712, 214, 748, 236)}
for s, o in oSA.items(): c.setLineWidth(.9); c.roundRect(o[0], o[1], 36, 22, 9); txt((o[0]+o[2])/2, o[1]+7, s, 11, anchor='c')
txt(440, 300, 'L-50×50×6（リブ付）', 10); txt(800, 300, 'PL-6 ブラケット', 10)
b = [170, 150, 330, 168]; txt(174, 155, '目地・材料 → K-03', 9, col=BLUE); link(b, 'shosai')
for v, a, b_ in (('V1', 0, 3000), ('V2', 3000, 4000)): moc('vung-'+v, [X0+a*MM, Y0-60, X0+b_*MM, Y0+50], 40)
c.showPage()
exec(ma[giua:cuoi])                                         # hàm vẽ mặt cắt
MCS = {'A': dict(khe=100, t='3.0', vl='アルミ', nen='RC', s=['S-1'], pv='適用：P1〜P3', d='V1'), 'B': dict(khe=100, t='3.0', vl='アルミ', nen='RC', s=['S-1', 'S-4'], pv='適用：P4', d='V2')}
goc_txt = txt
def txt(x, y, s, *a, **k): goc_txt(x, y, {'S-1': 'S1', 'S-4': 'S2'}.get(s, s), *a, **k)
khung(2, 'A・B 断面図', 'S=1/5'); txt(40, H-52, 'A・B 断面図', 16); moc('trang-2', [30, 30, W-30, H-30], 0); c.addOutlineEntry('Trang 2: mặt cắt A, B', 'trang-2', 0)
b = [W-200, H-60, W-40, H-42]; txt(b[0]+4, b[1]+5, '← 割付図へ戻る（K-01）', 9, col=BLUE); link(b, 'mat-bang')
for i, k in enumerate('AB'): matcat(k, 40+i*555, 555)
c.showPage()
khung(3, '平面詳細図・材料表', 'S=1/2'); txt(40, H-52, '平面詳細図・材料表', 16); moc('shosai', [30, 30, W-30, H-30], 0); c.addOutlineEntry('Trang 3: shosai và vật liệu', 'shosai', 0)
b = [W-200, H-60, W-40, H-42]; txt(b[0]+4, b[1]+5, '← 割付図へ戻る（K-01）', 9, col=BLUE); link(b, 'mat-bang')
x, y = 130, 470; c.setLineWidth(3.4)
for a, z in ((x, x+165), (x+185, x+350)):
    p = c.beginPath(); m_ = z if a == x else a; p.moveTo(a if a == x else z, y); p.lineTo(m_, y); p.lineTo(m_, y+70); c.drawPath(p)
c.setLineWidth(.6); c.setFillColor(HexColor('#8c8c8c')); c.rect(x+167, y-1, 16, 14, fill=1); c.setFillColor(HexColor('#dddddd')); c.circle(x+175, y+24, 9, fill=1); c.setFillColor(black)
dimh(x+165, x+185, y-34, '10', 11); dimv(y, y+70, x+215, '30', 10); txt(x+110, y+100, 'シーリング＋バックアップ材', 10); txt(x+60, y-90, '詳細1  パネル目地（全パネル共通）', 14); oCT = R(100, 360, 510, 600)
def dongBang(y, ds):
    x = 600
    for w_, t in zip((60, 260, 180), ds): rect(x, y, w_, 28, .6, white); txt(x+7, y+9, t, 10); x += w_
    return R(600, y, 1100, y+28)
dongBang(600, ('記号', '材料・表面処理', '対象')); oM = dongBang(572, ('M1', 'アルミ板 A5052 t3.0', 'P1〜P4')); oF = dongBang(544, ('F1', 'フッ素樹脂焼付塗装 2C2B', 'P1〜P4')); oS1 = dongBang(490, ('S1', 'L-50×50×6 SS400 リブ付', '溶融亜鉛めっき')); oS2 = dongBang(462, ('S2', 'PL-6 ブラケット', '溶融亜鉛めっき'))
c.showPage()
goc_ve = goc_txt; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 've_ket_qua.py'), encoding='utf-8').read())
c.bookmarkPage('ket-qua'); c.addOutlineEntry('Bản vẽ kết quả', 'ket-qua', 0)
for i, (t, a, b) in enumerate(TAM):
    n = 2 if t == 'P4' else 1
    ketQuaTam(4+i, t, dict(rong=('990', ['DC-02', 'DC-31']), cao=('2700', ['DC-%d2' % n], ['DC-%d2.2' % n]), gap=('30', ['DC-31']), khe=('100', ['DC-%d2' % n], ['DC-%d2.1' % n]), vl=('A5052 t3.0', ['DC-32']), bm=('フッ素焼付 2C2B', ['DC-33']), st=('S1、S2' if n == 2 else 'S1', ['DC-%d3' % n]), nghi=set()), 'mat-bang')
ketQuaSt(8, 'S1', HINH['L'], 'L-50×50×6 リブ付', 'P1〜P4', ['DC-34'], ['DC-13', 'DC-23'], 'mat-bang'); ketQuaSt(9, 'S2', HINH['PL'], 'PL-6 ブラケット', 'P4', ['DC-35'], ['DC-23'], 'mat-bang')
c.save()

al = ['P1', 'P2', 'P3', 'P4']; DC, NG, NOI, KL, HD = [], [], [], [], []
def dc(i, ten, *ng, mc=None):
    DC.append(dict(id=i, ten=ten, trang_thai='co', **({'mat_cat': mc} if mc else {})))
    for tr, o, d in ng: NG.append(dict(dan_chung=i, trang=tr, o=R(*o), doc=d))
def noi(i, muc, *ds): NOI.extend(dict(doi_tuong=d, dan_chung=i, muc=muc) for d in ds)
dc('DC-01', 'Tấm trên trang 1', (1, [X0-6, Y0-50, X0+L*MM+6, Y0+8], 'P1 đến P4, mỗi tấm một vị trí')); noi('DC-01', 1, *al)
dc('DC-02', 'Bề rộng tấm', (1, [X0-6, Y0-80, X0+L*MM+6, Y0-60], 'Mỗi tấm chiếm 1000 mm')); noi('DC-02', 4, *al)
for k, n, ds, ss in (('A', 1, al[:3], ['S1']), ('B', 2, al[3:], ['S1', 'S2'])):
    dc('DC-%d1' % n, 'Mặt cắt '+k, (2, oMC[k], 'Hình mặt cắt '+k), mc=k); noi('DC-%d1' % n, 2, *ds)
    dc('DC-%d2' % n, 'Kích thước mặt cắt '+k, (2, oKT[k][0], 'Tấm cách tường 100 mm'), (2, oKT[k][1], 'Cao 2700'), mc=k); noi('DC-%d2' % n, 4, *ds)
    dc('DC-%d3' % n, 'Cụm cố định mặt cắt '+k, (2, oCD[k], 'Bắt vào tường bê tông bằng '+' và '.join(ss)), mc=k); noi('DC-%d3' % n, 5, *ds); noi('DC-%d3' % n, 6, *ds); noi('DC-%d3' % n, 'S1', *ss)
    dc('DC-%d4' % n, 'Mép tấm mặt cắt '+k, (2, oTX[k], 'Mép trên bơm keo 10 mm'), mc=k); noi('DC-%d4' % n, 8, *ds)
dc('DC-31', 'Chi tiết 1, khe nối tấm', (3, oCT, 'Khe 10, keo và xốp chèn')); noi('DC-31', 3, *al); noi('DC-31', 7, *al)
dc('DC-32', 'Vật liệu M1', (3, oM, 'Nhôm A5052 dày 3.0')); noi('DC-32', 9, *al)
dc('DC-33', 'Xử lý bề mặt F1', (3, oF, 'Sơn sấy flo 2C2B')); noi('DC-33', 10, *al)
dc('DC-34', 'Quy cách S1', (3, oS1, 'L-50×50×6, có gân')); noi('DC-34', 'S2', 'S1'); dc('DC-35', 'Quy cách S2', (3, oS2, 'Bát đỡ tôn dày 6')); noi('DC-35', 'S2', 'S2')
for t in al:
    n = 2 if t == 'P4' else 1
    KL += [dict(doi_tuong=t, noi_dung='Tấm rộng 990 mm (1000 trừ khe 10).', dua_tren=['DC-02', 'DC-31']), dict(doi_tuong=t, noi_dung='Cao 2700, cách tường 100 mm, bắt qua %s.' % ('S1 và S2' if n == 2 else 'S1'), dua_tren=['DC-%d2' % n, 'DC-%d3' % n]), dict(doi_tuong=t, noi_dung='Nhôm A5052 dày 3.0, sơn sấy flo 2C2B.', dua_tren=['DC-32', 'DC-33'])]
    HD.append(dict(doi_tuong=t, loai='ve', noi_dung='Vẽ tấm %s theo kết luận trên.' % t))
for s, t, d in (('S1', 'thép góc L-50×50×6 có gân', ['DC-34', 'DC-13', 'DC-23']), ('S2', 'bát đỡ tôn dày 6', ['DC-35', 'DC-23'])): KL.append(dict(doi_tuong=s, noi_dung='Hình dạng: %s.' % t, dua_tren=d)); HD.append(dict(doi_tuong=s, loai='kiem', noi_dung='Kiểm số lượng và bước đặt %s ở từng vùng chứa.' % s))
doiS = {'S1': 'S-1', 'S2': 'S-4'}
kho = dict(dinh_dang='nghiapdf-kho', phien_ban=1, cong_trinh=dict(ten='見本ビル 2', ghi_chu='Dữ liệu giả để thử', lap_luc='2026-12-24'),
 bo_cuc=dict(cua_so=[dict(vai='ket_qua', ten='Kết quả', trang=list(range(4, 10))), dict(vai='mat_bang', ten='Mặt bằng', trang=[1]), dict(vai='mat_cat', ten='Mặt cắt', trang=[2]), dict(vai='chi_tiet', ten='Shosai', trang=[3])], mui_ten=[dict(tu='ket_qua', den='mat_cat'), dict(tu='ket_qua', den='mat_bang'), dict(tu='mat_cat', den='mat_bang', hai_chieu=True), dict(tu='mat_bang', den='chi_tiet')]),
 trang=[dict(so=i+1, ten=t, loai=l, rong=W, cao=H) for i, (t, l) in enumerate([('Tấm và shitaji', 'mat_bang'), ('Mặt cắt A, B', 'mat_cat'), ('Shosai, vật liệu', 'chi_tiet')])] + TRANG_KQ, ket_qua=KQ, chi_tieu=CT,
 tuyen=[dict(id='T1', ten='Mặt ngoài', trang=1, dai=L, diem=[dict(s=0, x=X0, y=Y0), dict(s=L, x=round(X0+L*MM, 2), y=Y0)], be_ngoai=14, be_trong=44)],
 mat_cat=[dict(id=k, ten='Mặt cắt '+k, trang=2, o=oMC[k], ky_hieu=[dict(trang=1, o=oKH[k])]) for k in 'AB'],
 vung=[dict(id=v, tuyen='T1', tu=a, den=b, mat_cat=k, nguon=dict(trang=1, o=oPV[k], doc='Trang 1 ghi phạm vi %s断面' % k)) for v, a, b, k in (('V1', 0, 3000, 'A'), ('V2', 3000, 4000, 'B'))],
 doi_tuong=[dict(id=t, loai='tam', aiban=[dict(trang=1, o=oA[t])], o=dict(trang=1, o=oT[t])) for t in al] + [dict(id=s, loai='shitaji', ten='', aiban=[dict(trang=1, o=oSA[s], hinh=oH[s])] + [dict(trang=2, o=o, mat_cat=k) for k, o in oS[doiS[s]]]) for s in ('S1', 'S2')],
 vi_tri=[dict(doi_tuong=t, kieu='chinh_xac', tuyen='T1', tu=a, den=b) for t, a, b in TAM] + [dict(doi_tuong=s, kieu='vung_chua', vung=v) for s, v in (('S1', 'V1'), ('S1', 'V2'), ('S2', 'V2'))],
 dan_chung=DC, nguon=NG, noi=NOI, ket_luan=KL, hanh_dong=HD)
from giai_thich import giai_thich; giai_thich(kho)
json.dump(kho, open(OUT + '/kho_tho.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
