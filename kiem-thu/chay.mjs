// Chạy mọi phép thử: ba tệp mẫu và phần web chạy cùng lúc, mỗi phần một tiến trình, rồi kiểm lại các tệp PDF.
// KHONGVE=1: không chép hình ra khung giả, vì bước đó của thư viện canvas ngốn rất nhiều bộ nhớ.
import { spawn } from 'child_process'; import { fileURLToPath } from 'url'; const D = fileURLToPath(new URL('.', import.meta.url));
const chay = (ten, lenh, ds) => new Promise(r => { let ra = ''; const p = spawn(lenh, ds, { env: { ...process.env, KHONGVE: '1' } }); for (const s of [p.stdout, p.stderr]) s.on('data', b => ra += b); p.on('error', l => { console.log(ten + ': ' + l.message); r(false); }); p.on('close', ma => { console.log(`--- ${ten}: ${ma === 0 ? 'đạt' : 'CHƯA ĐẠT'}\n${ra.trim()}`); r(ma === 0); }); });
const r = await Promise.all([1, 2, 3].flatMap(i => [chay('mẫu ' + i, process.execPath, [D + 'kiem.mjs', '' + i]), chay('tiếng Anh, mẫu ' + i, process.execPath, [D + 'kiem_en.mjs', '' + i])]).concat(chay('web', process.execPath, [D + 'kiem_web.mjs']), chay('đổi tệp', process.execPath, [D + 'kiem_doi_tep.mjs'])));
r.push(await chay('tệp PDF', process.env.PYTHON || 'python3', [D + 'kiem_pdf.py'])); process.exit(r.every(Boolean) ? 0 : 1);
