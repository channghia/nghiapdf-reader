# Tệp mẫu 3: một aiban nằm ở nhiều chỗ, trên nhiều trang mặt bằng (1F, 2F, 3F). Cố ý để một chỗ ở 3F chưa có mặt cắt.
import os
D_ = os.path.dirname(os.path.abspath(__file__)); ma = open(D_ + '/tao_pdf.py', encoding='utf-8').read(); ma2 = open(D_ + '/tao_pdf2.py', encoding='utf-8').read()
exec(ma[:ma.index('# ---------------------------------------------------------------- mặt bằng')])
MM = 72/25.4/20; X0, Y0 = 170.0, 470.0; TR = {'A': 4, 'B': 4}; L = 4000
R = lambda *v: [round(z, 1) for z in v]
TANG = [('1F', ['P1', 'P1', 'P2', 'P3'], [('A', 0, 3000), ('B', 3000, 4000)]), ('2F', ['P1', 'P2', 'P1', 'P3'], [('A', 0, 2000), ('B', 2000, 4000)]), ('3F', ['P1', 'P1', 'P2', 'P3'], [(None, 0, 1000), ('A', 1000, 3000), ('B', 3000, 4000)])]
VT, VUNG, AIBAN, KH, RONG = [], [], {}, {'A': [], 'B': []}, []
for no, (tang, tam, pv) in enumerate(TANG, 1):
    khung(no, tang + ' 外装パネル割付図', 'S=1/20'); txt(40, H-52, tang + ' 外装パネル割付図', 16); moc('mat-bang' if no == 1 else 'mat-bang-%d' % no, [40, 40, W-40, H-40], 0); c.addOutlineEntry('Mặt bằng %s (trang %d)' % (tang, no), 'mat-bang' if no == 1 else 'mat-bang-%d' % no, 0)
    rect(X0, Y0+100*MM, L*MM, 24, 1, HexColor('#dcdcdc')); txt(X0+L*MM/2, Y0+100*MM+8, 'RC壁', 10, anchor='c'); txt(X0+L*MM/2, Y0+190, tang + ' 事務室', 15, anchor='c', col=GREY)
    for i, t in enumerate(tam):
        a, b = i*1000, (i+1)*1000; o = R(X0+a*MM+3, Y0-4, X0+b*MM-3, Y0+3); rect(o[0], o[1], o[2]-o[0], o[3]-o[1], 1.2, white); m = (o[0]+o[2])/2; q = R(m-20, Y0-46, m+20, Y0-28)
        line(m, Y0-4, m, Y0-28, .4); c.roundRect(m-20, Y0-46, 40, 18, 5); txt(m, Y0-41, t, 11, anchor='c'); dimh(X0+a*MM, X0+b*MM, Y0-72, '1000')
        k = next(k for k, u, v in pv if u <= a < v); k and link(q, 'mc-' + k)
        VT.append(dict(doi_tuong=t, kieu='chinh_xac', tuyen='T%d' % no, tu=a, den=b, o=o, aiban=q)); AIBAN.setdefault(t, []).append(dict(trang=no, o=q))
    RONG.append((no, [X0-6, Y0-80, X0+L*MM+6, Y0-60], tang + ': mỗi tấm chiếm 1000 mm'))
    for k, a, b in pv:
        if not k: continue
        dimh(X0+a*MM, X0+b*MM, Y0-100, k+'断面', 10); VUNG.append(dict(id='V%d%s' % (no, k), tuyen='T%d' % no, tu=a, den=b, mat_cat=k, nguon=dict(trang=no, o=R(X0+a*MM, Y0-108, X0+b*MM, Y0-86), doc='%s ghi phạm vi %s断面' % (tang, k))))
        x = X0+(a+b)/2*MM+42; line(x, Y0-20, x, Y0+70, 1.1, ([10, 3, 2, 3],)); c.circle(x, Y0+86, 15); line(x-15, Y0+86, x+15, Y0+86); txt(x, Y0+89, k, 11, anchor='c'); txt(x, Y0+76, 'K-04', 7, anchor='c', col=BLUE); o = R(x-15, Y0+71, x+15, Y0+101); KH[k].append(dict(trang=no, o=o)); link(o, 'mc-'+k)
        moc('vung-V%d%s' % (no, k), [X0+a*MM, Y0-60, X0+b*MM, Y0+50], 40)
    b = [170, 200, 330, 218]; txt(174, 205, '目地・材料 → K-06', 9, col=BLUE); link(b, 'shosai'); c.showPage()
