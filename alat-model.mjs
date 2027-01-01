// Model untuk web: node alat-model.mjs <mentah.glb>. Hasilnya kamar.glb (cadangan browser lama) dan kamar.bin (gzip, yang dipakai).
import { readFile, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { execFileSync } from 'node:child_process';
execFileSync(process.execPath, ['node_modules/@gltf-transform/cli/bin/cli.js', 'meshopt', process.argv[2], 'public/kamar.glb', '--level', 'high'], { stdio: 'ignore' });
const b = await readFile('public/kamar.glb'), z = gzipSync(b, { level: 9 }); await writeFile('public/kamar.bin', z);
console.log(`kamar.glb ${Math.round(b.length / 1024)} KB, kamar.bin ${Math.round(z.length / 1024)} KB`);
