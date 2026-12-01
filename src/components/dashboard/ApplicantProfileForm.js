"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toFieldErrors } from "@/lib/auth/schemas";
import { applicantProfileSchema } from "@/lib/validation/profile";

export default function ApplicantProfileForm({ initialProfile }) {
  const router = useRouter();
  const [values, setValues] = useState({
    fullName: initialProfile.fullName ?? "",
    phone: initialProfile.phone ?? "",
    education: initialProfile.education ?? "",
    location: initialProfile.location ?? "",
  });
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState(null);
  const [pending, setPending] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(initialProfile.avatarUrl ?? "");
  const [avatarMessage, setAvatarMessage] = useState("");
  const [avatarPending, setAvatarPending] = useState(false);

  async function uploadAvatar(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setAvatarPending(true);
    setAvatarMessage("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/profile/applicant/avatar", { method: "POST", body: formData });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Foto profil gagal diunggah.");
      setAvatarUrl(data.avatarUrl);
      setAvatarMessage("Foto profil berhasil diperbarui.");
      router.refresh();
    } catch (cause) {
      setAvatarMessage(cause.message || "Foto profil gagal diunggah.");
    } finally {
      setAvatarPending(false);
      event.target.value = "";
    }
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setStatusMessage(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setStatusMessage(null);

    const parsed = applicantProfileSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(toFieldErrors(parsed.error));
      return;
    }

    setPending(true);
    try {
      const res = await fetch("/api/profile/applicant", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.errors) setErrors(data.errors);
        setStatusMessage({
          type: "error",
          text: data.error ?? "Gagal menyimpan profil.",
        });
        return;
      }

      setStatusMessage({
        type: "success",
        text: "Profil pelamar berhasil diperbarui.",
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

      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[#eee9e1] bg-[#faf8f4] p-4">
        <div role="img" aria-label={avatarUrl ? `Foto profil ${values.fullName || "pelamar"}` : "Avatar inisial pelamar"} className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border border-[#e8e2d8] bg-[#f2e6da] bg-cover bg-center text-xl font-bold text-[#8e5034]" style={avatarUrl ? { backgroundImage: `url("${avatarUrl}")` } : undefined}>
          {!avatarUrl && (values.fullName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "P")}
        </div>
        <div className="min-w-0 flex-1">
          <label htmlFor="applicant-avatar" className="block text-sm font-semibold text-[#383128]">Foto profil <span className="font-normal text-[#81786c]">(opsional)</span></label>
          <p className="mt-1 text-xs text-[#81786c]">JPG, PNG, atau WebP, maksimal 3 MB. Foto privat; perusahaan hanya dapat melihatnya saat kamu melamar ke lowongannya.</p>
          <input id="applicant-avatar" type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadAvatar} disabled={avatarPending} className="mt-3 block w-full cursor-pointer text-xs text-[#51483e] file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-[#29251f] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-[#a65f40] disabled:opacity-50" />
          {(avatarPending || avatarMessage) && <p role={avatarPending ? "status" : avatarMessage.includes("gagal") ? "alert" : "status"} className="mt-2 text-xs text-[#655d52]">{avatarPending ? "Mengunggah foto..." : avatarMessage}</p>}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="email"
            className="block text-sm font-semibold text-[#383128]"
          >
            Alamat Email
          </label>
          <input
            id="email"
            type="email"
            value={initialProfile.email}
            disabled
            className="mt-2 w-full border border-[#e8e2d8] bg-[#faf8f4] px-3 py-2.5 text-sm text-[#766e63]"
          />
        </div>

        <div>
          <label
            htmlFor="fullName"
            className="block text-sm font-semibold text-[#383128]"
          >
            Nama Lengkap *
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            value={values.fullName}
            onChange={handleChange}
            placeholder="Masukkan nama lengkap"
            className={inputClass("fullName")}
          />
          {errors.fullName && (
            <p role="alert" className="mt-1.5 text-xs text-red-600">
              {errors.fullName}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="phone"
            className="block text-sm font-semibold text-[#383128]"
          >
            Nomor Telepon / WhatsApp
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            value={values.phone}
            onChange={handleChange}
            placeholder="Contoh: 081234567890"
            className={inputClass("phone")}
          />
          {errors.phone && (
            <p role="alert" className="mt-1.5 text-xs text-red-600">
              {errors.phone}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="location"
            className="block text-sm font-semibold text-[#383128]"
          >
            Domisili / Kota
          </label>
          <input
            id="location"
            name="location"
            type="text"
            value={values.location}
            onChange={handleChange}
            placeholder="Contoh: Bandung, Jawa Barat"
            className={inputClass("location")}
          />
          {errors.location && (
            <p role="alert" className="mt-1.5 text-xs text-red-600">
              {errors.location}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="education"
            className="block text-sm font-semibold text-[#383128]"
          >
            Pendidikan Terakhir
          </label>
          <input
            id="education"
            name="education"
            type="text"
            value={values.education}
            onChange={handleChange}
            placeholder="Contoh: S1 Sistem Informasi"
            className={inputClass("education")}
          />
          {errors.education && (
            <p role="alert" className="mt-1.5 text-xs text-red-600">
              {errors.education}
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
          {pending ? "Menyimpan..." : "Simpan Profil"}
        </button>
      </div>
    </form>
  );
}

