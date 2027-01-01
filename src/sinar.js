// Mencari benda di bawah kursor. Segitiga tiap benda dikelompokkan per 32 dengan kotak pembatas,
// jadi dari 120 ribu segitiga hanya puluhan yang benar-benar dihitung.
import * as THREE from 'three';

const ISI = 32, v = new THREE.Vector3();
// Posisi dihitung sekali dalam koordinat kamar, pada letak asli bendanya.
export function bentuk(nama, meshes, geser = 0) {
  let n = 0; for (const m of meshes) n += m.geometry.index.count;
  const t = new Float32Array(n * 3); let j = 0;
  for (const m of meshes) { const p = m.geometry.attributes.position, i = m.geometry.index; for (let a = 0; a < i.count; a++) { v.fromBufferAttribute(p, i.getX(a)).applyMatrix4(m.matrixWorld); t[j++] = v.x; t[j++] = v.y; t[j++] = v.z + geser; } }
  const banyak = Math.ceil(n / 3 / ISI), k = new Float32Array((banyak + 1) * 6);
  const ukur = (o, a, b) => { for (let s = 0; s < 3; s++) { k[o + s] = Infinity; k[o + 3 + s] = -Infinity; } for (let a1 = a; a1 < b; a1++) { const s = a1 % 3; if (t[a1] < k[o + s]) k[o + s] = t[a1]; if (t[a1] > k[o + 3 + s]) k[o + 3 + s] = t[a1]; } };
  for (let g = 0; g < banyak; g++) ukur(g * 6, g * ISI * 9, Math.min(t.length, (g + 1) * ISI * 9));
  ukur(banyak * 6, 0, t.length);
  return { nama, t, k, banyak };
}

const arah = new THREE.Vector3(), asal = new THREE.Vector3();
let ox, oy, oz, dx, dy, dz;
// Jarak masuk ke kotak, atau Infinity kalau meleset.
function kotak(k, o) {
  const a = (k[o] - ox) / dx, b = (k[o + 3] - ox) / dx, c = (k[o + 1] - oy) / dy, d = (k[o + 4] - oy) / dy, e = (k[o + 2] - oz) / dz, f = (k[o + 5] - oz) / dz;
  const dekat = Math.max(Math.min(a, b), Math.min(c, d), Math.min(e, f)), jauh = Math.min(Math.max(a, b), Math.max(c, d), Math.max(e, f));
  return jauh >= Math.max(dekat, 0) ? dekat : Infinity;
}
function segitiga(t, i) {
  const ax = t[i], ay = t[i + 1], az = t[i + 2], e1x = t[i + 3] - ax, e1y = t[i + 4] - ay, e1z = t[i + 5] - az, e2x = t[i + 6] - ax, e2y = t[i + 7] - ay, e2z = t[i + 8] - az;
  const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz;
  if (Math.abs(det) < 1e-12) return Infinity;
  const sx = ox - ax, sy = oy - ay, sz = oz - az, u = (sx * px + sy * py + sz * pz) / det; if (u < 0 || u > 1) return Infinity;
  const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, w = (dx * qx + dy * qy + dz * qz) / det; if (w < 0 || u + w > 1) return Infinity;
  const r = (e2x * qx + e2y * qy + e2z * qz) / det; return r > 0 ? r : Infinity;
}
// x dan y dalam -1..1. Mengembalikan nama benda terdekat, atau null.
export function tembus(kamera, x, y, daftar) {
  asal.setFromMatrixPosition(kamera.matrixWorld); arah.set(x, y, 0.5).unproject(kamera).sub(asal).normalize();
  ox = asal.x; oy = asal.y; oz = asal.z; dx = arah.x || 1e-9; dy = arah.y || 1e-9; dz = arah.z || 1e-9;
  let paling = Infinity, nama = null;
  for (const b of daftar) {
    if (kotak(b.k, b.banyak * 6) >= paling) continue;
    for (let g = 0; g < b.banyak; g++) {
      if (kotak(b.k, g * 6) >= paling) continue;
      for (let i = g * ISI * 9, akhir = Math.min(b.t.length, i + ISI * 9); i < akhir; i += 9) { const r = segitiga(b.t, i); if (r < paling) { paling = r; nama = b.nama; } }
    }
  }
  return nama;
}
