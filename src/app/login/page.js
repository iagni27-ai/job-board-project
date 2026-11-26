
import { Suspense } from "react";
import Link from "next/link";
import GuestGuard from "@/components/auth/GuestGuard";
import LoginForm from "@/components/auth/LoginForm";

export const metadata = {
  title: "Masuk",
};

export default function LoginPage() {
  return (
    <main className="min-h-[75vh] bg-[#fbfaf7] px-5 py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[440px]">
        <div className="mb-8 text-center">
          <Link
            href="/"
            className="text-xl font-semibold tracking-tight text-[#25211c]"
          >
            JobBoard
          </Link>
          <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#a16b4e]">
            Selamat datang kembali
          </p>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[#25211c]">
            Masuk ke akun
          </h1>
          <p className="mt-2 text-sm text-[#766e63]">
            Masukkan email dan password untuk melanjutkan.
          </p>
        </div>

        <div className="border border-[#e8e2d8] bg-white p-6 sm:p-8">
          <Suspense
            fallback={
              <p className="text-sm text-[#766e63]">Memuat...</p>
            }
          >
            <GuestGuard>
              <LoginForm />
            </GuestGuard>
          </Suspense>
        </div>

        <p className="mt-6 text-center text-xs text-[#8a8175]">
          Dengan masuk, kamu dapat mengakses layanan JobBoard.
        </p>
      </div>
    </main>
  );
}