exec(ma[ma.index('# ---------------------------------------------------------------- mặt cắt'):ma.index("for no, ks, ten in ((2, 'AB'")])
MCS = {'A': dict(khe=100, t='3.0', vl='アルミ', nen='RC', s=['S-1'], pv='適用：1F・2F・3F', d='V1A'), 'B': dict(khe=100, t='3.0', vl='アルミ', nen='RC', s=['S-1', 'S-4'], pv='適用：1F・2F・3F', d='V1B')}
goc_txt = txt
def txt(x, y, s, *a, **k): goc_txt(x, y, {'S-1': 'S1', 'S-4': 'S2'}.get(s, s), *a, **k)
khung(4, 'A・B 断面図', 'S=1/5'); txt(40, H-52, 'A・B 断面図', 16); moc('trang-4', [30, 30, W-30, H-30], 0); c.addOutlineEntry('Trang 4: mặt cắt A, B', 'trang-4', 0)
b = [W-200, H-60, W-40, H-42]; txt(b[0]+4, b[1]+5, '← 割付図へ戻る（K-01）', 9, col=BLUE); link(b, 'mat-bang')
for i, k in enumerate('AB'): matcat(k, 40+i*555, 555)
c.showPage()
# trang 断面詳細: phóng to phần trên của từng mặt cắt, xếp chung nhóm mặt cắt
khung(5, 'A・B 断面詳細図', 'S=1/2'); goc_txt(40, H-52, 'A・B 断面詳細図', 16); moc('trang-5', [30, 30, W-30, H-30], 0); c.addOutlineEntry('Trang 5: chi tiết mặt cắt A, B', 'trang-5', 0)
b = [W-200, H-60, W-40, H-42]; goc_txt(b[0]+4, b[1]+5, '← 割付図へ戻る（K-01）', 9, col=BLUE); link(b, 'mat-bang'); oDT = {}
for i, k in enumerate('AB'):
    x = 90+i*555; rect(x, 200, 120, 460, 1.2, HexColor('#ececec')); goc_txt(x+60, 670, 'RC壁', 11, anchor='c')
    c.setFillColor(HexColor('#c9c9c9')); c.setLineWidth(1.2); p = c.beginPath(); a = 420 if k == 'A' else 470
    p.moveTo(x+120, a); p.lineTo(x+120, a+110); p.lineTo(x+132, a+110); p.lineTo(x+132, a+12); p.lineTo(x+230, a+12); p.lineTo(x+230, a); p.close(); c.drawPath(p, fill=1); c.setFillColor(black)
    if k == 'B': rect(x+120, 250, 12, 90, 1.2, HexColor('#c9c9c9')); rect(x+132, 290, 183, 12, 1.2, HexColor('#c9c9c9')); goc_txt(x+230, 268, 'S2', 13)
    line(x+80, a+70, x+150, a+70, 3); goc_txt(x+180, a+30, 'S1', 13); line(x+230, a+6, x+318, a+6, 4)
    c.setLineWidth(5); p = c.beginPath(); p.moveTo(x+260, 600); p.lineTo(x+320, 600); p.lineTo(x+320, 200); c.drawPath(p); c.setFillColor(HexColor('#8c8c8c')); c.setLineWidth(.6); c.rect(x+294, 604, 26, 16, fill=1); c.setFillColor(black); goc_txt(x+332, 612, 'シール 10', 11)
    dimh(x+120, x+320, 180, '100', 12); dimh(x+260, x+320, 640, '30', 11); goc_txt(x+110, 130, k+'部 断面詳細', 15); oDT[k] = R(x-20, 120, x+420, 700); moc('ctc-'+k, oDT[k], 8)
