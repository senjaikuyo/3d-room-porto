// Pintu masuk yang ringan: layar Start, panel, dan tombol. Kamar 3D dimuat di belakangnya (panggung.js).
import './gaya.css';
import { suara } from './suara.js';
import { pemutar } from './musik.js';
import { buka } from './panel.js';
import { ikon } from './ikon.js';
import { kembaliDariGithub } from './komentar.js';

const $ = s => document.querySelector(s), muat = $('#muat'), mulai = $('#mulai');
const pasang = (b, n) => { b.innerHTML = ikon(n); };
pasang($('#t-suara'), 'senyap'); pasang($('#t-waktu'), 'siang'); pasang($('#t-menu'), 'menu'); pasang($('.tutup'), 'silang');
$('#t-menu').onclick = () => buka('menu');
$('#t-suara').onclick = () => suara.atur(!suara.nyala);
suara.saatBerubah(nyala => { $('#t-suara').setAttribute('aria-pressed', nyala); pasang($('#t-suara'), nyala ? 'bunyi' : 'senyap'); });
const waktu = malam => { $('#t-waktu').setAttribute('aria-pressed', malam); pasang($('#t-waktu'), malam ? 'malam' : 'siang'); };
// Selama layar Start tampil, yang di belakangnya tidak bisa dijangkau.
$('#alat').inert = true;

// Baru masuk lewat GitHub: sesudah Start, laptop langsung terbuka di Komentar.
const tujuan = kembaliDariGithub() ? 'komentar' : null;
// Browser baru mengizinkan bunyi sesudah ada yang ditekan, jadi suaranya menyala bersama tombol Start.
const ditekan = new Promise(r => { mulai.onclick = () => { suara.atur(true); r(); }; if (mulai.dataset.tekan) mulai.onclick(); });

const siap = import('./panggung.js').then(m => m.siapkan({ kanvas: $('#kanvas'), muat, waktu, lagu: pemutar.mulai, kemajuan: p => mulai.style.setProperty('--maju', p) }));
async function jalankan() {
  await ditekan;
  let cepat = false; siap.then(() => { cepat = true; }, () => {}); await null;
  if (!cepat) { mulai.classList.add('tunggu'); mulai.lastElementChild.textContent = 'Loading'; mulai.setAttribute('aria-busy', 'true'); }
  const panggung = await siap; $('#alat').inert = false;
  await panggung.mulai(tujuan);
}
Promise.all([siap, jalankan()]).catch(e => {
  // 3D gagal: isi porto tetap bisa dibaca lewat Menu.
  console.error(e); muat.remove(); $('#kanvas').hidden = true; $('#t-waktu').hidden = true; $('#alat').inert = false; buka('menu');
});
