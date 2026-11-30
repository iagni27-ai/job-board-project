"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toFieldErrors } from "@/lib/auth/schemas";
import { companyProfileSchema } from "@/lib/validation/profile";

export default function CompanyProfileForm({ initialCompany }) {
  const router = useRouter();
  const [values, setValues] = useState({
    name: initialCompany.name ?? "",
    location: initialCompany.location ?? "",
    website: initialCompany.website ?? "",
    description: initialCompany.description ?? "",
  });
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState(null);
  const [pending, setPending] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setStatusMessage(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setStatusMessage(null);

    const parsed = companyProfileSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(toFieldErrors(parsed.error));
      return;
    }

    setPending(true);
    try {
      const res = await fetch("/api/profile/company", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.errors) setErrors(data.errors);
        setStatusMessage({
          type: "error",
          text: data.error ?? "Gagal menyimpan profil perusahaan.",
        });
        return;
      }

      setStatusMessage({
        type: "success",
        text: "Profil perusahaan berhasil diperbarui.",
      });
      router.refresh();
    } catch {
      setStatusMessage({
        type: "error",
        text: "Tidak dapat terhubung ke server.",
      });
    } finally {
      setPending(false);
    }
  }

  const inputClass = (field) =>
    `mt-2 w-full border bg-white px-3 py-2.5 text-sm text-[#25211c] placeholder:text-[#aaa094] transition-colors focus:outline-none focus:ring-2 focus:ring-inset ${
      errors[field]
        ? "border-red-400 focus:border-red-400 focus:ring-red-100"
        : "border-[#dcd5ca] focus:border-[#a65f40] focus:ring-[#f1e3d9]"
    }`;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {statusMessage && (
        <div
          role={statusMessage.type === "error" ? "alert" : "status"}
          className={`border px-4 py-3 text-sm ${
            statusMessage.type === "error"
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#eee9e1] bg-[#faf8f4] px-4 py-3">
        <div className="text-xs text-[#655d52]">
          Status verifikasi perusahaan:{" "}
          <span
            className={`ml-1 inline-block border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
              initialCompany.isVerified
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-amber-200 bg-amber-50 text-amber-800"
            }`}
          >
            {initialCompany.isVerified ? "Terverifikasi" : "Menunggu Verifikasi"}
          </span>
        </div>

        <Link
          href={`/perusahaan/${initialCompany.id}`}
          className="text-xs font-semibold text-[#9c5b3c] hover:underline"
        >
          Lihat halaman publik →
        </Link>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor="name"
            className="block text-sm font-semibold text-[#383128]"
          >
            Nama Perusahaan *
          </label>
          <input
            id="name"
            name="name"
            type="text"
            value={values.name}
            onChange={handleChange}
            placeholder="Contoh: PT Nusantara Digital"
            className={inputClass("name")}
          />
          {errors.name && (
            <p role="alert" className="mt-1.5 text-xs text-red-600">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="location"
            className="block text-sm font-semibold text-[#383128]"
          >
            Lokasi / Kota Kantor
          </label>
          <input
            id="location"
            name="location"
            type="text"
            value={values.location}
            onChange={handleChange}
            placeholder="Contoh: Jakarta Selatan"
            className={inputClass("location")}
          />
          {errors.location && (
            <p role="alert" className="mt-1.5 text-xs text-red-600">
              {errors.location}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="website"
            className="block text-sm font-semibold text-[#383128]"
          >
            Website Perusahaan
          </label>
          <input
            id="website"
            name="website"
            type="url"
            value={values.website}
            onChange={handleChange}
            placeholder="https://perusahaan.co.id"
            className={inputClass("website")}
          />
          {errors.website && (
            <p role="alert" className="mt-1.5 text-xs text-red-600">
              {errors.website}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="description"
            className="block text-sm font-semibold text-[#383128]"
          >
            Tentang Perusahaan
          </label>
          <textarea
            id="description"
            name="description"
            rows={5}
            value={values.description}
            onChange={handleChange}
            placeholder="Ceritakan profil singkat, bidang usaha, dan budaya kerja perusahaan..."
            className={inputClass("description")}
          />
          {errors.description && (
            <p role="alert" className="mt-1.5 text-xs text-red-600">
              {errors.description}
            </p>
          )}
        </div>
      </div>

      <div className="flex justify-end border-t border-[#eee9e1] pt-5">
        <button
          type="submit"
          disabled={pending}
          className="bg-[#29251f] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#a65f40] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Menyimpan..." : "Simpan Profil Perusahaan"}
        </button>
      </div>
    </form>
  );
}

