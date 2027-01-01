// Lagu latar belakang: menyala sendiri tanpa kotak, tidak putus di sambungan dan ulangannya, dan berhenti di HP saat halamannya ditinggal.
import { buka, siap } from './buka.mjs'; let gagal = 0; const ok = (n, s, i = '') => { if (!s) gagal++; console.log(s ? 'ok   ' : 'GAGAL', n, s ? '' : JSON.stringify(i)); };
// Semua yang menuju pengeras suara ikut direkam di window.rekaman.
const perekam = () => {
  const kode = `registerProcessor('rekam', class extends AudioWorkletProcessor { process([m]) { if (m.length) this.port.postMessage(m[0].slice()); return true; } })`, asli = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (t, ...r) {
    if (!(t instanceof AudioDestinationNode) || this instanceof AudioWorkletNode) return asli.call(this, t, ...r); const c = window.AC = this.context;
    (c.siap ??= c.audioWorklet.addModule(URL.createObjectURL(new Blob([kode], { type: 'text/javascript' }))).then(() => { c.alat = new AudioWorkletNode(c, 'rekam'); c.alat.port.onmessage = e => { window.rekaman?.push(e.data); }; asli.call(c.alat, t); })).then(() => asli.call(this, c.alat)); return t;
  };
};
// Lagu tiruannya satu nada 250 Hz tanpa henti, jadi keras dan fasenya harus tetap sama sepanjang rekaman.
const dengar = (p, dari, lama) => p.evaluate(async ([dari, lama]) => {
  porto.pemutar.ke(dari); await new Promise(r => setTimeout(r, 1900)); window.rekaman = []; await new Promise(r => setTimeout(r, lama * 1000)); const R = rekaman; window.rekaman = null;
  const x = new Float32Array(R.length * 128); R.forEach((b, i) => x.set(b, i * 128)); const n = Math.round(AC.sampleRate / 250), A = [], F = [];
  for (let i = 0; i + n <= x.length; i += n) { let c = 0, s = 0; for (let k = 0; k < n; k++) { c += x[i + k] * Math.cos(2 * Math.PI * k / n); s += x[i + k] * Math.sin(2 * Math.PI * k / n); } A.push(Math.hypot(c, s) * 2 / n); F.push(Math.atan2(s, c)); }
  const t = [...A].sort((a, b) => a - b)[A.length >> 1]; return { keras: +t.toFixed(3), terlemah: +(Math.min(...A) / t).toFixed(3), terkeras: +(Math.max(...A) / t).toFixed(3), geser: +Math.max(...F.slice(1).map((f, i) => Math.abs(Math.atan2(Math.sin(f - F[i]), Math.cos(f - F[i]))))).toFixed(3), posisi: +porto.pemutar.posisi.toFixed(1), main: porto.pemutar.main };
}, [dari, lama]);
async function sambungan() {
  const { p, ctx, url, galat, tutup } = await buka({}, '/ikon.svg'); try {
    await ctx.addInitScript(perekam); await p.goto(url + '/?uji'); ok('belum ada lagu sebelum Start', !ctx.potong.length && !ctx.lagu.length, ctx.potong); await siap(p);
    ok('lagu latar menyala sendiri tanpa kotak', await p.evaluate(() => porto.pemutar.main && porto.pemutar.posisi > 0 && !document.querySelector('#radio') && !document.querySelector('iframe')) && !ctx.lagu.length && ctx.potong.join() === '0,1', [ctx.potong, ctx.lagu]);
    const rata = r => r.main && r.keras > 0.1 && r.terlemah > 0.97 && r.terkeras < 1.03 && r.geser < 0.05;
    ctx.potong.length = 0; const a = await dengar(p, 9.6, 2.5); ok('sambungan potongan tidak terdengar', rata(a) && a.posisi > 12 && ctx.potong.join().startsWith('0,1'), [a, ctx.potong]);
    ctx.potong.length = 0; const b = await dengar(p, 189.6, 2.5); ok('ulangannya tidak terdengar', rata(b) && b.posisi < 6 && ctx.potong.join().startsWith('15,0'), [b, ctx.potong]);
    // Internet lambat: potongan berikutnya datang terlambat 2 detik. Lagunya menunggu, lalu lanjut dari tempat yang sama.
    ctx.lambat = { 5: 4000 }; await p.evaluate(() => porto.pemutar.ke(58)); await p.waitForTimeout(3200); const c = await p.evaluate(() => porto.pemutar.main); await p.waitForTimeout(2300); const d = await p.evaluate(() => porto.pemutar.posisi); ok('potongan terlambat tidak menghentikan lagu', c && d > 60.5 && d < 62.5, [c, d]); ctx.lambat = {};
    ok('lagu latar tanpa galat', !galat.length, galat);
  } finally { await tutup(); }
}
async function hp() {
  const { p, ctx, tutup } = await buka({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); try {
    await siap(p); const tinggal = v => p.evaluate(v => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); }, v), posisi = () => p.evaluate(() => porto.pemutar.posisi);
    await tinggal(true); await p.waitForTimeout(300); const a = await posisi(); await p.waitForTimeout(700); const b = await posisi(); ok('di HP lagunya berhenti saat halamannya ditinggal', Math.abs(a - b) < 0.05, [a, b]); await tinggal(false); await p.waitForTimeout(900); const c = await posisi(); ok('lanjut saat kembali', c > b + 0.4 && c < b + 2, [b, c]);
    // Berkas lagunya tidak terjangkau: tidak ada kotak dan tidak ada yang macet. Play mencobanya lagi.
    ctx.putus = true; await p.evaluate(() => porto.pemutar.ke(100)); await p.waitForTimeout(900); ok('tanpa berkas lagunya diam saja', await p.evaluate(() => !porto.pemutar.main && !document.querySelector('#radio') && Math.round(porto.pemutar.posisi) === 100)); ctx.putus = false; await p.evaluate(() => porto.pemutar.putar()); await p.waitForTimeout(900); const d = await posisi(); ok('Play mencobanya lagi', d > 100.3 && d < 102, d);
  } finally { await tutup(); }
}
await Promise.all([sambungan(), hp()]); console.log('JUMLAH GAGAL', gagal); process.exit(gagal ? 1 : 0);
