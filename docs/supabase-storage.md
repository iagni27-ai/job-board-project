# Menyiapkan Supabase untuk upload dan akun demo

Database PostgreSQL menyimpan data aplikasi melalui Prisma. File CV dan gambar disimpan terpisah di Supabase Storage.

## 1. Buat bucket Storage

Di Supabase Dashboard, buka **SQL Editor > New query**, tempel SQL berikut, lalu tekan **Run**. SQL aman dijalankan ulang.

```sql
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('job-images', 'job-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('application-files', 'application-files', false, 10485760, array['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
```

`job-images` dibuat publik agar gambar lowongan dapat ditampilkan. `application-files` tetap privat; CV hanya diakses lewat tautan bertanda tangan yang dibuat server.

## 2. Periksa environment lokal

Pastikan `.env` berisi `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (atau publishable key yang sudah dipakai proyek), `SUPABASE_SERVICE_ROLE_KEY`, dan `DATABASE_URL`. Ambil URL dan key dari **Project Settings > API**. Jangan beri awalan `NEXT_PUBLIC_` pada service role key dan jangan commit `.env`.

## 3. Siapkan tabel dan akun demo

Di terminal folder proyek, hentikan server Next.js, kemudian jalankan:

```sh
npx prisma migrate deploy
npx prisma generate
npm run db:seed:demo
```

Seed demo menyiapkan lima perusahaan dan sepuluh lowongan. Script juga membuat atau memperbarui akun admin demo supaya email dan password di bawah bisa digunakan. Pastikan akun pelamar dan perusahaan yang dicantumkan sudah tersedia di proyek Supabase-mu:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `demo.admin@jobboard.test` | `KELOMPOK5` |
| Pelamar | `demo.pelamar@jobboard.test` | `KELOMPOK5` |
| Perusahaan | `demo.perusahaan@jobboard.test` | `KELOMPOK5` |

Setelah selesai, mulai lagi server dengan `npm run dev`. Jika upload menampilkan bucket tidak ditemukan, jalankan ulang SQL pada langkah pertama di proyek Supabase yang URL-nya sama dengan `.env` lokal.
