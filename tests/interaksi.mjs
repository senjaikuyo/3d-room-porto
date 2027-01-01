// Menyentuh SETIAP benda dengan tetikus/jari sungguhan dan memastikan ia membesar, bereaksi, lalu kembali normal.
import { buka, siap, titikBenda } from './buka.mjs';
const hp = process.argv[2] === 'hp';
const { p, galat, tutup } = await buka(hp ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : {});
const gagal = [], ok = (n, v, k = '') => { if (!v) gagal.push(`${n}: ${k}`); };
const w = ms => p.waitForTimeout(ms);
const skala = n => p.evaluate(n => { const g = porto.sentuh.status[n].g; return { s: g.scale.x, z: g.position.z - porto.sentuh.status[n].z, y: g.position.y - porto.sentuh.status[n].y, ry: g.rotation.y, buka: porto.sentuh.status[n].buka }; }, n);
const diam = () => p.waitForFunction(() => !porto.sentuh.sibuk && !document.querySelector('#panel').open, null, { timeout: 6000 });
try {
  await siap(p); await w(300);
  const layar = await p.evaluate(() => { const l = porto.adegan.getObjectByName('layar_foto'); if (!l) return null; l.updateWorldMatrix(true, false); const e = l.matrixWorld.elements; return [Math.hypot(e[12] + .45, e[13] - 3.826, e[14] + 2.997), Math.hypot(e[0], e[1], e[2])]; });
  ok('layar', layar && layar[0] < .01 && Math.abs(layar[1] - 1) < .01, `layar laptop meleset: ${layar}`);
  // titik layar yang benar-benar mengenai tiap benda, dicari lewat pemindaian
  const titik = await titikBenda(p);
  const semua = await p.evaluate(() => Object.keys(porto.sentuh.status)), tak = semua.filter(n => !titik[n]);
  console.log('benda', semua.length, 'terjangkau dari sudut awal', Object.keys(titik).length, 'tidak:', tak.join(' ') || '-');
  const judul = { tentang: 'About', kontak: 'Contact', pos: 'Contact', konsol: 'Inside Co' };
  const putaran = n => p.evaluate(n => 2 * Math.acos(Math.min(1, Math.abs(porto.kamar.benda[n].quaternion.w))) * 57.2958, n);
  const ayunan = { daruma: ['daruma', 15, 3200], kucing: ['kucing_tangan', 25, 2300], bonsai: ['bonsai', 2, 2400], lonceng: ['lonceng', 9, 4400] };
  const [ke, dari] = (process.argv[3] ?? '1/1').split('/').map(Number); // bagian ke berapa, supaya bisa dijalankan bersamaan
  // Keyboard: tidak membesar, tidak membuka apa-apa, cuma tutsnya yang turun (rinciannya di tuts.mjs).
  { const [x, y] = titik.keyboard; delete titik.keyboard; const g = () => p.evaluate(() => porto.kamar.benda.keyboard.scale.x); if (!hp) { await p.mouse.move(x, y); await w(620); ok('keyboard', await g() === 1 && await p.evaluate(() => porto.sentuh.aktif) === null, 'keyboard membesar saat diarahkan'); } if (hp) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); await w(700); ok('keyboard', await g() === 1 && !await p.evaluate(() => document.querySelector('#panel').open || !!document.querySelector('#os')), 'keyboard membuka sesuatu'); }
  for (const n of Object.keys(titik).filter((_, i) => i % dari === ke - 1)) {
    const [x, y] = titik[n], atur = await p.evaluate(n => porto.sentuh.status[n].atur, n);
    if (!hp) {
      await p.mouse.move(x, y); await w(620); const a = await skala(n); ok(n, Math.abs(a.s - atur.besar) < .01, `hover ${a.s.toFixed(3)} seharusnya ${atur.besar}`);
      ok(n, await p.evaluate(() => getComputedStyle(document.querySelector('#kanvas')).cursor) === 'auto', 'kursor berubah');
    }
    const malam = await p.evaluate(() => porto.malam), asal = await p.evaluate(() => porto.kamera.position.toArray());
    if (hp) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y);
    if (atur.aksi === 'proyek') {
      await p.waitForFunction(() => document.querySelector('#os .jendela'), null, { timeout: 9000 }).catch(() => ok(n, false, 'laptop tidak terbuka')); await w(500);
      ok(n, await p.evaluate(() => { const r = document.querySelector('#os').getBoundingClientRect(); return r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && r.width > innerWidth * .5; }), 'layar laptop keluar dari jendela');
      await p.keyboard.press('Escape'); await p.waitForFunction(() => !document.querySelector('#os') && porto.kendali.enabled, null, { timeout: 6000 }).catch(() => ok(n, false, 'tidak kembali ke kamar'));
      const k = await p.evaluate(() => porto.kamera.position.toArray()); ok(n, Math.hypot(...k.map((v, i) => v - asal[i])) < .05, 'kamera tidak pulang ke tempat semula');
    } else if (ayunan[atur.aksi]) {
      const [g, paling, lama] = ayunan[atur.aksi], t0 = Date.now(); let m = 0; while (Date.now() - t0 < lama) { m = Math.max(m, await putaran(g)); await w(25); }
      ok(n, m > paling, `ayunan ${m.toFixed(1)} derajat, seharusnya lebih dari ${paling}`); ok(n, await putaran(g) < .3, 'ayunan tidak kembali diam');
    } else if (judul[atur.aksi]) {
      await p.waitForFunction(() => document.querySelector('#panel').open, null, { timeout: 4000 }).catch(() => ok(n, false, 'panel tidak terbuka'));
      const j = await p.textContent('#judul'); ok(n, j === judul[atur.aksi], `judul ${j}`); if (atur.aksi === 'pos') ok(n, await p.evaluate(() => { const g = porto.kamar.benda.surat; return g.position.z > .15; }), 'surat tidak keluar'); await w(350);
      await p.keyboard.press('Escape');
    } else if (atur.aksi === 'waktu') { await w(1100); ok(n, await p.evaluate(() => porto.malam) !== malam, 'waktu tidak berganti'); }
    else if (atur.aksi === 'laci') { await w(650); const s = await skala(n); ok(n, s.buka && s.z > .8, `laci ${s.z.toFixed(2)}`); if (hp) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); await w(750); const t = await skala(n); ok(n, !t.buka, 'laci tidak menutup'); }
    else if (atur.aksi === 'sampah') { await w(700); ok(n, (await p.evaluate(() => porto.kamar.benda.sampah_tutup.rotation.x)) < -.9, 'tutup tidak terbuka'); if (hp) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); await w(500); }
    else if (atur.aksi === 'putar') { await w(1750); ok(n, Math.abs((await skala(n)).ry) > 6.2, 'tidak berputar'); }
    else if (atur.aksi === 'lompat') { let m = 0; for (let i = 0; i < 25; i++) { m = Math.max(m, (await skala(n)).y); await w(35); } ok(n, m > .15, `lompat ${m.toFixed(2)}`); }
    else await w(1100);
    await diam().catch(() => ok(n, false, 'macet')); if (!hp) await p.mouse.move(2, 300); await w(1080); const c = await skala(n);
    ok(n, Math.abs(c.s - 1) < .004 && Math.abs(c.z) < .004 && Math.abs(c.y) < .004, `tidak kembali: skala ${c.s.toFixed(3)} z ${c.z.toFixed(3)} y ${c.y.toFixed(3)}`);
  }
  await w(2600); const f = await p.evaluate(() => porto.frame); await w(1500); { const n = (await p.evaluate(() => porto.frame)) - f; ok('diam', n >= 8 && n <= 20, `saat diam ${n} gambar dalam 1,5 detik, seharusnya sekitar 15 (layar laptop)`); };
} finally { console.log('GAGAL', gagal.length, gagal.join('\n')); console.log('galat konsol', galat); process.exitCode = gagal.length || galat.length ? 1 : 0; await tutup(); }
