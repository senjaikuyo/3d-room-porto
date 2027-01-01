// Empat lagu pelan yang disusun dan dibunyikan langsung oleh browser, jadi tidak ada berkas lagu yang diunduh.
import { suara } from './suara.js';

// akor: [bas, ...nada] per birama. melodi: [ketukan, nada, lama] per birama. Nada memakai nomor MIDI (60 = C tengah).
// susunan: bagian a atau b, lalu d = drum, m = melodi.
const LAGU = [
  { nama: 'Sore di kamar', gaya: 'santai', tempo: 74, ayun: 0.1, susunan: ['a', 'ad', 'adm', 'bdm', 'adm', 'a'],
    a: { akor: [[46, 62, 65, 69, 72], [45, 60, 64, 67, 72], [43, 58, 62, 65, 69], [41, 57, 60, 64, 67], [46, 62, 65, 69, 72], [45, 60, 64, 67, 72], [43, 58, 62, 65, 69], [48, 58, 62, 65, 67]],
      melodi: [[[0.5, 77, 0.5], [1, 79, 0.5], [1.5, 81, 1.5], [3.5, 79, 0.5]], [[0, 79, 1], [1.5, 76, 1], [3, 72, 1]], [[0.5, 74, 0.5], [1, 77, 1], [2.5, 74, 1.5]], [[0, 72, 2.5]], [[0.5, 77, 0.5], [1, 79, 0.5], [1.5, 81, 1], [2.5, 84, 1.5]], [[0, 81, 1], [1.5, 79, 1], [3, 76, 1]], [[0.5, 77, 0.5], [1, 74, 1], [2.5, 72, 0.5], [3, 74, 1]], [[0, 77, 1.5], [2, 79, 2]]] },
    b: { akor: [[50, 57, 60, 64, 65], [46, 57, 62, 65, 69], [43, 58, 62, 65, 69], [48, 58, 62, 64, 69], [50, 57, 60, 64, 65], [46, 57, 62, 65, 69], [48, 58, 62, 65, 67], [41, 57, 60, 64, 67]],
      melodi: [[[0, 81, 1.5], [2, 77, 0.5], [2.5, 76, 1.5]], [[0, 74, 2], [3, 72, 0.5], [3.5, 74, 0.5]], [[0, 77, 1.5], [2, 74, 2]], [[0.5, 76, 0.5], [1, 74, 0.5], [1.5, 69, 2]], [[0, 81, 1.5], [2, 84, 0.5], [2.5, 81, 1.5]], [[0, 77, 2], [3, 74, 0.5], [3.5, 77, 0.5]], [[0, 79, 1.5], [2, 77, 0.5], [2.5, 74, 1.5]], [[0, 72, 3]]] } },
  { nama: 'Kopi jam dua', gaya: 'bossa', tempo: 84, ayun: 0, susunan: ['a', 'adm', 'bdm', 'ad', 'bdm', 'adm', 'a'],
    a: { akor: [[48, 59, 62, 64, 67], [45, 55, 60, 64, 67], [50, 57, 60, 65, 69], [43, 53, 59, 64, 69], [48, 59, 62, 64, 67], [45, 55, 60, 64, 67], [41, 57, 60, 64, 67], [43, 53, 57, 60, 64]],
      melodi: [[[0, 76, 1], [1, 79, 0.5], [1.5, 83, 1.5]], [[0, 81, 0.5], [0.5, 79, 0.5], [1, 76, 2]], [[0.5, 77, 0.5], [1, 76, 0.5], [1.5, 74, 0.5], [2, 81, 1.5]], [[0, 79, 0.5], [0.5, 76, 0.5], [1.5, 74, 2]], [[0, 76, 1], [1, 79, 0.5], [1.5, 83, 1], [2.5, 86, 1]], [[0, 84, 1], [1.5, 81, 0.5], [2, 79, 1.5]], [[0.5, 81, 0.5], [1, 79, 0.5], [1.5, 76, 1], [3, 74, 0.5]], [[0, 72, 0.5], [0.5, 74, 2.5]]] },
    b: { akor: [[41, 57, 60, 64, 67], [40, 55, 59, 62, 67], [50, 57, 60, 65, 69], [48, 59, 62, 64, 67], [41, 57, 60, 64, 67], [41, 56, 60, 62, 65], [48, 59, 62, 64, 67], [43, 53, 57, 60, 64]],
      melodi: [[[0, 81, 2], [2.5, 79, 0.5], [3, 76, 1]], [[0, 79, 1.5], [2, 74, 2]], [[0, 77, 2], [2.5, 76, 0.5], [3, 72, 1]], [[0, 74, 1], [1, 76, 2.5]], [[0, 81, 1.5], [2, 84, 2]], [[0, 80, 2], [2.5, 79, 0.5], [3, 74, 1]], [[0, 76, 3]], [[0.5, 74, 0.5], [1, 72, 0.5], [1.5, 74, 2]]] } },
  { nama: 'Lonceng angin', gaya: 'angin', tempo: 58, ayun: 0, susunan: ['a', 'am', 'a', 'am', 'a'],
    a: { akor: [[38, 54, 57, 61, 64], null, [47, 50, 57, 62, 66], null, [43, 54, 57, 59, 62], null, [45, 52, 57, 59, 62], null],
      melodi: [[[2, 78, 2]], [[0, 76, 1.5], [2, 73, 2]], [[2, 74, 2]], [[0, 73, 1], [1.5, 69, 2.5]], [[2, 71, 1], [3, 74, 1]], [[0, 78, 3]], [[1, 76, 1], [2, 74, 2]], [[0, 71, 1.5], [2, 69, 2]]] } },
  { nama: 'Ngoding sampai subuh', gaya: 'malam', tempo: 70, ayun: 0.05, susunan: ['a', 'ad', 'adm', 'bdm', 'adm', 'a'],
    a: { akor: [[45, 57, 60, 64, 67], [41, 57, 60, 64, 67], [38, 57, 60, 65, 69], [40, 55, 59, 62, 67], [45, 57, 60, 64, 67], [41, 57, 60, 64, 67], [38, 57, 60, 65, 69], [40, 55, 59, 62, 67]],
      melodi: [[[1, 76, 0.5], [1.5, 79, 0.5], [2, 81, 2]], [[1, 79, 0.5], [1.5, 76, 0.5], [2, 72, 2]], [[1, 74, 0.5], [1.5, 77, 0.5], [2, 76, 2]], [[1, 74, 0.5], [1.5, 71, 2.5]], [[1, 76, 0.5], [1.5, 79, 0.5], [2, 84, 2]], [[0, 81, 1], [1.5, 79, 0.5], [2, 76, 2]], [[1, 77, 0.5], [1.5, 76, 0.5], [2, 74, 2]], [[0.5, 71, 0.5], [1, 74, 0.5], [1.5, 76, 2.5]]] },
    b: { akor: [[41, 57, 60, 64, 67], [43, 55, 59, 62, 64], [45, 57, 60, 64, 67], [48, 55, 60, 64, 71], [41, 57, 60, 64, 67], [40, 55, 59, 62, 67], [38, 57, 60, 65, 69], [40, 57, 59, 62, 64]],
      melodi: [[[0, 84, 1.5], [2, 81, 1.5]], [[0, 83, 1.5], [2, 79, 1.5]], [[0, 81, 3]], [[1, 76, 0.5], [1.5, 79, 0.5], [2, 81, 1.5]], [[0, 84, 1.5], [2, 81, 1.5]], [[0, 79, 1.5], [2, 74, 1.5]], [[0, 77, 1], [1.5, 76, 0.5], [2, 74, 1.5]], [[0, 76, 3]]] } },
];

