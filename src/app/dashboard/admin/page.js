import Link from "next/link";
import DashboardHome from "@/components/auth/DashboardHome";

export const metadata = {
  title: "Dashboard Admin",
};

const adminModules = [
  {
    number: "01",
    title: "Manajemen Pengguna",
    description:
      "Mengelola akun pelamar, perusahaan, dan hak akses pengguna.",
    status: "Belum dikerjakan",
  },
  {
    number: "02",
    title: "Manajemen Perusahaan",
    description:
      "Memeriksa informasi dan mengelola data perusahaan terdaftar.",
    status: "Belum dikerjakan",
  },
  {
    number: "03",
    title: "Manajemen Kategori",
    description:
      "Mengelola kategori pekerjaan yang tersedia pada platform.",
    status: "Belum dikerjakan",
  },
  {
    number: "04",
    title: "Moderasi Lowongan",
    description:
      "Memantau dan melakukan moderasi terhadap lowongan pekerjaan.",
    status: "Belum dikerjakan",
  },
];

export default function AdminDashboardPage() {
  return (
    <DashboardHome title="Dashboard Admin">
      <section className="border border-[#e8e2d8] bg-white p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#a65f40]">
          Administration workspace
        </p>

        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#29251f]">
          Pusat Pengelolaan JobBoard
        </h2>

        <p className="mt-3 max-w-xl text-sm leading-7 text-[#81786c]">
          Halaman ini disiapkan sebagai pusat administrasi untuk mengelola
          pengguna, perusahaan, kategori pekerjaan, dan moderasi lowongan.
        </p>

        <div className="mt-6">
          <Link
            href="/"
            className="inline-flex bg-[#29251f] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#a65f40]"
          >
            Lihat halaman utama
          </Link>
        </div>
      </section>

      <section className="mt-6 grid gap-3 sm:grid-cols-2">
        {adminModules.map((module) => (
          <article
            key={module.number}
            className="border border-[#e8e2d8] bg-white p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="text-xs font-semibold tracking-wider text-[#b28a70]">
                {module.number}
              </span>

              <span className="border border-[#e8e2d8] bg-[#faf8f4] px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-[#91877b]">
                {module.status}
              </span>
            </div>

            <h3 className="mt-5 text-sm font-semibold text-[#29251f]">
              {module.title}
            </h3>

            <p className="mt-2 text-xs leading-6 text-[#81786c]">
              {module.description}
            </p>
          </article>
        ))}
      </section>
    </DashboardHome>
  );
}