c.showPage()
# trang shosai giống mẫu 2, chỉ đổi số trang và cột đối tượng
i, j = ma2.index("khung(3, '平面詳細図・材料表'"), ma2.index('goc_ve = goc_txt'); exec(ma2[i:j].replace('khung(3,', 'khung(6,').replace('Trang 3:', 'Trang 6:').replace('P1〜P4', 'P1〜P3'))
goc_ve = goc_txt; exec(open(D_ + '/ve_ket_qua.py', encoding='utf-8').read()); c.bookmarkPage('ket-qua'); c.addOutlineEntry('Bản vẽ kết quả', 'ket-qua', 0)
al = ['P1', 'P2', 'P3']; DUNG = {'P1': 'AB', 'P2': 'A', 'P3': 'B'}
for i, t in enumerate(al):
    D = lambda n: ['DC-%d%d' % ('AB'.index(k)+1, n) for k in DUNG[t]]; sl = len(AIBAN[t]); so = lambda n: [z + '.%d' % n for z in D(2)]
    ketQuaTam(7+i, t, dict(rong=('990', ['DC-02', 'DC-31']), cao=('2700', D(2), so(2)), gap=('30', ['DC-31']), khe=('100', D(2), so(1)), vl=('A5052 t3.0', ['DC-32']), bm=('フッ素焼付 2C2B', ['DC-33']), st=({'P1': 'A断面 S1／B断面 S1、S2', 'P2': 'S1', 'P3': 'S1、S2'}[t], D(3)), sl=('%d 枚' % sl, ['DC-0%d' % (4+i)]), so_cho=sl, nghi=set(), **({'ghi': '※ 3F 左端の1枚は断面の指示なし（要確認）'} if t == 'P1' else {})), 'mat-bang')
ketQuaSt(10, 'S1', HINH['L'], 'L-50×50×6 リブ付', 'A・B断面の範囲', ['DC-34'], ['DC-13', 'DC-23'], 'mat-bang'); ketQuaSt(11, 'S2', HINH['PL'], 'PL-6 ブラケット', 'B断面の範囲', ['DC-35'], ['DC-23'], 'mat-bang')
c.save()
DC, NG, NOI, KL, HD = [], [], [], [], []
def dc(i, ten, *ng, mc=None):
    DC.append(dict(id=i, ten=ten, trang_thai='co', **({'mat_cat': mc} if mc else {})))
    for tr, o, d in ng: NG.append(dict(dan_chung=i, trang=tr, o=R(*o), doc=d))
def noi(i, muc, *ds): NOI.extend(dict(doi_tuong=d, dan_chung=i, muc=muc) for d in ds)
for i, t in enumerate(al): dc('DC-0%d' % (4+i), 'Aiban %s' % t, *[(a['trang'], a['o'], '%s có aiban %s' % (TANG[a['trang']-1][0], t)) for a in AIBAN[t]]); noi('DC-0%d' % (4+i), 1, t)
dc('DC-02', 'Bề rộng tấm', *RONG); noi('DC-02', 4, *al)
for k, n, ds, ss in (('A', 1, ['P1', 'P2'], ['S1']), ('B', 2, ['P1', 'P3'], ['S1', 'S2'])):
    dc('DC-%d1' % n, 'Mặt cắt '+k, (4, oMC[k], 'Hình mặt cắt '+k), mc=k); noi('DC-%d1' % n, 2, *ds)
    dc('DC-%d2' % n, 'Kích thước mặt cắt '+k, (4, oKT[k][0], 'Tấm cách tường 100 mm'), (4, oKT[k][1], 'Cao 2700'), mc=k); noi('DC-%d2' % n, 4, *ds)
    dc('DC-%d3' % n, 'Cụm cố định mặt cắt '+k, (4, oCD[k], 'Bắt vào tường bê tông bằng '+' và '.join(ss)), mc=k); noi('DC-%d3' % n, 5, *ds); noi('DC-%d3' % n, 6, *ds); noi('DC-%d3' % n, 'S1', *ss)
    dc('DC-%d4' % n, 'Mép tấm mặt cắt '+k, (4, oTX[k], 'Mép trên bơm keo 10 mm'), mc=k); noi('DC-%d4' % n, 8, *ds)
    dc('DC-%d5' % n, 'Chi tiết mặt cắt '+k, (5, oDT[k], '断面詳細 của cắt '+k), mc=k); noi('DC-%d5' % n, 3, *ds)
