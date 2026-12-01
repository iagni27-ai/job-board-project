import "server-only";
import { Queue, type JobsOptions } from "bullmq";

// Sisi PRODUSEN antrean Web Push (dipanggil dari aplikasi Next.js).
// Sisi PEMROSES ada di worker/index.mjs (proses terpisah). Nama antrean dan
// opsi job HARUS sama di kedua file.

export const PUSH_QUEUE_NAME = "push-notifications";
const ENQUEUE_TIMEOUT_MS = 3000;

function jobOptions(notificationId: string): JobsOptions {
  return {
    // jobId = id notifikasi: menambahkan job yang sama dua kali diabaikan BullMQ.
    jobId: notificationId,
    attempts: 5,
    backoff: { type: "exponential", delay: 5000 },
    removeOnComplete: { age: 60 * 60, count: 1000 },
    removeOnFail: { age: 7 * 24 * 60 * 60 },
  };
}

// REDIS_URL berformat rediss://user:password@host:port (URL TCP, bukan URL REST).
function connectionFromUrl(url: string) {
  const parsed = new URL(url);
  return {
    host: parsed.hostname,
    port: Number(parsed.port) || 6379,
    username: parsed.username ? decodeURIComponent(parsed.username) : undefined,
    password: parsed.password ? decodeURIComponent(parsed.password) : undefined,
    ...(parsed.protocol === "rediss:" ? { tls: {} } : {}),
    // Produsen gagal cepat saat Redis tidak terjangkau, tidak menggantung request.
    maxRetriesPerRequest: 1,
  };
}

const globalForQueue = globalThis as unknown as { __pushQueue?: Queue };

function getQueue(): Queue | null {
  const url = process.env.REDIS_URL;
  if (!url) return null;

  if (!globalForQueue.__pushQueue) {
    const queue = new Queue(PUSH_QUEUE_NAME, { connection: connectionFromUrl(url) });
    // Tanpa listener ini, error koneksi Redis akan menjatuhkan proses.
    queue.on("error", (error) => {
      console.error(
        JSON.stringify({ level: "error", message: "Koneksi antrean bermasalah", error: error.message })
      );
    });
    globalForQueue.__pushQueue = queue;
  }

  return globalForQueue.__pushQueue;
}

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("Timeout memasukkan job ke antrean")), ms);
  });
  try {
    return await Promise.race([promise, timeout]);
  } finally {
    clearTimeout(timer);
  }
}

// Memasukkan notifikasi ke antrean. TIDAK PERNAH melempar error: kegagalan
// antrean tidak boleh membatalkan transaksi bisnis (status lamaran) yang sudah
// tersimpan. Jika gagal, baris notifikasi tetap berstatus "antre" di database
// dan worker menyusulnya lewat rekonsiliasi berkala.
export async function enqueuePushNotification(notificationId: string): Promise<boolean> {
  const queue = getQueue();

  if (!queue) {
    console.error(
      JSON.stringify({
        level: "error",
        message: "REDIS_URL belum diisi; notifikasi tetap berstatus antre di database",
        notificationId,
      })
    );
    return false;
  }

  try {
    await withTimeout(queue.add("send", { notificationId }, jobOptions(notificationId)), ENQUEUE_TIMEOUT_MS);
    return true;
  } catch (error) {
    console.error(
      JSON.stringify({
        level: "error",
        message: "Gagal memasukkan notifikasi ke antrean; worker akan menyusul lewat rekonsiliasi",
        notificationId,
        error: error instanceof Error ? error.message : String(error),
      })
    );
    return false;
  }
}
