"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// Tombol Terima/Tolak untuk dashboard perusahaan. Memanggil PATCH /api/applications/[id].
// Hak akses tetap divalidasi di server; tombol ini hanya antarmuka.
export default function StatusButtons({ applicationId, status }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function update(next) {
    setPending(true);
    setError("");
    try {
      const res = await fetch(`/api/applications/${applicationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Gagal mengubah status");
        return;
      }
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
          disabled={pending || status === "diterima"}
          onClick={() => update("diterima")}
          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
        >
          Terima
        </button>
        <button
          type="button"
          disabled={pending || status === "ditolak"}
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
    </div>
  );
}
