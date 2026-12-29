// Dựng tệp thử link: node kiem-thu/dung_link.mjs → out/link/thu-link.pdf, out/link/xoay-link.pdf
import fs from 'fs'; import { fileURLToPath } from 'url'; import { execFileSync } from 'child_process'; import { vanTrang, CAU_TRUC } from '../web/app.js';
const G = fileURLToPath(new URL('..', import.meta.url)), PY = process.env.PYTHON || 'python3'; export const RA = G + 'out/link/';
const lib = await import('../web/pdfjs/pdf.min.mjs'); lib.GlobalWorkerOptions.workerSrc = new URL('../web/pdfjs/pdf.worker.min.mjs', import.meta.url).href;
execFileSync(PY, [G + 'kiem-thu/tao_link.py', RA]); const doc = await lib.getDocument({ data: new Uint8Array(fs.readFileSync(RA + 'nen.pdf')), verbosity: 0 }).promise, k = JSON.parse(fs.readFileSync(RA + 'kho_tho.json'));
for (const t of k.trang) t.van = await vanTrang(await doc.getPage(t.so)); k.cau_truc = CAU_TRUC; fs.writeFileSync(RA + 'kho.json', JSON.stringify(k)); execFileSync(PY, [G + 'tao-mau/nhung.py', RA + 'nen.pdf', RA + 'kho.json', RA + 'thu-link.pdf']); await doc.loadingTask.destroy();
// Cùng các trang đó với kho sửa khác đi, để thử tệp làm sai.
export function bienThe(ten, sua) { const q = structuredClone(k); sua(q); fs.writeFileSync(RA + ten + '.json', JSON.stringify(q)); execFileSync(PY, [G + 'tao-mau/nhung.py', RA + 'nen.pdf', RA + ten + '.json', RA + ten + '.pdf']); return ten + '.pdf'; }
