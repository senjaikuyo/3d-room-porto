// Berat unduhan, waktu tampil, kelancaran, dan memori. Kecepatan internet ditiru 10 Mbps.
import { buka } from './buka.mjs';
for (const hp of [false, true]) {
  const { p, ctx, url, tutup } = await buka(hp ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { viewport: { width: 1440, height: 900 } }, '/ikon.svg');
  try {
    const q = await ctx.newPage(), c = await ctx.newCDPSession(q), nama = {}; const isi = {}; await c.send('Network.enable'); await c.send('Network.setCacheDisabled', { cacheDisabled: true });
    await c.send('Network.emulateNetworkConditions', { offline: false, latency: 40, downloadThroughput: 1.25e6, uploadThroughput: 1e6 }); if (hp) await c.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    c.on('Network.requestWillBeSent', e => { nama[e.requestId] = e.request.url; }); c.on('Network.loadingFinished', e => { isi[nama[e.requestId]] = e.encodedDataLength; });
    const t = Date.now(); await q.goto(url + '/?uji', { waitUntil: 'commit' }); await q.waitForSelector('#mulai'); const start = await q.evaluate(() => new Promise(r => { new PerformanceObserver(l => r(Math.round(l.getEntries().at(-1).startTime))).observe({ type: 'paint', buffered: true }); }));
    await q.waitForFunction(() => window.porto, null, { polling: 30, timeout: 30000 }); const siap = Date.now() - t;
    const mb = f => (Object.entries(isi).filter(([u]) => f(u)).reduce((s, [, n]) => s + n, 0) / 1e6).toFixed(2), susul = u => u.includes('-malam') || u.includes('-4096') || u.includes('/os-'), awal = mb(u => !susul(u) && !u.includes('ikon.svg'));
    await q.click('#mulai'); await q.evaluate(() => new Promise(r => { const T = []; let l = performance.now(); const f = n => { T.push(n - l); l = n; document.querySelector('#muat') ? requestAnimationFrame(f) : r(window.turun = [Math.round(1000 * T.length / T.reduce((a, b) => a + b)), Math.round(Math.max(...T.slice(2)))]); }; requestAnimationFrame(f); })); const turun = await q.evaluate(() => window.turun);
    await q.waitForFunction(() => porto.mulai && !porto.sentuh.sibuk, null, { timeout: 30000 }); await q.waitForTimeout(6000);
    const r = await q.evaluate(() => new Promise(done => { const T = [], { kamera, kendali, minta } = porto; let a = 0, l = performance.now(); const f = n => { T.push(n - l); l = n; kamera.position.applyAxisAngle(kamera.up, Math.sin(a += .05) * .006); minta(); T.length < 150 ? requestAnimationFrame(f) : (T.shift(), T.sort((x, y) => x - y), done({ rata: +(1000 * T.length / T.reduce((x, y) => x + y)).toFixed(0), p95: +T[Math.floor(T.length * .95)].toFixed(1), ...porto.renderer.info.render, heap: +(performance.memory.usedJSHeapSize / 1e6).toFixed(0) })); }; requestAnimationFrame(f); }));
    console.log(hp ? 'HP (prosesor diperlambat 4x)' : 'LAPTOP', { 'layar Start tampil ms': start, 'kamar siap ms': siap, 'unduh sampai siap MB': awal, 'menyusul MB': mb(susul), 'fps saat lembar jatuh': turun[0], 'gambar terlama ms': turun[1], 'fps saat diputar': r.rata, 'frame p95 ms': r.p95, 'draw call': r.calls, segitiga: r.triangles, 'memori JS MB': r.heap });
  } finally { await tutup(); }
}
