# NghiaPDF đọc hiểu (bản mẫu)

[English](README.en.md)

Một tệp PDF mang sẵn dẫn chứng bên trong, và một trang web để kiểm từng con số trong tệp đó chỉ bằng một cú bấm.

![Bấm khoảng cách của tấm P-06, chỗ chứng minh nó sáng lên trên mặt cắt và mặt bằng](tai-lieu/anh/bam-mot-con-so.png)

*Bấm "左120／右100" ở ô Kết quả thì mặt cắt B và điểm đổi mặt cắt trên mặt bằng sáng lên. Hình do chính mã của trang web vẽ ra rồi ghép lại, không phải ảnh chụp trình duyệt. Công trình trong hình là giả.*

## Vấn đề

AI làm ra bản vẽ và tài liệu nhanh hơn người kịp kiểm. Muốn tin một con số, người kiểm phải lật giữa mặt bằng, mặt cắt và chi tiết để tìm chỗ nó được viết ra. Tài liệu càng dày thì càng nhiều công lật, và càng dễ tin bừa.

## Cách làm

**Dẫn chứng → Kết luận → Quyết định.**

- **Dẫn chứng:** chỗ cụ thể trên trang, đọc được gì ở đó.
- **Kết luận:** lời giải tốt nhất giải thích được tất cả dữ kiện đã nêu.
- **Quyết định:** áp dụng lời giải đó để xử lý công việc.

Các mối nối này được ghi trong một **kho dẫn chứng** (một tệp JSON) nhúng ngay trong tệp PDF. App đọc PDF nào cũng mở được tệp như bình thường. Mở bằng trang web này thì có thêm:

- **Bốn ô liên kết:** Kết quả, Mặt bằng, Mặt cắt, Shosai (詳細, bản vẽ chi tiết). Chọn một tấm hay bấm một con số thì cả bốn ô cùng tới đúng chỗ. Đang xem một tấm mà bấm trúng tấm khác ở ô dẫn chứng thì ô Kết quả đứng yên, muốn sang thì bấm nút "Mở tấm này".
- **Lăn chuột ở ô Kết quả:** đi lần lượt từng đối tượng theo Danh mục. Một trang có nhiều kết quả thì trang đứng yên, chỉ đổi đối tượng; một kết quả dài nhiều trang thì hết các trang của nó mới sang. Tệp không theo một trong hai kiểu này thì trang web báo rõ trang nào.
- **Link có sẵn trong PDF:** bấm link nội bộ (mục lục, chữ "tr.19") thì trang đích mở ở đúng ô của nó, có nút "Quay lại". Tấm đang chọn không đổi. Link ra web chưa mở được từ trang này.
- **Tự báo chỗ yếu:** sót (chưa có mặt cắt), mâu thuẫn (một chỗ có hai mặt cắt), thừa (mặt cắt không gắn với đâu), và dữ kiện chưa kết luận nào giải thích. Mã tính ra từ kho, không phải AI đoán.
- **Báo khi bản vẽ đã đổi:** kho ghi dấu vân của từng trang, trang đổi chữ thì có cảnh báo.
- **Xuất bản sạch:** tạo tệp PDF không còn kho để gửi đi.

![Tấm P-08 bị hai mặt cắt C và D nói khác nhau, nên các con số phụ thuộc viền đỏ](tai-lieu/anh/mau-thuan.png)

Định dạng kho: [tai-lieu/DINH-DANG-KHO.md](tai-lieu/DINH-DANG-KHO.md)

## Chạy thử

