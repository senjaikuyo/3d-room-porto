// Komentar pengunjung lewat giscus: disimpan di Discussions repo GitHub, tampil di dalam jendela laptop.
// Tidak ada kode luar yang dijalankan di halaman ini, hanya satu bingkai dari giscus.app saat aplikasinya dibuka.
const ASAL = 'https://giscus.app', KUNCI = 'giscus-session';
const REPO = { repo: 'senjaikuyo/3d-room-porto', repoId: 'R_kgDOWqEDeg', category: 'Announcements', categoryId: 'DIC_kwDOWqEDes4DO6nD' };
export const HALAMAN = `https://github.com/${REPO.repo}/discussions`;
const sesi = { ambil() { try { return JSON.parse(localStorage.getItem(KUNCI)) ?? ''; } catch { return ''; } }, taruh(v) { try { v ? localStorage.setItem(KUNCI, JSON.stringify(v)) : localStorage.removeItem(KUNCI); } catch { /* penyimpanan diblokir: masuknya tidak diingat */ } } };

// Sesudah masuk dengan GitHub, giscus kembali ke alamat ini dengan ?giscus=... Tandanya disimpan lalu dihapus dari alamat.
export function kembaliDariGithub() {
  const u = new URL(location.href), s = u.searchParams.get('giscus'); if (!s) return false;
  sesi.taruh(s); u.searchParams.delete('giscus'); history.replaceState(null, '', u); return true;
}

export function pasangKomentar(wadah, gagal) {
  const akar = document.documentElement, rumah = new URL(import.meta.env.BASE_URL, location.href).href.split(/[?#]/)[0], b = document.createElement('iframe');
  // Giscus hanya bisa mengambil warna dari alamat https. Saat dicoba di laptop sendiri, pakai warna bawaannya.
  const warna = () => { const m = akar.dataset.waktu === 'malam'; return location.protocol === 'https:' ? `${rumah}giscus/${m ? 'malam' : 'siang'}.css` : m ? 'dark_dimmed' : 'light'; };
  const muat = () => { b.src = `${ASAL}/en/widget?${new URLSearchParams({ ...REPO, origin: rumah, session: sesi.ambil(), theme: warna(), term: 'senja folio~', strict: 1, reactionsEnabled: 0, emitMetadata: 0, inputPosition: 'top', description: 'Comments from visitors of senja folio~.', backLink: rumah })}`; };
  b.title = 'Comments'; b.allow = 'clipboard-write'; wadah.append(b);
  let hidup = false; const lama = setTimeout(() => { if (!hidup) gagal(); }, 15000);
  const ganti = new MutationObserver(() => b.contentWindow?.postMessage({ giscus: { setConfig: { theme: warna() } } }, ASAL)); ganti.observe(akar, { attributeFilter: ['data-waktu'] });
  const dengar = e => {
    if (e.origin !== ASAL || e.source !== b.contentWindow || typeof e.data !== 'object' || !e.data.giscus) return;
    const { resizeHeight, signOut, error } = e.data.giscus;
    if (resizeHeight) { hidup = true; b.style.height = `${resizeHeight}px`; wadah.classList.add('siap'); }
    if (signOut) { sesi.taruh(''); muat(); }
    if (!error || error.includes('Discussion not found')) return; // belum ada komentar sama sekali
    if (/Bad credentials|Invalid state value|State has expired/.test(error) && sesi.ambil()) { sesi.taruh(''); muat(); } else { hidup = true; gagal(); }
  };
  addEventListener('message', dengar); muat();
  return () => { clearTimeout(lama); ganti.disconnect(); removeEventListener('message', dengar); };
}
