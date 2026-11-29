
import { Suspense } from "react";
import Link from "next/link";
import JobSearch from "@/components/jobs/JobSearch";
import JobListCard from "@/components/jobs/JobListCard";
import SortSelect from "@/components/jobs/SortSelect";
import Pagination from "@/components/jobs/Pagination";
import {
  getCategories,
  getJobTypes,
  getJobs,
  getLocations,
} from "@/lib/jobs";
import { jobSearchSchema } from "@/lib/validation/jobSearch";
import { DEFAULT_FILTERS, buildHref } from "@/lib/jobQuery";

export const metadata = {
  title: "Lowongan Kerja",
  description:
    "Cari lowongan kerja berdasarkan posisi, kategori, lokasi, tipe pekerjaan, dan gaji.",
};

const first = (value) => (Array.isArray(value) ? value[0] : value);
const asList = (value) =>
  value === undefined ? [] : Array.isArray(value) ? value : [value];

export default function LowonganPage({ searchParams }) {
  return (
    <main className="min-h-screen bg-[#fbfaf7]">
      <div className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 lg:px-10">
        <header className="mb-9 border-b border-[#e8e2d8] pb-8">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#9a6a4e]">
            Temukan pekerjaan berikutnya
          </p>

          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#25211c] sm:text-4xl">
            Lowongan Kerja
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#766e63] sm:text-base">
            Jelajahi peluang karier dari berbagai perusahaan dan temukan
            pekerjaan yang sesuai dengan keahlianmu.
          </p>
        </header>

        <Suspense fallback={<ListSkeleton />}>
          <SearchSection searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function SearchSection({ searchParams }) {
  const raw = await searchParams;

  const parsed = jobSearchSchema.safeParse({
    q: first(raw.q),
    lokasi: first(raw.lokasi),
    kategori: asList(raw.kategori),
    tipe: asList(raw.tipe),
    gajiMin: first(raw.gajiMin),
    gajiMax: first(raw.gajiMax),
    urut: first(raw.urut),
    page: first(raw.page),
  });

  const filters = parsed.success ? parsed.data : DEFAULT_FILTERS;

  let result = null;
  let errorMessage = "";

  if (!parsed.success) {
    errorMessage = parsed.error.issues[0].message;
  } else {
    try {
      result = await getJobs(filters);
    } catch (error) {
      console.error("Gagal mengambil lowongan:", error);
      errorMessage = "Lowongan gagal dimuat. Coba lagi beberapa saat lagi.";
    }
  }

  const [categories, locations, types] = await Promise.all([
    getCategories(),
    getLocations(),
    getJobTypes(),
  ]);

  return (
    <JobSearch
      categories={categories}
      locations={locations}
      types={types}
      initial={filters}
    >
      <section aria-live="polite">
        {errorMessage ? (
          <ErrorState
            message={errorMessage}
            retryHref={buildHref(filters)}
          />
        ) : result.total === 0 ? (
          <EmptyState />
        ) : (
          <>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-4 border-b border-[#e8e2d8] pb-4">
              <div>
                <p className="text-sm font-semibold text-[#25211c]">
                  {result.total} lowongan ditemukan
                </p>
                <p className="mt-1 text-xs text-[#8a8175]">
                  Menampilkan halaman {result.page} dari {result.totalPages}
                </p>
              </div>

              <SortSelect filters={filters} />
            </div>

            <ul className="divide-y divide-[#e8e2d8]">
              {result.jobs.map((job) => (
                <li key={job.id}>
                  <JobListCard job={job} />
                </li>
              ))}
            </ul>

            <Pagination
              filters={filters}
              page={result.page}
              totalPages={result.totalPages}
            />
          </>
        )}
      </section>
    </JobSearch>
  );
}

function EmptyState() {
  return (
    <div className="border-y border-[#e8e2d8] py-16 text-center">
      <h2 className="text-lg font-semibold text-[#25211c]">
        Belum menemukan pekerjaan yang sesuai
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#766e63]">
        Coba kata kunci lain atau kurangi filter pencarian untuk melihat
        lebih banyak peluang kerja.
      </p>
      <Link
        href="/lowongan"
        className="mt-5 inline-block border border-[#25211c] px-5 py-2.5 text-sm font-medium text-[#25211c] transition-colors hover:bg-[#25211c] hover:text-white"
      >
        Lihat semua lowongan
      </Link>
    </div>
  );
}

function ErrorState({ message, retryHref }) {
  return (
    <div role="alert" className="border-y border-red-200 py-10 text-center">
      <h2 className="font-semibold text-[#25211c]">
        Lowongan tidak bisa ditampilkan
      </h2>
      <p className="mt-2 text-sm text-[#766e63]">{message}</p>
      <Link
        href={retryHref}
        className="mt-4 inline-block text-sm font-medium text-[#9a5638] underline underline-offset-4"
      >
        Coba lagi
      </Link>
    </div>
  );
}

function ListSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat lowongan">
      <div className="h-14 animate-pulse bg-[#eee9e0]" />
      <div className="mt-8 grid gap-8 lg:grid-cols-[220px_1fr]">
        <div className="hidden h-72 animate-pulse bg-[#eee9e0] lg:block" />
        <div className="space-y-6">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-28 animate-pulse border-b border-[#e8e2d8] bg-[#f3efe6]"
            />
          ))}
        </div>
      </div>
    </div>
  );
}