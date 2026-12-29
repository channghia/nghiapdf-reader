# Định dạng kho NghiaPDF, phiên bản 1 (bản mẫu)

[English](DINH-DANG-KHO.en.md)

Một tệp PDF thường, bên trong nhúng một tệp JSON tên `nghiapdf-kho.json` (PDF EmbeddedFiles, `/AFRelationship /Data`, có ghi ở `/AF`). Không khóa. App khác thấy trang và link; một số app hiện kho như tệp đính kèm.

Toạ độ: điểm PDF (1/72 inch), gốc dưới-trái, ô `o` = [x0, y0, x1, y1]. Chiều dọc tường `tu`, `den`, `s`: mm.

| Bảng | Trường | Ý nghĩa |
|---|---|---|
| (gốc) | `dinh_dang`="nghiapdf-kho", `phien_ban`=1, `cong_trinh` | mỗi công trình một kho |
| `cau_truc` | `ten`="NghiaPDF", `tac_gia`="Chân Nghĩa" | nguồn của cấu trúc, **bắt buộc ghi**; thiếu hoặc đổi thì trang web vẫn mở nhưng báo chưa ghi nguồn |
| `trang` | `so, ten, loai, rong, cao, van` | `van`: dấu vân trang, để biết trang đã đổi |
| `tuyen` | `id, trang, dai, diem[{s,x,y}], be_ngoai, be_trong` | đường mặt ngoài tường trên mặt bằng; bên phải chiều đi là ngoài nhà |
| `mat_cat` | `id, ten, trang, o, ky_hieu[{trang,o}], chi_tiet[{ten,trang,o}]?` | hình mặt cắt và các ký hiệu cắt trên mặt bằng |
| `vung` | `id, tuyen, tu, den, mat_cat, nguon{trang,o,doc}` | một khúc tường ứng với một mặt cắt |
| `doi_tuong` | `id, loai` (tam, shitaji)`, aiban[{trang,o,mat_cat?}], o?, ten?` | |
| `vi_tri` | `doi_tuong, kieu` + (`chinh_xac`: `tuyen, tu, den`) hoặc (`vung_chua`: `vung`); tấm có thể ghi thêm `o`, `aiban` (ô trên trang) | mỗi chỗ một dòng, một aiban có bao nhiêu chỗ trên bao nhiêu trang cũng được; tấm có vị trí xác định; shitaji chỉ có vùng chứa |
| `dan_chung` | `id, ten, trang_thai` (co, thieu, mau_thuan)`, mat_cat?, ghi_chu?` | mỗi dẫn chứng ghi một lần |
| `nguon` | `dan_chung, trang, o, doc` | chỗ đọc được trên bản vẽ; mâu thuẫn thì ghi từ hai dòng |
| `noi` | `doi_tuong, dan_chung, muc` | bảng nối nhiều-nhiều; `muc` 1 đến 10 cho tấm, S1, S2 cho shitaji |
| `ket_qua` | `doi_tuong, trang, o, mat_chinh?` | trang bản vẽ kết quả của từng đối tượng, mỗi đối tượng trên mỗi trang một dòng; `o`: phần của đối tượng đó trên trang; `mat_chinh`: ô hình mặt chính của tấm, để tô phần nào theo mặt cắt nào |
| `chi_tieu` | `id, doi_tuong, ten, gia_tri, trang, o, dua_tren[dan_chung], chi_vao?, so_cho?, kiem?, ghi_chu?` | từng con số trên bản kết quả và dẫn chứng của nó; `chi_vao` chỉ đúng một chỗ, vd `DC-12.2` là dòng `nguon` thứ hai của DC-12; `so_cho`: số lượng ghi trên bản kết quả, để máy so với số chỗ đếm được; `kiem`: kết quả so con số với bản vẽ, `dung` (đúng), `lech` (lệch) hoặc `chua` (chưa kiểm); `ghi_chu`: một câu cho con số đó, vd đã so với tờ nào, lệch bao nhiêu, hiện ra khi rê chuột (tệp cũ ghi ở `x_ghi_chu` vẫn đọc được) |
| `bo_cuc` | `cua_so[{vai, ten, trang[]}], mui_ten[{tu, den, hai_chieu?}]` | tệp quyết định có mấy cửa sổ, tên gì, trang nào, `mui_ten` là quan hệ giữa các ô, chỉ để ghi, trang web không vẽ mũi tên; `vai`: ket_qua, mat_cat, mat_bang, chi_tiet |
| `ket_luan` | `doi_tuong, noi_dung, dua_tren[dan_chung]` | lời giải tốt nhất giải thích được tất cả dữ kiện đã nêu |
| `hanh_dong` | `doi_tuong, loai` (ve, kiem, hoi, ap)`, noi_dung` | quyết định: áp dụng lời giải để xử lý công việc cần làm (trên trang web hiện là "Quyết định"). Tên bảng giữ nguyên để tệp cũ vẫn mở được |
| `dich`? | `en: {câu gốc: câu tiếng Anh}` | bản dịch cho chữ ở các trường `ten`, `doc`, `ghi_chu`, `noi_dung`. Câu gốc vẫn nằm nguyên trong bảng của nó; câu nào không có trong đây thì hiện nguyên câu gốc. Khi kiểm, đối chiếu với bản vẽ, không đối chiếu với bản dịch |

