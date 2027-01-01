// Pemutar resmi YouTube di pojok kamar. Videonya berat, jadi baru dimuat kalau lagunya dipilih dan langsung dibuang sesudahnya.
// Syarat YouTube: terlihat selama berbunyi, ukurannya minimal 200x200, dan tidak ada yang ditaruh di atasnya.
import { el } from './el.js';
import { ikon } from './ikon.js';

const ASAL = 'https://www.youtube-nocookie.com', KERAS = 50, judul = el('b'), oleh = el('span');
let lagu, kotak = null, bingkai, sapaan, tersambung, mau = true, main = false, posisi = 0;

const kirim = pesan => bingkai.contentWindow?.postMessage(JSON.stringify(pesan), ASAL);
// Perintah baru didengar sesudah pemutarnya menjawab. Sebelum itu, keinginan terakhir disimpan di "mau".
const suruh = (func, ...args) => { if (tersambung) kirim({ event: 'command', func, args }); };
addEventListener('message', e => {
  if (e.origin !== ASAL || !kotak || e.source !== bingkai.contentWindow) return;
  const { info } = JSON.parse(e.data);
  if (!tersambung) { tersambung = true; clearInterval(sapaan); suruh('setVolume', KERAS); suruh(mau ? 'playVideo' : 'pauseVideo'); }
  if (info?.currentTime !== undefined) posisi = info.currentTime;
  if (info?.playerState === undefined) return;
  const jalan = info.playerState === 1 || info.playerState === 3; // berbunyi, atau sedang memuat
  if (jalan !== main) { main = jalan; tube.kabar(); }
});

function muat(l) {
  const dari = l === lagu ? Math.floor(posisi) : 0, lama = bingkai; lagu = l; posisi = dari; tersambung = false; clearInterval(sapaan); judul.textContent = l.nama; oleh.textContent = l.oleh;
  bingkai = el('iframe', {
    title: `${l.nama}, ${l.oleh}`, allow: 'autoplay; encrypted-media', referrerPolicy: 'strict-origin-when-cross-origin',
    src: `${ASAL}/embed/${l.id}?${new URLSearchParams({ autoplay: 1, loop: 1, playlist: l.id, start: dari, playsinline: 1, rel: 0, enablejsapi: 1, origin: location.origin })}`,
    // YouTube tidak bisa dijangkau dari jaringan pengunjung: sesudah 15 detik kotaknya disingkirkan.
    onload() { let n = 0; clearInterval(sapaan); sapaan = setInterval(() => { if (++n > 60) tube.tutup(); else kirim({ event: 'listening', id: 1, channel: 'widget' }); }, 250); },
  });
  if (kotak) return lama.replaceWith(bingkai);
  kotak = el('aside', { id: 'radio', ariaLabel: 'Music player' }, bingkai, el('p', {}, judul, oleh), el('button', { type: 'button', ariaLabel: 'Stop the music', innerHTML: ikon('silang'), onclick: () => tube.tutup() }));
  document.body.append(kotak); document.documentElement.toggleAttribute('data-radio', true); // selama kotaknya ada, panel memberi tempat lewat CSS
}

export const tube = {
  kabar() {}, get main() { return main; }, get posisi() { return posisi; },
  // Letak kotaknya, supaya laptop tidak menutupinya.
  get kotak() { return kotak; },
  putar(l) { mau = true; if (kotak && l === lagu) suruh('playVideo'); else { muat(l); tube.kabar(); } },
  jeda() { mau = false; suruh('pauseVideo'); },
  ke(detik) { posisi = detik; suruh('seekTo', detik, true); },
  tutup() { if (!kotak) return; clearInterval(sapaan); kotak.remove(); kotak = null; main = false; document.documentElement.toggleAttribute('data-radio', false); tube.kabar(); },
  // Panel dibuka di lapisan browser yang paling depan. Kotaknya ikut naik ke sana, supaya videonya tidak tertutup.
  angkat(v) { if (!kotak?.showPopover) return; kotak.popover = v ? 'manual' : null; if (v) kotak.showPopover(); },
};
