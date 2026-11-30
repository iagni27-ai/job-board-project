import { z } from "zod";

export const JOB_TYPES = ["full_time", "part_time", "kontrak", "magang"];
export const JOB_STATUSES = ["aktif", "ditutup"];

const optionalSalary = z.preprocess(
  (value) => {
    if (value === "" || value === null || value === undefined) {
      return null;
    }
    const parsed = Number(value);
    return Number.isNaN(parsed) ? value : parsed;
  },
  z
    .number({ error: "Nominal gaji harus berupa angka." })
    .finite("Nominal gaji tidak valid.")
    .int("Nominal gaji harus berupa bilangan bulat.")
    .min(0, "Nominal gaji tidak boleh negatif.")
    .max(9_999_999_999, "Nominal gaji terlalu besar.")
    .nullable()
    .optional(),
);

const stringListField = (label) =>
  z
    .array(
      z
        .string()
        .trim()
        .min(1, `Item ${label} tidak boleh kosong.`)
        .max(300, `Setiap item ${label} maksimal 300 karakter.`),
    )
    .max(20, `Maksimal 20 item ${label}.`)
    .default([]);

const optionalDeadline = z.preprocess(
  (value) => {
    if (value === "" || value === null || value === undefined) {
      return null;
    }
    return value;
  },
  z
    .string()
    .trim()
    .refine(
      (val) => !Number.isNaN(Date.parse(val)),
      "Format tanggal batas lamar tidak valid.",
    )
    .nullable()
    .optional(),
);

export const jobPayloadSchema = z
  .object({
    title: z
      .string({ error: "Judul lowongan wajib diisi." })
      .trim()
      .min(3, "Judul lowongan minimal 3 karakter.")
      .max(120, "Judul lowongan maksimal 120 karakter."),
    categoryId: z
      .string({ error: "Kategori pekerjaan wajib dipilih." })
      .uuid("Kategori pekerjaan tidak valid."),
    description: z
      .string({ error: "Deskripsi pekerjaan wajib diisi." })
      .trim()
      .min(20, "Deskripsi pekerjaan minimal 20 karakter.")
      .max(5000, "Deskripsi pekerjaan maksimal 5000 karakter."),
    imageKey: z.string().trim().max(255).nullable().optional(),
    responsibilities: stringListField("tanggung jawab"),
    qualifications: stringListField("kualifikasi"),
    location: z
      .string({ error: "Lokasi kerja wajib diisi." })
      .trim()
      .min(2, "Lokasi kerja minimal 2 karakter.")
      .max(80, "Lokasi kerja maksimal 80 karakter."),
    jobType: z.enum(JOB_TYPES, {
      error: "Pilih tipe pekerjaan yang valid.",
    }),
    salaryMin: optionalSalary,
    salaryMax: optionalSalary,
    deadline: optionalDeadline,
    status: z.enum(JOB_STATUSES, {
      error: "Status lowongan tidak valid.",
    }).optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.salaryMin != null &&
      data.salaryMax != null &&
      data.salaryMax < data.salaryMin
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["salaryMax"],
        message: "Gaji maksimum tidak boleh lebih kecil dari gaji minimum.",
      });
    }
  });

export const jobStatusSchema = z.object({
  status: z.enum(JOB_STATUSES, {
    error: "Status lowongan harus aktif atau ditutup.",
  }),
});

export const jobIdSchema = z.string().uuid("ID lowongan tidak valid.");

// Mengubah teks multi-baris dari textarea menjadi array bersih.
export function parseLines(text) {
  if (typeof text !== "string") return [];
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

// Mengubah string tanggal YYYY-MM-DD menjadi batas akhir hari tersebut (23:59:59.999 WIB).
export function parseDeadlineDate(value) {
  if (!value) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date(`${value}T23:59:59.999+07:00`);
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}
