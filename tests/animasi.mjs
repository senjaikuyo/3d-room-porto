// Animasi selalu nyala, juga di perangkat yang mematikan animasi (misalnya Windows) dan di browser yang dulu menyimpan pilihan "mati".
import { buka, siap as masuk } from './buka.mjs';
const { p, ctx, url, galat, tutup } = await buka({ reducedMotion: 'reduce' }, '/ikon.svg'); let gagal = 0; const ok = (n, v, k = '') => { if (!v) gagal++; console.log(v ? 'ok   ' : 'GAGAL', n, k); };
const gambar = async q => { const a = await q.evaluate(() => porto.frame); await q.waitForTimeout(2000); return (await q.evaluate(() => porto.frame)) - a; };
// Selisih lebar dan tinggi selama hover: nol berarti tidak memantul.
const pantul = async q => { await q.evaluate(() => porto.sentuh.arahkan('bonsai')); let m = 0; for (let i = 0; i < 30; i++) { m = Math.max(m, await q.evaluate(() => { const s = porto.sentuh.status.bonsai.g.scale; return Math.abs(s.x - s.y); })); await q.waitForTimeout(15); } await q.evaluate(() => porto.sentuh.arahkan(null)); await q.waitForTimeout(1100); return m; };
try {
  await p.evaluate(() => localStorage.setItem('animasi', 'mati'));
  const q = await ctx.newPage(); q.on('pageerror', e => galat.push(String(e))); await q.goto(url + '/?uji'); ok('cuma ada satu tombol Start', await q.locator('#muat button').count() === 1);
  await q.waitForFunction(() => window.porto, null, { timeout: 25000, polling: 30 }); const t = Date.now(); await masuk(q); const m = Date.now() - t; ok('barang masuk satu per satu', m > 3500, m);
  await q.mouse.move(5, 795); await q.waitForTimeout(1500); const g = await gambar(q); ok('layar laptop bergerak', g >= 12 && g <= 26, g); const b = await pantul(q); ok('hover memantul', b > .02, b.toFixed(3));
  await q.click('#t-menu'); ok('Menu tanpa pilihan animasi', !(await q.textContent('.isi')).includes('nimation')); await q.keyboard.press('Escape'); await q.waitForTimeout(400);
  q.evaluate(() => { porto.sentuh.tekan('laptop'); }); await q.waitForSelector('#os .jendela', { timeout: 9000 }); await q.click('.ikon button:has-text("Settings")'); await q.waitForSelector('.j-setelan'); ok('Setelan laptop tanpa pilihan animasi', !(await q.textContent('.j-setelan')).includes('nimation'));
} finally { const g = galat.filter(x => !x.includes('404')); console.log('GAGAL', gagal, g); process.exitCode = gagal || g.length ? 1 : 0; await tutup(); }
