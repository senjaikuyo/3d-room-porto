// Musik: kaset dengan tiga lagu. Lagunya dibunyikan pemutar di musik.js.
import { el } from './el.js';
import { LAGU, pemutar } from './musik.js';

const menit = d => `${Math.floor(d / 60)}:${String(Math.floor(d % 60)).padStart(2, '0')}`;
const gulungan = x => `<g class="gulung"><circle cx="${x}" cy="99" r="14" fill="#FFF8EC"/><circle cx="${x}" cy="99" r="5" fill="#6B2F3C"/>${[0, 90, 180, 270].map(a => `<path d="M${x - 2} 84h4v8h-4z" fill="#6B2F3C" transform="rotate(${a} ${x} 99)"/>`).join('')}</g>`;
const KASET = `<svg class="kaset" viewBox="0 0 300 190" aria-hidden="true"><rect x="2" y="2" width="296" height="186" rx="16" fill="#C4812F"/><rect x="22" y="20" width="256" height="112" rx="10" fill="#FFF8EC"/><path d="M22 52h256v10H22z" fill="#A8485A"/><path d="M22 66h256v6H22z" fill="#F3BE63"/><rect x="74" y="78" width="152" height="42" rx="21" fill="#6B2F3C"/>${gulungan(97)}${gulungan(203)}<path d="M62 188l14-40h148l14 40z" fill="#8A5A1F"/><text x="38" y="43"></text></svg>`;

export function musik() {
  const kiri = el('div', { innerHTML: KASET }), judul = el('b'), waktu = el('span'), isi = el('i'), garis = el('div', { className: 'garis' }, isi);
  const main = el('button', { type: 'button', onclick: () => pemutar.main ? pemutar.jeda() : pemutar.putar() }), lanjut = el('button', { type: 'button', textContent: 'Next', onclick: () => pemutar.putar((pemutar.nomor + 1) % LAGU.length) });
  const pilihan = LAGU.map((l, i) => el('button', { type: 'button', onclick: () => pemutar.putar(i) }, el('b', { textContent: l.nama }), el('span', { textContent: l.oleh })));
  garis.onpointerdown = e => { const r = garis.getBoundingClientRect(); pemutar.ke((e.clientX - r.left) / r.width * pemutar.lagu.lama); maju(); };
  kiri.append(el('p', {}, judul, waktu), garis, el('div', { className: 'aksi' }, main, lanjut));
  const a = el('article', { className: 'musik' }, kiri, el('ol', {}, ...pilihan.map(b => el('li', {}, b))));
  const maju = () => { const { posisi, lagu: l } = pemutar; waktu.textContent = `${menit(posisi)} / ${menit(l.lama)}`; isi.style.width = `${posisi / l.lama * 100}%`; };
  const segar = () => { a.classList.toggle('main', pemutar.main); main.textContent = pemutar.main ? 'Pause' : 'Play'; judul.textContent = kiri.querySelector('text').textContent = pemutar.lagu.nama; pilihan.forEach((b, i) => b.toggleAttribute('aria-current', i === pemutar.nomor)); maju(); };
  const henti = pemutar.saatBerubah(segar), jam = setInterval(maju, 250); segar();
  a.lepas = () => { henti(); clearInterval(jam); }; // lagunya tetap menemani walau jendelanya ditutup
  return a;
}
