// Kamera terbang ke layar laptop, lalu desktopnya dipasang tepat di atas layar itu.
import * as THREE from 'three';
import gsap from 'gsap';
import { LAYAR } from './layar.js';
import { pemutar } from './musik.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), { miring, pusat } = LAYAR;
const tegak = V(0, Math.sin(miring), Math.cos(miring)), atas = V(0, Math.cos(miring), -Math.sin(miring));

export function buatLaptop({ k, keadaan, sentuh, minta, layar, potret, waktu }) {
  const { kamera, kendali } = k, alat = document.querySelector('#alat');
  let modul; const siapkan = () => modul ??= import('./os.js');
  // Kotak lagu harus tetap terlihat, jadi laptopnya memakai sisa tempat di sampingnya, atau di atasnya kalau jendelanya tegak.
  const sisa = { kiri: 0, bawah: 0 };
  const ukurSisa = () => { const r = pemutar.kotak, miring = innerWidth > innerHeight; return { kiri: r && miring ? r.offsetLeft + r.offsetWidth : 0, bawah: r && !miring ? innerHeight - r.offsetTop : 0 }; };
  const sempit = () => innerWidth - sisa.kiri < 700 || innerHeight - sisa.bawah < 480;
  // Layar laptop mengisi 84% tinggi atau 92% lebar tempatnya.
  const depan = () => pusat.clone().addScaledVector(tegak, Math.max(LAYAR.tinggi / 0.84 / (1 - sisa.bawah / innerHeight), LAYAR.lebar / 0.92 / kamera.aspect / (1 - sisa.kiri / innerWidth)) / 2 / Math.tan(kamera.fov * Math.PI / 360));
  function kotakLayar() {
    kamera.updateMatrixWorld();
    const P = (x, y) => { const q = pusat.clone().add(V(x * LAYAR.lebar / 2, 0, 0)).addScaledVector(atas, y * LAYAR.tinggi / 2).project(kamera); return [(q.x + 1) * innerWidth / 2, (1 - q.y) * innerHeight / 2]; };
    const [a, b] = [P(-1, 1), P(1, -1)]; return { left: a[0], top: a[1], width: b[0] - a[0], height: b[1] - a[1], borderRadius: (b[0] - a[0]) * LAYAR.sudut / LAYAR.lebar };
  }
  const penuh = () => ({ left: 8 + sisa.kiri, top: 8, width: innerWidth - 16 - sisa.kiri, height: innerHeight - 16 - sisa.bawah, borderRadius: 14 });

  async function masuk(aplikasi = 'proyek') {
    const gambar = await layar; siapkan();
    sentuh.lepas(); kendali.enabled = false; keadaan.terbang = true; alat.inert = true;
    const sasaran = kendali.target.clone(), asal = kamera.position.clone().sub(sasaran), t = { k: 0 }; let jauh = k.jauh, os; Object.assign(sisa, ukurSisa());
    const taruh = () => {
      const a = asal.clone().multiplyScalar(k.jauh / jauh).add(sasaran), c = depan(), b = c.clone().addScaledVector(tegak, 5).add(V(0, 0.8, 0)), s = 1 - t.k;
      kamera.position.set(0, 0, 0).addScaledVector(a, s * s).addScaledVector(b, 2 * s * t.k).addScaledVector(c, t.k * t.k);
      const m = Math.min(1, t.k * 1.3); kamera.lookAt(sasaran.clone().lerp(pusat, m * m * (3 - 2 * m)));
      kamera.setViewOffset(innerWidth, innerHeight, -sisa.kiri / 2 * t.k, sisa.bawah / 2 * t.k, innerWidth, innerHeight); minta();
    };
    const pas = () => { taruh(); if (!os) return; Object.assign(os.el.style, Object.fromEntries(Object.entries(sempit() ? penuh() : kotakLayar()).map(([n, v]) => [n, `${v}px`]))); os.sempit(sempit()); };
    // Kotak lagunya muncul atau ditutup selagi laptop dipakai: laptopnya bergeser pelan.
    const geser = () => { const s = ukurSisa(); if (s.kiri !== sisa.kiri || s.bawah !== sisa.bawah) gsap.to(sisa, { ...s, duration: 0.45, ease: 'power2.inOut', overwrite: true, onUpdate: pas }); }, henti = pemutar.saatBerubah(geser);
    await Promise.all([gsap.to(t, { k: 1, duration: 1.7, ease: 'power2.inOut', onUpdate: taruh }), gsap.to(alat, { autoAlpha: 0, duration: 0.3 }), gambar.kunci()]); taruh();

    os = (await siapkan()).nyalakan({ gambar: gambar.gambar(), nomor: gambar.nomor, pilih: gambar.pilih, waktu, potret, sudut: () => ({ sasaran, arah: asal.clone().normalize(), jauh: asal.length() / jauh }) });
    pas(); if (sempit()) gsap.from(os.el, { ...kotakLayar(), duration: 0.45, ease: 'power2.inOut', onComplete: pas });
    const ubah = () => { Object.assign(sisa, ukurSisa()); pas(); }; addEventListener('resize', ubah);
    await gsap.fromTo(os.el, { opacity: 0 }, { opacity: 1, duration: 0.3 }); os.mulai(aplikasi);

    await os.selesai; removeEventListener('resize', ubah); henti(); gsap.killTweensOf(sisa);
    if (sempit()) await gsap.to(os.el, { ...kotakLayar(), opacity: 0, duration: 0.35, ease: 'power2.in' }); else await gsap.to(os.el, { opacity: 0, duration: 0.25 });
    os.el.remove(); gambar.lepas(); gsap.to(alat, { autoAlpha: 1, duration: 0.4, delay: 0.7 });
    await gsap.to(t, { k: 0, duration: 1.35, ease: 'power2.inOut', onUpdate: taruh }); taruh(); kamera.clearViewOffset();
    jauh = k.jauh; kendali.update(); keadaan.terbang = false; kendali.enabled = true; alat.inert = false; minta();
  }
  return { masuk, siapkan };
}
