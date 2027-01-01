import isi from './isi.json';
import { suara } from './suara.js';
import { hati, logo } from './ikon.js';
import karya from './karya.json';

const el = (tag, props = {}, ...anak) => { const e = Object.assign(document.createElement(tag), props); e.append(...anak); return e; };
const luar = (label, url) => el('a', { className: 'tombol', href: url, target: '_blank', rel: 'noopener', textContent: label });
// Deretan logo tanpa tulisan. Namanya tetap dibacakan pembaca layar.
export const deretLogo = a => el('div', { className: 'logo' }, ...a.map(x => el('a', { href: x.url, target: '_blank', rel: 'noopener', ariaLabel: x.nama, innerHTML: logo(x.ikon) })));
const d = document.querySelector('#panel'), kotak = d.querySelector('.kotak'), judul = d.querySelector('#judul'), badan = d.querySelector('.isi'), gambar = d.querySelector('.gambar');
let selesai;

function susun(nama) {
  const x = isi[nama], a = [];
  if (x.kartu) { const p = isi.proyek.daftar.find(p => p.nama === x.kartu); return [el('p', { className: 'alat-pakai', textContent: p.alat }), el('p', { textContent: p.teks }), el('div', { className: 'baris' }, luar(p.label, p.tautan))]; }
  for (const p of x.paragraf ?? []) a.push(el('p', { textContent: p }));
  for (const p of x.daftar ?? []) a.push(el('section', { className: 'butir' }, el('h2', { textContent: p.nama }), el('p', { className: 'alat-pakai', textContent: p.alat }), el('p', { textContent: p.teks }), ...(p.tautan ? [luar(p.label, p.tautan)] : []), ...(p.kecil ? [el('p', { className: 'kecil', textContent: p.kecil })] : [])));
  if (x.ikon) a.push(deretLogo(x.ikon));
  for (const k of x.kelompok ?? []) a.push(el('section', { className: 'butir' }, el('h2', { textContent: k.nama }), el('p', { textContent: k.isi })));
  if (x.tautan) a.push(el('div', { className: 'baris' }, ...x.tautan.map(t => luar(t.label, t.url))));
  if (x.pilihan) a.push(el('div', { className: 'baris' }, ...x.pilihan.map(n => el('button', { className: 'tombol', type: 'button', textContent: isi[n].judul, onclick: () => tampil(n) }))));
  return a;
}
// Gambar karya dipakai kalau ada di folder foto-karya/. Kalau belum, kartu memakai layar konsolnya.
export const gambarKarya = nama => { const k = nama.toLowerCase().replace(/[^a-z0-9]+/g, '-'); return karya[k] ? `${import.meta.env.BASE_URL}karya/${karya[k]}` : null; };
function tampil(nama) {
  const kartu = isi[nama].kartu, foto = kartu && gambarKarya(kartu); kotak.classList.toggle('kartu', !!kartu); gambar.hidden = !kartu;
  if (kartu) gambar.replaceChildren(foto ? el('img', { src: foto, alt: `Tampilan ${kartu}` }) : el('div', { className: 'layar-konsol', innerHTML: hati }));
  judul.textContent = isi[nama].judul; badan.replaceChildren(...susun(nama)); badan.scrollTop = 0; judul.focus({ preventScroll: true });
}
const gerak = (dari, ke, atur) => kotak.animate([{ transform: `scale(${dari})`, opacity: dari < 1 ? 0 : 1 }, { transform: `scale(${ke})`, opacity: ke < 1 ? 0 : 1 }], atur);

export const adaPanel = nama => nama in isi;
export function buka(nama) {
  if (d.open) { tampil(nama); return Promise.resolve(); }
  d.showModal(); tampil(nama); suara.bunyi('buka'); gerak(0.85, 1, { duration: 320, easing: 'cubic-bezier(.34,1.56,.64,1)' });
  return new Promise(r => { selesai = r; });
}
let menutup = false;
async function tutup() {
  if (menutup || !d.open) return; menutup = true; suara.bunyi('tutup');
  await gerak(1, 0.9, { duration: 140, easing: 'ease-in' }).finished.catch(() => {});
  d.close(); menutup = false;
}
d.querySelector('.tutup').onclick = tutup;
d.addEventListener('cancel', e => { e.preventDefault(); tutup(); });
d.addEventListener('click', e => { if (e.target === d) tutup(); });
d.addEventListener('close', () => { selesai?.(); selesai = null; });
