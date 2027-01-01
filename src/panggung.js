// Kamar 3D: penggambar, kamera, pergantian waktu, layar pembuka, dan perjalanan ke laptop.
import * as THREE from 'three';
import gsap from 'gsap';
import { muatKamar } from './kamar.js';
import { buatKamera } from './kamera.js';
import { buatSentuh } from './sentuh.js';
import { buka, adaPanel } from './panel.js';
import { pemutar } from './musik.js';
import { suara } from './suara.js';
import { pasangLayar } from './layar.js';
import { buatLaptop } from './laptop.js';
import { pasangTuts } from './tuts.js';

export async function siapkan({ kanvas, muat, waktu, kemajuan }) {
  const renderer = new THREE.WebGLRenderer({ canvas: kanvas, antialias: true, powerPreference: 'high-performance' });
  const kecil = matchMedia('(pointer:coarse)').matches || (navigator.deviceMemory ?? 8) <= 4 || renderer.capabilities.maxTextureSize < 4096 || Math.min(screen.width, screen.height) < 700;
  const k = buatKamera(kanvas), { kamera, kendali, ukur, jaga } = k, adegan = new THREE.Scene();
  const kamar = await muatKamar(renderer, kecil, kemajuan);
  adegan.add(kamar.akar); adegan.background = kamar.warna.value;
  await kamar.siapkanMasuk();

  // Gambar ulang hanya kalau ada yang berubah. terbang = kamera sedang digerakkan animasi, bukan pengunjung.
  const keadaan = { terbang: false }; let jalan = false, sampai = 0, frame = 0, putus = false, terakhir = 0;
  const minta = () => { sampai = performance.now() + 120; if (!jalan) { jalan = true; requestAnimationFrame(putar); } };
  function putar(t) {
    // Selama video YouTube tampil, layar di atas 100 Hz digambar selang-seling, supaya keduanya tidak berebut kartu grafis.
    if (pemutar.kotak && t - terakhir < 9.5) return requestAnimationFrame(putar); terakhir = t;
    if (!keadaan.terbang && jaga()) sampai = performance.now() + 120;
    if (!putus) { renderer.render(adegan, kamera); frame++; }
    if (performance.now() < sampai) requestAnimationFrame(putar); else jalan = false;
  }
  const sekali = () => { if (!jalan) { jalan = true; sampai = 0; requestAnimationFrame(putar); } };
  kendali.addEventListener('change', minta); kendali.addEventListener('start', minta);
  const ukuran = () => { renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(innerWidth, innerHeight, false); };
  const sesuaikan = () => { if (!innerWidth || !innerHeight) return; ukuran(); ukur(innerWidth, innerHeight); minta(); };
  // Menggambar kamar dari kamera lain ke kanvas 2D. Layarnya langsung digambar ulang sebelum sempat tampil, jadi tidak berkedip.
  function potret(lain, kertas) {
    if (putus) return false;
    const g = renderer.domElement, besar = kertas.width > g.width || kertas.height > g.height;
    if (besar) { renderer.setPixelRatio(1); renderer.setSize(kertas.width, kertas.height, false); }
    const r = renderer.getPixelRatio(); renderer.setViewport(0, 0, kertas.width / r, kertas.height / r); renderer.render(adegan, lain);
    kertas.getContext('2d').drawImage(g, 0, g.height - kertas.height, kertas.width, kertas.height, 0, 0, kertas.width, kertas.height);
    if (besar) ukuran(); else renderer.setViewport(0, 0, innerWidth, innerHeight);
    renderer.render(adegan, kamera); return true;
  }
  addEventListener('resize', sesuaikan);
  kanvas.addEventListener('webglcontextlost', () => { putus = true; });
  kanvas.addEventListener('webglcontextrestored', () => kamar.pulihkan().then(() => { putus = false; minta(); }, () => location.reload()));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) minta(); });
  sesuaikan();

  let malam = false, pindah = false, mendesak = false;
  async function gantiWaktu() {
    if (pindah) return; pindah = mendesak = true;
    try {
      await kamar.siapkanMalam(); malam = !malam;
      document.documentElement.dataset.waktu = malam ? 'malam' : 'siang'; waktu(malam); suara.bunyi('klik');
      const warna = kamar.warnaLatar[malam ? 'malam' : 'siang'], w = new THREE.Color(warna);
      document.querySelector('meta[name=theme-color]').content = warna;
      gsap.to(kamar.warna.value, { r: w.r, g: w.g, b: w.b, duration: 0.8, ease: 'power1.inOut', onUpdate: minta });
      await gsap.to(kamar.campur, { value: malam ? 1 : 0, duration: 0.8, ease: 'power1.inOut', onUpdate: minta }); minta();
    } catch (e) { console.warn('Night mode could not load', e); } finally { pindah = mendesak = false; }
  }
  document.querySelector('#t-waktu').onclick = gantiWaktu;

  let tujuan = 'proyek'; // aplikasi yang terbuka saat laptop dimasuki
  const sentuh = buatSentuh({
    kanvas, kamera, benda: kamar.benda, diam: kamar.diam, tahap: kamar.masuk, minta,
    aksiLuar: async a => {
      if (a === 'waktu') return gantiWaktu();
      if (a === 'proyek') { const t = tujuan; tujuan = 'proyek'; return laptop.masuk(t); }
      if (adaPanel(a)) { kendali.enabled = false; await buka(a); kendali.enabled = true; sentuh.lepas(); }
    },
  });
  const layar = pasangLayar(kamar.benda.laptop, sekali);
  const laptop = buatLaptop({ k, keadaan, sentuh, minta, layar, potret, waktu: { get malam() { return malam; }, ganti: gantiWaktu } });
  // Semua bahan dan tekstur disiapkan selagi layar Start masih menutupi, jadi perpindahannya tidak tersendat.
  await renderer.compileAsync(adegan, kamera); renderer.render(adegan, kamera);
  if (new URLSearchParams(location.search).has('uji')) window.porto = { renderer, kamera, kendali, sentuh, kamar, adegan, laptop, pemutar, minta, mulai: false, get frame() { return frame; }, get malam() { return malam; } };

  let sepi = true; // tidak ada gerakan besar: tekstur tajam boleh dipasang
  const senggang = () => new Promise(r => { window.requestIdleCallback ? requestIdleCallback(r, { timeout: 1000 }) : setTimeout(r, 200); });
  // Kalau pengunjung sudah menekan gorden atau lampu, tekstur malam dipasang saat itu juga.
  const saatSepi = async () => { do await senggang(); while (!mendesak && (!sepi || sentuh.sibuk || keadaan.terbang)); };
  kamar.tajamkan(saatSepi, minta).catch(() => {}).then(() => kamar.siapkanMalam(saatSepi)).catch(() => {});

  // Lembar Start mengecil lalu jatuh, kamera mendekat, dan isi kamar datang satu per satu.
  async function mulai(aplikasi) {
    sepi = false;
    const datang = sentuh.masuk(1.3), pulang = kamera.position.clone(), q = { s: 1 };
    const jauh = () => { const d = pulang.clone().sub(kendali.target); d.applyAxisAngle(new THREE.Vector3(0, 1, 0), q.s * 0.2).multiplyScalar(1 + q.s * 0.16); kamera.position.copy(kendali.target).add(d); kamera.lookAt(kendali.target); minta(); };
    keadaan.terbang = true; kendali.enabled = false; jauh();
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    gsap.timeline({ onComplete: () => muat.remove() }).set(muat, { transformPerspective: 1200 })
      .to(muat.querySelectorAll('button'), { autoAlpha: 0, duration: 0.2 }, 0)
      .to(muat, { scale: 0.52, duration: 0.95, ease: 'sine.inOut' }, 0.05)
      .to(muat, { y: () => innerHeight * 1.3, rotationX: 32, rotationY: -14, rotationZ: -7, duration: 1, ease: 'power2.in' }, 0.55).call(pemutar.mulai, [], 0.9);
    // Ukuran jendela bisa berubah di tengah jalan: posisi pulangnya ikut dihitung lagi.
    const ubah = () => { pulang.copy(kamera.position); jauh(); }; addEventListener('resize', ubah);
    const pendaratan = gsap.to(q, { s: 0, duration: 2.6, delay: 0.9, ease: 'power3.out', onUpdate: jauh }).then(() => { removeEventListener('resize', ubah); keadaan.terbang = false; kendali.enabled = true; minta(); });
    await datang;
    sepi = true; if (window.porto) window.porto.mulai = true; minta();
    laptop.siapkan(); senggang().then(() => { const t = pasangTuts({ keyboard: kamar.benda.keyboard, kanvas, kamera, cari: sentuh.cari, minta }); if (window.porto) window.porto.tuts = t; });
    if (aplikasi) { tujuan = aplikasi; await pendaratan; sentuh.tekan('laptop'); }
  }
  return { mulai };
}
