"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function CompanyJobActions({
  jobId,
  status,
  applicantCount,
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState("");

  async function toggleStatus() {
    setPending(true);
    setError("");
    const nextStatus = status === "aktif" ? "ditutup" : "aktif";

    try {
      const res = await fetch(`/api/company/jobs/${jobId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Gagal mengubah status lowongan.");
        return;
      }

      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setPending(false);
    }
  }

  async function handleDelete() {
    setPending(true);
    setError("");

    try {
      const res = await fetch(`/api/company/jobs/${jobId}`, {
        method: "DELETE",
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Gagal menghapus lowongan.");
        setConfirmDelete(false);
        return;
      }

      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-2 sm:items-end">
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={`/lowongan/${jobId}`}
          className="border border-[#ded6ca] bg-white px-3 py-1.5 text-xs font-medium text-[#655d52] transition-colors hover:border-[#29251f] hover:text-[#29251f]"
        >
          Lihat
        </Link>

        <Link
          href={`/dashboard/perusahaan/lowongan/${jobId}/edit`}
          className="border border-[#ded6ca] bg-white px-3 py-1.5 text-xs font-medium text-[#29251f] transition-colors hover:border-[#a65f40] hover:text-[#a65f40]"
        >
          Edit
        </Link>

        <button
          type="button"
          onClick={toggleStatus}
          disabled={pending}
          className="border border-[#d9cabc] bg-[#fbf4ef] px-3 py-1.5 text-xs font-semibold text-[#9c5b3c] transition-colors hover:bg-[#f4e9df] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status === "aktif" ? "Tutup" : "Aktifkan"}
        </button>

        {applicantCount === 0 ? (
          confirmDelete ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleDelete}
                disabled={pending}
                className="bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-60"
              >
                {pending ? "Menghapus..." : "Yakin Hapus"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                disabled={pending}
                className="border border-[#ded6ca] bg-white px-2.5 py-1.5 text-xs text-[#655d52]"
              >
                Batal
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setError("");
                setConfirmDelete(true);
              }}
              disabled={pending}
              className="border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-50 disabled:opacity-60"
            >
              Hapus
            </button>
          )
        ) : (
          <span
            title="Lowongan yang sudah memiliki pelamar tidak bisa dihapus, gunakan Tutup."
            className="border border-[#eee9e1] bg-[#faf8f4] px-3 py-1.5 text-[11px] text-[#a49a8e]"
          >
            Terkunci ({applicantCount} pelamar)
          </span>
        )}
      </div>

      {error && (
        <p role="alert" className="text-xs text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
}
