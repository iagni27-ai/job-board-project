// Memeriksa kondisi antrean dan notifikasi: berapa job yang menunggu/aktif/
// selesai/gagal, daftar job gagal beserta alasannya, dan status notifikasi di database.
// Jalankan: npm run worker:inspect

import { Queue } from "bullmq";
import { PrismaClient } from "@prisma/client";

const QUEUE_NAME = "push-notifications";

const redisUrl = process.env.REDIS_URL;
if (!redisUrl) {
  console.error("REDIS_URL belum diisi (lihat .env.example).");
  process.exit(1);
}

const parsed = new URL(redisUrl);
const connection = {
  host: parsed.hostname,
  port: Number(parsed.port) || 6379,
  username: parsed.username ? decodeURIComponent(parsed.username) : undefined,
  password: parsed.password ? decodeURIComponent(parsed.password) : undefined,
  ...(parsed.protocol === "rediss:" ? { tls: {} } : {}),
};

const queue = new Queue(QUEUE_NAME, { connection });
const prisma = new PrismaClient();

try {
  const counts = await queue.getJobCounts("waiting", "active", "delayed", "completed", "failed");
  console.log("\nJob di antrean Redis:");
  console.table(counts);

  const failedJobs = await queue.getFailed(0, 9);
  if (failedJobs.length > 0) {
    console.log("\n10 job gagal terakhir:");
    console.table(
      failedJobs.map((job) => ({
        jobId: job.id,
        percobaan: job.attemptsMade,
        alasan: job.failedReason,
      }))
    );
  } else {
    console.log("\nTidak ada job gagal.");
  }

  const grouped = await prisma.notification.groupBy({ by: ["status"], _count: { _all: true } });
  console.log("\nStatus notifikasi di database:");
  console.table(grouped.map((row) => ({ status: row.status, jumlah: row._count._all })));
} finally {
  await queue.close();
  await prisma.$disconnect();
}
