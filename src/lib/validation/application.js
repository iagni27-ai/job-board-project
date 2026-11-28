import { z } from "zod";

// Validasi bentuk request lamaran. Pemeriksaan hak akses dan data di database
// tetap dilakukan terpisah di src/lib/applications.js (Lapisan 2).

export const applySchema = z.object({
  jobId: z.string({ error: "Lowongan wajib dipilih" }).uuid("ID lowongan tidak valid"),
  // Sementara diisi manual/placeholder sampai Object Storage (Zahra) siap.
  // Jika kosong, dipakai cvKey dari profil pelamar.
  cvKey: z.string().trim().min(1).max(255, "Kunci CV terlalu panjang").optional(),
});

// Perusahaan hanya boleh memutuskan Terima atau Tolak, bukan kembali ke "dikirim".
export const statusSchema = z.object({
  status: z.enum(["diterima", "ditolak"], { error: "Status harus diterima atau ditolak" }),
});

export const applicationIdSchema = z.string().uuid("ID lamaran tidak valid");
