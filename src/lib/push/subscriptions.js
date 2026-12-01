import "server-only";
import { prisma } from "@/lib/prisma";

// =====================================================================
// STORE PUSH SUBSCRIPTION (PostgreSQL, tabel `push_subscriptions`)
//
// Sebelumnya (PoC Minggu 2) disimpan di memori. Sekarang disimpan di database
// supaya bisa dibaca oleh background worker yang berjalan sebagai proses
// terpisah (worker/index.mjs). Nama dan bentuk keluaran fungsi tidak berubah,
// jadi route /api/push/* tidak perlu diubah.
// =====================================================================

// Bentuk keluaran sama dengan versi memori: { id, userId, endpoint, p256dh, auth, isActive }.
function toRecord(row) {
  const keys = row.subscription?.keys ?? {};
  return {
    id: row.id,
    userId: row.userId,
    endpoint: row.endpoint,
    p256dh: keys.p256dh,
    auth: keys.auth,
    isActive: row.isActive,
  };
}

// Satu endpoint = satu browser. Jika endpoint sudah ada (mis. ganti akun di
// browser yang sama), kepemilikannya dipindah ke user terbaru dan diaktifkan lagi.
export async function saveSubscription(userId, { endpoint, keys }) {
  const subscription = { endpoint, keys: { p256dh: keys.p256dh, auth: keys.auth } };

  const row = await prisma.pushSubscription.upsert({
    where: { endpoint },
    create: { userId: String(userId), endpoint, subscription, isActive: true },
    update: { userId: String(userId), subscription, isActive: true },
  });

  return toRecord(row);
}

export async function listActiveSubscriptions(userId) {
  const rows = await prisma.pushSubscription.findMany({
    where: { userId: String(userId), isActive: true },
    orderBy: { createdAt: "asc" },
  });

  return rows.map(toRecord).filter((sub) => sub.p256dh && sub.auth);
}

// Subscription tidak valid (404/410 dari push service) ditandai nonaktif,
// bukan dihapus dan bukan dikirimi ulang terus-menerus.
export async function deactivateSubscription(endpoint) {
  await prisma.pushSubscription.updateMany({
    where: { endpoint },
    data: { isActive: false },
  });
}

// Hanya pemilik yang boleh berhenti berlangganan. Mengembalikan true jika ada yang dihapus.
export async function removeSubscription(userId, endpoint) {
  const { count } = await prisma.pushSubscription.deleteMany({
    where: { endpoint, userId: String(userId) },
  });
  return count > 0;
}
