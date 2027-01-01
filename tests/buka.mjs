// Penolong: jalankan server preview Vite di dalam proses uji, buka lewat Edge yang sudah terpasang.
import { chromium } from 'playwright'; import { preview } from 'vite';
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
const opsi_giscus = j => new URLSearchParams(j.split('?')[1]).get('tiruan');
export async function buka(opsi = {}, jalur = '/?uji') {
  // ALAMAT=https://... menguji situs yang sudah tayang, bukan dist/ di laptop.
  const luar = process.env.ALAMAT?.replace(/\/$/, ''), server = luar ? null : await preview({ preview: { port: 0, host: '127.0.0.1' }, logLevel: 'silent' }), url = luar ?? server.resolvedUrls.local[0].replace(/\/$/, '');
  const b = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, ...opsi }), p = await ctx.newPage(), galat = [];
  // Giscus ditiru supaya tes tidak bergantung pada internet. ctx.giscus mencatat alamat dan pesan yang dikirim web.
  if (!luar) { const mode = opsi_giscus(jalur); ctx.giscus = []; await ctx.exposeFunction('catatGiscus', x => { ctx.giscus.push(x); });
    await ctx.route('https://giscus.app/**', r => { ctx.giscus.push(r.request().url()); r.fulfill({ contentType: 'text/html', body: `<body style="margin:0;height:420px;background:transparent">komentar tiruan<script>const k=g=>parent.postMessage({giscus:g},'*');addEventListener('message',e=>catatGiscus(JSON.stringify(e.data)));${mode === 'rusak' ? "k({error:'giscus is not installed on this repository'})" : "k({resizeHeight:420});k({error:'Discussion not found'})"}</script>` }); }); }
  p.on('console', m => m.type() === 'error' && galat.push(m.text())); p.on('pageerror', e => galat.push(String(e))); p.on('requestfailed', r => galat.push(r.url()));
  await p.goto(url + jalur); return { p, b, ctx, url, galat, tutup: async () => { await b.close(); await server?.close(); } };
}