## Không ghi trong kho, trang web tự tính
- Sót (khúc không có mặt cắt), mâu thuẫn (khúc có từ hai mặt cắt), thừa (mặt cắt không có vùng).
- Mục 2, 4, 5, 6, 8 của tấm tự thành thiếu khi tấm nằm ở khúc sót, tự thành mâu thuẫn khi ở khúc mâu thuẫn.
- Đối tượng ở nhiều chỗ: mỗi chỗ tự có mặt cắt riêng; chỗ nào chưa có mặt cắt thì chỉ chỗ đó chưa chắc, bản kết quả vẫn chắc nhờ các chỗ còn lại. Mọi chỗ đều thiếu thì cả tấm chưa chắc.
- Số lượng ghi trên bản kết quả khác số chỗ đếm được trên mặt bằng.
- Kết luận nào chưa chắc; mỗi dẫn chứng có bao nhiêu đối tượng dùng; vùng chứa của shitaji có khớp mặt cắt không.

- Dữ kiện chưa giải thích: dẫn chứng đã nối với đối tượng, không phải loại thiếu, mà chưa có dòng `ket_luan` hay `chi_tieu` nào dựa vào. Khi đó kết luận của đối tượng chưa đứng vững.
- Màu nền của từng con số trên bản kết quả, và số đếm từng loại ở đầu ô Kết quả:
  - **Đỏ:** `kiem` ghi `lech`, hoặc `so_cho` khác số chỗ đếm được, hoặc dẫn chứng thiếu hay mâu thuẫn. `kiem` ghi `dung` cũng không che được dẫn chứng thiếu hay mâu thuẫn.
  - **Vàng, viền nét đứt:** `kiem` ghi `chua`, hoặc ghi một giá trị lạ. Chỉ có khi kho ghi vậy: thiếu dẫn chứng là chưa chắc (đỏ), không phải chưa kiểm.
  - **Xanh:** còn lại, tức là đủ dẫn chứng. Không ghi `kiem` thì trang web không khẳng định con số đã được so với bản vẽ.
  - Con số in trên trang mà không có trong `chi_tieu` thì trang web không biết, nên không tô và không đếm. Số chưa kiểm vẫn phải ghi vào `chi_tieu` với `kiem` là `chua`.

Bố cục: 4 ô cho mọi tệp bản vẽ. Kết quả; Mặt bằng; Mặt cắt (断面 và 断面詳細, ghi ở `mat_cat.chi_tiet`); Shosai (平面詳細 và các shosai khác, vật liệu, bề mặt). Tệp không ghi `bo_cuc` thì xếp theo `trang.loai`.

## Hai kiểu trang kết quả

Người làm tệp phải đưa mọi trang kết quả về một trong hai kiểu. Một tệp dùng được cả hai, miễn là ở những trang khác nhau.

1. **Một trang nhiều kết quả:** mỗi đối tượng trên trang có một dòng `ket_qua` cùng số `trang`, `o` là phần riêng của nó. Lăn chuột thì sang đối tượng kế theo thứ tự Danh mục, trang đứng yên và phần của đối tượng đang xem được tô nhạt.
2. **Một kết quả nhiều trang:** mỗi trang của đối tượng có một dòng `ket_qua`, các trang đó không chung với đối tượng khác. Lăn chuột thì đi hết các trang của nó rồi mới sang đối tượng kế.

