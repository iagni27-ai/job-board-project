import { Suspense } from "react";
import Link from "next/link";
import GuestGuard from "@/components/auth/GuestGuard";
import LoginForm from "@/components/auth/LoginForm";

export const metadata = {
  title: "Masuk",
};

// searchParams adalah data per-request. Karena cacheComponents aktif, tidak boleh
// di-await di level halaman; dibaca di LoginPanel yang berada di dalam <Suspense>.
export default function LoginPage({ searchParams }) {
  return (
    <main className="bg-[#fbfaf7] px-5 py-12 sm:px-8 sm:py-16">
      <div className="mx-auto grid max-w-6xl overflow-hidden border border-[#e8e2d8] bg-white lg:grid-cols-[1fr_0.9fr]">
        <section className="relative flex min-h-[360px] flex-col justify-between overflow-hidden bg-[#29251f] p-8 text-white sm:p-12 lg:min-h-[620px]">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border border-white/10" />
          <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full border border-white/10" />

          <Link
            href="/"
            className="relative z-10 text-xl font-semibold tracking-tight"
          >
            JobBoard<span className="text-[#d28a64]">.</span>
          </Link>

          <div className="relative z-10 max-w-md py-12">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#d9a17e]">
              Your next career move
            </p>

            <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
              Temukan peluang yang membawa kariermu lebih jauh.
            </h1>

            <p className="mt-6 max-w-sm text-sm leading-7 text-white/65">
              Masuk ke JobBoard untuk menemukan lowongan, mengelola lamaran,
              dan terhubung dengan peluang karier yang tepat.
            </p>
          </div>

          <p className="relative z-10 text-xs text-white/40">
            Platform pencarian kerja dan rekrutmen.
          </p>
        </section>

        <section className="flex items-center justify-center px-6 py-12 sm:px-12 lg:px-14">
          <div className="w-full max-w-md">
            <div className="mb-9">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#a65f40]">
                Welcome back
              </p>

              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#25211c]">
                Masuk ke akunmu
              </h2>

              <p className="mt-3 text-sm leading-6 text-[#766e63]">
                Masukkan email dan password yang terdaftar untuk melanjutkan.
              </p>
            </div>

            <Suspense
              fallback={
                <p className="text-sm text-[#766e63]">Memuat formulir...</p>
              }
            >
              <LoginPanel searchParams={searchParams} />
            </Suspense>

            <div className="mt-8 border-t border-[#eee9e1] pt-5">
              <p className="text-center text-xs leading-5 text-[#91877b]">
                Belum memiliki akun?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-[#a65f40] hover:text-[#25211c]"
                >
                  Daftar sekarang
                </Link>
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

async function LoginPanel({ searchParams }) {
  const params = await searchParams;
  const verification = params?.verification;
  // Hanya path internal yang boleh jadi tujuan redirect (cegah open redirect).
  const next =
    typeof params?.next === "string" &&
    params.next.startsWith("/") &&
    !params.next.startsWith("//")
      ? params.next
      : "";

  return (
    <GuestGuard next={next}>
      {verification === "success" && (
        <p role="status" className="mb-4 border border-green-200 bg-green-50 px-4 py-3 text-sm leading-6 text-green-700">
          Email berhasil diverifikasi. Silakan masuk dengan akunmu.
        </p>
      )}
      {verification === "failed" && (
        <p role="alert" className="mb-4 border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700">
          Tautan verifikasi tidak valid atau sudah kedaluwarsa. Minta tautan verifikasi baru lalu coba lagi.
        </p>
      )}
      <LoginForm next={next} />
    </GuestGuard>
  );
}