dc('DC-31', 'Chi tiết 1, khe nối tấm', (6, oCT, 'Khe 10, keo và xốp chèn')); noi('DC-31', 3, *al); noi('DC-31', 7, *al)
dc('DC-32', 'Vật liệu M1', (6, oM, 'Nhôm A5052 dày 3.0')); noi('DC-32', 9, *al)
dc('DC-33', 'Xử lý bề mặt F1', (6, oF, 'Sơn sấy flo 2C2B')); noi('DC-33', 10, *al)
dc('DC-34', 'Quy cách S1', (6, oS1, 'L-50×50×6, có gân')); noi('DC-34', 'S2', 'S1'); dc('DC-35', 'Quy cách S2', (6, oS2, 'Bát đỡ tôn dày 6')); noi('DC-35', 'S2', 'S2')
for t in al:
    D = lambda n: ['DC-%d%d' % ('AB'.index(k)+1, n) for k in DUNG[t]]
    KL += [dict(doi_tuong=t, noi_dung='Tấm rộng 990 mm (1000 trừ khe 10).', dua_tren=['DC-02', 'DC-31']), dict(doi_tuong=t, noi_dung='Cao 2700, cách tường 100 mm' + (' ở 5 chỗ đã có mặt cắt.' if t == 'P1' else ' ở mọi chỗ.'), dua_tren=D(2))]
    HD.append(dict(doi_tuong=t, loai='hoi' if t == 'P1' else 've', noi_dung='Hỏi chủ đầu tư: tấm P1 đầu tiên ở 3F dùng mặt cắt nào?' if t == 'P1' else 'Vẽ tấm %s theo kết luận trên.' % t))
for s, t, d in (('S1', 'thép góc L-50×50×6 có gân', ['DC-34', 'DC-13', 'DC-23']), ('S2', 'bát đỡ tôn dày 6', ['DC-35', 'DC-23'])): KL.append(dict(doi_tuong=s, noi_dung='Hình dạng: %s.' % t, dua_tren=d)); HD.append(dict(doi_tuong=s, loai='kiem', noi_dung='Kiểm số lượng và bước đặt %s ở từng vùng chứa.' % s))
doiS = {'S1': 'S-1', 'S2': 'S-4'}
kho = dict(dinh_dang='nghiapdf-kho', phien_ban=1, cong_trinh=dict(ten='見本ビル 3', ghi_chu='Dữ liệu giả để thử', lap_luc='2026-12-24'),
 bo_cuc=dict(cua_so=[dict(vai='ket_qua', ten='Kết quả', trang=list(range(7, 12))), dict(vai='mat_bang', ten='Mặt bằng', trang=[1, 2, 3]), dict(vai='mat_cat', ten='Mặt cắt', trang=[4, 5]), dict(vai='chi_tiet', ten='Shosai', trang=[6])], mui_ten=[dict(tu='ket_qua', den='mat_cat'), dict(tu='ket_qua', den='mat_bang'), dict(tu='mat_cat', den='mat_bang', hai_chieu=True), dict(tu='mat_bang', den='chi_tiet')]),
 trang=[dict(so=i+1, ten=t, loai=l, rong=W, cao=H) for i, (t, l) in enumerate([('Mặt bằng 1F', 'mat_bang'), ('Mặt bằng 2F', 'mat_bang'), ('Mặt bằng 3F', 'mat_bang'), ('Mặt cắt A, B', 'mat_cat'), ('Chi tiết mặt cắt (断面詳細)', 'mat_cat'), ('Shosai, vật liệu', 'chi_tiet')])] + TRANG_KQ, ket_qua=KQ, chi_tieu=CT,
 tuyen=[dict(id='T%d' % n, ten='Mặt ngoài ' + TANG[n-1][0], trang=n, dai=L, diem=[dict(s=0, x=X0, y=Y0), dict(s=L, x=round(X0+L*MM, 2), y=Y0)], be_ngoai=14, be_trong=44) for n in (1, 2, 3)],
 mat_cat=[dict(id=k, ten='Mặt cắt '+k, trang=4, o=oMC[k], ky_hieu=KH[k], chi_tiet=[dict(ten='Chi tiết cắt '+k, trang=5, o=oDT[k])]) for k in 'AB'], vung=VUNG,
 doi_tuong=[dict(id=t, loai='tam', aiban=AIBAN[t]) for t in al] + [dict(id=s, loai='shitaji', ten='', aiban=[dict(trang=4, o=o, mat_cat=k) for k, o in oS[doiS[s]]]) for s in ('S1', 'S2')],
 vi_tri=VT + [dict(doi_tuong=s, kieu='vung_chua', vung=v['id']) for s in ('S1', 'S2') for v in VUNG if s == 'S1' or v['mat_cat'] == 'B'],
 dan_chung=DC, nguon=NG, noi=NOI, ket_luan=KL, hanh_dong=HD)
from giai_thich import giai_thich; giai_thich(kho)
json.dump(kho, open(OUT + '/kho_tho.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
