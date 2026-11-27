import { Suspense } from "react";
import Link from "next/link";
import { getCompanies } from "@/lib/companies";

export const metadata = {
  title: "Perusahaan",
  description: "Temukan perusahaan yang membuka peluang karier.",
};

export default function PerusahaanPage() {
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-sm text-[#766e63]">
          Memuat perusahaan...
        </p>
      }
    >
      <CompanyList />
    </Suspense>
  );
}

async function CompanyList() {
  let companies = [];
  let hasError = false;

  try {
    companies = await getCompanies();
  } catch {
    hasError = true;
  }

  return (
    <main className="min-h-screen bg-[#fbfaf7]">
      <div className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 lg:px-10">
        <header className="mb-10 border-b border-[#e8e2d8] pb-8">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#9a6a4e]">
            Kenali tempat kerjamu berikutnya
          </p>

          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#25211c] sm:text-4xl">
            Perusahaan
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#766e63] sm:text-base">
            Kenali perusahaan, bidang industri, dan peluang pekerjaan
            yang sedang mereka buka.
          </p>
        </header>

        {hasError ? (
          <p className="border-y border-[#e8e2d8] py-10 text-sm text-[#766e63]">
            Data perusahaan gagal dimuat. Silakan coba lagi.
          </p>
        ) : companies.length === 0 ? (
          <div className="border-y border-[#e8e2d8] py-16 text-center">
            <h2 className="text-lg font-semibold text-[#25211c]">
              Belum ada perusahaan
            </h2>
            <p className="mt-2 text-sm text-[#766e63]">
              Perusahaan akan muncul di sini setelah memiliki lowongan aktif.
            </p>
            <Link
              href="/lowongan"
              className="mt-5 inline-block text-sm font-medium text-[#9a5638] underline underline-offset-4"
            >
              Jelajahi lowongan kerja
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-5 flex items-center justify-between">
              <p className="text-sm text-[#766e63]">
                {companies.length} perusahaan dengan lowongan aktif
              </p>
            </div>

            <ul className="divide-y divide-[#e8e2d8] border-y border-[#e8e2d8]">
              {companies.map((company) => (
                <li key={company.id}>
                  <article className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <h2 className="text-lg font-semibold text-[#25211c]">
                        <Link
                          href={`/perusahaan/${company.id}`}
                          className="transition-colors hover:text-[#b65b35]"
                        >
                          {company.name}
                        </Link>
                      </h2>

                      <p className="mt-1 text-sm text-[#766e63]">
                        {company.location}
                      </p>

                      {company.categories.length > 0 && (
                        <p className="mt-2 text-xs text-[#8a8175]">
                          {company.categories.join(" · ")}
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center justify-between gap-5 sm:justify-end">
                      <span className="text-sm text-[#655d52]">
                        {company.jobCount} lowongan aktif
                      </span>

                      <Link
                        href={`/perusahaan/${company.id}`}
                        className="text-sm font-medium text-[#9a5638] underline decoration-[#c9bfb1] underline-offset-4 hover:text-[#25211c]"
                      >
                        Lihat profil
                      </Link>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </main>
  );
}