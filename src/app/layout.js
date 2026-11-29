import { Suspense } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import "./globals.css";

export const metadata = {
  title: {
    default: "JobBoard – Bursa Lowongan Kerja Terkurasi",
    template: "%s | JobBoard",
  },
  description:
    "Bursa lowongan kerja terkurasi untuk talenta profesional di Indonesia dengan keterbukaan standar gaji dan verifikasi perusahaan.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-[#fbfaf7] text-[#1f1b16]">
        {/* Navbar membaca sesi (cookie). Karena cacheComponents aktif, wajib di dalam Suspense. */}
        <Suspense
          fallback={
            <header className="min-h-[76px] w-full border-b border-[#e8e2d8] bg-[#fbfaf7]" />
          }
        >
          <Navbar />
        </Suspense>
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}