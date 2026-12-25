#!/usr/bin/env bash
# Dựng lại ba tệp PDF mẫu và tệp HTML chạy ngoại tuyến. Chạy từ đâu cũng được.
set -euo pipefail
cd "$(dirname "$0")"; O=../out
for i in 1 2 3; do
  d=$O/$i; mkdir -p "$d"; so=$i; [ "$i" = 1 ] && so=""
  python3 "tao_pdf$so.py" "$d"                                  # vẽ trang và ghi kho thô
  python3 gan_link.py "$d/nen.pdf" "$d/nen_link.pdf"            # link mở NghiaPDF trên web
  node ghi_van.mjs "$d/nen_link.pdf" "$d/kho_tho.json" "$d/kho.json"   # dấu vân từng trang
  python3 nhung.py "$d/nen_link.pdf" "$d/kho.json" "../web/mau/nghiapdf-mau-$i.pdf"   # nhúng kho vào PDF
done
node dong_goi.mjs
echo "Xong: web/mau/ và tai-ve/"
