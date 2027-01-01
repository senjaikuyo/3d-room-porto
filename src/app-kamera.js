// Kamera: bidik kamar dari sudut mana saja, lalu simpan jadi kartu pos.
import { MathUtils, Spherical } from 'three';
import { buatKamera } from './kamera.js';
import { el } from './el.js';
import { suara } from './suara.js';

const RASIO = 16 / 8.6, LEBAR = 1800, JUDUL = 'konnichiwa from senja folio~', PANAH = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const HURUF = { judul: '68px "Cherry Bomb One"', tanggal: '500 42px Mali' };

// Kartu pos ukuran penuh: foto, judul, dan tanggal, sama seperti yang tampil di jendela.
async function kartuPos(foto, tanggal) {
  const b = 48, c = el('canvas', { width: foto.width + b * 2, height: foto.height + b + 150 }), x = c.getContext('2d'), y = foto.height + b + 78;
  await Promise.all([HURUF.judul, HURUF.tanggal].map(f => document.fonts.load(f)));
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(foto, b, b);
  x.fillStyle = '#5A2A35'; x.textBaseline = 'middle'; x.font = HURUF.judul; x.fillText(JUDUL, b, y); x.font = HURUF.tanggal; x.textAlign = 'right'; x.fillText(tanggal, c.width - b, y);
  return new Promise(r => c.toBlob(r, 'image/jpeg', 0.92));
}

// potret(kamera, kanvas) menggambar kamar ke kanvas lain. sudut = letak kamera pengunjung sebelum masuk laptop.
export function kamera({ potret, sudut }) {
  const bidik = el('canvas', { tabIndex: 0, ariaLabel: 'The room. Drag or use the arrow keys to turn it.' }), foto = el('canvas', { width: LEBAR, height: Math.round(LEBAR / RASIO) }), k = buatKamera(bidik);
  const sekarang = new Date(), tanggal = sekarang.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  let beku = false, awal = true, sampai = 0, jalan = false;
  const gambar = () => { if (beku) bidik.getContext('2d').drawImage(foto, 0, 0, bidik.width, bidik.height); else potret(k.kamera, bidik); };
  function putar() {
    if (!bidik.clientWidth) { jalan = false; return; }
    if (!beku && k.jaga()) sampai = Math.max(sampai, performance.now() + 120);
    gambar(); if (performance.now() < sampai) requestAnimationFrame(putar); else jalan = false;
  }
  const minta = (lama = 120) => { sampai = Math.max(sampai, performance.now() + lama); if (!jalan) { jalan = true; requestAnimationFrame(putar); } };
  k.kendali.addEventListener('change', () => minta()); k.kendali.addEventListener('start', () => minta());
  bidik.onkeydown = e => {
    const p = PANAH[e.key]; if (!p || beku) return; e.preventDefault();
    const o = k.kendali, s = new Spherical().setFromVector3(k.kamera.position.clone().sub(o.target)); s.theta = MathUtils.clamp(s.theta + p[0] * 0.1, o.minAzimuthAngle, o.maxAzimuthAngle); s.phi = MathUtils.clamp(s.phi + p[1] * 0.08, o.minPolarAngle, o.maxPolarAngle);
    k.kamera.position.setFromSpherical(s).add(o.target); o.update(); minta();
  };
  const ukuran = new ResizeObserver(() => {
    const l = bidik.clientWidth, r = Math.min(devicePixelRatio, 2); if (!l) return;
    bidik.width = Math.round(l * r); bidik.height = Math.round(l / RASIO * r); k.ukur(l, l / RASIO);
    if (awal) { awal = false; const { arah, sasaran, jauh } = sudut(); k.kendali.target.copy(sasaran); k.kamera.position.copy(arah).multiplyScalar(jauh * k.jauh).add(sasaran); k.kendali.update(); }
    minta();
  }); ukuran.observe(bidik);
  const waktu = new MutationObserver(() => minta(1100)); waktu.observe(document.documentElement, { attributeFilter: ['data-waktu'] });

  const jepret = el('button', { type: 'button' }), simpan = el('button', { type: 'button', textContent: 'Save picture' }), pesan = el('span'), kilat = el('i');
  const tata = () => { k.kendali.enabled = !beku; simpan.hidden = !beku; jepret.textContent = beku ? 'Take another' : 'Take photo'; pesan.textContent = beku ? '' : 'Drag the picture to turn the room.'; };
  jepret.onclick = () => {
    if (!beku && !potret(k.kamera, foto)) return;
    beku = !beku; if (beku) { suara.bunyi('jepret'); kilat.animate([{ opacity: 0.95 }, { opacity: 0 }], { duration: 420, easing: 'ease-out' }); }
    tata(); minta();
  };
  simpan.onclick = async () => {
    const b = await kartuPos(foto, tanggal); if (!b) return;
    const d = sekarang, a = el('a', { href: URL.createObjectURL(b), download: `senja-folio-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.jpg` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); pesan.textContent = 'Postcard saved.';
  };
  tata(); pesan.setAttribute('aria-live', 'polite');
  const akar = el('article', {}, el('div', { className: 'kpos' }, el('div', { className: 'bidik' }, bidik, kilat), el('p', {}, el('b', { textContent: JUDUL }), el('span', { textContent: tanggal }))), el('div', { className: 'aksi' }, jepret, simpan, pesan));
  akar.lepas = () => { ukuran.disconnect(); waktu.disconnect(); k.kendali.dispose(); };
  return akar;
}
