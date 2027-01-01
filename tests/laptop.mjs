// Laptop di dalam kamar dan kartu Inside Co: setiap aplikasi, jendela, terminal, catatan, setelan, dan jalan pulangnya.
import { buka, siap } from './buka.mjs'; import { mkdirSync } from 'node:fs';
const S = process.argv[2] ?? 'hasil-uji'; mkdirSync(S, { recursive: true });
const gagal = [], ok = (n, v, k = '') => { if (!v) gagal.push(n); console.log(v ? 'ok   ' : 'GAGAL', n, v ? '' : k); };
const masuk = async (p, lewat = 'laptop') => { p.evaluate(n => { porto.sentuh.tekan(n); }, lewat); await p.waitForSelector('#os .j-proyek', { timeout: 9000 }); await p.waitForTimeout(450); };
const pulang = async p => { await p.waitForFunction(() => !document.querySelector('#os') && porto.kendali.enabled, null, { timeout: 7000 }); };
const APP = ['proyek', 'inside', 'tentang', 'kontak', 'komentar', 'catatan', 'terminal', 'setelan'], NAMA = { proyek: 'Proyek', inside: 'Inside Co', tentang: 'Tentang', kontak: 'Kontak', komentar: 'Komentar', catatan: 'Catatan', terminal: 'Terminal', setelan: 'Setelan' };
const kotak = (p, s) => p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }, s);
// tulisan tidak keluar dari tombolnya, dan tombol yang berurutan tidak saling menimpa
const renggang = (p, s) => p.$$eval(s, a => a.every((e, i) => { const r = document.createRange(); r.selectNodeContents(e); const t = r.getBoundingClientRect(), k = e.getBoundingClientRect(), b = a[i + 1]?.getBoundingClientRect(); return t.top >= k.top - 1 && t.bottom <= k.bottom + 1 && (!b || b.top >= k.bottom - 1 || b.left >= k.right - 1); }));
// tidak ada isi yang melebar, dan jendela tetap di dalam laptop
const rapi = (p, n) => p.evaluate(n => { const o = document.querySelector('#os').getBoundingClientRect(), j = document.querySelector(`.j-${n}`), r = j.getBoundingClientRect(), b = j.querySelector('.badan'); return b.scrollWidth <= b.clientWidth + 1 && r.left >= o.left - 1 && r.right <= o.right + 1 && r.top >= o.top - 1 && r.bottom <= o.bottom - 49; }, n);

