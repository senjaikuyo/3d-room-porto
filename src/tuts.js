// Keyboard di meja: tutsnya turun saat ditekan dengan tetikus atau jari, dan saat pengunjung mengetik di keyboard aslinya.
import * as THREE from 'three';
import { suara } from './suara.js';

const huruf = a => [...a].map(h => `Key${h}`);
// Susunan tuts di model, dari baris belakang ke depan.
const BARIS = [
  ['Escape', ...[...'1234567890'].map(a => `Digit${a}`), 'Minus', 'Equal'],
  ['Tab', ...huruf('QWERTYUIOP'), 'BracketLeft', 'BracketRight', 'Backslash'],
  ['CapsLock', ...huruf('ASDFGHJKL'), 'Semicolon', 'Quote', 'Enter', 'Delete'],
  ['ShiftLeft', ...huruf('ZXCVBNM'), 'Comma', 'Period', 'Slash', 'ShiftRight', 'ArrowUp'],
  ['ControlLeft', 'MetaLeft', 'AltLeft', 'Space', 'AltRight', 'ArrowLeft', 'ArrowDown', 'ArrowRight'],
];
// Tuts yang tidak ada di model memakai tetangganya.
const KEMBAR = { Backspace: 'Equal', Backquote: 'Escape', NumpadEnter: 'Enter', ControlRight: 'ArrowLeft', MetaRight: 'AltRight', ContextMenu: 'AltRight' };
const DALAM = 0.05, SELA = 0.06; // SELA = sejauh ini dari tuts masih dianggap kena

const bulat = a => Math.round(a * 1e4) + 65536; // tiga angka 17 bit muat dalam satu kunci
// Semua tuts menyatu dalam satu mesh, jadi tiap tuts dikenali dari segitiga yang saling menyambung.
function kenali(keyboard) {
  const potongan = [], v = new THREE.Vector3();
  keyboard.traverse(o => {
    if (!o.isMesh) return;
    const g = o.geometry, p = g.attributes.position, n = p.count, A = new Float32Array(n * 3), R = new Float32Array(n * 3), u = new Uint32Array(n), sama = new Map();
    const akar = i => { while (u[i] !== i) i = u[i] = u[u[i]]; return i; };
    for (let i = 0; i < n; i++) {
      u[i] = i; v.fromBufferAttribute(p, i).toArray(A, i * 3); v.applyMatrix4(o.matrix).toArray(R, i * 3);
      const k = (bulat(R[i * 3]) * 131072 + bulat(R[i * 3 + 1])) * 131072 + bulat(R[i * 3 + 2]), j = sama.get(k); if (j === undefined) sama.set(k, i); else u[i] = akar(j);
    }
    const I = g.index; for (let i = 0; i < I.count; i += 3) { const a = akar(I.getX(i)); u[akar(I.getX(i + 1))] = a; u[akar(I.getX(i + 2))] = a; }
    const kelompok = new Map(); for (let i = 0; i < n; i++) { const a = akar(i); if (kelompok.has(a)) kelompok.get(a).push(i); else kelompok.set(a, [i]); }
    const posisi = new THREE.BufferAttribute(A, 3), skala = v.setFromMatrixScale(o.matrix).y;
    for (const titik of kelompok.values()) {
      let a = Infinity, b = -Infinity, c = Infinity, d = -Infinity, bawah = Infinity; for (const i of titik) { const x = R[i * 3], z = R[i * 3 + 2]; if (x < a) a = x; if (x > b) b = x; if (z < c) c = z; if (z > d) d = z; bawah = Math.min(bawah, R[i * 3 + 1]); }
      // Kaki di bawah keyboard ukurannya mirip tuts, jadi yang dipakai cuma potongan di atas badannya.
      if (b - a < 0.9 && d - c < 0.14 && bawah > 0.06) potongan.push({ g, posisi, titik, x: (a + b) / 2, z: (c + d) / 2, lebar: (b - a) / 2, tebal: (d - c) / 2, asal: titik.map(i => A[i * 3 + 1]), dalam: DALAM / skala, turun: 0, tekan: false });
    }
  });
  const baris = []; for (const q of potongan.sort((a, b) => a.z - b.z)) { const r = baris.find(r => Math.abs(r[0].z - q.z) < 0.05); if (r) r.push(q); else baris.push([q]); }
  const peta = {}; BARIS.forEach((b, i) => { const r = baris[i]?.sort((a, b) => a.x - b.x) ?? []; b.forEach((kode, j) => { if (r[j]) peta[kode] = r[j]; }); });
  for (const q of Object.values(peta)) q.g.setAttribute('position', q.posisi);
  return peta;
}

