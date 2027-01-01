// Klik, geser, zoom, dan Escape acak secepat mungkin, lalu semua benda harus kembali ke tempatnya.
import { buka, siap } from './buka.mjs';
let b = +(process.argv[2] ?? 7); const acak = () => (b = (b * 16807) % 2147483647) / 2147483647;
const { p, galat, tutup } = await buka(); try {
  await siap(p); const akhir = Date.now() + 28000; let n = 0;
  while (Date.now() < akhir) {
    const x = 250 + acak() * 800, y = 40 + acak() * 740, r = acak(); n++;
    if (r < .6) await p.mouse.click(x, y); else if (r < .72) await p.mouse.dblclick(x, y); else if (r < .84) { await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + acak() * 200 - 100, y + acak() * 80 - 40, { steps: 3 }); await p.mouse.up(); } else if (r < .94) await p.mouse.wheel(0, acak() * 800 - 400); else await p.mouse.move(x, y);
    if (await p.evaluate(() => document.querySelector('#panel').open || !!document.querySelector('#os'))) { if (acak() < .5) await p.waitForTimeout(acak() * 300); await p.keyboard.press('Escape'); }
  }
  for (let i = 0; i < 4; i++) { await p.waitForTimeout(1600); if (await p.evaluate(() => document.querySelector('#panel').open || !!document.querySelector('#os'))) await p.keyboard.press('Escape'); }
  await p.mouse.move(3, 790); await p.waitForTimeout(4600);
  const baca = () => p.evaluate(() => ({ sibuk: porto.sentuh.sibuk, aktif: porto.sentuh.aktif, kendali: porto.kendali.enabled && !document.querySelector('#os'), tangan: porto.kamar.benda.kucing_tangan.quaternion.w > .9999, surat: Math.abs(porto.kamar.benda.surat.position.z - porto.sentuh.status.kotak_pos.surat?.z || 0) < .005, aneh: Object.entries(porto.sentuh.status).filter(([n, s]) => n !== porto.sentuh.aktif && (Math.abs(s.g.scale.x - 1) > .005 || Math.abs(s.g.scale.y - 1) > .005 || Math.abs(s.g.position.y - s.y) > .005 || Math.abs(s.g.rotation.z) > .01 || Math.abs(s.g.rotation.x) > .01 || Math.abs(s.g.position.x - s.x) > .005 || (s.atur.aksi !== 'laci' && Math.abs(s.g.position.z - s.z) > .005) || (s.atur.aksi === 'laci' && Math.abs(s.g.position.z - s.z - (s.buka ? .85 : 0)) > .01))).map(([n, s]) => [n, s.g.scale.x, s.g.scale.y, s.g.position.y - s.y, s.g.rotation.z]) }));
  let s = await baca(); if (s.aneh.length) { const f0 = await p.evaluate(() => porto.frame); await p.waitForTimeout(3000); const s2 = await baca(); console.log('awal', JSON.stringify(s.aneh), '3 dtk kemudian', JSON.stringify(s2.aneh), 'gambar', (await p.evaluate(() => porto.frame)) - f0); s = s2; }
  const ok = !s.sibuk && !s.aktif && s.kendali && s.tangan && s.surat && !s.aneh.length && !galat.length; console.log(n, 'aksi', ok ? 'LULUS' : 'GAGAL', JSON.stringify(s), galat); process.exitCode = ok ? 0 : 1;
} finally { await tutup(); }