async function besar() {
  const { p, galat, url, tutup } = await buka({ viewport: { width: 1440, height: 900 } }); try {
    await siap(p); const asal = await p.evaluate(() => porto.kamera.position.toArray());
    await masuk(p); ok('fokus masuk ke laptop', await p.evaluate(() => document.querySelector('#os').contains(document.activeElement))); ok('tombol kamar tidak terjangkau', await p.evaluate(() => document.querySelector('#alat').inert));
    await p.screenshot({ path: `${S}/laptop-proyek.png` });
    for (const b of ['JALA', 'V-EX+', 'Acer Control', 'Inside Co', 'takkenal', 'V-EX', 'EyeLens']) { await p.click(`.berkas nav button:text-is("${b}")`); ok(`proyek ${b}`, await p.textContent('.berkas h2') === b && await rapi(p, 'proyek')); }
    // jendela pendek dan nama panjang: dulu namanya saling menimpa
    ok('nama proyek tidak bertabrakan', await renggang(p, '.berkas nav button')); await p.evaluate(() => { const j = document.querySelector('.j-proyek'), b = j.querySelectorAll('.berkas nav button')[3]; j.style.height = '300px'; b.dataset.asli = b.textContent; b.textContent = 'Nama proyek yang sengaja dibuat sangat panjang sekali'; }); ok('nama panjang di jendela pendek tidak bertabrakan', await renggang(p, '.berkas nav button')); await p.evaluate(() => { const j = document.querySelector('.j-proyek'), b = j.querySelectorAll('.berkas nav button')[3]; j.style.height = ''; b.textContent = b.dataset.asli; });
    // geser, ubah ukuran, penuhkan, kecilkan
    const a = await kotak(p, '.j-proyek'); await p.mouse.move(a.x + 200, a.y + 20); await p.mouse.down(); await p.mouse.move(a.x + 290, a.y + 75, { steps: 5 }); await p.mouse.up(); const b = await kotak(p, '.j-proyek'); ok('jendela bisa digeser', Math.abs(b.x - a.x - 90) < 3 && Math.abs(b.y - a.y - 55) < 3, JSON.stringify([a, b]));
    await p.mouse.move(b.x + b.w - 9, b.y + b.h - 9); await p.mouse.down(); await p.mouse.move(b.x + b.w - 109, b.y + b.h - 69, { steps: 5 }); await p.mouse.up(); const c = await kotak(p, '.j-proyek'); ok('ukuran jendela bisa diubah', Math.abs(b.w - c.w - 100) < 4 && Math.abs(b.h - c.h - 60) < 4, JSON.stringify([b, c]));
    await p.mouse.move(c.x + 200, c.y + 20); await p.mouse.down(); await p.mouse.move(-500, 3000, { steps: 6 }); await p.mouse.up(); const o = await kotak(p, '#os'), e = await kotak(p, '.j-proyek'); ok('jendela tidak bisa hilang ke luar layar', e.x + e.w >= o.x + 80 && e.y <= o.y + o.h - 80, JSON.stringify(e));
    await p.mouse.dblclick(o.x + 40, e.y + 20); await p.waitForTimeout(100);
    const f = await kotak(p, '.j-proyek'); ok('jendela bisa dipenuhkan', Math.abs(f.w - o.w) < 2); await p.click('.j-proyek [aria-label^="Penuhkan"]'); await p.click('.j-proyek [aria-label^="Kecilkan"]'); await p.waitForTimeout(250); ok('jendela dikecilkan', await p.isHidden('.j-proyek'));
    await p.click('.tugas button[aria-label=Proyek]'); await p.waitForTimeout(250); ok('jendela kembali dari bilah bawah', await p.isVisible('.j-proyek')); await p.click('.j-proyek [aria-label^="Tutup"]'); await p.waitForTimeout(250); ok('jendela ditutup', !await p.$('.j-proyek'));
    for (const n of APP) { await p.click(`.ikon button:has-text("${NAMA[n]}")`); await p.waitForTimeout(300); ok(`aplikasi ${n} rapi`, await rapi(p, n)); await p.screenshot({ path: `${S}/laptop-${n}.png` }); if (n !== 'terminal' && n !== 'catatan' && n !== 'setelan') { await p.click(`.j-${n} [aria-label^="Tutup"]`); await p.waitForTimeout(220); } }
    // terminal
    await p.click('.tugas button[aria-label=Terminal]'); const t = async c => { await p.fill('.term input', c); await p.keyboard.press('Enter'); return p.textContent('.term pre'); };
    ok('terminal bantuan', (await t('bantuan')).includes('keluar')); ok('terminal ls', (await t('ls')).includes('inside-co.txt')); ok('terminal cat', (await t('cat inside-co')).includes('farsight-studio.itch.io')); ok('terminal salah ketik', (await t('sudo rm')).includes('sudo: perintah tidak ditemukan')); ok('terminal fetch', (await t('fetch')).includes('CachyOS'));
    ok('terminal aman dari kata bawaan', (await t('constructor')).includes('constructor: perintah tidak ditemukan')); ok('terminal <b> tetap teks', (await t('<b>x</b>')).includes('<b>x</b>'));
    await p.keyboard.press('ArrowUp'); ok('terminal riwayat', await p.inputValue('.term input') === '<b>x</b>'); await p.fill('.term input', 'cat eye'); await p.keyboard.press('Tab'); ok('terminal Tab melengkapi', await p.inputValue('.term input') === 'cat eyelens.txt');
    await p.screenshot({ path: `${S}/laptop-terminal-isi.png` }); await t('bersih'); ok('terminal bersih', (await p.textContent('.term pre')) === ''); await t('buka kontak'); ok('terminal membuka aplikasi', !!await p.$('.j-kontak')); await p.waitForTimeout(250);
    ok('tautan kontak benar', JSON.stringify(await p.$$eval('.j-kontak a', a => a.map(x => [x.href, x.target, x.rel]))) === JSON.stringify([['https://www.linkedin.com/in/afif-hamzah-siregar-863288345/', '_blank', 'noopener'], ['https://github.com/senjaikuyo', '_blank', 'noopener'], ['https://www.instagram.com/affhmzh_/', '_blank', 'noopener']])); await p.click('.j-kontak [aria-label^="Tutup"]'); await p.waitForTimeout(220);
    // setelan
    await p.click('.tugas button[aria-label=Setelan]'); await p.click('.pilihan button:nth-child(2)'); const l1 = await p.evaluate(() => getComputedStyle(document.querySelector('#os')).getPropertyValue('--foto').length); ok('wallpaper berganti', l1 > 100 && await p.getAttribute('.pilihan button:nth-child(2)', 'aria-pressed') === 'true');
    await p.click('.saklar:has-text("Mode malam")'); await p.waitForFunction(() => porto.malam && porto.kamar.campur.value === 1, null, { timeout: 9000 }); ok('mode malam dari laptop', true); await p.screenshot({ path: `${S}/laptop-malam.png` }); await p.click('.saklar:has-text("Mode malam")'); await p.waitForFunction(() => !porto.malam && porto.kamar.campur.value === 0, null, { timeout: 9000 });
    await p.click('.saklar:has-text("Suara")'); ok('suara dari laptop', await p.getAttribute('#t-suara', 'aria-pressed') === 'true');
    // catatan tetap ada setelah halaman dimuat ulang
    await p.click('.tugas button[aria-label=Catatan]'); await p.fill('.j-catatan textarea', 'halo kamar'); await p.keyboard.press('Escape'); await pulang(p);
    const k = await p.evaluate(() => porto.kamera.position.toArray()); ok('kamera pulang ke tempat semula', Math.hypot(...k.map((v, i) => v - asal[i])) < .05); ok('tombol kamar kembali', await p.evaluate(() => { const a = document.querySelector('#alat'); return !a.inert && getComputedStyle(a).visibility === 'visible'; }));
    await p.reload(); await siap(p); await masuk(p, 'papan_proyek'); await p.click('.ikon button:has-text("Catatan")'); ok('catatan tersimpan', await p.inputValue('.j-catatan textarea') === 'halo kamar');
    // jendela browser berubah ukuran saat laptop terbuka
    for (const [w, h] of [[1000, 640], [600, 800], [1280, 720]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(350); const r = await kotak(p, '#os'); ok(`laptop mengikuti ${w}x${h}`, r.x >= 0 && r.y >= 0 && r.x + r.w <= w + 1 && r.y + r.h <= h + 1 && r.w > w * .55 && r.h > h * .55, JSON.stringify(r)); }
    await p.click('.pulang'); await pulang(p); ok('alamat tidak berubah', p.url().startsWith(url)); ok('laptop tanpa galat', !galat.length, JSON.stringify(galat));
  } finally { await tutup(); }
}
async function kartu() {
  const { p, ctx, url, galat, tutup } = await buka({ viewport: { width: 1440, height: 900 } }); try {
    await siap(p); const buka1 = async () => { p.evaluate(() => { porto.sentuh.tekan('konsol'); }); await p.waitForFunction(() => document.querySelector('#panel').open, null, { timeout: 4000 }); await p.waitForTimeout(400); }, tertutup = () => p.waitForFunction(() => !document.querySelector('#panel').open && !porto.sentuh.sibuk, null, { timeout: 2500 }).then(() => true, () => false);
    await buka1(); await p.screenshot({ path: `${S}/kartu.png` }); ok('kartu Inside Co', await p.textContent('#judul') === 'Inside Co' && (await p.textContent('.isi')).includes('Game PC')); const a = await p.$eval('.kartu .isi a', a => [a.textContent, a.href, a.target, a.rel]); ok('tombol itch.io', JSON.stringify(a) === JSON.stringify(['Mainkan di itch.io', 'https://farsight-studio.itch.io/inside-co', '_blank', 'noopener']), a);
    ok('konsol tidak pindah halaman sendiri', p.url().startsWith(url) && ctx.pages().length === 1); ok('kartu muat di layar', await p.evaluate(() => { const k = document.querySelector('.kotak').getBoundingClientRect(), i = document.querySelector('.isi'); return k.top >= 0 && k.bottom <= innerHeight && i.scrollHeight <= i.clientHeight + 1; }));
    await p.click('.tutup'); ok('kartu ditutup lewat X', await tertutup()); await buka1(); await p.keyboard.press('Escape'); ok('kartu ditutup lewat Esc', await tertutup()); await buka1(); await p.mouse.click(60, 450); ok('kartu ditutup dari luar', await tertutup());
    await p.click('#t-menu'); await p.click('.baris button:has-text("Kontak")'); ok('panel lain tidak ikut berbentuk kartu', await p.evaluate(() => !document.querySelector('.kotak').classList.contains('kartu') && document.querySelector('.gambar').hidden)); ok('kartu tanpa galat', !galat.length, JSON.stringify(galat));
  } finally { await tutup(); }
}
async function hp(nama, l, t) {
  const { p, galat, tutup } = await buka({ viewport: { width: l, height: t }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }); try {
    await siap(p); await masuk(p); await p.screenshot({ path: `${S}/${nama}-proyek.png` }); ok(`${nama}: proyek rapi`, await rapi(p, 'proyek') && await renggang(p, '.berkas nav button')); await p.tap('.j-proyek [aria-label^="Tutup"]'); await p.waitForTimeout(250); await p.screenshot({ path: `${S}/${nama}-desktop.png` });
    for (const n of APP) { await p.tap(`.ikon button:has-text("${NAMA[n]}")`); await p.waitForTimeout(300); ok(`${nama}: ${n} rapi`, await rapi(p, n)); if (n === 'inside' || n === 'terminal' || n === 'setelan') await p.screenshot({ path: `${S}/${nama}-${n}.png` }); ok(`${nama}: ${n} tidak memunculkan papan ketik`, await p.evaluate(() => !/INPUT|TEXTAREA/.test(document.activeElement.tagName))); await p.tap(`.j-${n} [aria-label^="Tutup"]`); await p.waitForTimeout(220); }
    await p.tap('.pulang'); await pulang(p); p.evaluate(() => { porto.sentuh.tekan('konsol'); }); await p.waitForFunction(() => document.querySelector('#panel').open); await p.waitForTimeout(450); await p.screenshot({ path: `${S}/${nama}-kartu.png` });
    ok(`${nama}: tombol itch.io langsung terlihat`, await p.evaluate(() => document.querySelector('.kartu .isi a').getBoundingClientRect().bottom <= document.querySelector('.kotak').getBoundingClientRect().bottom - 8));
    ok(`${nama}: kartu muat`, await p.evaluate(() => { const k = document.querySelector('.kotak').getBoundingClientRect(), t = document.querySelector('.tutup').getBoundingClientRect(), i = document.querySelector('.isi'); i.scrollTop = 1e5; return k.top >= 0 && k.bottom <= innerHeight && t.top >= 0 && t.right <= innerWidth && i.lastElementChild.getBoundingClientRect().bottom <= k.bottom; })); ok(`${nama}: tanpa galat`, !galat.length, JSON.stringify(galat));
  } finally { await tutup(); }
}
const h = await Promise.allSettled([besar(), kartu(), hp('hp', 390, 844), hp('hp-miring', 844, 390)]); h.forEach(x => x.status === 'rejected' && (gagal.push(1), console.log('GAGAL', String(x.reason).slice(0, 600)))); console.log('JUMLAH GAGAL', gagal.length); process.exitCode = gagal.length ? 1 : 0;
