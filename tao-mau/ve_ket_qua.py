# Bản vẽ kết quả (KQ): mỗi tấm hoặc shitaji một trang. Mỗi con số là một "chỉ tiêu" có ô riêng, nối về dẫn chứng.
KQ, CT, TRANG_KQ = [], [], []
RD = HexColor('#c8261c')
def _so(x, y, s, nghi, size=18, anchor='c'):
    s = s if s else '？'; w = pdfmetrics.stringWidth(s, 'J', size); goc_ve(x, y, s, size, anchor=anchor, col=RD if nghi else black)
    x0 = x-w/2 if anchor == 'c' else x; return [round(v, 1) for v in (x0-7, y-7, x0+w+7, y+size+2)]
def ketQuaTam(no, ten, d, dich):
    """d: rong, cao, gap, khe, vl, bm, st = (chữ, [dẫn chứng]); nghi = tập tên chỉ tiêu chưa chắc"""
    ng = d['nghi']; khung(no, '製作図 '+ten, 'S=1/20'); goc_ve(40, H-52, '結果：'+ten+' 製作図', 18); o = {}
    c.setStrokeColor(RD if ng else HexColor('#146b3a')); c.setLineWidth(1.6); c.roundRect(300, H-60, 150, 28, 6); goc_ve(375, H-52, '未確定あり' if ng else '確定', 14, anchor='c', col=RD if ng else HexColor('#146b3a')); c.setStrokeColor(black)
    b = [W-200, H-60, W-40, H-42]; goc_ve(b[0]+4, b[1]+5, '← 平面図へ戻る（K-01）', 9, col=BLUE); link(b, dich); moc('kq-'+ten, [60, 120, 800, 660], 0); c.addOutlineEntry('Kết quả '+ten, 'kq-'+ten, 1)
    # mặt chính 1/20
    x, y, w, h = 150, 170, 140, 383; c.setLineWidth(2)
    if 'cao' in ng: c.setDash([7, 5])
    c.setFillColor(HexColor('#eef3f8')); c.rect(x, y, w, h, fill=1); c.setDash(); goc_ve(x+w/2, y+h/2, ten, 24, anchor='c')
    dimh(x, x+w, y-26, '', 8); o['rong'] = _so(x+w/2, y-22, d['rong'][0], 'rong' in ng)
    dimv(y, y+h, x-30, '', 8); o['cao'] = _so(x-66, y+h/2-8, d['cao'][0], 'cao' in ng)
    # mặt cắt ngang tấm, mép gập
    x, y = 400, 575; c.setLineWidth(3); p = c.beginPath(); p.moveTo(x, y+34); p.lineTo(x, y); p.lineTo(x+280, y); p.lineTo(x+280, y+34)
    if 'gap' in ng: c.setDash([7, 5])
    c.drawPath(p); c.setDash(); dimv(y, y+34, x+302, '', 8, 5); o['gap'] = _so(x+338, y+10, d['gap'][0], 'gap' in ng)
    goc_ve(x+140, y+22, '折返し', 11, anchor='c', col=GREY)
    # khoảng cách tới nền
    y = 455; c.setFillColor(HexColor('#dcdcdc')); c.setLineWidth(1); c.rect(x, y+50, 280, 16, fill=1); c.setLineWidth(3); c.line(x, y, x+280, y); dimv(y, y+50, x+302, '', 8, 5)
    o['khe'] = _so(x+318, y+17, d['khe'][0], 'khe' in ng, 18 if len(d['khe'][0]) < 9 else 13, 'l'); goc_ve(x+140, y+20, '下地面からの離れ', 11, anchor='c', col=GREY)
    # bảng
    y = 400
    for key, nhan in (('vl', '材料'), ('bm', '表面処理'), ('st', '下地')) + ((('sl', '数量'),) if 'sl' in d else ()):
        rect(x, y-40, 90, 40); rect(x+90, y-40, 290, 40); goc_ve(x+10, y-26, nhan, 14); o[key] = _so(x+102, y-27, d[key][0], key in ng, 16, 'l'); y -= 40
    if 'ghi' in d: goc_ve(x, y-26, d['ghi'], 12, col=RD)
    TEN = dict(rong='Bề rộng', cao='Chiều cao', gap='Mép gập', khe='Cách nền', vl='Vật liệu', bm='Xử lý bề mặt', st='Shitaji', sl='Số lượng')
    for key, v in o.items(): CT.append(dict(id='%s-%s' % (ten, key), doi_tuong=ten, ten=TEN[key], gia_tri=d[key][0] or 'chưa biết', trang=no, o=v, dua_tren=d[key][1], **({'chi_vao': d[key][2]} if len(d[key]) > 2 else {}), **({'so_cho': d['so_cho']} if key == 'sl' else {})))
    KQ.append(dict(doi_tuong=ten, trang=no, o=[60, 120, 800, 660], mat_chinh=[150, 170, 290, 553])); TRANG_KQ.append(dict(so=no, ten='Kết quả '+ten, loai='ket_qua', rong=W, cao=H)); c.showPage()
def ketQuaSt(no, ten, hinh, quy, vung, dcq, dcv, dich):
    khung(no, '下地 '+ten, 'S=1/2'); goc_ve(40, H-52, '結果：下地 '+ten, 18); b = [W-200, H-60, W-40, H-42]; goc_ve(b[0]+4, b[1]+5, '← 平面図へ戻る（K-01）', 9, col=BLUE); link(b, dich); moc('kq-'+ten, [60, 120, 800, 660], 0); c.addOutlineEntry('Kết quả '+ten, 'kq-'+ten, 1)
    c.saveState(); c.translate(180, 330); c.scale(3, 3)
    c.setFillColor(HexColor('#c9c9c9')); c.setLineWidth(.6); p = c.beginPath()
    for i, (a, z) in enumerate(hinh): (p.lineTo if i else p.moveTo)(a, z)
    p.close(); c.drawPath(p, fill=1); c.restoreState(); goc_ve(260, 250, ten, 24, anchor='c')
    x, y = 420, 480; o = {}
    for key, nhan, s in (('quy', '部材', quy), ('vung', '使用範囲', vung)): rect(x, y-44, 90, 44); rect(x+90, y-44, 280, 44); goc_ve(x+10, y-28, nhan, 14); o[key] = _so(x+102, y-29, s, False, 15, 'l'); y -= 44
    goc_ve(x, y-26, '※ 正確な位置は図面では特定できない', 12, col=RD)
    CT.append(dict(id=ten+'-quy', doi_tuong=ten, ten='Quy cách', gia_tri=quy, trang=no, o=o['quy'], dua_tren=dcq)); CT.append(dict(id=ten+'-vung', doi_tuong=ten, ten='Vùng dùng', gia_tri=vung, trang=no, o=o['vung'], dua_tren=dcv))
    KQ.append(dict(doi_tuong=ten, trang=no, o=[60, 120, 800, 660])); TRANG_KQ.append(dict(so=no, ten='Kết quả '+ten, loai='ket_qua', rong=W, cao=H)); c.showPage()
HINH = {'L': [(0, 0), (0, 50), (6, 50), (6, 6), (50, 6), (50, 0)], 'C': [(0, 0), (30, 0), (30, 3), (3, 3), (3, 57), (30, 57), (30, 60), (0, 60)], 'Z': [(0, 0), (4, 0), (4, 36), (40, 36), (40, 60), (36, 60), (36, 40), (0, 40)], 'PL': [(0, 0), (6, 0), (6, 22), (54, 22), (54, 28), (6, 28), (6, 50), (0, 50)]}