Mỗi đối tượng một trang thì theo cả hai kiểu. Trang web báo ở đầu trang khi tệp làm sai, nhưng vẫn cho xem và lăn qua đủ mọi trang:

- trang kết quả không có dòng `ket_qua` nào
- đối tượng có con số (`chi_tieu`) trên một trang mà thiếu dòng `ket_qua` ở trang đó
- trang trộn hai kiểu: một kết quả dài nhiều trang lại dùng chung trang với đối tượng khác

## Dấu vân trang
`bam(rộng x cao | chữ trên trang)`: chữ lấy bằng PDF.js `getTextContent`, chuẩn hoá NFKC, bỏ khoảng trắng, băm cyrb53 (hàm `vanTrang` trong app.js). Chỉ bắt được thay đổi về chữ, cỡ trang và thứ tự trang; nét vẽ đổi mà chữ giữ nguyên thì không bắt được.

## Xuất bản sạch
PDF.js `extractPages` dựng lại tệp từ các trang; đổi tên khoá `/EmbeddedFiles` rồi dựng lần nữa để dữ liệu kho rơi hẳn ra; mở lại kiểm số trang và tệp nhúng. Mọi tệp đính kèm khác cũng bị bỏ.

## Ghi nguồn

Một tệp đúng định dạng này ghi nguồn ở ba chỗ, `tao-mau/` tự làm cả ba:

1. Trên trang đầu, người đọc thấy được: `Cấu trúc NghiaPDF, tác giả Chân Nghĩa`.
2. Trong từ khoá của tệp PDF (Keywords): cùng câu đó và `nghiapdf-kho`.
3. Trong kho: bảng `cau_truc`.

Hãy dùng nguyên tên bảng, tên trường ở tài liệu này. Cần thêm trường riêng thì đặt tên bắt đầu bằng `x_`, để người khác vẫn đọc được phần chung.

## Link mở trang web

Trang đầu tệp PDF có một link thường (`/URI`) tới trang web NghiaPDF, app đọc PDF nào cũng bấm được. Địa chỉ lấy ở `cau-hinh.json`. Link phải gắn trước khi tính dấu vân, vì dòng chữ của nó thuộc về trang đầu. Link không nằm trong kho.

## Kiểm khi mở

Kho có thể do người lạ gửi, nên trang web kiểm trước khi dùng: trường số (`trang`, `o`, `tu`, `den`…) mà không phải số thì từ chối cả kho và xem tệp như PDF thường; mọi chữ trong kho được hiện như chữ, không chạy như mã.

## Dựng lại
Mã ở thư mục `tao-mau/`: `lam.sh` chạy cả chuỗi: vẽ trang và ghi kho thô, `gan_link.py` gắn link web và dòng ghi nguồn, `ghi_van.mjs` tính dấu vân, `nhung.py` nhúng kho, `dong_goi.mjs` gộp HTML. Phép thử ở `kiem-thu/`. PDF.js 6.5.438 (bản legacy). Bước tạo tệp dùng reportlab và pypdf.

## Tệp tài liệu (không phải bản vẽ): loai: 'y'

Trang web đọc được loại này, nhưng bộ mã chưa kèm tệp mẫu nào cho nó.

- `nhom[{ma, ten}]`: các phần chứa câu hỏi trong Danh mục.
- `doi_tuong[{id, loai: 'y', nhom, ten, aiban: [], o: {trang, o}}]`: mỗi đối tượng là một câu hỏi; không có `mat_bang`, vì Danh mục đã liệt kê các câu hỏi. Trang web tự xếp Kết luận một bên, hai ô dẫn chứng một bên. (`o` là tuỳ chọn, chỉ dùng khi tệp có trang tổng quan.)
- `noi[].muc` = 1..n: thứ tự dẫn chứng của câu hỏi. Trạng thái lấy từ `dan_chung.trang_thai`; `thieu` và `mau_thuan` tự thành chỗ yếu, lý do ở `ghi_chu`.
- `tuyen`, `vung`, `vi_tri`, `mat_cat` để rỗng.
