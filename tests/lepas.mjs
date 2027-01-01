// Kursor pergi saat benda sedang bereaksi: benda tetap harus kembali kecil tanpa menunggu gerakan kursor berikutnya.
import { buka, siap } from './buka.mjs';
const { p, galat, tutup } = await buka(); let gagal = 0; try {
  await siap(p);
  // Langsung setelah kamar tampil, saat tekstur malam masih disiapkan: gorden tetap harus bekerja.
  await p.evaluate(() => { porto.sentuh.tekan('gorden_1'); }); const malam = await p.waitForFunction(() => porto.malam && !porto.sentuh.sibuk, null, { timeout: 8000 }).then(() => true, () => false); if (!malam) gagal++; console.log(malam ? 'ok   ' : 'GAGAL', 'gorden sebelum malam siap');
  for (const n of ['gorden_1', 'lampu']) {
    const [x, y] = await p.evaluate(n => { for (let y = 4; y < innerHeight; y += 6) for (let x = 4; x < innerWidth; x += 6) if (porto.sentuh.cari(x, y, 0) === n && porto.sentuh.cari(x + 8, y + 8, 0) === n) return [x + 4, y + 4]; }, n);
    await p.mouse.move(x, y); await p.waitForTimeout(300); await p.mouse.click(x, y); await p.waitForTimeout(150); await p.mouse.move(3, 790); await p.waitForTimeout(2600);
    const r = await p.evaluate(n => [porto.sentuh.aktif, porto.sentuh.status[n].g.scale.x], n), ok = r[0] === null && Math.abs(r[1] - 1) < .004; if (!ok) gagal++; console.log(ok ? 'ok   ' : 'GAGAL', n, r);
  }
} finally { console.log('GAGAL', gagal, galat); process.exitCode = gagal || galat.length ? 1 : 0; await tutup(); }
