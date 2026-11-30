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

function NavbarFallback() {
  return (
    <header className="w-full border-b border-[#e8e2d8] bg-[#fbfaf7]">
      <div className="mx-auto min-h-[76px] max-w-[1280px] px-5 sm:px-8 lg:px-10" />
    </header>
  );
}

export default function RootLayout({ children }) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-[#fbfaf7] text-[#1f1b16]">
        <Suspense fallback={<NavbarFallback />}>
          <Navbar />
        </Suspense>
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
