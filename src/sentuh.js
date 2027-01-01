// Hover dan klik tiap benda. Penyentuhan dicek terhadap posisi asli benda, bukan yang sedang membesar, supaya tidak bergetar.
import * as THREE from 'three';
import gsap from 'gsap';
import { suara } from './suara.js';
import { ANAK } from './kamar.js';
import { bentuk, tembus } from './sinar.js';

const { degToRad: der } = THREE.MathUtils;
const kali = (n, awal, f) => Array.from({ length: n }, (_, i) => [`${awal}${f(i + 1)}`]).flat();
const buku = kali(13, 'buku_', i => String(i).padStart(2, '0')), batu = kali(5, 'batu_', String);

// besar = seberapa membesar, geser/miring = gerak tambahan saat diarahkan, aksi = saat ditekan
const DAFTAR = {
  laptop: { besar: 1.12, aksi: 'proyek' }, mouse: { besar: 1.35, aksi: 'mouse' }, lampu: { besar: 1.05, aksi: 'waktu' },
  gorden_1: { besar: 1.05, aksi: 'waktu' }, gorden_2: { besar: 1.05, aksi: 'waktu' },
  sampah: { besar: 1.12, aksi: 'sampah' }, kotak_pos: { besar: 1.16, aksi: 'pos' }, daruma: { besar: 1.16, aksi: 'daruma' }, kucing: { besar: 1.14, aksi: 'kucing' },
  konsol: { besar: 1.18, aksi: 'konsol' }, bonsai: { besar: 1.1, aksi: 'bonsai' }, lonceng: { besar: 1.16, aksi: 'lonceng' },
  kursi_atas: { besar: 1.05, aksi: 'putar' },
  papan_proyek: { besar: 1.12, miring: -12, aksi: 'proyek' }, papan_tentang: { besar: 1.12, miring: -12, aksi: 'tentang' }, papan_kontak: { besar: 1.12, miring: -12, aksi: 'kontak' },
  daun_1: { besar: 1.12, aksi: 'goyang' }, daun_2: { besar: 1.12, aksi: 'goyang' },
};
for (const n of ['monstera_taman', 'tulip_1', 'tulip_2', 'tulip_3', 'daun_4']) DAFTAR[n] = { besar: 1.08, aksi: 'goyang' };
for (const n of ['semak_1', 'semak_2']) DAFTAR[n] = { besar: 1.1, aksi: 'goyang' };
// Seberapa kenyal tiap benda. Yang tinggi atau menempel di dinding dibuat lebih kaku.
const KENYAL = { lonceng: 0.5, bonsai: 0.7, konsol: 0.8, kotak_pos: 0.8, gorden_1: 0.3, gorden_2: 0.3, lampu: 0.35, kursi_atas: 0.5, laptop: 0.6, papan_proyek: 0.7, papan_tentang: 0.7, papan_kontak: 0.7, laci_1: 0.3, laci_2: 0.3, laci_3: 0.3 };
for (const n of buku) DAFTAR[n] = { besar: 1.12, geser: 0.2, aksi: 'tentang' };
for (const n of batu) DAFTAR[n] = { besar: 1.14, aksi: 'lompat' };
for (const n of ['laci_1', 'laci_2', 'laci_3']) DAFTAR[n] = { besar: 1.02, geser: 0.12, aksi: 'laci' };

// Kotak penghalang (min, max) supaya benda di belakang meja atau rak tidak ikut tersentuh.
const HALANG = [
  [-2.85, 2.4, -3.42, 2.05, 2.76, -1], [-2.68, 0, -3.3, -2.42, 2.4, -1.24], [1.62, 0, -3.3, 1.88, 2.4, -1.24], [2.16, 0, -3.42, 3.42, 3.08, -1.94],
  [-2.98, 5.02, -3.49, 3.22, 5.22, -2.51], [-3.95, -1.3, -3.95, 3.5, 0, 1.65], [-1.43, 3.06, -2.95, 0.53, 3.14, -1.85],
];

