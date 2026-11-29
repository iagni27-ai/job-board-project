import { Suspense } from "react";
import Link from "next/link";
import GuestGuard from "@/components/auth/GuestGuard";
import RegisterForm from "@/components/auth/RegisterForm";

export const metadata = {
  title: "Daftar",
};

export default function RegisterPage() {
  return (
    <main className="bg-[#fbfaf7] px-5 py-12 sm:px-8 sm:py-16">
      <div className="mx-auto grid max-w-6xl overflow-hidden border border-[#e8e2d8] bg-white lg:grid-cols-[0.85fr_1.15fr]">
        <section className="relative flex min-h-[300px] flex-col justify-between overflow-hidden bg-[#29251f] p-8 text-white sm:p-12 lg:min-h-[760px]">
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
              Start your journey
            </p>

            <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
              Satu akun untuk membuka peluang baru.
            </h1>

            <p className="mt-6 text-sm leading-7 text-white/65">
              Bergabung sebagai pelamar untuk menemukan pekerjaan, atau
              sebagai perusahaan untuk menemukan talenta terbaik.
            </p>

            <div className="mt-10 space-y-4 border-t border-white/15 pt-7">
              <div>
                <p className="text-sm font-semibold">Untuk Pelamar</p>
                <p className="mt-1 text-xs leading-5 text-white/55">
                  Temukan lowongan dan pantau proses lamaranmu.
                </p>
              </div>

              <div>
                <p className="text-sm font-semibold">Untuk Perusahaan</p>
                <p className="mt-1 text-xs leading-5 text-white/55">
                  Bangun profil perusahaan dan temukan kandidat potensial.
                </p>
              </div>
            </div>
          </div>

          <p className="relative z-10 text-xs text-white/40">
            JobBoard — Career opportunities in one place.
          </p>
        </section>

        <section className="flex items-center justify-center px-6 py-12 sm:px-12 lg:px-14">
          <div className="w-full max-w-lg">
            <div className="mb-8">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#a65f40]">
                Create an account
              </p>

              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#25211c]">
                Buat akun baru
              </h2>

              <p className="mt-3 text-sm leading-6 text-[#766e63]">
                Isi informasi berikut untuk mulai menggunakan JobBoard.
              </p>
            </div>

            <Suspense
              fallback={
                <p className="text-sm text-[#766e63]">Memuat formulir...</p>
              }
            >
              <GuestGuard>
                <RegisterForm />
              </GuestGuard>
            </Suspense>

            <div className="mt-7 border-t border-[#eee9e1] pt-5">
              <p className="text-center text-xs leading-5 text-[#91877b]">
                Dengan mendaftar, kamu menyetujui penggunaan layanan JobBoard.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}