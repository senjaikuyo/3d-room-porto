// Tiga lagu lewat pemutar resmi YouTube, jadi tidak ada berkas lagu di situs ini.
// Syarat YouTube: pemutarnya terlihat selama berbunyi, ukurannya minimal 200x200, dan tidak ada yang ditaruh di atasnya.
import { suara } from './suara.js';
import { el } from './el.js';
import { ikon } from './ikon.js';

const ASAL = 'https://www.youtube-nocookie.com', KERAS = 50;
// Lagu pertama menyala sendiri saat pengunjung masuk. lama = detik.
export const LAGU = [
  { nama: '2:23 AM', oleh: 'Sharou', id: 'slt_Bav8nsQ', lama: 196 },
  { nama: 'Color Your Night', oleh: 'Persona 3 Reload', id: 'j9Sn1nFGQQ8', lama: 227 },
  { nama: 'Mice on Venus', oleh: 'C418, Minecraft', id: 'DZ47H84Bc_Q', lama: 282 },
];

const pendengar = new Set(), kabari = () => pendengar.forEach(f => f());
const judul = el('b'), oleh = el('span');
let nomor = 0, posisi = 0, main = false, mau = true, kotak = null, bingkai, tersambung, sapaan, giliran = 0;

const kirim = pesan => bingkai.contentWindow?.postMessage(JSON.stringify(pesan), ASAL);
// Selama kotaknya tampak, panel memberi tempat untuknya lewat CSS ([data-radio]).
const tampak = v => { kotak.hidden = !v; document.documentElement.toggleAttribute('data-radio', v); };
// Perintah baru didengar sesudah pemutarnya menjawab. Sebelum itu, keinginan terakhir disimpan di "mau".
const suruh = (func, ...args) => { if (tersambung) kirim({ event: 'command', func, args }); };
addEventListener('message', e => {
  if (e.origin !== ASAL || !kotak || e.source !== bingkai.contentWindow) return;
  const { id, info } = JSON.parse(e.data); if (id !== giliran) return; // masih dari lagu sebelumnya
  if (!tersambung) { tersambung = true; clearInterval(sapaan); suruh('setVolume', KERAS); suruh(mau ? 'playVideo' : 'pauseVideo'); }
  if (info?.currentTime !== undefined) posisi = info.currentTime;
  if (info?.playerState === undefined) return;
  const jalan = info.playerState === 1 || info.playerState === 3; // berbunyi, atau sedang memuat
  if (jalan !== main) { main = jalan; kabari(); }
});

function pasang() {
  bingkai = el('iframe', { allow: 'autoplay; encrypted-media', referrerPolicy: 'strict-origin-when-cross-origin' });
  bingkai.onload = () => { clearInterval(sapaan); tersambung = false; let n = 0; sapaan = setInterval(() => { if (++n > 60) copot(); else kirim({ event: 'listening', id: giliran, channel: 'widget' }); }, 250); };
  kotak = el('aside', { id: 'radio', ariaLabel: 'Music player' }, bingkai, el('p', {}, judul, oleh), el('button', { type: 'button', ariaLabel: 'Stop the music', innerHTML: ikon('silang'), onclick: berhenti }));
  muat(); document.body.append(kotak); tampak(true);
}
// YouTube tidak bisa dijangkau dari jaringan pengunjung: kotaknya disingkirkan.
function copot() { clearInterval(sapaan); tampak(false); kotak.remove(); kotak = null; main = false; kabari(); }
function muat() {
  const l = LAGU[nomor]; posisi = 0; tersambung = false; giliran++; clearInterval(sapaan); judul.textContent = l.nama; oleh.textContent = l.oleh; bingkai.title = `${l.nama}, ${l.oleh}`;
  bingkai.src = `${ASAL}/embed/${l.id}?${new URLSearchParams({ autoplay: 1, loop: 1, playlist: l.id, playsinline: 1, rel: 0, enablejsapi: 1, origin: location.origin })}`;
}
function mainkan() { mau = true; if (kotak) { tampak(true); suruh('playVideo'); } else pasang(); kabari(); }
function jeda() { mau = false; suruh('pauseVideo'); }
function berhenti() { if (!kotak) return; jeda(); tampak(false); kabari(); }

export const pemutar = {
  get main() { return main; }, get nomor() { return nomor; }, get lagu() { return LAGU[nomor]; }, get posisi() { return Math.min(posisi, LAGU[nomor].lama); },
  // Letak kotaknya, supaya laptop tidak menutupinya.
  get kotak() { return kotak && !kotak.hidden ? kotak : null; },
  // Panel dibuka di lapisan browser yang paling depan. Kotaknya ikut naik ke sana, supaya videonya tidak tertutup.
  angkat(v) { if (!kotak?.showPopover) return; kotak.popover = v ? 'manual' : null; if (v) kotak.showPopover(); },
  // Dipanggil sekali sesudah layar Start pergi. Sejak itu lagunya ikut tombol suara.
  mulai() { suara.saatBerubah(nyala => nyala ? mainkan() : berhenti()); if (suara.nyala) mainkan(); },
  putar(n = nomor) { if (n !== nomor) { nomor = n; if (kotak) muat(); } if (suara.nyala) mainkan(); else suara.atur(true); },
  jeda, ke(detik) { posisi = detik; suruh('seekTo', detik, true); },
  saatBerubah(f) { pendengar.add(f); return () => pendengar.delete(f); },
};
