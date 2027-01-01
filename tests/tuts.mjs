// Keyboard di meja: setiap tuts dikenali, turun saat ditekan, dan selalu kembali.
import { buka, siap } from './buka.mjs'; import { mkdirSync } from 'node:fs';
const S = process.argv[2] ?? 'hasil-uji'; mkdirSync(S, { recursive: true });
const gagal = [], ok = (n, v, k = '') => { if (!v) gagal.push(n); console.log(v ? 'ok   ' : 'GAGAL', n, v ? '' : k); };
const { p, galat, tutup } = await buka({ viewport: { width: 1280, height: 800 } }); try {
  await siap(p); await p.waitForFunction(() => porto.tuts, null, { timeout: 5000 });
  const turun = k => p.evaluate(k => porto.tuts[k].turun, k), tinggi = k => p.evaluate(k => { const q = porto.tuts[k]; return q.posisi.array[q.titik[0] * 3 + 1] - q.asal[0]; }, k);
  const t = await p.evaluate(() => Object.fromEntries(Object.entries(porto.tuts).map(([k, q]) => [k, [q.x, q.z]]))); ok('62 tuts dikenali', Object.keys(t).length === 62 && new Set(Object.values(t).map(String)).size === 62, Object.keys(t).length);
  ok('letaknya sesuai', ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].every(b => [...b].every((h, i) => !i || (t[`Key${h}`][0] > t[`Key${b[i - 1]}`][0] && Math.abs(t[`Key${h}`][1] - t[`Key${b[i - 1]}`][1]) < .02))) && t.Digit1[1] < t.KeyQ[1] && t.KeyQ[1] < t.KeyA[1] && t.KeyA[1] < t.KeyZ[1] && t.KeyZ[1] < t.Space[1]);
  const sampai = (k, v) => p.waitForFunction(([k, v]) => porto.tuts[k].turun === v, [k, v], { timeout: 3000 }).then(() => true, () => false);
  await p.keyboard.down('k'); const penuh = await sampai('KeyK', 1); await p.waitForTimeout(300); ok('tuts turun dan tertahan', penuh && await turun('KeyK') === 1 && await tinggi('KeyK') < 0); ok('tuts lain diam', await turun('KeyJ') === 0); await p.keyboard.up('k'); ok('tuts kembali', await sampai('KeyK', 0) && await turun('KeyK') === 0 && await tinggi('KeyK') === 0);
  const f = await p.evaluate(() => porto.frame); await p.waitForTimeout(500); ok('tidak menggambar terus sesudah selesai', await p.evaluate(() => porto.frame) - f < 20, await p.evaluate(() => porto.frame) - f);
  // ketukan kilat tetap kelihatan
  const puncak = p.evaluate(() => new Promise(r => { let m = 0; const a = performance.now(), f = () => { m = Math.max(m, porto.tuts.KeyA.turun); performance.now() - a < 500 ? requestAnimationFrame(f) : r(m); }; f(); })); await p.keyboard.press('a'); ok('ketukan cepat turun penuh lalu naik', await puncak === 1 && await sampai('KeyA', 0), await puncak);
  for (const [a, b] of [['Backspace', 'Equal'], ['Numpad7', 'Digit7'], ['Space', 'Space']]) { await p.keyboard.down(a); ok(`${a} menekan ${b}`, await sampai(b, 1)); await p.keyboard.up(a); }
  await p.keyboard.down('m'); await p.waitForTimeout(150); await p.evaluate(() => dispatchEvent(new Event('blur'))); ok('tidak macet saat pindah jendela', await sampai('KeyM', 0)); await p.keyboard.up('m');
  // dilihat dari dekat
  await p.evaluate(() => { const k = porto.kendali; k.minDistance = .5; k.enabled = false; k.target.set(-.55, 2.85, -1.5); porto.kamera.position.set(.2, 4.9, .9); porto.kamera.lookAt(k.target); porto.minta(); }); for (const h of 'hgj') await p.keyboard.down(h); await p.keyboard.down('Space'); await p.waitForTimeout(250); await p.screenshot({ path: `${S}/tuts.png`, clip: { x: 200, y: 150, width: 900, height: 480 } }); for (const h of 'hgj') await p.keyboard.up(h); await p.keyboard.up('Space'); await p.waitForTimeout(600); await p.screenshot({ path: `${S}/tuts-diam.png`, clip: { x: 200, y: 150, width: 900, height: 480 } });
  ok('tanpa galat', !galat.length, galat);
} catch (e) { gagal.push(1); console.log('GAGAL', String(e).slice(0, 400)); } finally { await tutup(); }
console.log('JUMLAH GAGAL', gagal.length); process.exitCode = gagal.length ? 1 : 0;
