
import { z } from "zod";

export const SORT_OPTIONS = ["terbaru", "judul"];

const salaryFilter = z.preprocess(
  (value) => {
    if (value === "" || value === null || value === undefined) {
      return undefined;
    }

    return Number(value);
  },
  z
    .number()
    .finite("Nominal gaji tidak valid.")
    .int("Nominal gaji harus berupa bilangan bulat.")
    .min(0, "Nominal gaji tidak boleh negatif.")
    .max(10_000_000_000, "Nominal gaji terlalu besar.")
    .optional(),
);

export const jobSearchSchema = z
  .object({
    q: z
      .string()
      .trim()
      .max(60, "Kata kunci maksimal 60 karakter.")
      .regex(
        /^[\p{L}\p{N}\s.,&+#/-]*$/u,
        "Kata kunci hanya boleh berisi huruf, angka, dan tanda baca umum.",
      )
      .default(""),

    lokasi: z
      .string()
      .trim()
      .max(40, "Nama lokasi terlalu panjang.")
      .default(""),

    kategori: z
      .array(z.string().trim().max(40))
      .max(10, "Terlalu banyak kategori dipilih.")
      .default([]),

    tipe: z
      .array(z.string().trim().max(20))
      .max(10, "Terlalu banyak tipe kerja dipilih.")
      .default([]),

    gajiMin: salaryFilter,
    gajiMax: salaryFilter,

    urut: z
      .enum(SORT_OPTIONS, { error: "Urutan tidak dikenal." })
      .default("terbaru"),

    page: z.coerce
      .number({ error: "Nomor halaman tidak valid." })
      .int("Nomor halaman tidak valid.")
      .min(1, "Nomor halaman tidak valid.")
      .max(1000, "Nomor halaman tidak valid.")
      .default(1),
  })
  .superRefine((data, ctx) => {
    if (
      data.gajiMin !== undefined &&
      data.gajiMax !== undefined &&
      data.gajiMin > data.gajiMax
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["gajiMax"],
        message: "Gaji maksimum harus lebih besar dari gaji minimum.",
      });
    }
  });

// Untuk parameter /lowongan/[id] dan /perusahaan/[id].
export const idParamSchema = z.string().uuid();
