"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type StatusButtonsProps = {
  applicationId: string;
  status: string;
};

// Tombol Terima/Tolak untuk dashboard perusahaan. Memanggil PATCH /api/applications/[id].
// Hak akses dan transisi status tetap divalidasi di server; tombol ini hanya antarmuka.
export default function StatusButtons({ applicationId, status }: StatusButtonsProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Keputusan hanya boleh sekali: setelah diterima/ditolak, tombol dikunci.
  const decided = status !== "dikirim";

  async function update(next: "diterima" | "ditolak") {
    setPending(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch(`/api/applications/${applicationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      if (!res.ok) {
        const data: { error?: string } = await res.json().catch(() => ({}));
        setError(data.error ?? "Gagal mengubah status");
        // 409 berarti data di layar sudah usang (sudah diputuskan di tempat lain).
        if (res.status === 409) router.refresh();
        return;
      }
      setSuccess(
        next === "diterima" ? "Lamaran diterima. Pelamar akan diberi tahu." : "Lamaran ditolak. Pelamar akan diberi tahu."
      );
      router.refresh();
    } catch {
      setError("Tidak bisa terhubung ke server");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex gap-2">
        <button
          type="button"
          disabled={pending || decided}
          onClick={() => update("diterima")}
          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
        >
          {pending ? "Memproses..." : "Terima"}
        </button>
        <button
          type="button"
          disabled={pending || decided}
          onClick={() => update("ditolak")}
          className="rounded-lg border border-rose-300 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
        >
          Tolak
        </button>
      </div>

      {error && (
        <p role="alert" className="text-xs text-rose-600">
          {error}
        </p>
      )}
      {success && (
        <p role="status" className="text-xs text-emerald-700">
          {success}
        </p>
      )}
      {decided && !success && !error && (
        <p className="text-xs text-slate-500">Keputusan sudah final</p>
      )}
    </div>
  );
}
