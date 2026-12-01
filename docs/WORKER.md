# Background Worker Web Push (Minggu 4)

Mengirim Web Push ke browser pelamar saat perusahaan menekan **Terima/Tolak** pada lamaran.
Memakai **BullMQ + Redis** sebagai antrean persisten dan proses worker yang terpisah dari aplikasi Next.js.

## Alur

```
Perusahaan klik Terima/Tolak (dashboard)
  -> PATCH /api/applications/[id]            validasi sesi, role, kepemilikan, transisi status
  -> TRANSAKSI database:  status lamaran berubah + baris `notifications` (status "antre")
  -> (setelah commit) job dimasukkan ke antrean Redis  [src/lib/queue.ts]
  -> Worker mengambil job                              [worker/index.mjs]
  -> web-push mengirim ke tiap subscription aktif pelamar
  -> Service Worker (public/sw.js) menampilkan notifikasi; klik membuka /dashboard/pelamar
  -> status notifikasi di database: "terkirim" / "gagal"
```

Prinsip penting:

- **Kegagalan antrean/notifikasi tidak membatalkan transaksi bisnis.** Status lamaran sudah tersimpan sebelum job dibuat. Jika Redis mati, `enqueuePushNotification` hanya mencatat error dan mengembalikan `false`.
- **Tidak ada notifikasi yang hilang.** Baris `notifications` berstatus `antre` yang tidak sempat masuk antrean dimasukkan lagi oleh worker lewat *rekonsiliasi* (setiap 60 detik, untuk baris yang sudah antre lebih dari 30 detik).
- **Tidak ada pengiriman ganda.** (1) `idempotencyKey` unik per lamaran+status, (2) `jobId` job = id notifikasi sehingga job yang sama tidak digandakan BullMQ, (3) worker melewati notifikasi yang sudah `terkirim`, (4) `tag` notifikasi menggantikan notifikasi lama di browser.
- **Retry terbatas.** Maksimal 5 percobaan dengan backoff eksponensial (5 detik, 10, 20, ...). Setelah habis, notifikasi ditandai `gagal` dan job tetap tersimpan 7 hari untuk diperiksa.
- **Subscription tidak valid** (HTTP 404/410 dari push service) ditandai `is_active = false` dan tidak dicoba lagi.

## Menyiapkan

1. `npm install` (menambah `bullmq`). Setelah itu **commit `package-lock.json`**, kalau tidak build Vercel (`npm ci`) gagal.
2. Redis online berprotokol TCP, mis. Upstash (Database > Connect > TCP). Isi `.env`:

   ```
   REDIS_URL=rediss://default:PASSWORD@HOST:6379
   ```

   Pakai URL berawalan `rediss://`, bukan URL REST `https://`. Eviction dimatikan (`noeviction`).
3. Kunci VAPID (`npm run vapid:generate`) di `.env`: `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`.
4. `DATABASE_URL` sama dengan yang dipakai aplikasi.
5. Di Vercel isi `REDIS_URL` (produsen antrean berjalan di sana), plus variabel VAPID.

   Untuk notifikasi benar-benar terkirim, jalankan `npm run worker` sebagai proses panjang di komputer yang hidup terus atau layanan worker seperti Railway/Render. Vercel hanya menjalankan aplikasi web/produsen antrean; ia tidak menjalankan worker yang menunggu terus-menerus. Set `REDIS_URL`, `DATABASE_URL`, dan ketiga variabel VAPID yang sama di layanan worker. Set `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, serta `REDIS_URL` juga di Vercel, lalu redeploy agar kunci publik masuk ke bundle browser.

## Menjalankan lokal

1. Siapkan `.env` dengan `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `REDIS_URL`, dan `DATABASE_URL`. Jika belum punya pasangan kunci VAPID, jalankan `npm.cmd run vapid:generate`, lalu salin hasilnya ke `.env` (public key memakai awalan `NEXT_PUBLIC_`; private key jangan dibagikan).
2. Jalankan aplikasi pada terminal pertama: `npm.cmd run dev`.
3. Jalankan worker pada terminal kedua: `npm.cmd run worker`. Terminal worker perlu terus hidup saat pengujian push.
4. Login sebagai pelamar, buka dashboard, tekan **Aktifkan notifikasi**, lalu izinkan notifikasi di browser. Browser perlu mendukung Web Push; di deployment gunakan HTTPS.

