// Penolong: jalankan server preview Vite di dalam proses uji, buka lewat Edge yang sudah terpasang.
import { chromium } from 'playwright'; import { preview } from 'vite'; import { readFileSync } from 'node:fs';
// Tekan Start, lalu tunggu sampai semua barang mendarat.
export async function siap(p) {
  await p.click('#mulai'); await p.waitForFunction(() => window.porto?.mulai && !porto.sentuh.sibuk && porto.kendali.enabled && !document.querySelector('#muat'), null, { timeout: 30000 });
}
// Satu titik di layar yang benar-benar mengenai tiap benda.
export const titikBenda = p => p.evaluate(() => {
  const T = {}, W = innerWidth, H = innerHeight, d = W < 600 ? 5 : 8;
  for (let y = 4; y < H; y += d) for (let x = 4; x < W; x += d) { if (document.elementFromPoint(x, y)?.id !== 'kanvas') continue; const n = porto.sentuh.cari(x, y, 0); if (n) (T[n] ??= []).push([x, y]); }
  return Object.fromEntries(Object.entries(T).map(([n, a]) => { const c = a.reduce((s, q) => [s[0] + q[0] / a.length, s[1] + q[1] / a.length], [0, 0]); return [n, a.sort((q, r) => Math.hypot(q[0] - c[0], q[1] - c[1]) - Math.hypot(r[0] - c[0], r[1] - c[1]))[0]]; }));
});
// Satu potongan 12 detik dengan cadangan 0,15 detik di kedua ujungnya: WAV 250 Hz, diacak seperti hasil alat-lagu.py.
let wav; const nada = () => { if (wav) return wav; const n = 12.3 * 8000, b = Buffer.alloc(44 + n * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(8000, 24); b.writeUInt32LE(16000, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40); for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(16000 * Math.sin(2 * Math.PI * 250 * (i / 8000 - 0.15))), 44 + i * 2); for (let i = 0; i < b.length; i++) b[i] ^= i * 31 + 17; return wav = b; };
const opsi_giscus = j => new URLSearchParams(j.split('?')[1]).get('tiruan');
// aman: true membuka dist/ lewat https://kamar.test (ditiru, tanpa jaringan), untuk kode yang hanya jalan di https.
export async function buka(opsi = {}, jalur = '/?uji', aman = false) {
  // ALAMAT=https://... menguji situs yang sudah tayang, bukan dist/ di laptop.
  const luar = process.env.ALAMAT?.replace(/\/$/, ''), laguAsli = process.env.LAGU === 'asli'; // YouTube menolak sebagian lagu kalau alamat halamannya berupa angka IP
  const server = luar ? null : await preview({ preview: { port: 0, host: laguAsli ? 'localhost' : '127.0.0.1' }, logLevel: 'silent' }), asal = luar ?? server.resolvedUrls.local[0].replace(/\/$/, ''), url = aman ? 'https://kamar.test' : asal;
  const b = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, ...opsi }), p = await ctx.newPage(), galat = [];
  if (aman) await ctx.route(url + '/**', async r => { const u = new URL(r.request().url()); await r.fulfill({ response: await r.fetch({ url: asal + u.pathname }), headers: { 'content-type': { css: 'text/css', js: 'text/javascript', avif: 'image/avif', woff2: 'font/woff2', svg: 'image/svg+xml' }[u.pathname.split('.').pop()] ?? (u.pathname === '/' ? 'text/html' : 'application/octet-stream'), 'access-control-allow-origin': '*' } }); });
  // Giscus ditiru supaya tes tidak bergantung pada internet. ctx.giscus mencatat alamat dan pesan yang dikirim web.
  if (!luar) { const mode = opsi_giscus(jalur); ctx.giscus = []; await ctx.exposeFunction('catatGiscus', x => { ctx.giscus.push(x); });
    await ctx.route('https://giscus.app/**', r => { ctx.giscus.push(r.request().url()); r.fulfill({ contentType: 'text/html', body: readFileSync(new URL('giscus-tiruan.html', import.meta.url), 'utf8').replace('__MODE__', mode ?? 'kosong') }); }); }
  // Lagu latar ditiru dengan satu nada yang tidak pernah putus. ctx.potong mencatat potongan yang diambil, ctx.lambat menunda sebagian, ctx.putus memutuskan jaringannya.
  ctx.potong = []; ctx.lambat = {}; if (!luar && !laguAsli) await ctx.route('**/assets/lagu-*/*.bin', async r => { const k = r.request().url().match(/(\d+)\.bin$/)[1]; if (ctx.putus) return r.abort(); ctx.potong.push(k); await new Promise(f => setTimeout(f, ctx.lambat[k] ?? 0)); await r.fulfill({ contentType: 'application/octet-stream', body: nada() }).catch(() => {}); });
  // YouTube juga ditiru: pemutarnya menjawab perintah yang sama dengan aslinya. ctx.lagu mencatat alamat dan perintahnya. LAGU=asli memakai YouTube sungguhan.
  ctx.lagu = []; if (!laguAsli) { await ctx.exposeFunction('catatLagu', x => { ctx.lagu.push(x); });
    await ctx.route('https://www.youtube-nocookie.com/**', r => { ctx.lagu.push(r.request().url()); r.fulfill({ contentType: 'text/html', body: `<body style="margin:0;height:100vh;background:#16204a"><script>let jalan=false,t=0,id;const k=i=>parent.postMessage(JSON.stringify({event:'infoDelivery',info:i,id,channel:'widget'}),'*'),s=v=>{jalan=v;k({playerState:v?1:2,currentTime:t})};
addEventListener('message',e=>{const{event,func,args,...d}=JSON.parse(e.data);if(event==='listening'){id=d.id;return k({playerState:-1,currentTime:0})}catatLagu([func,...args].join(' '));if(func==='playVideo')s(true);if(func==='pauseVideo')s(false);if(func==='seekTo'){t=args[0];k({currentTime:t})}});setInterval(()=>{if(jalan)k({currentTime:t+=.25})},250)</script>` }); }); }
  p.on('console', m => m.type() === 'error' && galat.push(m.text())); p.on('pageerror', e => galat.push(String(e))); p.on('requestfailed', r => galat.push(r.url()));
  await p.goto(url + jalur); return { p, b, ctx, url, galat, tutup: async () => { await b.close(); await server?.close(); } };
}
