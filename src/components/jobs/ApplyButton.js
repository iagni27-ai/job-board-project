"use client";

import { useState } from "react";
import Link from "next/link";

// Tombol lamar di halaman detail lowongan. Memanggil POST /api/applications.
// `role` null = belum login. Hanya pelamar yang melihat tombol aktif.
export default function ApplyButton({
  jobId,
  role,
  isOpen = true,
  closedMessage = "",
  hasCv = false,
}) {
  const [state, setState] = useState({ pending: false, message: "", ok: false });
  const [documents, setDocuments] = useState([]);

  const base =
    "mt-6 block w-full cursor-pointer bg-[#29251f] px-4 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-[#a65f40] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-[#29251f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a65f40]";

  if (!isOpen) {
    return (
      <p
        role="status"
        className="mt-6 border border-[#e8e2d8] bg-[#faf8f4] px-3 py-2.5 text-xs leading-5 text-[#655d52]"
      >
        {closedMessage || "Lowongan ini sudah tidak menerima lamaran."}
      </p>
    );
  }

  if (!role) {
    return (
      <>
        <Link href={`/login?next=${encodeURIComponent(`/lowongan/${jobId}`)}`} className={base}>
          Lamar Sekarang
        </Link>
        <p className="mt-2 text-xs text-[#81786c]">
          Belum login? Kamu akan diarahkan ke halaman masuk.
        </p>
      </>
    );
  }

  if (role !== "pelamar") {
    return (
      <p className="mt-6 text-sm text-[#81786c]">
        Hanya akun pelamar yang bisa melamar lowongan.
      </p>
    );
  }

  async function apply() {
    setState({ pending: true, message: "", ok: false });
    try {
      if (!hasCv) {
        setState({ pending: false, message: "Unggah CV di profil sebelum melamar.", ok: false });
        return;
      }
      let documentKeys = [];
      if (documents.length) {
        const upload = new FormData();
        documents.forEach((file) => upload.append("files", file));
        const uploaded = await fetch("/api/uploads/application-document", { method: "POST", body: upload });
        const uploadData = await uploaded.json().catch(() => ({}));
        if (!uploaded.ok) {
          setState({ pending: false, message: uploadData.error ?? "Gagal mengunggah berkas.", ok: false });
          return;
        }
        documentKeys = uploadData.keys;
      }
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId, documentKeys }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setState({ pending: false, message: "Lamaran terkirim. Cek statusnya di dashboard.", ok: true });
      } else {
        setState({ pending: false, message: data.error ?? "Gagal mengirim lamaran", ok: false });
      }
    } catch {
      setState({ pending: false, message: "Tidak bisa terhubung ke server", ok: false });
    }
  }

  return (
    <>
      <label className="mt-5 block text-xs font-medium text-[#655d52]">
        Berkas tambahan (opsional, PDF/DOC/DOCX; maks. 5 file)
        <input type="file" multiple accept=".pdf,.doc,.docx" onChange={(event) => setDocuments(Array.from(event.target.files ?? []).slice(0, 5))} className="mt-2 block w-full text-xs text-[#655d52] file:mr-3 file:cursor-pointer file:border file:border-[#d9cabc] file:bg-[#fbf4ef] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#9c5b3c] hover:file:bg-[#f4e9df]" />
      </label>
      {!hasCv && <p className="mt-2 text-xs text-amber-700">CV wajib ada. <Link className="underline" href="/dashboard/pelamar/profil">Unggah CV di profil</Link></p>}
      <button type="button" onClick={apply} disabled={state.pending || state.ok} className={base}>
        {state.pending ? "Mengirim..." : state.ok ? "Lamaran terkirim" : "Lamar Sekarang"}
      </button>
      {state.message && (
        <p
          role={state.ok ? "status" : "alert"}
          className={`mt-2 text-xs ${state.ok ? "text-emerald-700" : "text-red-700"}`}
        >
          {state.message}
        </p>
      )}
    </>
  );
}