"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const STATUS_LABELS = { dikirim: "Dalam tinjauan", diterima: "Diterima", ditolak: "Ditolak" };

export default function AdminControls({ kind, id, value }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const next = kind === "job" ? (value === "aktif" ? "ditutup" : "aktif")
    : kind === "company" ? !value
      : value === "dikirim" ? "diterima" : value === "diterima" ? "ditolak" : "dikirim";

  async function update() {
    setPending(true); setError("");
    try {
      const response = await fetch("/api/admin/records", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, id, value: next }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Perubahan gagal disimpan.");
      router.refresh();
    } catch (cause) { setError(cause.message); }
    finally { setPending(false); }
  }

  const label = kind === "job" ? (next === "aktif" ? "Buka kembali" : "Tutup lowongan")
    : kind === "company" ? (next ? "Verifikasi" : "Batalkan verifikasi")
      : `Ubah ke ${STATUS_LABELS[next]}`;

  return <div className="mt-3">
    <button type="button" onClick={update} disabled={pending} className="border border-[#d9cabc] px-3 py-1.5 text-xs font-semibold text-[#9c5b3c] hover:bg-[#fbf4ef] disabled:opacity-50">{pending ? "Menyimpan..." : label}</button>
    {error && <p role="alert" className="mt-1 text-xs text-red-700">{error}</p>}
  </div>;
}