export function buatSentuh({ kanvas, kamera, benda, diam, tahap, minta, aksiLuar }) {
  const sasaran = [], status = {}, jala = g => { const a = []; g.updateMatrixWorld(true); g.traverse(o => o.isMesh && a.push(o)); return a; };
  // Keyboard tidak membesar saat diarahkan, karena yang ditekan tutsnya satu per satu (lihat tuts.js).
  sasaran.push(bentuk('keyboard', jala(benda.keyboard)));
  for (const [nama, atur] of Object.entries(DAFTAR)) {
    const g = benda[nama], meshes = jala(g);
    sasaran.push(bentuk(nama, meshes));
    // Laci punya bentuk kedua di posisi terbuka, jadi bisa ditutup dari lubangnya maupun dari mukanya.
    const maju = atur.aksi === 'laci' ? bentuk(nama, meshes, 0.85) : null;
    status[nama] = { g, atur, maju, x: g.position.x, z: g.position.z, y: g.position.y, buka: false };
  }
  for (const [a, b, c, d, e, f] of HALANG) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(d - a, e - b, f - c)); m.position.set((a + d) / 2, (b + e) / 2, (c + f) / 2); m.updateMatrixWorld(); sasaran.push(bentuk(null, [m])); m.geometry.dispose();
  }

  const tembak = (x, y) => tembus(kamera, x / kanvas.clientWidth * 2 - 1, 1 - y / kanvas.clientHeight * 2, sasaran);
  // Benda tipis tetap mudah kena: kalau meleset, cek sekelilingnya.
  function cari(x, y, r) {
    const n = tembak(x, y); if (n) return n;
    for (let i = 0; i < 8; i++) { const s = tembak(x + r * Math.cos(i * Math.PI / 4), y + r * Math.sin(i * Math.PI / 4)); if (s) return s; }
    return null;
  }

  let aktif = null, sibuk = false;
  function arahkan(nama) {
    if (!status[nama]) nama = null;
    if (nama === aktif) return;
    if (aktif) { const s = status[aktif]; gerak(s, false); }
    aktif = nama;
    if (nama) { gerak(status[nama], true); suara.bunyi('sentuh'); }
  }
  // Memipih, memanjang, lalu bergoyang makin kecil sampai diam. Isinya seolah tetap: kalau melebar, tingginya berkurang.
  function jelly(g, b, k) {
    const p = { t: 0 }, a = { x: g.scale.x, y: g.scale.y }; g.userData.jelly?.kill();
    g.userData.jelly = gsap.to(p, { t: 1, duration: 0.95, ease: 'none', overwrite: true, onUpdate() {
      const s = p.t * 0.95, m = 1 - Math.exp(-s * 16), w = k * 0.15 * Math.exp(-s * 5.5) * Math.sin(s * 18), h = p.t === 1 ? 0 : w;
      const xz = a.x + (b - a.x) * m, y = a.y + (b - a.y) * m; g.scale.set(xz * (1 + h * 0.55), y * (1 - h), xz * (1 + h * 0.55)); if (p.t === 1) g.scale.set(b, b, b); minta();
    } });
  }
  function gerak(s, masuk) {
    const { g, atur } = s, b = masuk ? atur.besar : 1, t = masuk ? 0.5 : 0.3, ease = 'back.out(1.3)';
    jelly(g, b, (KENYAL[g.name] ?? 1) * (masuk ? 1 : 0.85));
    if (atur.geser) gsap.to(g.position, { z: s.z + (s.buka ? 0.85 : masuk ? atur.geser : 0), duration: t, ease: s.buka ? 'power2.out' : ease, overwrite: true, onUpdate: minta });
    if (atur.miring) gsap.to(g.rotation, { z: masuk ? der(atur.miring) : 0, duration: t, ease, overwrite: true, onUpdate: minta });
  }

  const goyang = (s, sumbu = 'z', besar = 9) => gsap.timeline({ onUpdate: minta })
    .to(s.g.rotation, { [sumbu]: der(besar), duration: 0.1, overwrite: true }).to(s.g.rotation, { [sumbu]: 0, duration: 0.9, ease: 'elastic.out(1.1,.28)' });
  const AKSI = {
    mouse(s) { suara.bunyi('klik'); s.g.userData.jelly?.kill(); gsap.timeline({ onUpdate: minta }).to(s.g.scale, { y: 1.12, duration: 0.07, overwrite: true }).to(s.g.scale, { x: aktif === 'mouse' ? 1.35 : 1, y: aktif === 'mouse' ? 1.35 : 1, z: aktif === 'mouse' ? 1.35 : 1, duration: 0.25, ease: 'back.out(3)' }); },
    goyang(s) { suara.bunyi('daun'); goyang(s); },
    lompat(s) { suara.bunyi('batu'); gsap.timeline({ onUpdate: minta }).to(s.g.position, { y: s.y + 0.35, duration: 0.18, ease: 'power2.out', overwrite: true }).to(s.g.position, { y: s.y, duration: 0.4, ease: 'bounce.out' }); },
    putar(s) { suara.bunyi('geser'); s.putaran = (s.putaran ?? 0) + Math.PI * 2; gsap.to(s.g.rotation, { y: s.putaran, duration: 1.6, ease: 'power3.out', overwrite: true, onUpdate: minta }); },
    laci(s) {
      s.buka = !s.buka; suara.bunyi('geser');
      gsap.to(s.g.position, { z: s.z + (s.buka ? 0.85 : aktif === s.g.name ? s.atur.geser : 0), duration: 0.45, ease: s.buka ? 'back.out(1.3)' : 'power2.inOut', overwrite: true, onUpdate: minta });
      if (s.buka) sasaran.push(s.maju); else sasaran.splice(sasaran.indexOf(s.maju), 1);
    },
    sampah(s) { tutupan(benda.sampah_tutup, s, -58); },
    // Surat menyembul dari celah kotak pos, lalu panel Kontak terbuka.
    async pos(s) {
      const g = benda.surat, r = s.surat ??= g.position.clone(); suara.bunyi('buka');
      const ke = (j, ease) => gsap.to(g.position, { x: r.x + 0.438 * j, z: r.z + 0.899 * j, duration: 0.42, ease, overwrite: true, onUpdate: minta });
      ke(0.13, 'back.out(2)'); await tunggu(460); await aksiLuar('kontak'); ke(0, 'power2.in');
    },
    // Bawahnya bulat dan berat: didorong ke samping, lalu tegak lagi sendiri.
    daruma(s) { suara.bunyi('batu'); ayun(s.g, s.y, { sumbu: ARAH(33), besar: 27, cepat: 7.5, redam: 1.15, lamanya: 3, angkat: 0.3 }); },
    // Tangannya melambai ke depan, seperti memanggil.
    kucing() {
      suara.bunyi('koin'); const g = benda.kucing_tangan, sumbu = ARAH(120), p = { a: 0 }; g.userData.ayun?.kill();
      const tulis = () => { g.quaternion.setFromAxisAngle(sumbu, der(p.a)); minta(); }, t = g.userData.ayun = gsap.timeline({ onUpdate: tulis });
      for (let i = 0; i < 3; i++) t.to(p, { a: 34, duration: 0.2, ease: 'power2.in' }).to(p, { a: i < 2 ? -5 : 0, duration: 0.3, ease: 'power2.out' });
    },
    async konsol(s) {
      suara.bunyi('main'); gsap.timeline({ onUpdate: minta }).to(s.g.position, { y: s.y + 0.2, duration: 0.16, ease: 'power2.out', overwrite: true }).to(s.g.position, { y: s.y, duration: 0.38, ease: 'bounce.out' });
      await tunggu(480); await aksiLuar('inside');
    },
    bonsai(s) { suara.bunyi('daun'); ayun(s.g, s.y, { sumbu: ARAH(20), besar: 5, cepat: 9, redam: 1.9, lamanya: 2.2 }); },
    lonceng(s) { suara.bunyi('lonceng'); ayun(s.g, s.y, { sumbu: ARAH(80), besar: 17, cepat: 5.2, redam: 0.85, lamanya: 4.2 }); },
  };
  // Sumbu mendatar yang menghadap sudut tertentu (derajat dari arah depan).
  function ARAH(d) { return new THREE.Vector3(Math.sin(der(d)), 0, Math.cos(der(d))); }
  // Ayunan yang mengecil sendiri sampai diam. angkat = jari-jari dasar yang bulat.
  function ayun(g, y, { sumbu, besar, cepat, redam, lamanya, angkat = 0 }) {
    g.userData.ayun?.kill(); const p = { t: 0 };
    g.userData.ayun = gsap.to(p, { t: lamanya, duration: lamanya, ease: 'none', onUpdate() {
      const a = der(besar) * Math.exp(-redam * p.t) * Math.sin(cepat * p.t) * Math.min(1, (1 - p.t / lamanya) * 4);
      g.quaternion.setFromAxisAngle(sumbu, a); g.position.y = y + angkat * (1 - Math.cos(a)); minta();
    } });
  }
  const tunggu = ms => new Promise(r => setTimeout(r, ms));
  function tutupan(g, s, sudut, paksa) {
    s.buka = paksa ?? !s.buka; suara.bunyi(s.buka ? 'buka' : 'tutup');
    gsap.to(g.rotation, { x: s.buka ? der(sudut) : 0, duration: s.buka ? 0.55 : 0.35, ease: s.buka ? 'back.out(1.6)' : 'power2.in', overwrite: true, onUpdate: minta });
  }
  async function tekan(nama) {
    const s = status[nama]; if (!s || sibuk) return;
    sibuk = true;
    try { if (AKSI[s.atur.aksi]) await AKSI[s.atur.aksi](s); else await aksiLuar(s.atur.aksi); }
    // Kursor bisa sudah pindah selama reaksi berjalan, jadi dicek ulang.
    finally { sibuk = false; cek(); }
  }

  // ---------- masukan
  let turun = null, gerakTerakhir = null, dijadwal = false;
  const cek = () => { dijadwal = false; if (gerakTerakhir && !turun && !sibuk) arahkan(cari(...gerakTerakhir, 4)); };
  const posisi = e => { const r = kanvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  kanvas.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    gerakTerakhir = posisi(e); if (!dijadwal) { dijadwal = true; requestAnimationFrame(cek); }
  });
  kanvas.addEventListener('pointerleave', () => { gerakTerakhir = null; if (!sibuk) arahkan(null); });
  kanvas.addEventListener('pointerdown', e => { masukan?.timeScale(5); turun = !e.isPrimary || e.button ? null : { id: e.pointerId, p: posisi(e), t: performance.now() }; });
  addEventListener('pointercancel', () => { turun = null; });
  addEventListener('pointerup', async e => {
    const d = turun; if (!d || d.id !== e.pointerId) return; turun = null;
    const p = posisi(e), jari = e.pointerType === 'touch';
    if (Math.hypot(p[0] - d.p[0], p[1] - d.p[1]) > (jari ? 12 : 6) || performance.now() - d.t > 600) { if (!jari) cek(); return; }
    const nama = cari(...p, jari ? 16 : 4); if (!nama || sibuk) return;
    arahkan(nama); if (jari) await tunggu(180);
    await tekan(nama); if (jari) setTimeout(() => { if (aktif === nama) arahkan(null); }, 500);
  });

  // Benda muncul bergiliran saat pertama dibuka. Menekan kamarnya mempercepat sisanya.
  let masukan = null;
  // Kamar dulu, lalu perabot, lalu barang satu per satu: jatuh pelan dari atas dan mendarat kenyal.
  function masuk(tunda = 0) {
    sibuk = true;
    const URUT = [['ruang', 0], ['area_meja', 0], ['laci_3', 0.95], ['laci_2', 1.05], ['laci_1', 1.15], ['kursi_atas', 1.3], ['gorden_1', 1.45], ['gorden_2', 1.6], ['lonceng', 1.9], ['laptop', 1.8], ['keyboard', 1.98], ['mouse', 2.12], ['lampu', 2.26], ['sampah', 2.42]];
    let w = 2.6; const lanjut = (d, a) => a.forEach(n => { URUT.push([n, w]); w += d; });
    lanjut(0.075, [...buku].reverse()); lanjut(0.15, ['kotak_pos', 'daruma', 'kucing', 'konsol', 'bonsai']); lanjut(0.13, ['papan_kontak', 'papan_tentang', 'papan_proyek']);
    lanjut(0.06, ['daun_1', ...batu, 'tulip_3', 'tulip_1', 'daun_4', 'monstera_taman', 'tulip_2', 'daun_2', 'semak_1', 'semak_2']);
    for (const u of URUT) if (u[1]) u[1] -= 0.3;
    const tl = masukan = gsap.timeline({ onUpdate: minta, delay: tunda });
    // Lantai polos dulu; bayangan kamar baru muncul setelah kamarnya mendarat.
    tahap.polos.value = 1; tl.to(tahap.polos, { value: 0, duration: 0.5, ease: 'power1.inOut' }, 0.45);
    for (const [n, t] of URUT) {
      const g = benda[n] ?? diam[n]; if (!g) continue; const y = g.position.y, besar = n === 'ruang' || n === 'area_meja', tinggi = besar ? 0.9 : 1.1, k = besar ? 0.35 : KENYAL[n] ?? 1;
      g.matrixAutoUpdate = true; g.visible = false; g.scale.setScalar(0.001);
      const p = { t: 0 }, L = besar ? 0.95 : 0.85;
      tl.to(p, { t: 1, duration: L, ease: 'none', onStart() { g.visible = true; }, onUpdate() {
        const s = p.t * L, j = Math.min(1, s / 0.26), jatuh = 1 - j * j, e = s - 0.26, h = e > 0 ? k * 0.13 * Math.exp(-e * 7.5) * Math.sin(e * 18) : -0.05 * k * j, z = Math.min(1, s / 0.18);
        g.position.y = y + tinggi * jatuh; g.scale.set(z * (1 + h * 0.5), z * (1 - h), z * (1 + h * 0.5)); const terang = Math.min(1, Math.max(0, (s - 0.14) / 0.24)); tahap.tiba?.(n, terang); if (ANAK[n]) tahap.tiba?.(ANAK[n], terang);
        if (p.t === 1) { g.scale.setScalar(1); g.position.y = y; }
      } }, t);
    }
    return tl.then(() => { for (const n of ['ruang', 'area_meja']) { diam[n].updateMatrix(); diam[n].matrixAutoUpdate = false; } tahap.selesai?.(); masukan = null; sibuk = false; cek(); });
  }
  return { cari, tekan, arahkan, masuk, status, HALANG, lepas: () => { gerakTerakhir = null; arahkan(null); }, get aktif() { return aktif; }, get sibuk() { return sibuk; } };
}