Tanpa VAPID dan Redis/worker, push browser memang belum aktif. Keputusan lamaran tetap disimpan di riwayat dan pemberitahuan dalam dashboard pelamar. Tombol **Email konfirmasi** pada kandidat yang diterima membuka aplikasi email pengguna dengan teks tindak lanjut; aplikasi tidak mengirim email otomatis dan tidak memerlukan password Gmail.

## Menjalankan worker

```bash
npm run worker
```

Worker memakai Node `--env-file=.env` (Node 20.6+). Hentikan dengan `Ctrl+C`; job yang sedang berjalan diselesaikan dulu.

Worker **tidak bisa berjalan di Vercel** (proses yang hidup terus). Jalankan di laptop untuk demo, atau di layanan yang mendukung proses panjang (mis. Railway/Render) dengan perintah start `npm run worker` dan environment variable yang sama.

Contoh log (satu baris JSON per kejadian, tanpa data sensitif):

```
{"time":"...","level":"info","service":"push-worker","message":"Worker berjalan","queue":"push-notifications"}
{"time":"...","level":"info","service":"push-worker","message":"Job selesai","jobId":"...","sent":1,"invalid":0,"failed":0,"ms":312}
```

## Memeriksa antrean dan job gagal

```bash
npm run worker:inspect
```

Menampilkan jumlah job (menunggu/aktif/tertunda/selesai/gagal), 10 job gagal terakhir beserta alasannya, dan jumlah notifikasi per status di database.

## Pengujian manual

1. Login sebagai **pelamar**, buka `/dashboard/pelamar`, klik **Aktifkan notifikasi**, izinkan di browser.
2. Jalankan `npm run worker`.
3. Login sebagai **perusahaan** (browser/profil lain), buka `/dashboard/perusahaan`, klik **Terima** pada lamaran pelamar tadi.
4. Notifikasi muncul di browser pelamar; klik membuka `/dashboard/pelamar`. Log worker menampilkan `Job selesai`.

Skenario kegagalan untuk demo:

| Skenario | Cara | Hasil yang diharapkan |
|---|---|---|
| Worker mati saat status diubah | Hentikan worker, klik Terima, nyalakan worker | Notifikasi tetap terkirim begitu worker hidup (job menunggu di Redis) |
| Redis tidak terjangkau saat status diubah | Isi `REDIS_URL` salah, klik Terima | Status lamaran tetap berubah; baris notifikasi `antre`; terkirim setelah worker berjalan dengan Redis benar (rekonsiliasi) |
| Subscription tidak valid | Cabut izin notifikasi di browser lalu ubah status | Subscription ditandai nonaktif; tidak ada retry tanpa akhir |
| Pelamar belum mengaktifkan notifikasi | Ubah status tanpa subscription | Notifikasi ditandai `gagal` (log `Tidak ada subscription aktif`), status lamaran tetap berubah |
| Klik ganda | Klik Terima dua kali cepat | Hanya satu notifikasi (status 409 untuk klik kedua) |

## Berkas terkait

| Berkas | Fungsi |
|---|---|
| `src/lib/queue.ts` | Produsen antrean (dipakai aplikasi Next.js) |
| `src/lib/applications.ts` | `updateApplicationStatus`: transaksi + memasukkan job setelah commit |
| `src/lib/push/subscriptions.js` | Penyimpanan subscription di PostgreSQL (`push_subscriptions`) |
| `worker/index.mjs` | Worker: kirim push, retry, rekonsiliasi, shutdown rapi |
| `worker/inspect.mjs` | Pemeriksaan antrean dan status notifikasi |
| `src/components/push/PushSettings.tsx` | Tombol aktif/nonaktif notifikasi di dashboard pelamar |
| `public/sw.js` | Service Worker: event `push` dan `notificationclick` |

## Batasan yang diketahui

- Satu antrean, satu jenis job (`send`). Belum ada dashboard antrean (cukup `worker:inspect`).
- Rate limit, logging Pino/Winston terpusat, dan monitoring (Sentry dsb.) belum ada.
- Notifikasi hanya untuk perubahan status lamaran.
- Pada paket gratis Redis (mis. Upstash) ada batas jumlah perintah per bulan; worker memakai `drainDelay` 30 detik untuk menghematnya.
