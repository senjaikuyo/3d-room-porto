// Laptop yang bisa dipakai: jendela bisa digeser, diubah ukurannya, dikecilkan, dan ada terminalnya.
import './os.css';
import isi from './isi.json';
import { ikon, hati } from './ikon.js';
import { pasangKomentar, HALAMAN } from './komentar.js';
import { gambarKarya, deretLogo } from './panel.js';
import { suara } from './suara.js';
import { el, tautan } from './el.js';
import { kamera } from './app-kamera.js';
import { musik } from './app-musik.js';
import { github } from './app-github.js';

const paragraf = a => a.map(t => el('p', { textContent: t }));
const gambar = isi => `<svg viewBox="0 0 48 48" aria-hidden="true">${isi}</svg>`;
const LOGO = {
  proyek: gambar('<path d="M5 12a4 4 0 0 1 4-4h9l5 5h16a4 4 0 0 1 4 4v20H5z" fill="#C4812F"/><path d="M10 16h28v14H10z" fill="#FFF8EC"/><path d="M5 21h38v17a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z" fill="#F3BE63"/>'),
  inside: gambar('<rect x="3" y="11" width="42" height="27" rx="9" fill="#34466B"/><rect x="13" y="15" width="22" height="19" rx="2.500" fill="#F2B36B"/><path d="M19.500 19h3v1.500h3V19h3v1.500H30V24h-1.500v1.500H27V27h-1.500v1.500h-3V27H21v-1.500h-1.500V24H18v-3.500h1.500z" fill="#B8324A"/><path d="M7 23h1.700v-1.700h1.600V23H12v1.600h-1.700v1.700H8.700v-1.700H7z" fill="#FFF8EC"/><circle cx="40" cy="21.500" r="1.900" fill="#E2543F"/><circle cx="38.300" cy="26.500" r="1.900" fill="#F3BE63"/>'),
  tentang: gambar('<rect x="4" y="9" width="40" height="30" rx="4" fill="#FFF8EC"/><path d="M4 13a4 4 0 0 1 4-4h32a4 4 0 0 1 4 4v3H4z" fill="#A8485A"/><circle cx="16" cy="25" r="4.500" fill="#6B2F3C"/><path d="M8.500 35c.5-7 14.500-7 15 0z" fill="#6B2F3C"/><path d="M28 23h11v2.500H28zM28 29h8v2.500h-8z" fill="#D9B98F"/>'),
  kontak: gambar('<rect x="4" y="10" width="40" height="29" rx="4" fill="#FFF8EC"/><path d="M5.500 37.500 20 24h8l14.500 13.500A4 4 0 0 1 40 39H8a4 4 0 0 1-2.500-1.500z" fill="#F0DABB"/><path d="M5.200 11.200A4 4 0 0 1 8 10h32a4 4 0 0 1 2.800 1.200L27 26.500a4.300 4.300 0 0 1-6 0z" fill="#E6C595"/><circle cx="24" cy="25" r="4.600" fill="#C23B2C"/>'),
  komentar: gambar('<path d="M10 6h28a6 6 0 0 1 6 6v18a6 6 0 0 1-6 6H24l-9.500 7.500V36H10a6 6 0 0 1-6-6V12a6 6 0 0 1 6-6z" fill="#A8485A"/><path d="M17.500 15v12.500M30.500 17c0 6.500-13 3.500-13 9" fill="none" stroke="#FFF8EC" stroke-width="2.800" stroke-linecap="round"/><circle cx="17.500" cy="14" r="3.400" fill="#F3BE63"/><circle cx="30.500" cy="15.500" r="3.400" fill="#F3BE63"/><circle cx="17.500" cy="28.500" r="3.400" fill="#F3BE63"/>'),
  kamera: gambar('<rect x="4" y="13" width="40" height="27" rx="5" fill="#6B2F3C"/><path d="M16 13l3-5h10l3 5z" fill="#6B2F3C"/><path d="M4 20h40v6H4z" fill="#A8485A"/><circle cx="24" cy="27" r="9.500" fill="#FFF8EC"/><circle cx="24" cy="27" r="6" fill="#34466B"/><circle cx="22" cy="25" r="1.800" fill="#FFF8EC"/><circle cx="38" cy="17" r="1.800" fill="#F3BE63"/>'),
  musik: gambar('<rect x="4" y="10" width="40" height="28" rx="4" fill="#C4812F"/><rect x="9" y="14" width="30" height="15" rx="3" fill="#FFF8EC"/><circle cx="17" cy="21.500" r="4" fill="#6B2F3C"/><circle cx="31" cy="21.500" r="4" fill="#6B2F3C"/><circle cx="17" cy="21.500" r="1.500" fill="#FFF8EC"/><circle cx="31" cy="21.500" r="1.500" fill="#FFF8EC"/><path d="M13 38l2.500-6h17L35 38z" fill="#8A5A1F"/>'),
  github: gambar('<rect x="5" y="7" width="38" height="34" rx="6" fill="#FFF8EC"/><path fill="#F0D6A8" d="M11 13h6v6h-6zM31 21h6v6h-6zM11 29h6v6h-6z"/><path fill="#D99A4A" d="M21 13h6v6h-6zM11 21h6v6h-6zM31 29h6v6h-6z"/><path fill="#8C3A4A" d="M31 13h6v6h-6zM21 21h6v6h-6zM21 29h6v6h-6z"/>'),
  catatan: gambar('<rect x="9" y="5" width="31" height="38" rx="3.500" fill="#4F8644"/><rect x="13" y="5" width="27" height="38" rx="3" fill="#FFF8EC"/><path d="M18 14h17v2.300H18zM18 21h17v2.300H18zM18 28h11v2.300H18z" fill="#C9AE8B"/><path d="M6.500 12h6v2.600h-6zM6.500 22.500h6v2.600h-6zM6.500 33h6v2.600h-6z" fill="#6E5148"/>'),
  terminal: gambar('<rect x="4" y="8" width="40" height="32" rx="5" fill="#33232F"/><path d="M4 13a5 5 0 0 1 5-5h30a5 5 0 0 1 5 5v2H4z" fill="#5A4052"/><path d="m11 21 6 5-6 5" fill="none" stroke="#F3BE63" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 31h10" stroke="#FFF8EC" stroke-width="3" stroke-linecap="round"/>'),
  setelan: gambar('<rect x="5" y="7" width="38" height="34" rx="6" fill="#8FA6C4"/><path d="M12 16h24M12 24h24M12 32h24" stroke="#FFF8EC" stroke-width="3" stroke-linecap="round"/><circle cx="19" cy="16" r="4" fill="#34466B"/><circle cx="31" cy="24" r="4" fill="#34466B"/><circle cx="16" cy="32" r="4" fill="#34466B"/>'),
};
const NAMA = { proyek: 'Projects', inside: 'Inside Co', tentang: 'About', kontak: 'Contact', komentar: 'Comments', kamera: 'Camera', musik: 'Music', github: 'GitHub', catatan: 'Notes', terminal: 'Terminal', setelan: 'Settings' };
// Nama yang diketik di terminal, misalnya "open projects".
const KETIK = Object.fromEntries(Object.entries(NAMA).map(([k, n]) => [n.toLowerCase().split(' ')[0], k]));
const KUNCI = 'catatan', CONTOH = 'Write anything here. Your note is saved in this browser only.';
const RUMAH = '<svg viewBox="0 0 48 44" aria-hidden="true"><path d="M4 21 24 4l20 17M9 18v22h30V18M20 40V28h8v12"/></svg>';
const simpanan = { ambil() { try { return localStorage.getItem(KUNCI); } catch { return null; } }, taruh(t) { try { localStorage.setItem(KUNCI, t); } catch { /* penyimpanan diblokir: catatan hilang saat halaman ditutup */ } } };

