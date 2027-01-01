// Foto beberapa keadaan sekaligus untuk dilihat mata.
import { buka } from './buka.mjs'; const S = process.argv[2];
const siap = p => p.waitForFunction(() => window.porto && !porto.sentuh.sibuk, null, { timeout: 25000 });
const pandang = (p, t, a, pol, d) => p.evaluate(([t, a, pol, d]) => { const { kendali: k, kamera: c, minta } = porto; k.target.set(...t); const r = Math.PI / 180; c.position.set(t[0] + d * Math.sin(pol * r) * Math.sin(a * r), t[1] + d * Math.cos(pol * r), t[2] + d * Math.sin(pol * r) * Math.cos(a * r)); minta(); }, [t, a, pol, d]);
const a = await buka({ viewport: { width: 1440, height: 900 } });
try {
  const { p } = a; await siap(p); const f = async n => { await p.waitForTimeout(500); await p.screenshot({ path: `${S}/l-${n}.png` }); };
  await f('siang'); await pandang(p, [-.4, 3.6, -2.2], 38, 62, 9.5); await f('meja-siang');
  await pandang(p, [-.25, 2.3, -.3], 9, 60, 23); await f('kiri'); await pandang(p, [-.25, 2.3, -.3], 81, 60, 23); await f('kanan');
  await pandang(p, [-.25, 2.3, -.3], 45, 36, 23); await f('atas');
  for (const n of ['laci_1', 'sampah']) await p.evaluate(n => porto.sentuh.tekan(n), n); await p.evaluate(() => { const g = porto.kamar.benda.kotak_tutup; g.rotation.x = -1.2; }); await pandang(p, [1.6, 3.8, -2.4], 40, 55, 8); await p.waitForTimeout(500); await f('terbuka');
  await p.evaluate(() => { porto.kamar.benda.kotak_tutup.rotation.x = 0; porto.sentuh.tekan('laci_1'); }); await p.waitForTimeout(300); await p.click('#t-waktu'); await p.waitForFunction(() => porto.kamar.campur.value === 1); await pandang(p, [-.25, 2.3, -.3], 45, 69, 24.5); await f('malam');
  await pandang(p, [-.4, 3.6, -2.2], 38, 62, 9.5); await f('meja-malam'); console.log('galat', a.galat);
} finally { await a.tutup(); }
