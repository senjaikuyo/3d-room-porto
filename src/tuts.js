// Keyboard di meja ikut tertekan saat pengunjung mengetik di keyboard aslinya.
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
const DALAM = 0.05, SEBENTAR = 90;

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
      let a = Infinity, b = -Infinity, c = Infinity, d = -Infinity; for (const i of titik) { const x = R[i * 3], z = R[i * 3 + 2]; if (x < a) a = x; if (x > b) b = x; if (z < c) c = z; if (z > d) d = z; }
      if (b - a < 0.9 && d - c < 0.14) potongan.push({ g, posisi, titik, x: (a + b) / 2, z: (c + d) / 2, asal: titik.map(i => A[i * 3 + 1]), dalam: DALAM / skala, turun: 0, tekan: false });
    }
  });
  const baris = []; for (const q of potongan.sort((a, b) => a.z - b.z)) { const r = baris.find(r => Math.abs(r[0].z - q.z) < 0.05); if (r) r.push(q); else baris.push([q]); }
  const peta = {}; BARIS.forEach((b, i) => { const r = baris[i]?.sort((a, b) => a.x - b.x) ?? []; b.forEach((kode, j) => { if (r[j]) peta[kode] = r[j]; }); });
  for (const q of Object.values(peta)) q.g.setAttribute('position', q.posisi);
  return peta;
}

export function pasangTuts(keyboard, minta) {
  const peta = kenali(keyboard), bergerak = new Set(); let lalu = 0, jalan = false;
  function putar(t) {
    const dt = Math.min(0.05, Math.max(0, t - lalu) / 1000); lalu = t;
    for (const q of bergerak) {
      const ke = q.tekan ? 1 : 0; q.turun += (ke - q.turun) * (1 - Math.exp(-dt * (q.tekan ? 60 : 24)));
      if (Math.abs(ke - q.turun) < 0.01) { q.turun = ke; bergerak.delete(q); }
      const a = q.posisi.array; q.titik.forEach((i, j) => { a[i * 3 + 1] = q.asal[j] - q.turun * q.dalam; }); q.posisi.needsUpdate = true;
    }
    minta(); if (bergerak.size) requestAnimationFrame(putar); else jalan = false;
  }
  const gerak = q => { bergerak.add(q); if (!jalan) { jalan = true; lalu = performance.now(); requestAnimationFrame(putar); } };
  const cari = e => peta[KEMBAR[e.code] ?? e.code.replace(/^Numpad(?=\d)/, 'Digit')];
  const lepas = q => { q.tekan = false; gerak(q); };
  addEventListener('keydown', e => { const q = cari(e); if (!q || e.repeat || q.tekan) return; clearTimeout(q.tunda); q.tekan = true; q.sejak = performance.now(); gerak(q); suara.bunyi('tuts', 0.92 + Math.random() * 0.16); }, true);
  // Ketukan yang sangat cepat tetap terlihat turun.
  addEventListener('keyup', e => { const q = cari(e); if (q) q.tunda = setTimeout(lepas, Math.max(0, SEBENTAR - performance.now() + q.sejak), q); }, true);
  addEventListener('blur', () => { for (const q of Object.values(peta)) if (q.tekan) lepas(q); });
  return peta;
}
