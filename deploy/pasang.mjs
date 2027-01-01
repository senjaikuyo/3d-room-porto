// Mengirim dist/ ke VPS sebagai rilis baru, lalu memindahkan tautan "kini" ke sana. Tiga rilis terakhir disimpan.
// npm run deploy            bangun dan kirim
// npm run deploy:mundur     kembali ke rilis sebelumnya
import { execFileSync, spawn } from 'node:child_process'; import { readFileSync } from 'node:fs';
// Alamat server tidak ikut Git: isi PORTO_SSH, atau tulis nama@alamat di deploy/tujuan.txt.
const TUJUAN = process.env.PORTO_SSH ?? readFileSync(new URL('./tujuan.txt', import.meta.url), 'utf8').trim(), DI = '~/porto-kamar/web', opsi = ['-o', 'BatchMode=yes', '-o', 'ConnectTimeout=10', TUJUAN];
const ssh = p => execFileSync('ssh', [...opsi, p], { encoding: 'utf8' }).trim();
if (process.argv[2] === 'mundur') {
  console.log(ssh(`set -e; cd ${DI}; lama=$(ls -1 rilis | sort | grep -B1 -x "$(basename "$(readlink kini)")" | head -1); [ "$lama" != "$(basename "$(readlink kini)")" ] || { echo "Tidak ada rilis yang lebih lama"; exit 0; }; ln -sfn "rilis/$lama" kini.baru; mv -T kini.baru kini; echo "Sekarang: $lama"`));
} else {
  const d = new Date(), nama = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 15);
  ssh(`mkdir -p ${DI}/rilis/${nama}`);
  await new Promise((ya, tidak) => {
    const t = spawn('tar', ['-C', 'dist', '-czf', '-', '.'], { stdio: ['ignore', 'pipe', 'inherit'] }), s = spawn('ssh', [...opsi, `tar -xzf - -C ${DI}/rilis/${nama}`], { stdio: ['pipe', 'inherit', 'inherit'] });
    t.stdout.pipe(s.stdin); t.on('error', tidak); s.on('error', tidak); t.on('close', k => k && tidak(new Error(`tar ${k}`))); s.on('close', k => k ? tidak(new Error(`ssh ${k}`)) : ya());
  });
  // Tautan baru dipindah hanya kalau berkas pentingnya lengkap.
  console.log(ssh(`set -e; cd ${DI}; test -s rilis/${nama}/index.html; test -s rilis/${nama}/kamar.bin; ls rilis/${nama}/assets/lagu-*/0.bin > /dev/null; chmod -R a+rX rilis/${nama}; ln -sfn rilis/${nama} kini.baru; mv -T kini.baru kini; ls -1d rilis/2* | sort | head -n -3 | xargs -r rm -rf; echo "Terpasang: ${nama}"; du -sh rilis/${nama} | cut -f1`));
}
