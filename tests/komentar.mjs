// Aplikasi Komentar: bingkai giscus, ganti siang malam, pulang dari GitHub, gagal muat, dan kebersihan saat ditutup.
import { buka, siap } from './buka.mjs';
const gagal = [], ok = (n, v, k = '') => { if (!v) gagal.push(n); console.log(v ? 'ok   ' : 'GAGAL', n, v ? '' : k); };
const laptop = async p => { p.evaluate(() => { porto.sentuh.tekan('laptop'); }); await p.waitForSelector('#os .j-proyek', { timeout: 9000 }); await p.waitForTimeout(400); };
async function biasa() {
  const { p, ctx, galat, tutup } = await buka({ viewport: { width: 1440, height: 900 } }); try {
    await siap(p); await p.waitForTimeout(400); ok('giscus tidak dimuat sebelum dibuka', !ctx.giscus.length, ctx.giscus); await laptop(p); await p.click('.ikon button:has-text("Comments")'); await p.waitForSelector('.giscus.siap', { timeout: 5000 });
    const u = new URL(ctx.giscus[0]); ok('repo komentar benar', u.searchParams.get('repo') === 'senjaikuyo/3d-room-porto' && u.searchParams.get('strict') === '1' && u.searchParams.get('term') === 'senja folio~'); ok('tinggi ikut isi', await p.$eval('.giscus iframe', e => e.offsetHeight) === 420); ok('belum ada komentar bukan galat', !!await p.$('.giscus iframe'));
    ok('bingkai tidak melebar', await p.$eval('.j-komentar .badan', b => b.scrollWidth <= b.clientWidth + 1)); await p.evaluate(() => { document.documentElement.dataset.waktu = 'malam'; }); await p.waitForTimeout(300); ok('warna ikut malam', ctx.giscus.some(x => x.includes('setConfig') && x.includes('dark')), ctx.giscus);
    await p.click('.j-komentar [aria-label^="Close"]'); await p.waitForTimeout(300); const n = ctx.giscus.length; await p.evaluate(() => { document.documentElement.dataset.waktu = 'siang'; }); await p.waitForTimeout(300); ok('sesudah ditutup tidak ada sisa', ctx.giscus.length === n && !await p.$('iframe:not(#radio iframe)')); ok('tanpa galat', !galat.length, galat);
  } finally { await tutup(); }
}
async function pulang() {
  const { p, ctx, galat, tutup } = await buka({ viewport: { width: 1280, height: 800 } }, '/?uji&giscus=sesi-uji'); try {
    ok('tanda masuk dihapus dari alamat', !p.url().includes('giscus') && p.url().includes('uji'), p.url()); await p.click('#mulai'); await p.waitForSelector('#os .j-komentar', { timeout: 30000 }); await p.waitForSelector('.giscus.siap'); ok('langsung ke Komentar', !await p.$('#os .j-proyek')); ok('sesi terkirim ke giscus', new URL(ctx.giscus[0]).searchParams.get('session') === 'sesi-uji');
    await p.waitForTimeout(400); await p.click('.pulang'); await p.waitForFunction(() => !document.querySelector('#os') && porto.kendali.enabled, null, { timeout: 7000 }); await laptop(p); ok('berikutnya kembali ke Proyek', !await p.$('#os .j-komentar')); ok('pulang tanpa galat', !galat.length, galat);
  } finally { await tutup(); }
}
async function rusak() {
  const { p, tutup } = await buka({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, '/?uji&tiruan=rusak'); try {
    await siap(p); await laptop(p); await p.tap('.j-proyek [aria-label^="Close"]'); await p.waitForTimeout(300); await p.tap('.ikon button:has-text("Comments")'); await p.waitForSelector('.giscus a', { timeout: 5000 }); ok('gagal muat tetap ada jalan ke GitHub', await p.getAttribute('.giscus a', 'href') === 'https://github.com/senjaikuyo/3d-room-porto/discussions' && !await p.$('.giscus iframe'));
  } finally { await tutup(); }
}
const h = await Promise.allSettled([biasa(), pulang(), rusak()]); h.forEach(x => x.status === 'rejected' && (gagal.push(1), console.log('GAGAL', String(x.reason).slice(0, 500)))); console.log('JUMLAH GAGAL', gagal.length); process.exitCode = gagal.length ? 1 : 0;
