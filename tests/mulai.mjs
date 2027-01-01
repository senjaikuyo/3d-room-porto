// Layar Start: muncul duluan, bisa ditekan sebelum kamar siap, lewat keyboard, dan tahan kalau ada berkas yang gagal.
import { buka, siap } from './buka.mjs';
const gagal = [], ok = (n, v, k = '') => { if (!v) gagal.push(n); console.log(v ? 'ok   ' : 'GAGAL', n, k); };
const lambat = async (q, ctx, mbps) => { const c = await ctx.newCDPSession(q); await c.send('Network.enable'); await c.send('Network.setCacheDisabled', { cacheDisabled: true }); await c.send('Network.emulateNetworkConditions', { offline: false, latency: 60, downloadThroughput: mbps * 125000, uploadThroughput: 1e6 }); };
const masuk = q => q.waitForFunction(() => window.porto?.mulai && !porto.sentuh.sibuk && !document.querySelector('#muat'), null, { timeout: 40000 });
async function pelan() {
  const { ctx, url, galat, p, tutup } = await buka({}, '/ikon.svg'); try {
    const q = await ctx.newPage(); q.on('pageerror', e => galat.push(String(e))); await lambat(q, ctx, 3); const t = Date.now(); await q.goto(url + '/?uji', { waitUntil: 'commit' }); await q.waitForSelector('#mulai'); const muncul = Date.now() - t;
    await q.click('#mulai'); ok('Start muncul duluan di internet 3 Mbps', muncul < 1200, `${muncul} ms`); ok('kamar memang belum siap', !await q.evaluate(() => window.porto)); await q.waitForFunction(() => document.querySelector('#mulai.tunggu span')?.textContent === 'Loading', null, { timeout: 4000 }); ok('tombol memberi tahu sedang memuat', true);
    await masuk(q); ok('masuk sendiri setelah siap', true, `${Date.now() - t} ms`); ok('tanpa galat', !galat.filter(g => !g.includes('404')).length, galat); // 404 = favicon halaman bantu
  } finally { await tutup(); }
}
async function papanKetik() {
  const { p, galat, tutup } = await buka(); try {
    ok('halaman awal', await p.title() === 'senja folio~' && await p.textContent('#muat h1') === 'konnichiwa!!' && await p.getAttribute('html', 'lang') === 'en'); ok('petunjuk tetikus', (await p.innerText('#cara')).trim() === 'use left/right click and mouse wheel to navigate!', await p.innerText('#cara'));
    ok('hurufnya terpasang', await p.evaluate(async () => { await document.fonts.ready; return ['Cherry Bomb One', 'Mali'].every(n => [...document.fonts].some(f => f.family.replace(/"/g, '') === n && f.status === 'loaded')) && getComputedStyle(document.querySelector('#muat h1')).fontFamily.startsWith('"Cherry Bomb One"') && getComputedStyle(document.body).fontFamily.startsWith('Mali'); }));
    ok('tombol kamar belum terjangkau', await p.evaluate(() => document.querySelector('#alat').inert)); await p.keyboard.press('Tab'); ok('Tab pertama ke Start', await p.evaluate(() => document.activeElement.id === 'mulai')); await p.keyboard.press('Enter'); await p.keyboard.press('Enter'); await masuk(p); ok('Start lewat keyboard', !galat.length, galat);
    ok('posisi kamera awal tepat', await p.evaluate(() => { porto.kendali.update(); return Math.abs(porto.kendali.getAzimuthalAngle() * 57.2958 - 45) < .6; }), await p.evaluate(() => porto.kendali.getAzimuthalAngle() * 57.2958));
    await p.waitForFunction(() => porto.kamar.akar && porto.renderer.info.memory.textures > 0); const tajam = () => { let m = 0; porto.adegan.traverse(o => { const t = o.material?.uniforms?.siang?.value; if (t?.userData.url.includes('4096')) m++; }); return m > 0; };
    const t0 = Date.now(); ok('tekstur tajam menyusul', await p.waitForFunction(tajam, null, { timeout: 20000 }).then(() => true, () => false), `${Date.now() - t0} ms setelah kamar tampil`);
    // kartu grafis terputus lalu pulih
    await p.evaluate(() => { const e = porto.renderer.getContext().getExtension('WEBGL_lose_context'); e.loseContext(); setTimeout(() => e.restoreContext(), 400); }); await p.waitForTimeout(1500);
    const warna = () => p.evaluate(() => { porto.renderer.render(porto.adegan, porto.kamera); const g = porto.renderer.getContext(), b = new Uint8Array(4), s = new Set(); for (let i = 1; i < 12; i++) for (let j = 1; j < 8; j++) { g.readPixels(i * g.drawingBufferWidth / 12 | 0, j * g.drawingBufferHeight / 8 | 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, b); s.add([...b].map(v => v >> 3).join()); } return s.size; });
    const t1 = Date.now(); let w = 0; while ((w = await warna()) <= 25 && Date.now() - t1 < 15000) await p.waitForTimeout(400); ok('pulih setelah kartu grafis terputus', w > 25, `${w} warna, ${Date.now() - t1 + 1500} ms`);
  } finally { await tutup(); }
}
async function hp() { // petunjuknya untuk jari, muat di layar, dan tidak menabrak tombol Start
  for (const [l, t] of [[360, 640], [844, 390]]) { const { p, tutup } = await buka({ viewport: { width: l, height: t }, hasTouch: true, isMobile: true }); try {
    ok(`petunjuk jari ${l}x${t}`, (await p.innerText('#cara')).replace(/\s+/g, ' ').trim() === 'use one or two fingers to navigate!'); const r = await p.evaluate(() => ['#muat h1', '#mulai', '#cara'].map(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); })); ok(`halaman awal rapi ${l}x${t}`, r.every(a => a[0] >= 0 && a[2] <= l && a[1] >= 0 && a[3] <= t) && r[0][3] <= r[1][1] && r[1][3] <= r[2][1], JSON.stringify(r));
  } finally { await tutup(); } }
}
async function cepat() { // menekan kamar saat barang masih berdatangan mempercepat sisanya
  const { p, galat, tutup } = await buka(); try { await p.waitForFunction(() => window.porto); const t = Date.now(); await p.click('#mulai'); await p.waitForTimeout(2600); await p.mouse.click(600, 400); await masuk(p); ok('menekan kamar mempercepat', Date.now() - t < 5200 && !galat.length, `${Date.now() - t} ms`); } finally { await tutup(); }
}
async function diam(telat) { // perangkat yang mematikan animasi tetap dapat versi beranimasi. telat = ditekan setelah kamar selesai dimuat
  const { p, galat, tutup } = await buka({ reducedMotion: 'reduce' }); try { if (telat) { await p.waitForFunction(() => window.porto); await p.waitForTimeout(1500); } await p.click('#mulai'); const t = Date.now(), n = `Start di perangkat tanpa animasi${telat ? ', ditekan belakangan' : ''}`; await masuk(p); const f = await p.evaluate(() => porto.frame); await p.waitForTimeout(700); ok(n, Date.now() - t > 3000 && !galat.length, `${Date.now() - t} ms ${galat}`); ok('kamar tetap digambar', await p.evaluate(() => porto.frame) > f); } finally { await tutup(); }
}
async function rusak(nama, pola, harus) {
  const { p, ctx, url, tutup } = await buka({}, '/ikon.svg'); try { const q = await ctx.newPage(); await q.route(pola, r => r.abort()); await q.goto(url + '/?uji'); await q.click('#mulai', { timeout: 5000 }).catch(e => { if (harus !== 'menu') throw e; }); /* kalau modelnya gagal duluan, layar Start sudah hilang */ if (harus === 'menu') { await q.waitForFunction(() => document.querySelector('#panel').open, null, { timeout: 12000 }); ok(`${nama}: menu tetap terbuka`, !await q.$('#muat')); } else { await masuk(q); ok(`${nama}: kamar tetap tampil`, true); } } finally { await tutup(); }
}
// Yang mengukur waktu dijalankan sendirian dulu, supaya angkanya tidak terganggu browser lain.
const h = [...await Promise.allSettled([pelan()]), ...await Promise.allSettled([papanKetik(), hp(), cepat()]), ...await Promise.allSettled([diam(), diam(true), rusak('model gagal diunduh', '**/kamar.bin', 'menu')]), ...await Promise.allSettled([rusak('cetakan kosong gagal', '**/*-kosong.*', 'kamar')])]; h.forEach(x => x.status === 'rejected' && (gagal.push(1), console.log('GAGAL', String(x.reason).slice(0, 500)))); console.log('JUMLAH GAGAL', gagal.length); process.exitCode = gagal.length ? 1 : 0;