export function pasangTuts({ keyboard, kanvas, kamera, cari: benda, minta }) {
  const peta = kenali(keyboard), bergerak = new Set(); let lalu = 0, jalan = false;
  function putar(t) {
    const dt = Math.min(0.05, Math.max(0, t - lalu) / 1000); lalu = t;
    for (const q of bergerak) {
      const ke = q.tekan ? 1 : 0; q.turun += (ke - q.turun) * (1 - Math.exp(-dt * (q.tekan ? 60 : 24)));
      if (Math.abs(ke - q.turun) < 0.01) { q.turun = ke; if (q.tekan && q.dilepas) q.tekan = false; else bergerak.delete(q); }
      const a = q.posisi.array; q.titik.forEach((i, j) => { a[i * 3 + 1] = q.asal[j] - q.turun * q.dalam; }); q.posisi.needsUpdate = true;
    }
    minta(); if (bergerak.size) requestAnimationFrame(putar); else jalan = false;
  }
  const gerak = q => { bergerak.add(q); if (!jalan) { jalan = true; lalu = performance.now(); requestAnimationFrame(putar); } };
  const cari = e => peta[KEMBAR[e.code] ?? e.code.replace(/^Numpad(?=\d)/, 'Digit')];
  // Ketukan secepat apa pun tetap turun sampai dasar dulu, baru naik.
  const lepas = q => { q.dilepas = true; gerak(q); }, tekan = q => { if (q.tekan && !q.dilepas) return; q.tekan = true; q.dilepas = false; gerak(q); suara.bunyi('tuts', 0.92 + Math.random() * 0.16); };
  addEventListener('keydown', e => { const q = cari(e); if (q && !e.repeat) tekan(q); }, true);
  addEventListener('keyup', e => { const q = cari(e); if (q?.tekan) lepas(q); }, true);
  addEventListener('blur', () => { for (const q of Object.values(peta)) if (q.tekan) lepas(q); });

  // Tetikus dan jari: tuts yang paling dekat dengan titik sentuhnya. Kalau digeser, tutsnya dilepas karena yang diputar kamarnya.
  const sinar = new THREE.Raycaster(), layar = new THREE.Vector2(); let jari = null;
  function dibawah(e) {
    const r = kanvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (benda(x, y, 0) !== 'keyboard') return null;
    sinar.setFromCamera(layar.set(x / r.width * 2 - 1, 1 - y / r.height * 2), kamera);
    const kena = sinar.intersectObject(keyboard)[0]; if (!kena) return null;
    const p = keyboard.worldToLocal(kena.point), jauh = q => Math.hypot(Math.max(0, Math.abs(p.x - q.x) - q.lebar), Math.max(0, Math.abs(p.z - q.z) - q.tebal));
    const q = Object.values(peta).reduce((a, b) => jauh(b) < jauh(a) ? b : a); return jauh(q) < SELA ? q : null;
  }
  const angkat = () => { if (jari) lepas(jari.q); jari = null; };
  kanvas.addEventListener('pointerdown', e => { angkat(); const q = e.isPrimary && !e.button && dibawah(e); if (q) { jari = { q, x: e.clientX, y: e.clientY }; tekan(q); } });
  addEventListener('pointermove', e => { if (jari && e.isPrimary && Math.hypot(e.clientX - jari.x, e.clientY - jari.y) > (e.pointerType === 'touch' ? 12 : 6)) angkat(); });
  addEventListener('pointerup', angkat); addEventListener('pointercancel', angkat);
  return peta;
}
