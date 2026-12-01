// =====================================================================
// BACKGROUND WORKER: pengirim Web Push (BullMQ + Redis)
//
// Proses TERPISAH dari aplikasi Next.js (tidak bisa berjalan di Vercel).
// Jalankan:   npm run worker
// Periksa:    npm run worker:inspect
// Dokumentasi lengkap: docs/WORKER.md
//
// Alur:  perusahaan klik Terima/Tolak -> baris `notifications` (status "antre")
//        -> job masuk antrean Redis -> worker ini -> Web Push -> browser pelamar.
// =====================================================================

import { Queue, Worker } from "bullmq";
import { PrismaClient } from "@prisma/client";
import webpush from "web-push";

// Harus sama dengan src/lib/queue.ts.
const QUEUE_NAME = "push-notifications";
const MAX_ATTEMPTS = 5;

const RECONCILE_EVERY_MS = 60_000; // cari notifikasi "antre" yang belum masuk antrean
const STALE_AFTER_MS = 30_000; // dianggap tertinggal jika sudah antre selama ini
const PUSH_TTL_SECONDS = 24 * 60 * 60;

// Log terstruktur satu baris JSON. Jangan pernah memasukkan password, token,
// endpoint, atau kunci subscription ke log; cukup id dan status.
function log(level, message, context = {}) {
  const line = JSON.stringify({
    time: new Date().toISOString(),
    level,
    service: "push-worker",
    message,
    ...context,
  });
  if (level === "error") console.error(line);
  else console.log(line);
}

function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    log("error", `Environment variable ${name} belum diisi (lihat .env.example)`);
    process.exit(1);
  }
  return value;
}

const redisUrl = requireEnv("REDIS_URL");
requireEnv("DATABASE_URL");

// VAPID: private key hanya ada di sisi server/worker.
webpush.setVapidDetails(
  requireEnv("VAPID_SUBJECT"),
  requireEnv("NEXT_PUBLIC_VAPID_PUBLIC_KEY"),
  requireEnv("VAPID_PRIVATE_KEY")
);

function connectionFromUrl(url) {
  const parsed = new URL(url);
  return {
    host: parsed.hostname,
    port: Number(parsed.port) || 6379,
    username: parsed.username ? decodeURIComponent(parsed.username) : undefined,
    password: parsed.password ? decodeURIComponent(parsed.password) : undefined,
    ...(parsed.protocol === "rediss:" ? { tls: {} } : {}),
    // Wajib null untuk Worker BullMQ (koneksi blocking).
    maxRetriesPerRequest: null,
  };
}

const connection = connectionFromUrl(redisUrl);
const prisma = new PrismaClient();
const queue = new Queue(QUEUE_NAME, { connection });

function jobOptions(notificationId) {
  return {
    jobId: notificationId,
    attempts: MAX_ATTEMPTS,
    backoff: { type: "exponential", delay: 5000 },
    removeOnComplete: { age: 60 * 60, count: 1000 },
    removeOnFail: { age: 7 * 24 * 60 * 60 },
  };
}

// ---------------------------------------------------------------------
// Pemroses job: mengirim satu notifikasi ke semua perangkat milik pelamar.
// ---------------------------------------------------------------------
async function processNotification(job) {
  const { notificationId } = job.data;
  const startedAt = Date.now();

  const notification = await prisma.notification.findUnique({ where: { id: notificationId } });
  if (!notification) {
    log("warn", "Notifikasi tidak ditemukan, job dilewati", { jobId: job.id, notificationId });
    return { skipped: "not_found" };
  }

  // Pencegahan pengiriman ganda: sudah terkirim -> jangan kirim lagi.
  if (notification.status === "terkirim") {
    log("info", "Notifikasi sudah terkirim, job dilewati", { jobId: job.id, notificationId });
    return { skipped: "already_sent" };
  }

  const subscriptions = await prisma.pushSubscription.findMany({
    where: { userId: notification.userId, isActive: true },
  });

  if (subscriptions.length === 0) {
    // Bukan error sistem: pelamar belum mengaktifkan notifikasi. Tidak perlu retry.
    await prisma.notification.update({ where: { id: notification.id }, data: { status: "gagal" } });
    log("warn", "Tidak ada subscription aktif, notifikasi ditandai gagal", { jobId: job.id, notificationId });
    return { skipped: "no_subscription" };
  }

  const payload = JSON.stringify({
    title: notification.title,
    body: notification.body,
    url: "/dashboard/pelamar",
    // Tag sama menggantikan notifikasi lama di browser, bukan menumpuk.
    tag: `application-${notification.applicationId ?? notification.id}`,
  });

  const outcomes = await Promise.all(
    subscriptions.map(async (record) => {
      const keys = record.subscription?.keys;
      if (!record.endpoint || !keys?.p256dh || !keys?.auth) {
        await prisma.pushSubscription.update({ where: { id: record.id }, data: { isActive: false } });
        return "invalid";
      }

      try {
        await webpush.sendNotification(
          { endpoint: record.endpoint, keys: { p256dh: keys.p256dh, auth: keys.auth } },
          payload,
          { TTL: PUSH_TTL_SECONDS, urgency: "high" }
        );
        return "sent";
      } catch (error) {
        // 404/410: subscription kedaluwarsa atau izin dicabut -> nonaktifkan, jangan dicoba lagi.
        if (error.statusCode === 404 || error.statusCode === 410) {
          await prisma.pushSubscription.update({ where: { id: record.id }, data: { isActive: false } });
          log("info", "Subscription tidak valid dinonaktifkan", {
            jobId: job.id,
            subscriptionId: record.id,
            status: error.statusCode,
          });
          return "invalid";
        }
        log("warn", "Gagal mengirim ke satu subscription", {
          jobId: job.id,
          subscriptionId: record.id,
          status: error.statusCode ?? null,
        });
        return "failed";
      }
    })
  );

  const sent = outcomes.filter((outcome) => outcome === "sent").length;
  const invalid = outcomes.filter((outcome) => outcome === "invalid").length;
  const failed = outcomes.filter((outcome) => outcome === "failed").length;

  if (sent > 0) {
    await prisma.notification.update({
      where: { id: notification.id },
      data: { status: "terkirim", sentAt: new Date() },
    });
    return { sent, invalid, failed, ms: Date.now() - startedAt };
  }

  // Tidak ada yang terkirim karena gangguan sementara: lempar error supaya BullMQ mencoba ulang.
  if (failed > 0) {
    throw new Error(`Pengiriman gagal ke ${failed} subscription`);
  }

  // Semua subscription ternyata tidak valid: tidak ada gunanya mencoba ulang.
  await prisma.notification.update({ where: { id: notification.id }, data: { status: "gagal" } });
  return { sent, invalid, failed, ms: Date.now() - startedAt };
}

