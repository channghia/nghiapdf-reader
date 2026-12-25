# Thành phần của người khác / Third-party notices

Giấy phép Apache-2.0 ở tệp `LICENSE`, cùng tệp `NOTICE`, chỉ áp dụng cho phần mã và tài liệu của NghiaPDF. Các phần dưới đây giữ giấy phép riêng của chúng.

The Apache-2.0 licence in `LICENSE`, together with `NOTICE`, covers NghiaPDF's own code and documents only. The parts below keep their own licences.

| Thành phần / Component | Ở đâu / Where | Giấy phép / Licence |
|---|---|---|
| PDF.js 6.5.438 (`pdfjs-dist`, legacy build), Copyright 2024 Mozilla Foundation. Không sửa đổi / unmodified | `web/pdfjs/`, và nhúng trong / and embedded in `tai-ve/NghiaPDF-doc-hieu-ban-mau.html` | Apache-2.0: `giay-phep/pdfjs-Apache-2.0.txt` |
| core-js 3.51.0, Denis Pushkarev, CoreJS Company. Nằm sẵn trong bản dựng PDF.js / bundled inside the PDF.js build | như trên / same files | MIT: `giay-phep/core-js-MIT.txt` |
| IPA Gothic, Information-technology Promotion Agency, Japan. Chỉ phần chữ đã dùng, nhúng để hiện chữ / subset embedded for display only | `web/mau/*.pdf` | IPA Font License v1.0: `giay-phep/IPA-Font-License-1.0.txt` |
| DejaVu Sans, trên nền Bitstream Vera / based on Bitstream Vera. Chỉ phần chữ đã dùng / subset embedded | `web/mau/*.pdf` | Bitstream Vera: `giay-phep/DejaVu-Fonts.txt` |

Các thư viện chỉ dùng khi dựng lại tệp mẫu hoặc chạy phép thử, không kèm trong bộ mã này / Tools used only to rebuild samples or run tests, not included here: reportlab, pypdf, pypdfium2, @napi-rs/canvas.
