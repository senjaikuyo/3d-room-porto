// Foto layar laptop: taruh foto di foto-layar/, lalu jalankan `npm run foto`. Urutannya menurut nama berkas.
import { readdir, rm, writeFile, mkdir } from 'node:fs/promises';
import sharp from 'sharp';
const isi = (await readdir('foto-layar')).filter(f => /\.(jpe?g|png|webp|avif)$/i.test(f)).sort((a, b) => a.localeCompare(b, 'id', { numeric: true })).slice(0, 6);
await mkdir('public/layar', { recursive: true });
for (const f of await readdir('public/layar')) if (/^foto-\d+\.webp$/.test(f)) await rm(`public/layar/${f}`);
const nama = [];
for (const [i, f] of isi.entries()) {
  const n = `foto-${i + 1}.webp`; nama.push(n);
  // rotate() membaca arah kamera; data lokasi di foto ikut terbuang karena metadata tidak disalin.
  const r = await sharp(`foto-layar/${f}`).rotate().resize(1024, 620, { fit: 'cover', position: 'attention' }).webp({ quality: 74 }).toFile(`public/layar/${n}`);
  console.log(f, '->', n, Math.round(r.size / 1024), 'KB');
}
await writeFile('src/foto.json', JSON.stringify(nama) + '\n');
console.log(nama.length ? `${nama.length} foto dipasang` : 'Belum ada foto, layar memakai wallpaper bawaan');

// Gambar karya: taruh di foto-karya/ dengan nama proyeknya, misalnya inside-co.png atau eyelens.jpg.
await mkdir('foto-karya', { recursive: true }); await mkdir('public/karya', { recursive: true });
const karya = {};
for (const f of (await readdir('foto-karya')).filter(f => /\.(jpe?g|png|webp|avif)$/i.test(f)).sort()) {
  const k = f.replace(/\.\w+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-'); karya[k] = `${k}.webp`;
  const r = await sharp(`foto-karya/${f}`).rotate().resize(1200, 675, { fit: 'cover', position: 'attention' }).webp({ quality: 78 }).toFile(`public/karya/${k}.webp`);
  console.log(f, '->', karya[k], Math.round(r.size / 1024), 'KB');
}
await writeFile('src/karya.json', JSON.stringify(karya) + '\n');
console.log(Object.keys(karya).length ? `${Object.keys(karya).length} gambar karya dipasang` : 'Belum ada gambar karya');
