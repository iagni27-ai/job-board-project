import { Suspense } from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";

// Query database adalah data per-request. Karena cacheComponents aktif, harus
// dibaca di dalam <Suspense>; di luar itu next build gagal saat prerender.
export default function PerusahaanPage({ searchParams }) {
  return (
    <Suspense fallback={<PerusahaanSkeleton />}>
      <PerusahaanList searchParams={searchParams} />
    </Suspense>
  );
}

function PerusahaanSkeleton() {
  return (
    <section
      aria-busy="true"
      className="min-h-screen bg-[#fbfaf7] px-5 py-12 sm:px-8 lg:px-10"
    >
      <div className="mx-auto max-w-[1100px] animate-pulse">
        <div className="h-4 w-32 bg-[#ece6dc]" />
        <div className="mt-4 h-9 w-72 bg-[#ece6dc]" />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              className="h-44 rounded-xl border border-[#e8e2d8] bg-white"
            />
          ))}
        </div>
        <p className="sr-only">Memuat daftar perusahaan...</p>
      </div>
    </section>
  );
}

async function PerusahaanList({ searchParams }) {
  const params = await searchParams;
  const query = typeof params?.q === "string" ? params.q.trim() : "";
  const companies = await prisma.company.findMany({
    where: query ? {
      OR: [
        { name: { contains: query, mode: "insensitive" } },
        { location: { contains: query, mode: "insensitive" } },
        { description: { contains: query, mode: "insensitive" } },
      ],
    } : undefined,
    include: {
      jobs: {
        where: {
          status: "aktif",
        },
        select: {
          id: true,
        },
      },
    },
    orderBy: {
      name: "asc",
    },
  });

  return (
    <section className="min-h-screen bg-[#fbfaf7] px-5 py-12 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-[1100px]">
        <div className="mb-10">
          <p className="mb-3 text-sm font-medium uppercase tracking-[0.2em] text-[#b65b35]">
            Kenali Perusahaan
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-[#25211c] sm:text-4xl">
            Temukan Perusahaan Impianmu
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[#766d62]">
            Jelajahi perusahaan dan temukan peluang karier yang sesuai dengan
            minat serta kemampuanmu.
          </p>
        </div>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#e8e2d8] pb-4">
          <h2 className="font-medium text-[#25211c]">Daftar Perusahaan</h2>
          <div className="flex items-center gap-4">
            <span className="text-sm text-[#766d62]">{companies.length} perusahaan</span>
            <form action="/perusahaan" role="search" aria-label="Cari perusahaan" className="flex border border-[#dcd5ca] bg-white">
              <input name="q" defaultValue={query} placeholder="Cari perusahaan..." className="w-44 px-3 py-2 text-sm outline-none sm:w-56" />
              <button className="bg-[#25211c] px-3 text-xs font-semibold text-white">Cari</button>
            </form>
          </div>
        </div>

        {companies.length === 0 ? (
          <div className="rounded-xl border border-[#e8e2d8] bg-white px-6 py-12 text-center">
            <p className="font-medium text-[#25211c]">
              Belum ada perusahaan tersedia.
            </p>
            <p className="mt-2 text-sm text-[#766d62]">
              Informasi perusahaan akan ditampilkan di sini.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {companies.map((company) => (
              <article
                key={company.id}
                className="flex flex-col rounded-xl border border-[#e8e2d8] bg-white p-6 transition-shadow hover:shadow-md"
              >
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-lg bg-[#f3efe6] text-lg font-semibold text-[#25211c]">
                  {company.name?.charAt(0)?.toUpperCase() ?? "P"}
                </div>

                <h3 className="text-lg font-semibold text-[#25211c]">
                  {company.name}
                </h3>

                <p className="mt-2 text-sm text-[#766d62]">
                  {company.location || "Lokasi belum dicantumkan"}
                </p>

                <p className="mt-3 text-sm text-[#766d62]">
                  {company.jobs.length} lowongan aktif
                </p>

                <Link
                  href={`/perusahaan/${company.id}`}
                  className="mt-6 inline-flex w-fit items-center text-sm font-semibold text-[#b65b35] transition-colors hover:text-[#8e4328]"
                >
                  Lihat Profil Perusahaan →
                </Link>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
