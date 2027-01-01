// Tiga lagu kamar. "2:23 AM" bunyi sendiri di latar belakang sejak pengunjung masuk. Dua lainnya lewat YouTube, dan kotaknya baru muncul kalau dipilih.
import { latar } from './latar.js';
import { suara } from './suara.js';
import { tube } from './tube.js';

// lama dan potong dalam detik. Lagu dengan "berkas" dibuat oleh alat-lagu.py.
export const LAGU = [
  { nama: '2:23 AM', oleh: 'Sharou', lama: 192, potong: 12, berkas: 'assets/lagu-c42d48d6' },
  { nama: 'Color Your Night', oleh: 'Persona 3 Reload', lama: 227, id: 'j9Sn1nFGQQ8' },
  { nama: 'Mice on Venus', oleh: 'C418, Minecraft', lama: 282, id: 'DZ47H84Bc_Q' },
];

const pendengar = new Set(); latar.kabar = tube.kabar = () => pendengar.forEach(f => f());
let nomor = 0; const alat = () => LAGU[nomor].id ? tube : latar, mainkan = () => alat().putar(LAGU[nomor]);

export const pemutar = {
  get main() { return alat().main; }, get nomor() { return nomor; }, get lagu() { return LAGU[nomor]; }, get posisi() { return Math.min(alat().posisi, LAGU[nomor].lama); },
  get kotak() { return tube.kotak; }, angkat: tube.angkat,
  // Dipanggil sekali sesudah layar Start pergi. Sejak itu lagunya ikut tombol suara.
  mulai() { suara.saatBerubah(nyala => { if (nyala) mainkan(); else { latar.jeda(); tube.tutup(); } }); if (suara.nyala) mainkan(); },
  putar(n = nomor) { const lama = alat(); nomor = n; if (alat() !== lama) lama.tutup(); if (suara.nyala) mainkan(); else suara.atur(true); },
  jeda() { alat().jeda(); }, ke(detik) { alat().ke(detik); },
  saatBerubah(f) { pendengar.add(f); return () => pendengar.delete(f); },
};