export function nyalakan({ gambar: foto, nomor, pilih, waktu, potret, sudut }) {
  const meja = el('div', { className: 'meja' }), bar = el('div', { className: 'bar' }), tugas = el('div', { className: 'tugas' }), jam = el('time');
  const os = el('div', { id: 'os', tabIndex: -1 }, meja, bar); os.setAttribute('role', 'dialog'); os.setAttribute('aria-modal', 'true'); os.setAttribute('aria-label', "Afif's laptop");
  const ada = {}, dibuka = Date.now(); let z = 1, aktif = null, sempit = false, mati;
  const selesai = new Promise(r => { mati = r; });
  const latar = i => { os.style.setProperty('--foto', `url("${foto[i]}")`); nomor = i; }; latar(nomor);
  const gerak = (e, a, ms) => e.animate(a, { duration: ms, easing: 'cubic-bezier(.2,.8,.3,1)' }).finished.catch(() => {});

  // ---------- isi tiap jendela
  const rincian = p => {
    const g = gambarKarya(p.nama);
    return [...(g ? [el('img', { src: g, alt: `${p.nama} preview` })] : []), el('h2', { textContent: p.nama }), el('p', { className: 'alat-pakai', textContent: p.alat }), el('p', { textContent: p.teks }), ...(p.tautan ? [tautan(p.label, p.tautan)] : []), ...(p.kecil ? [el('p', { className: 'kecil', textContent: p.kecil })] : [])];
  };
  const ISI = {
    proyek() {
      const kanan = el('article'), kiri = el('nav', { ariaLabel: 'Project list' });
      const pilihProyek = (b, p) => { for (const x of kiri.children) x.toggleAttribute('aria-current', x === b); kanan.replaceChildren(...rincian(p)); kanan.scrollTop = 0; };
      for (const p of isi.proyek.daftar) { const b = el('button', { type: 'button', textContent: p.nama }); b.onclick = () => pilihProyek(b, p); kiri.append(b); }
      pilihProyek(kiri.firstChild, isi.proyek.daftar[0]); return el('div', { className: 'berkas' }, kiri, kanan);
    },
    inside() { const p = isi.proyek.daftar.find(p => p.nama === isi.inside.kartu), a = rincian(p); if (a[0].tagName !== 'IMG') a.unshift(el('div', { className: 'layar-konsol', innerHTML: hati })); return el('article', { className: 'game' }, ...a); },
    tentang: () => el('article', {}, ...paragraf(isi.tentang.paragraf), el('h2', { textContent: isi.skill.judul }), el('dl', {}, ...isi.skill.kelompok.flatMap(k => [el('dt', { textContent: k.nama }), el('dd', { textContent: k.isi })]))),
    kontak: () => el('article', {}, deretLogo(isi.kontak.ikon)),
    komentar, kamera: () => kamera({ potret, sudut }), musik, github,
    catatan() { const t = el('textarea', { value: simpanan.ambil() ?? '', placeholder: CONTOH, ariaLabel: 'Notes', spellcheck: false }); t.oninput = () => simpanan.taruh(t.value); return t; },
    terminal,
    setelan() {
      const saklar = (label, nyala, ubah) => { const i = el('input', { type: 'checkbox', checked: nyala }); i.setAttribute('role', 'switch'); i.onchange = () => ubah(i.checked); return el('label', { className: 'saklar' }, label, i); };
      const pilihan = foto.map((f, i) => { const b = el('button', { type: 'button', ariaLabel: `Wallpaper ${i + 1}` }); b.style.backgroundImage = `url("${f}")`; b.setAttribute('aria-pressed', i === nomor); b.onclick = () => { pilih(i); latar(i); pilihan.forEach((x, n) => x.setAttribute('aria-pressed', n === i)); }; return b; });
      const bunyi = saklar('Sound', suara.nyala, v => suara.atur(v)), a = el('article', {}, el('h2', { textContent: 'Wallpaper' }), el('div', { className: 'pilihan' }, ...pilihan), el('h2', { textContent: 'Room' }),
        saklar('Night mode', waktu.malam, () => waktu.ganti()), bunyi); a.lepas = suara.saatBerubah(v => { bunyi.lastChild.checked = v; }); return a;
    },
  };
  function komentar() {
    const wadah = el('div', { className: 'giscus' }, el('p', { className: 'tunggu', textContent: 'Loading comments' })), a = el('article', {}, wadah);
    a.lepas = pasangKomentar(wadah, () => wadah.replaceChildren(el('p', { textContent: "Comments can't load here yet. You can still write one on GitHub." }), tautan('Open on GitHub', HALAMAN)));
    return a;
  }
  function terminal() {
    const keluar = el('div', { className: 'hasil' }), m = el('input', { ariaLabel: 'Terminal command', autocomplete: 'off', spellcheck: false }), TANDA = 'guest@senja:~$'; m.setAttribute('autocapitalize', 'off'); keluar.setAttribute('aria-live', 'polite');
    const kotak = el('div', { className: 'term' }, keluar, el('label', {}, el('span', { textContent: TANDA }), m)), tulis = (...t) => keluar.append(...t.map(x => el('p', { textContent: x })));
    const tabel = a => el('dl', {}, ...a.flatMap(([k, v]) => [el('dt', { textContent: k }), el('dd', { textContent: v })])), aplikasi = Object.keys(KETIK).join(', ');
    const berkas = Object.fromEntries(isi.proyek.daftar.map(p => [`${p.nama.toLowerCase().replace(/\s+/g, '-')}.txt`, p])), riwayat = []; let r = 0;
    const waktuKamar = (malam, sudah, jadi) => () => { if (waktu.malam === malam) tulis(sudah); else { waktu.ganti(); tulis(jadi); } };
    const PERINTAH = {
      help: () => keluar.append(tabel([['ls', 'list the projects'], ['cat <file>', 'read one project'], ['open <app>', aplikasi], ['fetch', 'about this computer'], ['night, day', 'change the time in the room'], ['clear', 'clear the screen'], ['exit', 'go back to the room']])),
      ls: () => tulis(...Object.keys(berkas)),
      cat(a) { const n = a && [a, `${a}.txt`].find(x => Object.hasOwn(berkas, x)); if (!n) return tulis(a ? `cat: ${a}: no such file` : 'Try: cat inside-co.txt'); const p = berkas[n]; tulis(`${p.nama} (${p.alat})`, p.teks, ...(p.tautan ? [p.tautan] : [])); },
      open(a) { if (a && Object.hasOwn(KETIK, a)) buka(KETIK[a]); else tulis(`Apps: ${aplikasi}`); },
      fetch() { const d = Math.floor((Date.now() - dibuka) / 1000), k = el('div', { className: 'fetch', innerHTML: RUMAH }); k.append(tabel([['Place', 'senja folio~'], ['Real PC', 'CachyOS, Hyprland'], ['Screen', `${os.clientWidth} x ${os.clientHeight}`], ['Uptime', `${d >= 60 ? `${Math.floor(d / 60)} min ` : ''}${d % 60} s`], ['Time', waktu.malam ? 'night' : 'day']])); keluar.append(k); },
      night: waktuKamar(true, "It's already night.", 'The lamp is on.'), day: waktuKamar(false, "It's already day.", 'Good morning.'),
      clear: () => keluar.replaceChildren(), exit: () => mati(),
    };
    Object.assign(PERINTAH, { neofetch: PERINTAH.fetch, fastfetch: PERINTAH.fetch }); tulis('Welcome. Type help to see the commands.');
    m.onkeydown = e => {
      if (e.key === 'Enter') {
        const b = m.value.trim(), [p, a] = b.toLowerCase().split(/\s+/); m.value = ''; tulis(`${TANDA} ${b}`); if (b) { riwayat.push(b); r = riwayat.length; }
        if (p) if (Object.hasOwn(PERINTAH, p)) PERINTAH[p](a); else if (Object.hasOwn(KETIK, p)) buka(KETIK[p]); else tulis(`${p}: command not found. Type help.`);
        kotak.scrollTop = kotak.scrollHeight;
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); r = Math.max(0, Math.min(riwayat.length, r + (e.key === 'ArrowUp' ? -1 : 1))); m.value = riwayat[r] ?? ''; }
      else if (e.key === 'Tab' && m.value) { const k = m.value.split(' '), c = [...(k.length > 1 ? [...Object.keys(berkas), ...Object.keys(KETIK)] : Object.keys(PERINTAH))].find(x => x.startsWith(k.at(-1).toLowerCase())); if (c) { e.preventDefault(); k[k.length - 1] = c; m.value = k.join(' '); } }
    };
    kotak.onclick = () => { if (!getSelection().toString()) m.focus({ preventScroll: true }); }; return kotak;
  }

  // ---------- jendela
  const depan = n => { aktif = n; const j = ada[n]; j.el.style.zIndex = ++z; for (const [k, v] of Object.entries(ada)) { v.el.classList.toggle('depan', k === n); v.tombol.toggleAttribute('aria-current', k === n); } };
  const berikut = () => { aktif = null; const n = Object.entries(ada).filter(([, v]) => !v.el.hidden).sort((a, b) => b[1].el.style.zIndex - a[1].el.style.zIndex)[0]?.[0]; for (const v of Object.values(ada)) { v.el.classList.remove('depan'); v.tombol.removeAttribute('aria-current'); } if (n) depan(n); else os.focus({ preventScroll: true }); };
  const KELUAR = [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(24px) scale(.94)' }];
  async function kecilkan(n) { const j = ada[n]; await gerak(j.el, KELUAR, 140); j.el.hidden = true; berikut(); }
  const lepasIsi = (j, ditutup) => j.el.querySelector('article')?.lepas?.(ditutup); // ditutup = lewat tombol X, bukan karena pulang ke kamar
  async function tutup(n) { const j = ada[n]; delete ada[n]; lepasIsi(j, true); j.tombol.remove(); await gerak(j.el, KELUAR, 140); j.el.remove(); berikut(); }
  function buka(n) {
    const lama = ada[n]; suara.bunyi('klik');
    if (lama) { const tadi = lama.el.hidden; lama.el.hidden = false; depan(n); if (tadi) gerak(lama.el, [...KELUAR].reverse(), 180); return fokus(lama.el); }
    const i = Object.keys(ada).length % 5, judul = el('b', { textContent: NAMA[n] }), t = (nama, gbr, f) => el('button', { type: 'button', innerHTML: ikon(gbr), ariaLabel: `${nama} ${NAMA[n]}`, onclick: f });
    const penuh = () => j.classList.toggle('penuh');
    const kepala = el('header', { ondblclick: e => { if (!e.target.closest('button')) penuh(); } }, judul, t('Minimize', 'kecil', () => kecilkan(n)), el('span', { className: 'lebar' }, t('Maximize', 'besar', penuh)), t('Close', 'silang', () => tutup(n)));
    const sudut = el('div', { className: 'sudut' }), j = el('section', { className: `jendela j-${n}`, tabIndex: -1, ariaLabel: NAMA[n] }, kepala, el('div', { className: 'badan' }, ISI[n]()), sudut);
    if (n === 'proyek' && !isi.proyek.daftar.some(p => gambarKarya(p.nama))) j.classList.add('polos'); // tanpa gambar, jendelanya cukup pendek
    j.addEventListener('pointerdown', () => { if (ada[n] && aktif !== n) depan(n); }, true); j.addEventListener('focusin', () => { if (ada[n] && aktif !== n) depan(n); });
    const seret = (pegangan, mulai) => { pegangan.onpointerdown = e => { if (e.button || e.target.closest('button') || sempit || j.classList.contains('penuh')) return; const f = mulai(e); pegangan.setPointerCapture(e.pointerId); pegangan.onpointermove = f; pegangan.onpointerup = pegangan.onpointercancel = () => { pegangan.onpointermove = null; }; }; };
    const jepit = (v, a, b) => Math.max(a, Math.min(b, v));
    seret(kepala, e => { const a = e.clientX - j.offsetLeft, b = e.clientY - j.offsetTop; return m => { j.style.left = `${jepit(m.clientX - a, 190 - j.offsetWidth, meja.clientWidth - 130)}px`; j.style.top = `${jepit(m.clientY - b, 0, meja.clientHeight - 40)}px`; }; });
    seret(sudut, e => { const a = e.clientX - j.offsetWidth, b = e.clientY - j.offsetHeight; return m => { j.style.width = `${jepit(m.clientX - a, 300, meja.clientWidth)}px`; j.style.height = `${jepit(m.clientY - b, 200, meja.clientHeight)}px`; }; });
    const tombol = el('button', { type: 'button', innerHTML: LOGO[n], title: NAMA[n], ariaLabel: NAMA[n], onclick: () => { if (!j.hidden && aktif === n) kecilkan(n); else buka(n); } });
    ada[n] = { el: j, tombol }; meja.append(j); const { offsetLeft, offsetWidth } = deret.lastChild; // jendela dibuka di kanan ikon selama muat, dan tidak lewat tepi layar
    Object.assign(j.style, { left: `max(0px,min(max(16%,${offsetLeft + offsetWidth + 10}px) + ${i * 4}%,100% - ${j.offsetWidth + 10}px))`, top: `max(0px,min(${6 + i * 4.5}%,100% - ${j.offsetHeight + 8}px))` });
    tugas.append(tombol); depan(n); gerak(j, [{ opacity: 0, transform: 'translateY(14px) scale(.95)' }, { opacity: 1, transform: 'none' }], 220); fokus(j);
  }
  // Di HP papan ketik tidak langsung muncul menutupi layar.
  const fokus = j => ((!matchMedia('(pointer:coarse)').matches && j.querySelector('textarea,.term input')) || j).focus({ preventScroll: true });

  const deret = el('div', { className: 'ikon' }, ...Object.keys(ISI).map(n => el('button', { type: 'button', innerHTML: `${LOGO[n]}<span>${NAMA[n]}</span>`, onclick: () => buka(n) }))); meja.append(deret);
  const pulang = el('button', { type: 'button', className: 'pulang', innerHTML: `${ikon('pulang')}<span>Back to the room</span>`, onclick: () => mati() }); pulang.setAttribute('aria-label', 'Back to the room');
  bar.append(pulang, tugas, jam);
  const detak = () => { const d = new Date(); jam.textContent = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); jam.title = d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); }; detak(); const d = setInterval(detak, 5000);
  // Esc, atau tombol kembali di Android lewat CloseWatcher.
  const esc = e => { if (e.key === 'Escape') mati(); }; addEventListener('keydown', esc);
  let penjaga; try { penjaga = new CloseWatcher(); penjaga.onclose = () => mati(); } catch { /* browser lama: cukup Esc */ }
  document.body.append(os); os.focus({ preventScroll: true });
  return { el: os, mulai: buka, sempit: v => { sempit = v; os.classList.toggle('sempit', v); }, selesai: selesai.then(() => { clearInterval(d); Object.values(ada).forEach(j => lepasIsi(j)); removeEventListener('keydown', esc); penjaga?.destroy(); os.inert = true; suara.bunyi('tutup'); }) };
}
