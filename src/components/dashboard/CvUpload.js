"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CvUpload({ hasCv }) {
  const router = useRouter();
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [pending, setPending] = useState(false);
  async function submit(event) {
    event.preventDefault();
    if (!file) return;
    setPending(true); setMessage(""); setError(false);
    try {
      const form = new FormData(); form.append("file", file);
      const response = await fetch("/api/profile/applicant/cv", { method: "POST", body: form });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) { setMessage(data.error ?? "Gagal mengunggah CV."); setError(true); return; }
      setMessage("CV berhasil disimpan."); setFile(null); router.refresh();
    } catch { setMessage("Tidak dapat terhubung ke server."); setError(true); }
    finally { setPending(false); }
  }
  return <form onSubmit={submit} className="mt-4 space-y-3">
    <div>
      <label htmlFor="applicant-cv" className="block text-xs font-medium text-[#655d52]">Pilih CV (PDF/DOC/DOCX, maksimal 10 MB)</label>
      <input id="applicant-cv" type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={(event) => setFile(event.target.files?.[0] ?? null)} className="sr-only" />
      <label htmlFor="applicant-cv" className="mt-2 inline-flex cursor-pointer items-center border border-[#d9cabc] bg-[#fbf4ef] px-4 py-2.5 text-xs font-semibold text-[#9c5b3c] hover:bg-[#f4e9df]">Pilih berkas</label>
      <span className="ml-3 text-xs text-[#655d52]">{file?.name ?? "Belum ada file dipilih"}</span>
    </div>
    <button type="submit" disabled={pending || !file} className="cursor-pointer bg-[#29251f] px-4 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">{pending ? "Mengunggah..." : hasCv ? "Ganti CV" : "Unggah CV"}</button>
    {message && <p role={error ? "alert" : "status"} className={`text-xs ${error ? "text-red-700" : "text-emerald-700"}`}>{message}</p>}
  </form>;
}