**Video hướng dẫn dùng:** [xem 2 phút rưỡi, phụ đề Việt và Anh](https://channghia.github.io/nghiapdf-reader/tai-lieu/video/huong-dan-dung.mp4)

**Trên web:** mở https://channghia.github.io/nghiapdf-reader/web/

**Không cần mạng:** tải [tai-ve/NghiaPDF-doc-hieu-ban-mau.html](tai-ve/NghiaPDF-doc-hieu-ban-mau.html) về máy rồi mở bằng trình duyệt. Tệp này đã có đủ ba bản vẽ mẫu, không cần cài gì và không cần mạng.

**Chạy từ mã nguồn:** cần Python 3, không cần cài thư viện.

```bash
python3 -m http.server -d web 8000
```

Rồi mở http://localhost:8000. Bấm "Mở tệp PDF" hoặc thả tệp vào trang để mở tệp khác.

Nút **VI / EN** ở góc trên đổi ngôn ngữ của trang. Muốn gửi link mở sẵn tiếng Anh thì thêm `?lang=en` vào địa chỉ.

Tệp PDF được đọc ngay trên máy bạn. Trang web không gửi tệp đi đâu.

## Link mở thẳng từ tệp PDF

Trang đầu của tệp PDF có link "Mở bằng NghiaPDF trên web", bấm được trong mọi app đọc PDF.

Ba tệp mẫu trỏ tới https://channghia.github.io/nghiapdf-reader/web/. Bạn đặt trang web ở nơi khác thì sửa một dòng `dia_chi_trang` trong [cau-hinh.json](cau-hinh.json) rồi dựng lại (mục dưới).

Trang web này chỉ gồm tệp tĩnh, nên chạy được trên GitHub Pages: vào Settings → Pages, chọn "Deploy from a branch", nhánh `main`, thư mục `/ (root)`.

- **Tệp nằm trên máy:** link chỉ mở được trang web, người đọc phải thả tệp vào. Trình duyệt không cho trang web tự đọc tệp trên máy.
- **Tệp để trên mạng:** link mở thẳng được tệp, theo dạng `.../web/?tep=ĐỊA-CHỈ-TỆP`. Tạo link này bằng `python3 tao-mau/gan_link.py vào.pdf ra.pdf --tep https://...`, trước bước nhúng kho (thứ tự các bước ở `tao-mau/lam.sh`). Ai có link cũng xem được tệp, nên đừng để bản vẽ mật lên đó.

Khi mở theo `?tep=`:

- Tệp nằm cùng trang web thì mở luôn. Tệp ở nơi khác thì trang ghi rõ tên nơi đó và chỉ tải sau khi người đọc bấm đồng ý.
- Chỉ nhận địa chỉ https, tối đa 200 MB, không gửi kèm cookie hay thông tin đăng nhập.
- Nơi để tệp phải cho phép trang web khác đọc (CORS). Nơi nào không cho thì trang báo và người đọc thả tệp vào như thường.

## Dùng lại và ghi nguồn

Bạn được dùng, sửa và chia sẻ lại, kể cả trong công việc có thu tiền, với hai điều:

- **Phát hành lại mã nguồn hoặc tài liệu này:** giữ `LICENSE` và [NOTICE](NOTICE), và nói rõ tệp nào bạn đã sửa. Giấy phép bắt buộc điều này.
- **Báo cáo làm theo cấu trúc này:** ghi trên trang đầu câu `Cấu trúc NghiaPDF, tác giả Chân Nghĩa`. Đây là quy ước của định dạng. Công cụ trong bộ này tự ghi câu đó lên trang đầu, vào từ khoá của tệp và vào kho. Trang web báo khi tệp thiếu nguồn.

Hãy dùng đúng [định dạng kho](tai-lieu/DINH-DANG-KHO.md) thay vì đặt lại tên trường. Nhờ vậy báo cáo của ai cũng mở được bằng cùng một trang và đọc theo cùng một cách.

**Tìm báo cáo theo cấu trúc này:** tìm nguyên cụm `"Cấu trúc NghiaPDF"`, trên mạng hoặc trong thư mục trên máy.

## Dựng lại và chạy thử nghiệm

Cần Node 22 trở lên, Python 3, phông IPA Gothic và DejaVu Sans. Phông để chỗ khác thì đặt biến `PHONG_J`, `PHONG_V` trỏ tới tệp .ttf.

```bash
npm install
python3 -m pip install -r requirements.txt
npm run dung    # dựng ba tệp PDF mẫu và tệp HTML ngoại tuyến
npm test        # khoảng một phút
```

| Thư mục | Có gì |
|---|---|
| `web/` | trang web: `index.html`, `app.js`, PDF.js, ba tệp mẫu |
| `tao-mau/` | mã tạo tệp mẫu, gắn link, nhúng kho |
| `kiem-thu/` | phép thử |
| `tai-ve/` | bản một tệp, chạy ngoại tuyến |
| `tai-lieu/` | định dạng kho, hình minh hoạ |

## Giới hạn hiện nay

- **Mới thử trên bản vẽ mẫu.** Cả ba công trình là giả, do mã vẽ ra. Chưa thử trên bản vẽ thật.
- **Kho phải có người hoặc AI ghi sẵn.** Trang web chỉ hiện và kiểm các mối nối, chưa tự đọc bản vẽ để tạo kho. Dẫn chứng ghi sai thì trang không biết.
- **Phép thử chạy bằng trình duyệt giả trong Node.** Chưa có phép thử tự động trên Chrome hay Safari thật.
- **Dấu vân chỉ bắt được chữ, cỡ trang và thứ tự trang.** Nét vẽ đổi mà chữ giữ nguyên thì không báo.
- **Một số PDF có thể hiện thiếu:** ảnh quét nén kiểu JBIG2 hoặc JPEG 2000, và phông chữ không nhúng trong tệp, vì bộ này chưa kèm các phần đó của PDF.js.
- **Chữ do tệp mang theo chỉ có tiếng Anh khi tệp kèm bản dịch.** Ba tệp mẫu đã có. Tệp không kèm thì tên, dẫn chứng, kết luận hiện bằng ngôn ngữ gốc. Hình vẽ trên trang PDF không đổi.

## Nguồn gốc ý tưởng

Khi phải lật giữa mặt bằng, mặt cắt và chi tiết để kiểm bản vẽ, Chân Nghĩa tự đi tới cách làm này: xem cùng lúc nhiều trang có quan hệ logic với nhau. Sau đó tác giả mới biết hướng này đã được nghiên cứu, với tên "đa khung nhìn liên kết" (coordinated multiple views).

- **Đã có trước:** nhiều khung nhìn liên kết (North và Shneiderman, 2000), và nhúng dữ liệu vào PDF (hóa đơn Factur-X / ZUGFeRD).
- **Phần của tác giả:** nối dẫn chứng, kết luận, quyết định thành một kho trong tệp PDF; chọn khung bắt đầu theo đối tượng, tấm từ mặt bằng, shitaji từ mặt cắt; quy tắc báo sót, mâu thuẫn và thừa.
- **Chưa làm:** chưa đo xem cách này giúp kiểm nhanh hơn hay ít sai hơn bao nhiêu.

Mã do công cụ AI viết theo chỉ dẫn của tác giả.

- C. North, B. Shneiderman (2000), [Snap-together visualization: can users construct and operate coordinated visualizations?](https://www.cs.umd.edu/users/ben/papers/North2000Snapa.pdf), International Journal of Human-Computer Studies 53, 715–739.
- M. Q. Wang Baldonado, A. Woodruff, A. Kuchinsky (2000), [Guidelines for Using Multiple Views in Information Visualization](https://courses.ischool.berkeley.edu/i247/f05/readings/Baldonado_MultipleViews_AVI00.pdf), AVI 2000.
- Nhúng dữ liệu có cấu trúc vào PDF cũng đã có người làm, ví dụ hoá đơn điện tử [Factur-X / ZUGFeRD](https://fnfe-mpe.org/factur-x/factur-x_en/): PDF cho người đọc, XML cho máy.

## Giấy phép

Phần của NghiaPDF: [Apache-2.0](LICENSE), kèm [NOTICE](NOTICE). Phần của người khác, gồm PDF.js của Mozilla (Apache-2.0) và các phông chữ, giữ giấy phép riêng: [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
