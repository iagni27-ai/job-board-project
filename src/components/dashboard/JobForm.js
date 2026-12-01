"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toFieldErrors } from "@/lib/auth/schemas";
import { jobPayloadSchema, parseLines } from "@/lib/validation/job";

const JOB_TYPE_OPTIONS = [
  { value: "full_time", label: "Full-time" },
  { value: "part_time", label: "Part-time" },
  { value: "kontrak", label: "Kontrak" },
  { value: "magang", label: "Magang" },
];

function toDateInputValue(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  // Format YYYY-MM-DD sesuai zona waktu lokal / Jakarta
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function JobForm({
  mode = "create",
  categories = [],
  initialJob = null,
}) {
  const router = useRouter();
  const isEdit = mode === "edit" && Boolean(initialJob);

  const [values, setValues] = useState({
    title: initialJob?.title ?? "",
    categoryId: initialJob?.categoryId ?? categories[0]?.id ?? "",
    jobType: initialJob?.jobType ?? "full_time",
    location: initialJob?.location ?? "",
    salaryMin:
      initialJob?.salaryMin != null ? String(initialJob.salaryMin) : "",
    salaryMax:
      initialJob?.salaryMax != null ? String(initialJob.salaryMax) : "",
    deadline: toDateInputValue(initialJob?.deadline),
    status: initialJob?.status ?? "aktif",
    description: initialJob?.description ?? "",
    responsibilitiesText: (initialJob?.responsibilities ?? []).join("\n"),
    qualificationsText: (initialJob?.qualifications ?? []).join("\n"),
    imageKey: initialJob?.imageKey ?? "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(initialJob?.imageUrl ?? "");
  const previewRef = useRef("");

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => () => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
  }, []);

  function handleImageChange(event) {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    const file = event.target.files?.[0] ?? null;
    setImageFile(file);
    const preview = file ? URL.createObjectURL(file) : (initialJob?.imageUrl ?? "");
    previewRef.current = file ? preview : "";
    setImagePreview(preview);
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setServerError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError("");

    const payload = {
      title: values.title,
      categoryId: values.categoryId,
      jobType: values.jobType,
      location: values.location,
      salaryMin: values.salaryMin === "" ? null : values.salaryMin,
      salaryMax: values.salaryMax === "" ? null : values.salaryMax,
      deadline: values.deadline === "" ? null : values.deadline,
      status: values.status,
      description: values.description,
      responsibilities: parseLines(values.responsibilitiesText),
      qualifications: parseLines(values.qualificationsText),
      imageKey: values.imageKey || null,
    };

    const parsed = jobPayloadSchema.safeParse(payload);
    if (!parsed.success) {
      setErrors(toFieldErrors(parsed.error));
      return;
    }

    setPending(true);
    try {
      if (imageFile) {
        const formData = new FormData();
        formData.append("file", imageFile);
        const upload = await fetch("/api/uploads/job-image", { method: "POST", body: formData });
        const uploaded = await upload.json().catch(() => ({}));
        if (!upload.ok) {
          setServerError(uploaded.error ?? "Gagal mengunggah gambar.");
          return;
        }
        parsed.data.imageKey = uploaded.key;
      }
      const endpoint = isEdit
        ? `/api/company/jobs/${initialJob.id}`
        : "/api/company/jobs";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.errors) setErrors(data.errors);
        setServerError(data.error ?? "Gagal menyimpan lowongan.");
        return;
      }

      router.push("/dashboard/perusahaan/lowongan");
      router.refresh();
    } catch {
      setServerError("Tidak dapat terhubung ke server.");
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
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {serverError && (
        <div
          role="alert"
          className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {serverError}
        </div>
      )}

      {categories.length === 0 && (
        <div
          role="alert"
          className="border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
        >
          Belum ada kategori pekerjaan di database. Hubungi administrator untuk
          menambahkan kategori terlebih dahulu.
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2 rounded-xl border border-dashed border-[#cfc2b2] bg-[#faf8f4] p-5 sm:p-6">
          <label htmlFor="jobImage" className="block text-sm font-semibold text-[#383128]">Gambar lowongan <span className="font-normal text-[#81786c]">(opsional, JPG/PNG/WebP, maks. 5 MB)</span></label>
          <p className="mt-1 text-xs leading-5 text-[#81786c]">Pilih gambar dari perangkatmu. Gambar akan muncul di kartu lowongan setelah diterbitkan.</p>
          <input id="jobImage" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageChange} className="mt-4 block w-full cursor-pointer rounded-lg border border-[#e2d9cc] bg-white p-2 text-sm text-[#51483e] file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-[#29251f] file:px-4 file:py-2.5 file:text-xs file:font-semibold file:text-white hover:file:bg-[#a65f40]" />
          <p className="mt-2 text-xs text-[#655d52]">{imageFile ? `File dipilih: ${imageFile.name}` : imagePreview ? "Gambar saat ini" : "Belum ada gambar dipilih"}</p>
          {imagePreview && <div role="img" aria-label={imageFile ? `Pratinjau ${imageFile.name}` : "Gambar lowongan saat ini"} className="mt-4 h-48 w-full max-w-xl rounded-lg border border-[#e8e2d8] bg-white bg-contain bg-center bg-no-repeat" style={{ backgroundImage: `url("${imagePreview}")` }} />}
          {imageFile && <button type="button" onClick={() => { if (previewRef.current) URL.revokeObjectURL(previewRef.current); previewRef.current = ""; setImageFile(null); setImagePreview(initialJob?.imageUrl ?? ""); const input = document.getElementById("jobImage"); if (input) input.value = ""; }} className="mt-3 text-xs font-semibold text-[#9c5b3c] underline underline-offset-4">Hapus pilihan gambar</button>}
        </div>
        <div className="sm:col-span-2">
          <label
            htmlFor="title"
            className="block text-sm font-semibold text-[#383128]"
          >
            Judul Posisi *
          </label>
          <input
            id="title"
            name="title"
            type="text"
            value={values.title}
            onChange={handleChange}
            placeholder="Contoh: Backend Developer (Node.js / PostgreSQL)"
            className={inputClass("title")}
          />
          {errors.title && (
            <p role="alert" className="mt-1.5 text-xs text-red-600">
              {errors.title}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="categoryId"
            className="block text-sm font-semibold text-[#383128]"
          >
            Kategori Pekerjaan *
          </label>
          <select
            id="categoryId"
            name="categoryId"
            value={values.categoryId}
            onChange={handleChange}
            className={inputClass("categoryId")}
          >
            <option value="">Pilih kategori</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          {errors.categoryId && (
            <p role="alert" className="mt-1.5 text-xs text-red-600">
              {errors.categoryId}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="jobType"
            className="block text-sm font-semibold text-[#383128]"
          >
            Tipe Pekerjaan *
          </label>
          <select
            id="jobType"
            name="jobType"
            value={values.jobType}
            onChange={handleChange}
            className={inputClass("jobType")}
          >
            {JOB_TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          {errors.jobType && (
            <p role="alert" className="mt-1.5 text-xs text-red-600">
              {errors.jobType}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="location"
            className="block text-sm font-semibold text-[#383128]"
          >
            Lokasi Kerja *
          </label>
          <input
            id="location"
            name="location"
            type="text"
            value={values.location}
            onChange={handleChange}
            placeholder="Contoh: Jakarta Selatan / Remote"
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
            htmlFor="deadline"
            className="block text-sm font-semibold text-[#383128]"
          >
            Batas Lamar (Opsional)
          </label>
          <input
            id="deadline"
            name="deadline"
            type="date"
            value={values.deadline}
            onChange={handleChange}
            className={inputClass("deadline")}
          />
          {errors.deadline && (
            <p role="alert" className="mt-1.5 text-xs text-red-600">
              {errors.deadline}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="salaryMin"
            className="block text-sm font-semibold text-[#383128]"
          >
            Gaji Minimum per Bulan (IDR, Opsional)
          </label>
          <input
            id="salaryMin"
            name="salaryMin"
            type="number"
            min="0"
            step="100000"
            value={values.salaryMin}
            onChange={handleChange}
            placeholder="Contoh: 6000000"
            className={inputClass("salaryMin")}
          />
          {errors.salaryMin && (
            <p role="alert" className="mt-1.5 text-xs text-red-600">
              {errors.salaryMin}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="salaryMax"
            className="block text-sm font-semibold text-[#383128]"
          >
            Gaji Maksimum per Bulan (IDR, Opsional)
          </label>
          <input
            id="salaryMax"
            name="salaryMax"
            type="number"
            min="0"
            step="100000"
            value={values.salaryMax}
            onChange={handleChange}
            placeholder="Contoh: 10000000"
            className={inputClass("salaryMax")}
          />
          {errors.salaryMax && (
            <p role="alert" className="mt-1.5 text-xs text-red-600">
              {errors.salaryMax}
            </p>
          )}
        </div>

        {isEdit && (
          <div className="sm:col-span-2">
            <label
              htmlFor="status"
              className="block text-sm font-semibold text-[#383128]"
            >
              Status Lowongan
            </label>
            <select
              id="status"
              name="status"
              value={values.status}
              onChange={handleChange}
              className={inputClass("status")}
            >
              <option value="aktif">Aktif (Menerima lamaran)</option>
              <option value="ditutup">Ditutup (Tidak menerima lamaran)</option>
            </select>
          </div>
        )}

        <div className="sm:col-span-2">
          <label
            htmlFor="description"
            className="block text-sm font-semibold text-[#383128]"
          >
            Deskripsi Pekerjaan *
          </label>
          <textarea
            id="description"
            name="description"
            rows={5}
            value={values.description}
            onChange={handleChange}
            placeholder="Jelaskan peran, tim, dan lingkup pekerjaan secara ringkas dan jelas (minimal 20 karakter)..."
            className={inputClass("description")}
          />
          {errors.description && (
            <p role="alert" className="mt-1.5 text-xs text-red-600">
              {errors.description}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="responsibilitiesText"
            className="block text-sm font-semibold text-[#383128]"
          >
            Tanggung Jawab (Opsional)
          </label>
          <p className="mt-1 text-xs text-[#8a8175]">
            Tulis satu poin per baris.
          </p>
          <textarea
            id="responsibilitiesText"
            name="responsibilitiesText"
            rows={4}
            value={values.responsibilitiesText}
            onChange={handleChange}
            placeholder={
              "Membangun API REST dengan Next.js\nMelakukan code review bersama tim"
            }
            className={inputClass("responsibilities")}
          />
          {errors.responsibilities && (
            <p role="alert" className="mt-1.5 text-xs text-red-600">
              {errors.responsibilities}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="qualificationsText"
            className="block text-sm font-semibold text-[#383128]"
          >
            Kualifikasi (Opsional)
          </label>
          <p className="mt-1 text-xs text-[#8a8175]">
            Tulis satu poin per baris.
          </p>
          <textarea
            id="qualificationsText"
            name="qualificationsText"
            rows={4}
            value={values.qualificationsText}
            onChange={handleChange}
            placeholder={
              "Pengalaman minimal 1 tahun dengan SQL\nTerbiasa menggunakan Git"
            }
            className={inputClass("qualifications")}
          />
          {errors.qualifications && (
            <p role="alert" className="mt-1.5 text-xs text-red-600">
              {errors.qualifications}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#eee9e1] pt-5">
        <Link
          href="/dashboard/perusahaan/lowongan"
          className="border border-[#ded6ca] bg-white px-5 py-2.5 text-xs font-semibold text-[#655d52] transition-colors hover:border-[#29251f] hover:text-[#29251f]"
        >
          Batal
        </Link>

        <button
          type="submit"
          disabled={pending || categories.length === 0}
          className="bg-[#29251f] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#a65f40] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending
            ? "Menyimpan..."
            : isEdit
              ? "Simpan Perubahan"
              : "Terbitkan Lowongan"}
        </button>
      </div>
    </form>
  );
}
