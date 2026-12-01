# Data demo untuk presentasi

Jalankan dari root proyek setelah migrasi database diterapkan dan bucket `application-files` dibuat:

```powershell
npm.cmd run db:seed:demo
```

Seed ini aman dijalankan ulang untuk data demo yang sama. Script membuat/memperbarui 5 perusahaan, 10 lowongan, 5 pelamar, 5 CV PDF dan 5 avatar ilustrasi di bucket privat, serta 5 lamaran. Setiap pelamar mendapat satu lamaran pada lowongan dari perusahaan yang berbeda. Status contoh: 2 `dikirim`, 2 `diterima`, dan 1 `ditolak`.

| Akun pelamar | Password | Status contoh |
| --- | --- | --- |
| `demo.pelamar1@jobboard.test` | `KELOMPOK5` | Dalam tinjauan |
| `demo.pelamar2@jobboard.test` | `KELOMPOK5` | Diterima |
| `demo.pelamar3@jobboard.test` | `KELOMPOK5` | Ditolak |
| `demo.pelamar4@jobboard.test` | `KELOMPOK5` | Dalam tinjauan |
| `demo.pelamar5@jobboard.test` | `KELOMPOK5` | Diterima |

| Akun perusahaan | Password |
| --- | --- |
| `demo.perusahaan1@jobboard.test` s.d. `demo.perusahaan5@jobboard.test` | `KELOMPOK5` |

Seed juga membuat atau memperbarui `demo.admin@jobboard.test` dengan password `KELOMPOK5`. Setiap akun perusahaan contoh memiliki satu lamaran dummy untuk ditinjau dari dashboard perusahaan. Seed akan mengubah email dan password akun contoh lama jika menemukan akun legacy `seed-company-1@example.invalid` sampai `seed-company-5@example.invalid`. Akun lama `demo.perusahaan@jobboard.test` tidak disentuh.

Saat seed dijalankan ulang, password akun demo dan status lima lamaran contoh akan kembali ke nilai di atas. Jangan pakai akun/data demo untuk produksi. Untuk membersihkan contoh, hapus lamaran dahulu, lalu lowongan, perusahaan, profil dan user terkait; hapus berkas `demo-cv.pdf` dan akun Auth seed melalui Supabase.
