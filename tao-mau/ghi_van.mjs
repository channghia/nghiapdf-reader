// Tính dấu vân của từng trang, ghi nguồn cấu trúc và bản dịch tiếng Anh vào kho: node ghi_van.mjs tệp.pdf kho_tho.json kho.json
import fs from 'fs'; import { vanTrang, CAU_TRUC } from '../web/app.js'; import { bangDich } from './dich_en.mjs';
const lib = await import('../web/pdfjs/pdf.min.mjs'), [, , pdf, tho, ra] = process.argv;
lib.GlobalWorkerOptions.workerSrc = new URL('../web/pdfjs/pdf.worker.min.mjs', import.meta.url).href;
const doc = await lib.getDocument({ data: new Uint8Array(fs.readFileSync(pdf)), verbosity: 0 }).promise, k = JSON.parse(fs.readFileSync(tho));
for (const t of k.trang) t.van = await vanTrang(await doc.getPage(t.so));
k.cau_truc = CAU_TRUC; k.dich = { en: bangDich(k) }; fs.writeFileSync(ra, JSON.stringify(k)); process.exit(0);
