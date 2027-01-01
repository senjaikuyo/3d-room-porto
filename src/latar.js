// Lagu yang dipasang sendiri: bunyi di latar belakang, tanpa pemutar yang terlihat.
// Berkasnya sudah dipotong alat-lagu.py. Yang dipegang hanya potongan yang sedang dan akan bunyi, jadi cepat mulai dan hemat memori.
import { suara } from './suara.js';

const TEPI = 0.15, SAMBUNG = 0.01, KERAS = 0.45; // detik cadangan di kedua ujung potongan, detik dua potongan bunyi bersama, dan kerasnya
const bunyi = new Set(); let lagu, keran, awal, diam = 0, main = false, giliran = 0;

async function ambil(l, k) {
  const r = await fetch(`${l.berkas}/${k}.bin`); if (!r.ok) throw new Error(`Song file: ${r.status}`);
  const b = new Uint8Array(await r.arrayBuffer()); for (let i = 0; i < b.length; i++) b[i] ^= i * 31 + 17; // kebalikan dari alat-lagu.py
  return suara.ctx.decodeAudioData(b.buffer);
}
// Ujung potongan ditumpuk sebentar dengan sebelahnya, jadi sambungannya tidak terdengar. Janjinya selesai saat potongannya habis.
function jadwalkan(isi, k, lewat) {
  const { ctx } = suara, s = ctx.createBufferSource(), g = ctx.createGain(), kini = ctx.currentTime + 0.03;
  if (awal === undefined || awal + k * lagu.potong + lewat < kini) awal = kini - k * lagu.potong - lewat; // baru mulai, atau potongannya datang terlambat
  const t = awal + k * lagu.potong + lewat, u = awal + (k + 1) * lagu.potong;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + SAMBUNG); g.gain.setValueAtTime(1, u); g.gain.linearRampToValueAtTime(0, u + SAMBUNG);
  s.buffer = isi; s.connect(g).connect(keran); s.start(t, TEPI + lewat); s.stop(u + SAMBUNG); bunyi.add(s);
  return new Promise(r => { s.onended = () => { bunyi.delete(s); r(); }; });
}
async function jalan(dari) {
  const g = ++giliran, l = lagu, { ctx } = suara; let k = Math.floor(dari / l.potong), lewat = dari - k * l.potong, tadi;
  awal = undefined; diam = dari; main = true; keran = ctx.createGain(); keran.gain.value = 0; keran.connect(ctx.destination); latar.kabar();
  try {
    for (;; k++, lewat = 0) {
      const nomor = k % (l.lama / l.potong), isi = await ambil(l, nomor).catch(async () => { await tadi; return ambil(l, nomor); }); if (g !== giliran) return;
      if (awal === undefined) keran.gain.setTargetAtTime(KERAS, ctx.currentTime, 0.4); // masuk pelan
      const ini = jadwalkan(isi, k, lewat); await tadi; if (g !== giliran) return; tadi = ini;
    }
  } catch { if (g === giliran) latar.jeda(); } // berkasnya tidak terjangkau: Play mencobanya lagi
}

export const latar = {
  kabar() {}, get main() { return main; },
  get posisi() { return main && awal !== undefined ? Math.max(0, suara.ctx.currentTime - awal) % lagu.lama : diam; },
  putar(l) { if (l !== lagu) { lagu = l; diam = 0; } if (!main) jalan(diam); },
  jeda() {
    if (!main) return; diam = latar.posisi; main = false; giliran++;
    const t = suara.ctx.currentTime; keran.gain.setTargetAtTime(0, t, 0.06); bunyi.forEach(s => s.stop(t + 0.4)); latar.kabar();
  },
  ke(detik) { const lanjut = main; latar.jeda(); diam = detik; if (lanjut) jalan(detik); },
  tutup() { latar.jeda(); diam = 0; },
};
