// Kegiatan GitHub yang publik. Server memperbarui datanya tiap 6 jam lewat deploy/github.sh.
import { el, tautan } from './el.js';

const AKUN = 'https://github.com/senjaikuyo', HARI = 864e5;
const tanggal = d => d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', ...(Date.now() - d > 330 * HARI && { year: 'numeric' }) });
const tingkat = n => [1, 3, 7, 15].filter(b => n >= b).length;

function grafik({ jumlah, mulai, hari }) {
  const awal = new Date(`${mulai}T00:00`), geser = awal.getDay(), K = 13, minggu = Math.ceil((hari.length + geser) / 7);
  const kotak = hari.map((n, i) => { const d = new Date(awal); d.setDate(d.getDate() + i); const k = (i + geser) / 7 | 0; return `<rect class="g${tingkat(n)}" x="${k * K}" y="${(i + geser) % 7 * K}" width="10.5" height="10.5" rx="2.500" style="--k:${k}"><title>${tanggal(d)}: ${n || 'tidak ada'} kontribusi</title></rect>`; });
  const g = el('div', { innerHTML: `<svg viewBox="0 0 ${minggu * K - 2.5} ${7 * K - 2.5}">${kotak.join('')}</svg>` }).firstChild; g.setAttribute('role', 'img'); g.setAttribute('aria-label', `Grafik ${jumlah} kontribusi setahun terakhir`);
  return g;
}
const isi = d => [
  el('p', { className: 'angka' }, el('b', { textContent: d.jumlah.toLocaleString('id-ID') }), ' kontribusi setahun terakhir'), grafik(d), el('h2', { textContent: 'Terakhir dikerjakan' }),
  el('ul', {}, ...d.repo.slice(0, 4).map(([nama, t]) => el('li', {}, el('a', { href: `${AKUN}/${nama}`, target: '_blank', rel: 'noopener' }, el('b', { textContent: nama }), el('span', { textContent: tanggal(new Date(t)) }))))),
];
export function github() {
  const a = el('article', { className: 'gh' }, el('p', { textContent: 'Memuat kegiatan' }));
  fetch(`${import.meta.env.BASE_URL}github.json`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => a.replaceChildren(...isi(d)))
    .catch(() => a.replaceChildren(el('p', { textContent: 'Datanya belum bisa dimuat di sini. Kamu tetap bisa melihatnya di GitHub.' }), tautan('Buka GitHub', AKUN)));
  return a;
}
