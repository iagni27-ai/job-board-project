"use client";

import { useEffect } from "react";

type DashboardErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

// State error dashboard. Pesan teknis tidak ditampilkan ke pengguna; detail
// hanya ada di log (digest membantu mencocokkan dengan log server).
export default function DashboardError({ error, reset }: DashboardErrorProps) {
  useEffect(() => {
    console.error("Dashboard error", error.digest ?? "");
  }, [error]);

  return (
    <div role="alert" className="mx-auto w-full max-w-xl px-4 py-16 text-center">
      <h2 className="text-base font-semibold text-[#29251f]">Dashboard tidak bisa dimuat</h2>

      <p className="mt-2 text-sm leading-6 text-[#766e63]">
        Terjadi masalah saat mengambil data. Coba lagi sebentar lagi.
      </p>

      <button
        type="button"
        onClick={reset}
        className="mt-5 bg-[#29251f] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#a65f40] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a65f40]"
      >
        Coba lagi
      </button>
    </div>
  );
}
