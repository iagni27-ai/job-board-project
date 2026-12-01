# Menyiapkan Supabase untuk upload dan akun demo

Database PostgreSQL menyimpan data aplikasi melalui Prisma. File CV, foto profil privat, dan gambar lowongan disimpan di Supabase Storage.

## 1. Buat bucket Storage

Di Supabase Dashboard, buka **SQL Editor > New query**, tempel SQL berikut, lalu tekan **Run**. SQL aman dijalankan ulang.

```sql
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('job-images', 'job-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('application-files', 'application-files', false, 10485760, array['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
```

`job-images` dibuat publik agar gambar lowongan dapat ditampilkan. `application-files` tetap privat; CV, foto profil, dan avatar ilustrasi dummy hanya diakses lewat tautan bertanda tangan yang dibuat server.

## 2. Periksa environment lokal

Pastikan `.env` berisi `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (atau anon key yang sudah dipakai proyek), `SUPABASE_SERVICE_ROLE_KEY`, dan `DATABASE_URL`. Ambil URL dan key dari **Project Settings > API**. Jangan beri awalan `NEXT_PUBLIC_` pada service role key dan jangan commit `.env`.

## 3. Siapkan tabel dan akun demo

Di terminal folder proyek, hentikan server Next.js, kemudian jalankan:

```sh
npx.cmd prisma migrate deploy
npx.cmd prisma generate
npm.cmd run db:seed:demo
```

Seed demo menyiapkan lima perusahaan, sepuluh lowongan, lima pelamar, lima CV PDF privat, dan lima lamaran contoh dengan status campuran. Script membuat atau memperbarui akun demo admin, lima akun pelamar, dan lima akun perusahaan.

| Role | Email | Password |
| --- | --- | --- |
| Admin | `demo.admin@jobboard.test` | `KELOMPOK5` |
| Pelamar 1 sampai 5 | `demo.pelamar1@jobboard.test` s.d. `demo.pelamar5@jobboard.test` | `KELOMPOK5` |
| Perusahaan 1 sampai 5 | `demo.perusahaan1@jobboard.test` s.d. `demo.perusahaan5@jobboard.test` | `KELOMPOK5` |

Untuk undangan akun dari dashboard admin, atur **Authentication > URL Configuration** di Supabase: Site URL untuk alamat aplikasi dan Redirect URLs yang mencakup `http://localhost:3000/**` serta alamat deployment. Pengiriman email undangan juga bergantung pada konfigurasi email/SMTP Supabase.

Setelah selesai, mulai lagi server dengan `npm.cmd run dev`. Jika upload atau seed CV menampilkan bucket tidak ditemukan, jalankan ulang SQL pada langkah pertama di proyek Supabase yang URL-nya sama dengan `.env` lokal. Rincian akun dan status lamaran demo ada di [panduan data demo](demo-data.md).