const acak = b => () => { b = b + 0x6D2B79F5 | 0; let t = Math.imul(b ^ b >>> 15, 1 | b); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const PENTA = [86, 88, 90, 93, 95, 98];
// Menjadikan satu lagu sebagai daftar bunyi berurutan: { t, j: jenis, n: nada, l: lama, k: keras }.
function susun(lagu, biji) {
  const r = acak(biji), ketuk = 60 / lagu.tempo, acara = []; let birama = 0;
  const bunyi = (b, q, j, n, l, k) => { const miring = q % 1 === 0.5 ? lagu.ayun : 0; acara.push({ t: 0.15 + (b * 4 + q + miring) * ketuk + r() * 0.012, j, n, l: l * ketuk, k: k * (0.88 + r() * 0.24) }); };
  const akor = (b, q, a, l, k) => a.slice(1).forEach((n, i) => { bunyi(b, q, 'tuts', n, l, k); acara.at(-1).t += i * 0.014; });
  lagu.susunan.forEach((s, bagian) => {
    const { akor: A, melodi: M } = lagu[s[0]], drum = s.includes('d'), akhir = bagian === lagu.susunan.length - 1;
    A.forEach((a, i) => {
      const b = birama + i, ganjil = i % 2, tutup = akhir && i === A.length - 1;
      if (s.includes('m')) for (const [q, n, l] of M[i]) bunyi(b, q, 'tuts', n, l + 0.3, 0.8);
      if (lagu.gaya === 'angin') {
        if (a) { a.slice(1).forEach(n => bunyi(b, 0, 'pad', n, 8.4, 0.8)); bunyi(b, 0, 'bas', a[0], 6, 0.5); a.slice(1).forEach((n, x) => bunyi(b, x * 0.5, 'tuts', n, 6 - x * 0.5, 0.3)); }
        for (let q = 0; q < 4; q += 0.5) if (r() < 0.24) bunyi(b, q, 'lonceng', PENTA[r() * PENTA.length | 0], 3, 0.35 + r() * 0.5);
        return;
      }
      if (tutup) { const p = lagu[s[0]].akor[lagu.gaya === 'malam' || lagu.gaya === 'bossa' ? 0 : 3]; akor(b, 0, p, 4, 0.5); bunyi(b, 0, 'bas', p[0], 4, 0.8); return; }
      if (lagu.gaya === 'santai') {
        akor(b, 0, a, 2.3, 0.44); akor(b, 2.5, a, 1.4, 0.3); bunyi(b, 0, 'bas', a[0], 2.2, 0.9); bunyi(b, 2.5, 'bas', a[0], 1, 0.7); if (r() > 0.55) bunyi(b, 3.5, 'bas', a[0] + 7, 0.45, 0.5);
        if (drum) { bunyi(b, 0, 'tendang', 0, 0, 0.9); bunyi(b, 2.5, 'tendang', 0, 0, 0.7); bunyi(b, 1, 'sapu', 0, 0, 0.8); bunyi(b, 3, 'sapu', 0, 0, 0.9); for (let q = 0; q < 4; q += 0.5) bunyi(b, q, 'desis', 0, 0, q % 1 ? 0.5 : 0.85); }
      } else if (lagu.gaya === 'bossa') {
        for (const q of ganjil ? [0, 1.5, 3] : [0, 1.5, 2.5]) akor(b, q, a, 0.85, q ? 0.3 : 0.4);
        bunyi(b, 0, 'bas', a[0], 1.4, 0.85); bunyi(b, 1.5, 'bas', a[0], 0.5, 0.5); bunyi(b, 2, 'bas', a[0] + (a[0] > 45 ? -5 : 7), 1.4, 0.75); bunyi(b, 3.5, 'bas', a[0] + (a[0] > 45 ? -5 : 7), 0.5, 0.45);
        if (drum) { for (const q of [0, 1.5, 2, 3.5]) bunyi(b, q, 'tendang', 0, 0, q % 1 ? 0.3 : 0.55); for (const q of ganjil ? [1, 2.5] : [0, 1.5, 3]) bunyi(b, q, 'rim', 0, 0, 0.7); for (let q = 0; q < 4; q += 0.5) bunyi(b, q, 'desis', 0, 0, q % 1 ? 0.7 : 0.45); }
      } else {
        a.slice(1).forEach(n => bunyi(b, 0, 'pad', n, 4.1, 0.75)); bunyi(b, 0, 'bas', a[0], 2.4, 0.85); bunyi(b, 2.5, 'bas', a[0], 1.4, 0.6);
        [0, 2, 1, 3, 2, 1, 3, 2].forEach((x, y) => bunyi(b, y / 2, 'petik', a[x + 1] + 12, 0.5, y % 4 ? 0.5 : 0.75));
        if (drum) { bunyi(b, 0, 'tendang', 0, 0, 0.9); bunyi(b, 1.5, 'tendang', 0, 0, 0.45); bunyi(b, 2, 'sapu', 0, 0, 0.9); for (let q = 0.5; q < 4; q++) bunyi(b, q, 'desis', 0, 0, 0.8); }
      }
    });
    birama += A.length;
  });
  return { nama: lagu.nama, gaya: lagu.gaya, acara: acara.sort((a, b) => a.t - b.t), lama: birama * 4 * ketuk + 2.6 };
}
let jadi; export const daftar = () => jadi ??= LAGU.map((l, i) => susun(l, 11 + i * 7));

// ---------- alat musik
const hz = n => 440 * 2 ** ((n - 69) / 12), bahan = new WeakMap();
function siapkan(ctx) {
  if (bahan.has(ctx)) return bahan.get(ctx);
  const s = ctx.sampleRate, buat = (detik, kanal, f) => { const b = ctx.createBuffer(kanal, detik * s | 0, s); for (let c = 0; c < kanal; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = f(i / s, i, d); } return b; };
  const h = { desau: buat(1, 1, () => Math.random() * 2 - 1), gema: buat(2, 2, t => (Math.random() * 2 - 1) * (1 - t / 2) ** 3.2), kresek: buat(5, 1, () => (Math.random() - 0.5) * 0.05 + (Math.random() < 9 / s ? (Math.random() - 0.5) * 2 : 0)) };
  bahan.set(ctx, h); return h;
}
// Satu kali putar: semua bunyi lewat bus yang sama, jadi bisa dihentikan dengan halus.
export function sesi(ctx, lagu, dari = 0, tujuan = ctx.destination) {
  const H = siapkan(ctx), awal = ctx.currentTime + 0.08 - dari, G = (v, ...ke) => { const g = ctx.createGain(); g.gain.value = v; ke.forEach(k => g.connect(k)); return g; };
  const keluar = G(0, tujuan), padat = ctx.createDynamicsCompressor(); padat.threshold.value = -16; padat.ratio.value = 3; padat.release.value = 0.2; padat.connect(keluar); keluar.gain.linearRampToValueAtTime(1.2, ctx.currentTime + 0.25);
  const hangat = ctx.createBiquadFilter(); hangat.type = 'lowpass'; hangat.frequency.value = lagu.gaya === 'angin' ? 8000 : 6200; hangat.Q.value = 0.3; hangat.connect(padat);
  // Pita kaset yang sedikit bergelombang.
  const pita = ctx.createDelay(0.05); pita.delayTime.value = 0.015; pita.connect(hangat); const ombak = ctx.createOscillator(); ombak.frequency.value = 0.42; ombak.connect(G(0.0006, pita.delayTime)); ombak.start();
  const gema = ctx.createConvolver(); gema.buffer = H.gema; gema.connect(G(lagu.gaya === 'angin' ? 0.9 : 0.5, hangat)); const kering = G(1, pita), basah = { tuts: G(0.35, pita, gema), pad: G(0.5, pita, gema), lonceng: G(0.6, pita, gema), petik: G(0.45, pita, gema) };
  const ulang = (b, v, saring) => { const o = ctx.createBufferSource(); o.buffer = b; o.loop = true; o.connect(saring ?? G(v, hangat)); if (saring) saring.connect(G(v, hangat)); o.start(); return o; };
  const terus = [ombak, ulang(H.kresek, 0.05)]; if (lagu.gaya === 'angin') { const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 480; f.Q.value = 0.5; const l = ctx.createOscillator(); l.frequency.value = 0.09; l.connect(G(220, f.frequency)); l.start(); terus.push(l, ulang(H.desau, 0.022, f)); }

  const osc = (bentuk, f, t, akhir, ke) => { const o = ctx.createOscillator(); o.type = bentuk; o.frequency.value = f; o.connect(ke); o.start(t); o.stop(akhir); return o; };
  const redup = (t, puncak, naik, tetap, ke) => { const g = G(0, ke); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(puncak, t + naik); g.gain.setTargetAtTime(0, t + naik, tetap); return g; };
  const noise = (t, lama, jenis, f, q, ke) => { const o = ctx.createBufferSource(), s = ctx.createBiquadFilter(); o.buffer = H.desau; s.type = jenis; s.frequency.value = f; s.Q.value = q; o.connect(s).connect(ke); o.start(t, Math.random() * 0.8, lama); };
  const ALAT = {
    // Piano listrik: nada dasar yang digetarkan, ditambah denting tipis di awal.
    tuts(t, { n, l, k }) {
      const f = hz(n), g = redup(t, 0.27 * k, 0.005, 0.85, basah.tuts), a = t + l; g.gain.setTargetAtTime(0, a, 0.11); const c = osc('sine', f, t, a + 0.7, g), m = ctx.createGain(); m.gain.setValueAtTime(f * 1.1 * k, t); m.gain.setTargetAtTime(f * 0.12, t, 0.35); m.connect(c.frequency); osc('sine', f, t, a + 0.7, m);
      osc('sine', f * 4, t, t + 0.5, redup(t, 0.05 * k, 0.002, 0.08, basah.tuts));
    },
    petik(t, { n, k }) { const f = hz(n), g = redup(t, 0.12 * k, 0.004, 0.17, basah.petik); osc('triangle', f, t, t + 1, g); osc('sine', f * 2, t, t + 0.5, redup(t, 0.03 * k, 0.002, 0.06, basah.petik)); },
    pad(t, { n, l, k }) { const f = hz(n), s = ctx.createBiquadFilter(), g = G(0, basah.pad), a = t + l; s.type = 'lowpass'; s.frequency.value = 750; s.connect(g); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.055 * k, t + 0.9); g.gain.setValueAtTime(0.055 * k, Math.max(t + 0.9, a - 0.3)); g.gain.setTargetAtTime(0, Math.max(t + 0.9, a - 0.3), 0.4); for (const d of [-5, 5]) osc('sawtooth', f, t, a + 1.8, s).detune.value = d; },
    bas(t, { n, l, k }) { const f = hz(n), g = redup(t, 0.14 * k, 0.012, 1.1, kering), a = t + l; g.gain.setTargetAtTime(0, a, 0.05); osc('sine', f, t, a + 0.4, g); osc('triangle', f * 2, t, a + 0.4, G(0.4, g)); },
    tendang(t, { k }) { const o = osc('sine', 118, t, t + 0.5, redup(t, 0.3 * k, 0.003, 0.08, kering)); o.frequency.setValueAtTime(118, t); o.frequency.exponentialRampToValueAtTime(46, t + 0.09); },
    sapu(t, { k }) { noise(t, 0.4, 'bandpass', 1900, 0.6, redup(t, 0.24 * k, 0.004, 0.055, kering)); osc('triangle', 186, t, t + 0.2, redup(t, 0.06 * k, 0.002, 0.03, kering)); },
    rim(t, { k }) { osc('triangle', 1650, t, t + 0.1, redup(t, 0.1 * k, 0.001, 0.012, kering)); noise(t, 0.1, 'bandpass', 2600, 1.5, redup(t, 0.07 * k, 0.001, 0.012, kering)); },
    desis(t, { k }) { noise(t, 0.15, 'highpass', 6500, 0.5, redup(t, 0.11 * k, 0.002, 0.02, kering)); },
    lonceng(t, { n, k }) { const f = hz(n); [[1, 1, 1.1], [2.756, 0.4, 0.5], [5.404, 0.16, 0.22]].forEach(([x, v, d]) => osc('sine', f * x, t, t + d * 5, redup(t, 0.1 * k * v, 0.003, d, basah.lonceng))); },
  };
  let i = lagu.acara.findIndex(a => a.t >= dari); if (i < 0) i = lagu.acara.length;
  return {
    get posisi() { return Math.max(0, ctx.currentTime - awal); },
    jadwal(sampai) { for (; i < lagu.acara.length && lagu.acara[i].t < sampai; i++) { const a = lagu.acara[i]; ALAT[a.j](Math.max(ctx.currentTime, awal + a.t), a); } },
    henti() { const t = ctx.currentTime; keluar.gain.cancelScheduledValues(t); keluar.gain.setTargetAtTime(0, t, 0.06); setTimeout(() => { terus.forEach(o => o.stop()); keluar.disconnect(); }, 500); },
  };
}

