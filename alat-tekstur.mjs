// PNG hasil Blender -> AVIF (yang dipakai) dan WebP (cadangan browser lama), sekalian ambil warna latar dari tepi lantai.
import sharp from 'sharp'; import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
const [, , dari] = process.argv; mkdirSync('public/tekstur', { recursive: true });
const latar = existsSync('src/poros.json') ? JSON.parse(readFileSync('src/poros.json')).latar ?? {} : {};
const simpan = (s, nama, avif, webp) => Promise.all([s.clone().avif({ quality: avif, effort: 4, chromaSubsampling: '4:4:4' }).toFile(`public/tekstur/${nama}.avif`), s.clone().webp({ quality: webp, effort: 6, smartSubsample: webp > 60 }).toFile(`public/tekstur/${nama}.webp`)]);
await Promise.all(['kamar', 'meja'].map(async n => { const f = `${dari}/${n}-kosong.png`; if (existsSync(f)) await simpan(sharp(f).resize(1280, 1280), `${n}-kosong`, 42, 58); }));
await Promise.all(['siang', 'malam'].flatMap(w => ['kamar', 'meja', 'latar'].map(async n => {
  const f = `${dari}/${n}-${w}.png`; if (!existsSync(f)) return;
  if (n === 'latar') {
    await simpan(sharp(f), `latar-${w}`, 70, 88);
    const { data, info } = await sharp(f).raw().toBuffer({ resolveWithObject: true }); const c = [0, 0, 0]; let k = 0;
    for (let a = 0; a < 360; a++) { const x = Math.round(info.width / 2 * (1 + .93 * Math.cos(a / 57.2958))), y = Math.round(info.height / 2 * (1 + .93 * Math.sin(a / 57.2958))); for (let i = 0; i < 3; i++) c[i] += data[(y * info.width + x) * info.channels + i]; k++; }
    latar[w] = '#' + c.map(v => Math.round(v / k).toString(16).padStart(2, '0')).join('');
  } else for (const s of [4096, 2048]) await simpan(sharp(f).resize(s, s, { kernel: 'lanczos3' }), `${n}-${w}-${s}`, s > 3000 ? 50 : 54, s > 3000 ? 73 : 78);
})));
writeFileSync('src/poros.json', JSON.stringify({ latar, benda: JSON.parse(readFileSync(`${dari}/benda.json`)) })); console.log(latar);
