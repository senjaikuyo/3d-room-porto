#!/bin/sh
# Mengambil kegiatan GitHub yang memang publik, lalu mencetaknya sebagai JSON kecil.
# Dijalankan di dalam wadah server tiap 6 jam, dan oleh "npm run github" untuk salinan di public/.
AKUN=senjaikuyo
# Hanya repo yang ada di portofolio ini yang ditampilkan.
REPO='3d-room-porto eye_lens control-center-acer takkenal'
ambil() { if command -v curl >/dev/null 2>&1; then curl -fsSL -m 30 "$1"; else wget -q -T 30 -O - "$1"; fi; }

h=$(ambil "https://github.com/users/$AKUN/contributions") || exit 1
# Jumlah per hari ada di keterangan tiap kotak ("5 contributions on ..."), tanggalnya ada di kotaknya.
hari=$(printf '%s' "$h" | tr '\n>' ' \n' | awk '
  function nilai(s, k) { return match(s, k "=\"[^\"]*\"") ? substr(s, RSTART + length(k) + 2, RLENGTH - length(k) - 3) : "" }
  / data-date="/ { tanggal[nilai($0, " id")] = nilai($0, "data-date") }
  / for="contribution-day/ { i = nilai($0, " for"); getline; n = $1; gsub(",", "", n); banyak[i] = n + 0 }
  END { for (i in tanggal) print tanggal[i], banyak[i] + 0 }' | sort)
jumlah=$(printf '%s' "$h" | tr '\n' ' ' | tr -s ' ' | sed -n 's/.*[^0-9,]\([0-9,][0-9,]*\) contributions\{0,1\} in the last year.*/\1/p' | tr -d ,)
mulai=$(printf '%s\n' "$hari" | head -n 1 | cut -d ' ' -f 1)
isi=$(printf '%s\n' "$hari" | cut -d ' ' -f 2 | tr '\n' ',')
repo=$(ambil "https://api.github.com/users/$AKUN/repos?sort=pushed&per_page=100" | tr ',{}' '\n\n\n' | awk -F '"' -v boleh=" $REPO " '
  $2 == "full_name" { split($4, a, "/"); n = a[2] }
  $2 == "pushed_at" && index(boleh, " " n " ") { printf "%s[\"%s\",\"%s\"]", (k++ ? "," : ""), n, $4 }')

# Kalau GitHub berubah atau sedang gangguan, jangan menimpa data lama dengan data rusak.
[ -n "$jumlah" ] && [ "$(printf '%s\n' "$hari" | wc -l)" -ge 300 ] && [ -n "$repo" ] || { echo 'Data GitHub tidak lengkap' >&2; exit 1; }
printf '{"jumlah":%s,"mulai":"%s","hari":[%s],"repo":[%s]}\n' "$jumlah" "$mulai" "${isi%,}" "$repo"
