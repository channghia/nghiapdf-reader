# Dữ liệu mẫu: kết luận phải giải thích được mọi dữ kiện của đối tượng. Dữ kiện nào chưa có con số hay kết luận nào dựa vào thì viết thêm một kết luận cho nó.
# chua: {(đối tượng, dẫn chứng)} cố ý để lại, để thấy trang web báo "chưa giải thích".
def giai_thich(kho, chua=()):
    dc = {d['id']: d for d in kho['dan_chung']}
    for o in kho['doi_tuong']:
        i = o['id']; dung = {d.split('.')[0] for q in kho['chi_tieu']+kho['ket_luan'] if q['doi_tuong'] == i for d in (q.get('chi_vao') or [])+q['dua_tren']}
        con = [n for n in kho['noi'] if n['doi_tuong'] == i and n['dan_chung'] not in dung and dc[n['dan_chung']]['trang_thai'] != 'thieu' and (i, n['dan_chung']) not in chua]
        ds = list(dict.fromkeys(n['dan_chung'] for n in con))
        if not ds: continue
        cat = sorted({dc[d]['mat_cat'] for d in ds if dc[d].get('mat_cat')}); khac = [dc[d]['ten'][0].lower()+dc[d]['ten'][1:] for d in ds if not dc[d].get('mat_cat') and not any(n['dan_chung'] == d and n['muc'] == 1 for n in con)]
        y = (['Đặt theo aiban trên mặt bằng'] if any(n['muc'] == 1 for n in con) else []) + ([('hình dáng theo mặt cắt ' if o['loai'] == 'shitaji' else 'hình dáng và mép theo mặt cắt ')+' và '.join(cat) if i != 'P-08' else 'hình dáng và mép chưa chắc theo mặt cắt C hay D'] if cat else []) + (['có tính tới '+', '.join(khac)] if khac else [])
        s = ', '.join(y); kho['ket_luan'].append(dict(doi_tuong=i, noi_dung=s[0].upper()+s[1:]+'.', dua_tren=ds))
