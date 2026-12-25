# Tìm hai phông dùng để vẽ bản mẫu: J có chữ Nhật (IPA Gothic), V có dấu tiếng Việt (DejaVu Sans).
# Máy để phông ở chỗ khác thì đặt biến môi trường PHONG_J, PHONG_V trỏ tới tệp .ttf.
import os, sys
def tim(bien, ten, *cho):
    for f in [os.environ.get(bien), *cho]:
        if f and os.path.exists(os.path.expanduser(f)): return os.path.expanduser(f)
    sys.exit('Chưa thấy phông %s. Hãy cài phông đó, hoặc đặt %s=đường/dẫn/tới/tệp.ttf' % (ten, bien))
J = tim('PHONG_J', 'IPA Gothic', '/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf', '~/Library/Fonts/ipag.ttf', '/Library/Fonts/ipag.ttf', 'C:/Windows/Fonts/ipag.ttf')
V = tim('PHONG_V', 'DejaVu Sans', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '~/Library/Fonts/DejaVuSans.ttf', '/Library/Fonts/DejaVuSans.ttf', 'C:/Windows/Fonts/DejaVuSans.ttf')
