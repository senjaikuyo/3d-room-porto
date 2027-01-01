// Panel, keyboard, geser kamera, ubah ukuran, malam, dan 3D gagal.
import { buka, siap } from './buka.mjs'; import { mkdirSync } from 'node:fs';
const gagal = [], ok = (n, v) => { console.log(v ? 'ok   ' : 'GAGAL', n); if (!v) gagal.push(n); };
const S = process.argv[2] ?? 'hasil-uji'; mkdirSync(S, { recursive: true });
// seluruh kotak ada di layar dan baris terakhir bisa digulir sampai kelihatan
const muat = p => p.evaluate(() => { const k = document.querySelector('.kotak').getBoundingClientRect(), i = document.querySelector('.isi'), s = i.scrollTop; i.scrollTop = 1e5; const b = i.lastElementChild.getBoundingClientRect().bottom <= Math.min(innerHeight, k.bottom); i.scrollTop = s; return k.top >= 0 && k.bottom <= innerHeight && b; });
async function utama() {
  const { p, galat, tutup } = await buka(); try {
    await siap(p); await p.waitForTimeout(300);
    for (const t of ['Tab', 'Tab', 'Tab', 'Enter']) await p.keyboard.press(t); await p.waitForTimeout(400);
    ok('Menu terbuka lewat keyboard', await p.evaluate(() => document.querySelector('#panel').open));
    for (const [n, j] of [['Projects', 'Projects'], ['About', 'About'], ['What I use', 'What I use'], ['Contact', 'Contact']]) {
      if (!await p.evaluate(() => document.querySelector('#panel').open)) await p.click('#t-menu');
      await p.click(`.baris button:has-text("${n}")`); await p.waitForTimeout(380); ok(`panel ${n}`, await p.textContent('#judul') === j);
      ok(`panel ${n} tidak melebar`, await p.evaluate(() => { const i = document.querySelector('.isi'); return i.scrollWidth <= i.clientWidth; }));
      ok(`panel ${n} muat di layar`, await muat(p));
      await p.screenshot({ path: `${S}/panel-${j.split(' ')[0]}.png` }); await p.click('.tutup'); await p.waitForFunction(() => !document.querySelector('#panel').open, null, { timeout: 1500 }).catch(() => {});
      ok(`panel ${n} tertutup`, !await p.evaluate(() => document.querySelector('#panel').open));
    }
    // geser tidak boleh dianggap klik
    const az = () => p.evaluate(() => porto.kendali.getAzimuthalAngle()), a = await az();
    await p.mouse.move(700, 330); await p.mouse.down(); await p.mouse.move(520, 340, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(900);
    ok('kamera berputar', Math.abs(await az() - a) > .1); ok('geser bukan klik', !await p.evaluate(() => document.querySelector('#panel').open));
    for (const dx of [900, -900, 900]) { await p.mouse.move(640, 700); await p.mouse.down(); await p.mouse.move(640 + dx, 700, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(500); }
    const x = await az() * 57.2958; ok(`batas putar (${x.toFixed(0)} derajat)`, x >= 8.9 && x <= 81.1);
    await p.mouse.move(640, 400); for (let i = 0; i < 25; i++) { await p.mouse.wheel(0, -300); await p.waitForTimeout(20); } await p.waitForTimeout(900); const d = await p.evaluate(() => porto.kamera.position.distanceTo(porto.kendali.target)); ok(`batas dekat ${d.toFixed(1)}`, d >= 4.95);
    for (let i = 0; i < 40; i++) { await p.mouse.wheel(0, 300); await p.waitForTimeout(20); } await p.waitForTimeout(1300); const r = await p.evaluate(() => porto.kendali.target.toArray()); ok('kembali ke tengah saat menjauh', Math.hypot(r[0] + .45, r[1] - 2.15, r[2] + .15) < .1);
    await p.setViewportSize({ width: 900, height: 500 }); await p.waitForTimeout(400); ok('ukuran jendela diikuti', await p.evaluate(() => document.querySelector('#kanvas').width === Math.round(innerWidth * Math.min(devicePixelRatio, 2))));
    ok('tanpa galat', !galat.length); if (galat.length) console.log(galat);
  } finally { await tutup(); }
}
async function hp() {
  const { p, galat, tutup } = await buka({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }); try {
    await siap(p); await p.tap('#t-menu'); await p.waitForTimeout(350); await p.tap('.baris button:has-text("Projects")'); await p.waitForTimeout(350); await p.screenshot({ path: `${S}/hp-panel.png` });
    ok('HP 360 px tidak melebar', await p.evaluate(() => { const i = document.querySelector('.isi'), t = document.querySelector('.tutup').getBoundingClientRect(); return i.scrollWidth <= i.clientWidth && document.documentElement.scrollWidth <= innerWidth && t.right <= innerWidth && t.top >= 0; })); ok('HP panel muat di layar', await muat(p)); ok('HP tanpa galat', !galat.length);
  } finally { await tutup(); }
}
async function malam() {
  const { p, galat, tutup } = await buka({ reducedMotion: 'reduce' }); try { await siap(p); await p.click('#t-waktu'); await p.waitForFunction(() => porto.malam && porto.kamar.campur.value === 1, null, { timeout: 8000 }); ok('malam menyala', true); ok('malam tanpa galat', !galat.length); } finally { await tutup(); }
}
async function kotakLagu() { // di semua ukuran jendela, panel dan tombol X-nya tidak menutupi kotak lagu, dan semuanya ada di layar
  const { p, galat, tutup } = await buka({ viewport: { width: 1280, height: 800 } }); try {
    await siap(p); await p.evaluate(() => porto.pemutar.putar(1)); await p.waitForSelector('#radio'); await p.waitForTimeout(700);
    for (const [l, t] of [[1280, 800], [1440, 900], [1920, 1080], [1024, 768], [1366, 650], [768, 1024], [390, 844], [844, 390], [667, 375]]) {
      await p.setViewportSize({ width: l, height: t }); await p.waitForTimeout(150); const salah = [];
      for (const n of ['menu', 'proyek', 'tentang', 'skill', 'kontak', 'inside']) {
        await p.evaluate(n => { if (n === 'inside') porto.sentuh.tekan('konsol'); else if (n === 'menu') document.querySelector('#t-menu').click(); else { document.querySelector('#t-menu').click(); document.querySelectorAll('.baris button')[['proyek', 'tentang', 'skill', 'kontak'].indexOf(n)].click(); } }, n);
        await p.waitForFunction(() => document.querySelector('#panel').open && !document.querySelector('.kotak').getAnimations().some(a => a.playState === 'running')); if (n === 'proyek' || n === 'inside') await p.screenshot({ path: `${S}/lagu-${n}-${l}.png` });
        const r = await p.evaluate(() => { const K = s => document.querySelector(s).getBoundingClientRect(), a = K('#radio'), tabrak = b => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom, k = K('.kotak'), x = K('.tutup'); return { depan: document.querySelector('#radio').matches(':popover-open'), tabrak: tabrak(k) || tabrak(x), dalam: k.left >= 0 && k.top >= 0 && k.bottom <= innerHeight && x.top >= 0 && x.right <= innerWidth, lebar: k.width }; });
        if (!r.depan || r.tabrak || !r.dalam || r.lebar < 300 || !await muat(p)) salah.push([n, r]);
        await p.keyboard.press('Escape'); await p.waitForFunction(() => !document.querySelector('#panel').open && !porto.sentuh.sibuk);
      }
      ok(`panel dan kotak lagu ${l}x${t}`, !salah.length); if (salah.length) console.log(JSON.stringify(salah));
    }
    ok('kotak lagu kembali ke tempatnya', await p.evaluate(() => !document.querySelector('#radio').matches(':popover-open') && !document.querySelector('#radio').hasAttribute('popover'))); await p.click('#radio button'); await p.click('#t-menu'); await p.waitForTimeout(400); ok('tanpa kotak lagu panelnya di tengah', await p.evaluate(() => { const r = document.querySelector('.kotak').getBoundingClientRect(); return Math.abs(r.left + r.right - innerWidth) < 2; })); ok('kotak lagu tanpa galat', !galat.length); if (galat.length) console.log(galat);
  } finally { await tutup(); }
}
async function tanpa3d() {
  const { p, ctx, url, tutup } = await buka({}, '/ikon.svg'); try {
    const q = await ctx.newPage(); await q.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; }); await q.goto(url + '/'); await q.click('#mulai', { timeout: 1500 }).catch(() => {}); await q.waitForFunction(() => document.querySelector('#panel').open, null, { timeout: 8000 });
    await q.click('.baris button:has-text("Projects")'); ok('tanpa 3D isi tetap terbaca', (await q.textContent('.isi')).includes('EyeLens'));
  } finally { await tutup(); }
}
const h = [...await Promise.allSettled([utama(), hp()]), ...await Promise.allSettled([malam(), tanpa3d(), kotakLagu()])]; h.forEach(x => x.status === 'rejected' && (gagal.push(1), console.log('GAGAL', String(x.reason).slice(0, 400)))); console.log('JUMLAH GAGAL', gagal.length); process.exitCode = gagal.length ? 1 : 0;
