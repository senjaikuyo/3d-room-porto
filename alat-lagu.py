"""Memotong lagu untuk latar belakang kamar. Dijalankan di Blender, karena di dalamnya sudah ada pembuat MP3:
   BL -b --factory-startup -P alat-lagu.py -- lagu.mp3
Hasilnya public/assets/lagu-<tanda>/0.bin dan seterusnya. Folder itu tidak ikut Git: syarat OpenTracks melarang lagunya dibagikan sebagai berkas audio."""
import sys, hashlib, pathlib, tempfile, aud, numpy as np

AWAL, LAMA, POTONG, TEPI = 1105, 192, 12, 0.15  # sampel kosong di depan MP3, lalu detik: satu putaran, satu potongan, cadangan di kedua ujungnya
asal = sys.argv[sys.argv.index('--') + 1]; lagu = aud.Sound(asal); rate = int(lagu.specs[0]); x = lagu.data() * 0.9  # puncaknya sedikit lewat batas, jadi diturunkan dulu
putar, tepi, potong = LAMA * rate, round(TEPI * rate), POTONG * rate; assert len(x) >= AWAL + putar, 'lagunya lebih pendek dari satu putaran'
x = x[AWAL:AWAL + putar]; sementara = pathlib.Path(tempfile.mkdtemp()) / 'potong.mp3'; isi = []
for k in range(LAMA // POTONG):
    # Cadangan potongan pertama diambil dari akhir lagu, dan sebaliknya, supaya ulangannya juga menyambung.
    i = (np.arange(-tepi, potong + tepi) + k * potong) % putar
    aud.Sound.buffer(np.ascontiguousarray(x[i], dtype=np.float32), rate).write(str(sementara), rate, 2, aud.FORMAT_S16, aud.CONTAINER_MP3, aud.CODEC_MP3, 128000)
    b = np.frombuffer(sementara.read_bytes(), np.uint8); isi.append((b ^ (np.arange(len(b)) * 31 + 17).astype(np.uint8)).tobytes())
sementara.unlink(); sementara.parent.rmdir()
tuju = pathlib.Path(__file__).parent / 'public' / 'assets' / f"lagu-{hashlib.sha256(b''.join(isi)).hexdigest()[:8]}"; tuju.mkdir(parents=True, exist_ok=True)
for k, b in enumerate(isi): (tuju / f'{k}.bin').write_bytes(b)
print('LAGU', tuju.name, len(isi), 'potongan', round(sum(map(len, isi)) / 1e6, 2), 'MB, terbesar', max(map(len, isi)) // 1000, 'KB')
