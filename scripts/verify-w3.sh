#!/usr/bin/env bash
# Verifikasi validasi 3 lapis untuk lamaran (Minggu 3), lewat request langsung
# tanpa UI. Jalankan setelah `npm run dev` dan database terisi.
#
# Cara pakai:
#   1. Login lewat browser sebagai tiga akun, lalu salin header Cookie dari
#      DevTools > Network (satu request ke localhost:3000):
#        PELAMAR_COOKIE      akun pelamar (sudah punya cvKey di profil)
#        PEMILIK_COOKIE      akun perusahaan pemilik lowongan
#        PERUSAHAAN_LAIN_COOKIE  akun perusahaan lain (bukan pemilik)
#   2. Siapkan ID: JOB_ID (lowongan aktif milik PEMILIK) dan APP_ID
#      (lamaran berstatus "dikirim" di lowongan itu).
#
#   PELAMAR_COOKIE='...' PEMILIK_COOKIE='...' PERUSAHAAN_LAIN_COOKIE='...' \
#   JOB_ID=<uuid> APP_ID=<uuid> BASE_URL=http://localhost:3000 \
#   bash scripts/verify-w3.sh
#
# Catatan: tes (e) mengubah APP_ID menjadi "diterima" (bersifat final), dan
# tes (f) membuat satu lamaran. Pakai data uji, bukan data presentasi.

set -u

BASE_URL="${BASE_URL:-http://localhost:3000}"
: "${PELAMAR_COOKIE:?isi PELAMAR_COOKIE}"
: "${PEMILIK_COOKIE:?isi PEMILIK_COOKIE}"
: "${PERUSAHAAN_LAIN_COOKIE:?isi PERUSAHAAN_LAIN_COOKIE}"
: "${JOB_ID:?isi JOB_ID}"
: "${APP_ID:?isi APP_ID}"

pass=0
fail=0

# check <nama> <status diharapkan> <method> <path> <cookie|-> <body json|->
check() {
  local name="$1" expected="$2" method="$3" path="$4" cookie="$5" body="$6"
  local args=(-s -o /dev/null -w '%{http_code}' -X "$method" "$BASE_URL$path" -H 'Content-Type: application/json')
  [ "$cookie" != "-" ] && args+=(-H "Cookie: $cookie")
  [ "$body" != "-" ] && args+=(-d "$body")
  local actual
  actual=$(curl "${args[@]}")
  if [ "$actual" = "$expected" ]; then
    echo "PASS  $name (HTTP $actual)"
    pass=$((pass + 1))
  else
    echo "FAIL  $name (harapan $expected, dapat $actual)"
    fail=$((fail + 1))
  fi
}

APP_PATH="/api/applications/$APP_ID"

check "a) PATCH tanpa login -> 401"                 401 PATCH "$APP_PATH" -                          '{"status":"diterima"}'
check "b) PATCH sebagai pelamar -> 403"             403 PATCH "$APP_PATH" "$PELAMAR_COOKIE"          '{"status":"diterima"}'
check "c) PATCH oleh perusahaan lain -> 404"        404 PATCH "$APP_PATH" "$PERUSAHAAN_LAIN_COOKIE"  '{"status":"diterima"}'
check "d) PATCH status tidak valid -> 400"          400 PATCH "$APP_PATH" "$PEMILIK_COOKIE"          '{"status":"dikirim"}'
check "d2) PATCH ID bukan uuid -> 400"              400 PATCH "/api/applications/bukan-uuid" "$PEMILIK_COOKIE" '{"status":"diterima"}'

# (e) pertama sukses (200), kedua harus 409 karena sudah final.
check "e1) PATCH pertama (diterima) -> 200"         200 PATCH "$APP_PATH" "$PEMILIK_COOKIE"          '{"status":"diterima"}'
check "e2) PATCH ulang pada yang sudah final -> 409" 409 PATCH "$APP_PATH" "$PEMILIK_COOKIE"         '{"status":"ditolak"}'

# (f) lamar dua kali: pertama 201, kedua 409 (dari pengecekan aplikasi; constraint
# UNIQUE(job_id, applicant_id) di database adalah lapis terakhir, lihat bagian bawah).
check "f1) POST lamaran pertama -> 201"             201 POST "/api/applications" "$PELAMAR_COOKIE"   "{\"jobId\":\"$JOB_ID\"}"
check "f2) POST lamaran kedua -> 409"               409 POST "/api/applications" "$PELAMAR_COOKIE"   "{\"jobId\":\"$JOB_ID\"}"
check "f3) POST tanpa login -> 401"                 401 POST "/api/applications" -                   "{\"jobId\":\"$JOB_ID\"}"
check "f4) POST jobId bukan uuid -> 400"            400 POST "/api/applications" "$PELAMAR_COOKIE"   '{"jobId":"x"}'

echo
echo "Hasil: $pass lulus, $fail gagal"

cat <<'EOF'

Lapis 3 (constraint database) dites terpisah, melewati aplikasi sama sekali.
Jalankan di psql / Prisma Studio SQL, ganti uuid dengan data uji:

  -- Harus GAGAL dengan "duplicate key value violates unique constraint":
  INSERT INTO applications (id, job_id, applicant_id, cv_key, status)
  VALUES (gen_random_uuid(), '<JOB_ID>', '<APPLICANT_ID>', 'x', 'dikirim');

  -- Harus GAGAL karena status di luar enum:
  UPDATE applications SET status = 'sembarang' WHERE id = '<APP_ID>';
EOF

[ "$fail" -eq 0 ]
