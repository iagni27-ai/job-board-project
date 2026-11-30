import { z } from "zod";

const optionalText = (max, label) =>
  z.preprocess(
    (value) => {
      if (typeof value !== "string") return null;
      const trimmed = value.trim();
      return trimmed === "" ? null : trimmed;
    },
    z
      .string()
      .max(max, `${label} maksimal ${max} karakter.`)
      .nullable()
      .optional(),
  );

export const applicantProfileSchema = z.object({
  fullName: z
    .string({ error: "Nama lengkap wajib diisi." })
    .trim()
    .min(2, "Nama lengkap minimal 2 karakter.")
    .max(100, "Nama lengkap maksimal 100 karakter."),
  phone: z.preprocess(
    (value) => {
      if (typeof value !== "string") return null;
      const trimmed = value.trim();
      return trimmed === "" ? null : trimmed;
    },
    z
      .string()
      .max(25, "Nomor telepon maksimal 25 karakter.")
      .regex(
        /^[0-9+\-\s()]+$/,
        "Nomor telepon hanya boleh berisi angka, spasi, +, -, atau tanda kurung.",
      )
      .nullable()
      .optional(),
  ),
  education: optionalText(120, "Pendidikan terakhir"),
  location: optionalText(80, "Domisili / lokasi"),
});

export const companyProfileSchema = z.object({
  name: z
    .string({ error: "Nama perusahaan wajib diisi." })
    .trim()
    .min(2, "Nama perusahaan minimal 2 karakter.")
    .max(120, "Nama perusahaan maksimal 120 karakter."),
  description: optionalText(3000, "Deskripsi perusahaan"),
  location: optionalText(80, "Lokasi perusahaan"),
  website: z.preprocess(
    (value) => {
      if (typeof value !== "string") return null;
      const trimmed = value.trim();
      return trimmed === "" ? null : trimmed;
    },
    z
      .string()
      .max(255, "URL website maksimal 255 karakter.")
      .url("Format URL website tidak valid.")
      .refine(
        (val) => val.startsWith("https://") || val.startsWith("http://"),
        "Website harus diawali http:// atau https://.",
      )
      .nullable()
      .optional(),
  ),
});