const worker = new Worker(QUEUE_NAME, processNotification, {
  connection,
  concurrency: 5,
  // Menunggu lebih lama saat antrean kosong supaya hemat kuota perintah Redis (mis. Upstash gratis).
  // Job baru tetap diproses segera, ini hanya batas waktu tunggu.
  drainDelay: 30,
});

worker.on("completed", (job, result) => {
  log("info", "Job selesai", { jobId: job.id, ...(result ?? {}) });
});

worker.on("failed", async (job, error) => {
  const attempts = job?.opts?.attempts ?? MAX_ATTEMPTS;
  const finalFailure = Boolean(job) && job.attemptsMade >= attempts;

  log(finalFailure ? "error" : "warn", finalFailure ? "Job gagal permanen" : "Job gagal, akan dicoba ulang", {
    jobId: job?.id,
    attempt: job?.attemptsMade,
    maxAttempts: attempts,
    error: error.message,
  });

  // Percobaan habis: tandai notifikasi gagal supaya tidak diambil lagi oleh rekonsiliasi.
  if (finalFailure && job.data?.notificationId) {
    await prisma.notification
      .updateMany({ where: { id: job.data.notificationId, status: "antre" }, data: { status: "gagal" } })
      .catch((dbError) => log("error", "Gagal menandai notifikasi gagal", { error: dbError.message }));
  }
});

worker.on("error", (error) => {
  log("error", "Worker error", { error: error.message });
});

// ---------------------------------------------------------------------
// Rekonsiliasi: notifikasi berstatus "antre" yang tidak sempat masuk antrean
// (mis. Redis sedang mati saat perusahaan menekan Terima/Tolak) dimasukkan
// lagi. jobId = id notifikasi, jadi job yang sudah ada tidak digandakan.
// ---------------------------------------------------------------------
async function reconcile() {
  try {
    const cutoff = new Date(Date.now() - STALE_AFTER_MS);
    const pending = await prisma.notification.findMany({
      where: { status: "antre", createdAt: { lt: cutoff } },
      select: { id: true },
      orderBy: { createdAt: "asc" },
      take: 100,
    });

    for (const { id } of pending) {
      await queue.add("send", { notificationId: id }, jobOptions(id));
    }

    if (pending.length > 0) {
      log("info", "Rekonsiliasi: notifikasi tertinggal dimasukkan ke antrean", { count: pending.length });
    }
  } catch (error) {
    log("error", "Rekonsiliasi gagal", { error: error.message });
  }
}

queue.on("error", (error) => log("error", "Koneksi antrean bermasalah", { error: error.message }));

const reconcileTimer = setInterval(reconcile, RECONCILE_EVERY_MS);
reconcile();

log("info", "Worker berjalan", { queue: QUEUE_NAME, concurrency: 5, maxAttempts: MAX_ATTEMPTS });

// ---------------------------------------------------------------------
// Berhenti dengan rapi (Ctrl+C / SIGTERM dari hosting): selesaikan job yang berjalan dulu.
// ---------------------------------------------------------------------
let shuttingDown = false;

async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  log("info", `Menerima ${signal}, menutup worker...`);
  clearInterval(reconcileTimer);
  try {
    await worker.close();
    await queue.close();
    await prisma.$disconnect();
  } finally {
    process.exit(0);
  }
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

process.on("unhandledRejection", (reason) => {
  log("error", "Unhandled rejection", { error: reason instanceof Error ? reason.message : String(reason) });
});