// ---------- pemutar: tetap jalan walau laptopnya ditinggal, dan berhenti kalau suara kamar dimatikan.
const pendengar = new Set(); let kini = null, nomor = 0, simpan = 0, jam;
const kabari = () => pendengar.forEach(f => f());
const berhenti = () => { clearInterval(jam); if (!kini) return; simpan = kini.posisi; kini.henti(); kini = null; };
function isi() { if (!kini) return; if (kini.posisi >= daftar()[nomor].lama) return pemutar.putar((nomor + 1) % LAGU.length); kini.jadwal(kini.posisi + 2.5); }
export const pemutar = {
  get main() { return !!kini; }, get nomor() { return nomor; }, get lagu() { return daftar()[nomor]; }, get posisi() { return Math.min(daftar()[nomor].lama, kini?.posisi ?? simpan); },
  putar(n = nomor, dari = n === nomor ? simpan : 0) {
    berhenti(); nomor = n; simpan = dari; if (!suara.nyala) suara.atur(true);
    kini = sesi(suara.konteks, daftar()[n], dari); isi(); jam = setInterval(isi, 400); kabari();
  },
  jeda() { berhenti(); kabari(); },
  ke(detik) { simpan = detik; if (kini) this.putar(nomor, detik); else kabari(); },
  saatBerubah(f) { pendengar.add(f); return () => pendengar.delete(f); },
};
suara.saatBerubah(nyala => { if (!nyala && kini) pemutar.jeda(); });
