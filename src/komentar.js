// Komentar pengunjung lewat giscus: disimpan di Discussions repo GitHub, tampil di dalam jendela laptop.
// Tidak ada kode luar yang dijalankan di halaman ini, hanya satu bingkai dari giscus.app saat aplikasinya dibuka.
import { el, tautan } from './el.js';
import { ikon } from './ikon.js';

const ASAL = 'https://giscus.app', KUNCI = 'giscus-session';
const REPO = { repo: 'senjaikuyo/3d-room-porto', repoId: 'R_kgDOWqEDeg', category: 'Announcements', categoryId: 'DIC_kwDOWqEDes4DO6nD' };
const sesi = { ambil() { try { return JSON.parse(localStorage.getItem(KUNCI)) ?? ''; } catch { return ''; } }, taruh(v) { try { v ? localStorage.setItem(KUNCI, JSON.stringify(v)) : localStorage.removeItem(KUNCI); } catch { /* penyimpanan diblokir: masuknya tidak diingat */ } } };
let maunya = false; // yang tampil saat aplikasinya dibuka: daftar komentar, atau tempat menulis

// Sesudah masuk dengan GitHub, giscus kembali ke alamat ini dengan ?giscus=... Tandanya disimpan lalu dihapus dari alamat.
// Orang yang baru masuk mau menulis, jadi tempat menulisnya yang dibuka.
export function kembaliDariGithub() {
  const u = new URL(location.href), s = u.searchParams.get('giscus'); if (!s) return false;
  sesi.taruh(s); maunya = true; u.searchParams.delete('giscus'); history.replaceState(null, '', u); return true;
}

export function komentar() {
  const akar = document.documentElement, rumah = new URL(import.meta.env.BASE_URL, location.href).href.split(/[?#]/)[0];
  const b = el('iframe', { title: 'Comments', allow: 'clipboard-write' }), wadah = el('div', { className: 'giscus' }, el('p', { className: 'tunggu', textContent: 'Loading comments' }), b);
  const tombol = [['Comments', 'balon'], ['Write', 'pena']].map(([nama, gambar], i) => el('button', { type: 'button', innerHTML: ikon(gambar) + nama, onclick: () => pilih(i === 1) }));
  const a = el('article', {}, el('div', { className: 'tab' }, ...tombol), wadah); let menulis = maunya, siap = false, jumlah, lama; maunya = false;
  // Giscus hanya bisa mengambil warna dari alamat https. Saat dicoba di laptop sendiri, pakai warna bawaannya.
  // Akhiran #tulis dibaca public/giscus/*.css untuk menampilkan tempat menulis, bukan daftar komentarnya.
  const warna = () => { const m = akar.dataset.waktu === 'malam'; return location.protocol === 'https:' ? `${rumah}giscus/${m ? 'malam' : 'siang'}.css${menulis ? '#tulis' : ''}` : m ? 'dark_dimmed' : 'light'; };
  const kirimWarna = () => b.contentWindow?.postMessage({ giscus: { setConfig: { theme: warna() } } }, ASAL);
  const tandai = () => tombol.forEach((t, i) => t.setAttribute('aria-pressed', menulis === (i === 1)));
  const pilih = v => { menulis = v; tandai(); if (siap) kirimWarna(); a.parentElement.scrollTop = 0; };
  const gagal = () => a.replaceChildren(el('p', { textContent: "Comments can't load here yet. You can still write one on GitHub." }), tautan('Open on GitHub', `https://github.com/${REPO.repo}/discussions`));
  const muat = () => { siap = false; clearTimeout(lama); lama = setTimeout(gagal, 15000); b.src = `${ASAL}/en/widget?${new URLSearchParams({ ...REPO, origin: rumah, session: sesi.ambil(), theme: warna(), term: 'senja folio~', strict: 1, reactionsEnabled: 0, emitMetadata: 1, inputPosition: 'top', description: 'Comments from visitors of senja folio~.', backLink: rumah })}`; };
  const ganti = new MutationObserver(() => { if (siap) kirimWarna(); }); ganti.observe(akar, { attributeFilter: ['data-waktu'] });
  const dengar = e => {
    if (e.origin !== ASAL || e.source !== b.contentWindow || typeof e.data !== 'object' || !e.data.giscus) return;
    const { resizeHeight, signOut, error, discussion } = e.data.giscus;
    if (signOut) { sesi.taruh(''); return muat(); } // pesan keluar selalu membawa galat "State has expired", padahal tidak ada yang rusak
    if (!siap) { siap = true; clearTimeout(lama); kirimWarna(); } // tombolnya mungkin sudah ditekan sebelum giscus siap mendengar
    if (resizeHeight) { b.style.height = `${resizeHeight}px`; wadah.classList.add('siap'); }
    if (discussion) { if (menulis && discussion.totalCommentCount > jumlah) pilih(false); jumlah = discussion.totalCommentCount; } // komentarnya terkirim: perlihatkan di daftar
    if (!error) return;
    if (error.includes('Discussion not found')) jumlah ??= 0; // belum ada komentar sama sekali
    else if (/Bad credentials|Invalid state value|State has expired/.test(error) && sesi.ambil()) { sesi.taruh(''); muat(); }
    else if (jumlah === undefined) gagal(); // kalau komentarnya sudah tampil, galat sesaat dibiarkan supaya tulisan orang tidak hilang
  };
  addEventListener('message', dengar); tandai(); muat();
  a.lepas = () => { clearTimeout(lama); ganti.disconnect(); removeEventListener('message', dengar); };
  return a;
}
