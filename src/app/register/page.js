
import { Suspense } from "react";
import Link from "next/link";
import GuestGuard from "@/components/auth/GuestGuard";
import RegisterForm from "@/components/auth/RegisterForm";

export const metadata = {
  title: "Daftar",
};

export default function RegisterPage() {
  return (
    <main className="min-h-[75vh] bg-[#fbfaf7] px-5 py-12 sm:py-16">
      <div className="mx-auto w-full max-w-[480px]">
        <div className="mb-8 text-center">
          <Link
            href="/"
            className="text-xl font-semibold tracking-tight text-[#25211c]"
          >
            JobBoard
          </Link>

          <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#a16b4e]">
            Bergabung dengan JobBoard
          </p>

          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[#25211c]">
            Buat akun baru
          </h1>

          <p className="mt-2 text-sm text-[#766e63]">
            Lengkapi informasi berikut untuk mendaftar.
          </p>
        </div>

        <div className="border border-[#e8e2d8] bg-white p-6 sm:p-8">
          <Suspense
            fallback={
              <p className="text-sm text-[#766e63]">Memuat...</p>
            }
          >
            <GuestGuard>
              <RegisterForm />
            </GuestGuard>
          </Suspense>
        </div>
      </div>
    </main>
  );
}
