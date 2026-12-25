// Vẽ hình minh hoạ cho README: bốn ô do chính mã của trang web vẽ, ghép lại thành một ảnh. Không phải ảnh chụp trình duyệt.
//   node kiem-thu/anh.mjs
import fs from 'fs'; import { fileURLToPath } from 'url'; import { dung, $, nghi, createCanvas } from './dom.mjs'; globalThis.devicePixelRatio = 2;
const G = fileURLToPath(new URL('..', import.meta.url)), W = 700, H = 470, L = '../web/pdfjs/', RA = G + 'tai-lieu/anh/'; dung(fs.readFileSync(G + 'web/index.html', 'utf8'), Object.fromEntries(['kq', 'mb', 'mc', 'sh'].map(w => ['cv-' + w, [W, H]])));
const app = await import('../web/app.js'), A = await app.khoiDong({ ngonNgu: 'vi', pdfjs: L + 'pdf.min.mjs', worker: L + 'pdf.worker.min.mjs', mau: async t => new Uint8Array(fs.readFileSync(G + 'web/mau/' + t)) });
const ghep = async (ten, lam) => {
  await lam(); await nghi(900); const D = 36, K = 12, Z = 2, cv = createCanvas((2 * W + 3 * K) * Z, (2 * (H + D) + 3 * K) * Z), c = cv.getContext('2d'); c.scale(Z, Z); c.fillStyle = '#d9dee2'; c.fillRect(0, 0, cv.width, cv.height);
  ['kq', 'mc', 'mb', 'sh'].forEach((w, i) => { const x = K + (i % 2) * (W + K), y = K + (i >> 1) * (H + D + K), t = $('tieu-' + w).textContent, m = $('ten-' + w).textContent; c.fillStyle = '#fff'; c.fillRect(x, y, W, D); c.fillStyle = '#111820'; c.font = '700 17px "Liberation Sans"'; c.textBaseline = 'middle'; c.fillText(t, x + 10, y + D / 2); const r = c.measureText(t).width; c.font = '600 15px "Liberation Sans"'; if ($('ten-' + w).classList.contains('chu-do')) c.fillStyle = '#b81f16'; c.fillText(m, x + 22 + r, y + D / 2); c.fillStyle = '#b9c1c8'; c.fillRect(x, y + D, W, H); c.drawImage($('cv-' + w), x, y + D, W, H); });
  fs.writeFileSync(RA + ten + '.png', cv.toBuffer('image/png'));
};
await ghep('bam-mot-con-so', () => A.chonCt('P-06-khe')); await ghep('mau-thuan', () => A.chon('tam:P-08', '')); process.exit(0);
