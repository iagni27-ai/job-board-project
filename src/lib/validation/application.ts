import { z } from "zod";

// Validasi bentuk request lamaran. Pemeriksaan hak akses dan data di database
// tetap dilakukan terpisah di src/lib/applications.ts (Lapisan 2).

export const APPLICATION_STATUSES = ["dikirim", "diterima", "ditolak"] as const;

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

// ---------------------------------------------------------------------
// Query string dashboard (searchParams). Nilai yang tidak valid tidak
// menyebabkan error halaman; diganti nilai bawaan yang aman.
// ---------------------------------------------------------------------

const pageParam = z.preprocess((value: unknown) => {
  const number = Number(value);
  return Number.isInteger(number) && number >= 1 ? number : 1;
}, z.number().int().min(1).max(10_000));

export const pelamarListQuerySchema = z.object({
  page: pageParam,
});

export const perusahaanListQuerySchema = z.object({
  page: pageParam,
  status: z.enum(APPLICATION_STATUSES).optional().catch(undefined),
  lowongan: z.string().uuid().optional().catch(undefined),
});

export type ApplyInput = z.infer<typeof applySchema>;
export type DecisionStatus = z.infer<typeof statusSchema>["status"];
export type PelamarListQuery = z.infer<typeof pelamarListQuerySchema>;
export type PerusahaanListQuery = z.infer<typeof perusahaanListQuerySchema>;
