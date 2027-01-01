# Kamar Afif

Portofolio berbentuk kamar 3D. Tayang di [senjaikuyo.my.id](https://senjaikuyo.my.id).

![Kamar 3D dengan meja, laptop, rak buku, dan taman kecil](docs/kamar.jpg)

Hampir semua benda bereaksi kalau diarahkan atau ditekan, dan sengaja tidak diberi penunjuk. Laptop di meja bisa dipakai: ada daftar proyek, kamera untuk memotret kamarnya, musik, kegiatan GitHub, terminal, catatan, dan komentar. Coba juga mengetik: keyboard di meja ikut tertekan.

![Layar laptop di dalam kamar](docs/laptop.jpg)

## Cara kerjanya

- Kamar digambar di browser pengunjung dengan Three.js. Server hanya mengirim berkas statis.
- Modelnya dibuat dengan skrip Python di Blender (`blender/porto.py`). Cahaya dan bayangannya dicetak dulu ke tekstur, jadi browser tidak menghitung cahaya.
- `index.html` langsung menampilkan layar Start. Kamarnya dimuat di belakang layar itu, mulai dari tekstur 2048, lalu 4096 dan tekstur malam menyusul.
- Kamar hanya digambar ulang kalau ada yang bergerak.
- Lagu di aplikasi Musik disusun dan dibunyikan langsung oleh browser (`src/musik.js`), jadi tidak ada berkas lagu.
- Kegiatan GitHub diambil server tiap 6 jam lewat `deploy/github.sh`. Salinan untuk di laptop: `npm run github`.
- Komentar memakai [giscus](https://giscus.app) dan disimpan di [Discussions](https://github.com/senjaikuyo/3d-room-porto/discussions) repo ini.

Gayanya terinspirasi dari [Sooah's Room Folio](https://www.sooahs-room-folio.com/). Model dan kodenya dibuat sendiri.

## Menjalankan

    npm install
    npm run dev        # saat mengubah kode
    npm run build      # hasil di dist/
    npm test           # butuh Microsoft Edge. Tiap berkas di tests/ bisa dijalankan sendiri

- Teks: `src/isi.json`
- Reaksi tiap benda: `DAFTAR` di `src/sentuh.js`. Kuat pantulannya: fungsi `jelly`
- Aplikasi di laptop: `ISI` di `src/os.js`
- Foto layar laptop: taruh 3 sampai 6 foto mendatar di `foto-layar/`, lalu `npm run foto`
- Gambar proyek: taruh di `foto-karya/` dengan nama proyeknya (`inside-co.png`), lalu perintah yang sama

## Mengubah model atau cahaya

Jalankan berurutan. `BL` adalah `blender` 5.3 dan `X` folder sementara.

    python blender/motif.py blender/motif        # butuh Pillow
    BL -b --factory-startup -P blender/porto.py -- "$PWD/blender/porto.blend" "$PWD/blender/motif"   # alamat lengkap
    BL -b --factory-startup blender/porto.blend -P blender/poros.py -- X/benda.json
    BL -b --factory-startup blender/porto.blend -P blender/bake.py -- X siang 96 112 192
    BL -b --factory-startup blender/porto.blend -P blender/bake.py -- X malam 96 112 192
    BL -b --factory-startup blender/porto.blend -P blender/bake.py -- X kosong 96 96 48 kamar,meja 2048   # kamar tanpa barang, untuk animasi masuk
    BL -b --factory-startup -P blender/olah.py -- X X kamar-siang meja-siang latar-siang kamar-malam meja-malam latar-malam kamar-kosong meja-kosong
    node alat-model.mjs X/mentah-siang.glb       # kamar.bin (gzip) dan kamar.glb (cadangan)
    node alat-tekstur.mjs X                      # AVIF, dan WebP untuk browser lama

## Menayangkan

    npm run deploy          # bangun, kirim sebagai rilis baru, lalu pindah ke sana
    npm run deploy:mundur   # kembali ke rilis sebelumnya
    ALAMAT=https://senjaikuyo.my.id node tests/mulai.mjs   # uji situs yang sudah tayang

Tulis alamat server di `deploy/tujuan.txt` (tidak ikut Git). Pengaturan wadahnya ada di `deploy/`.
