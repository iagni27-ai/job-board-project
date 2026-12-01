# Data contoh perusahaan dan lowongan

Jalankan dari root proyek setelah `.env` memiliki `DATABASE_URL` yang mengarah ke database Supabase dan migrasi Prisma sudah diterapkan:

```powershell
npm.cmd run db:seed:demo
```

Script ini membuat/memperbarui 5 perusahaan contoh dan 10 lowongan aktif. Script aman dijalankan ulang: email perusahaan dan ID data seed tetap, sehingga data tidak diduplikasi. Karena tabel `users` terhubung dengan `auth.users`, script juga membuat identitas Auth untuk alamat contoh domain `.invalid` dengan password acak yang tidak disimpan. Akun tersebut hanya untuk menampilkan data pada direktori dan daftar lowongan, bukan untuk login. Untuk perusahaan yang bisa login dan mengelola lowongannya, daftarkan akun perusahaan melalui aplikasi.

Untuk menghapus contoh, hapus baris terkait dari tabel `jobs`, `companies`, lalu `users` di Supabase Table Editor. Setelah itu, hapus identitas `seed-company-1@example.invalid` sampai `seed-company-5@example.invalid` dari **Authentication → Users**. Hapus lowongan lebih dahulu karena berelasi dengan perusahaan.
