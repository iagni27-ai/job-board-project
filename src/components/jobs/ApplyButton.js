"use client";

import { useState } from "react";
import Link from "next/link";

// Tombol lamar di halaman detail lowongan. Memanggil POST /api/applications.
// `role` null = belum login. Hanya pelamar yang melihat tombol aktif.
export default function ApplyButton({ jobId, role }) {
  const [state, setState] = useState({ pending: false, message: "", ok: false });

  const base =
    "mt-6 block w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-center text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600";

  if (!role) {
    return (
      <>
        <Link href="/login" className={base}>
          Lamar Sekarang
        </Link>
        <p className="mt-2 text-xs text-slate-500">
          Belum login? Kamu akan diarahkan ke halaman masuk.
        </p>
      </>
    );
  }

  if (role !== "pelamar") {
    return (
      <p className="mt-6 text-sm text-slate-500">
        Hanya akun pelamar yang bisa melamar lowongan.
      </p>
    );
  }

  async function apply() {
    setState({ pending: true, message: "", ok: false });
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId }),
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
      <button type="button" onClick={apply} disabled={state.pending || state.ok} className={base}>
        {state.pending ? "Mengirim..." : state.ok ? "Lamaran terkirim" : "Lamar Sekarang"}
      </button>
      {state.message && (
        <p
          role={state.ok ? "status" : "alert"}
          className={`mt-2 text-xs ${state.ok ? "text-emerald-700" : "text-rose-600"}`}
        >
          {state.message}
        </p>
      )}
    </>
  );
}
