
import Link from "next/link";
import JobCard from "@/components/home/JobCard";
import { getJobs } from "@/lib/jobs";

export default async function LatestJobs() {
  const result = await getJobs({
    page: 1,
    urut: "terbaru",
  });

  const latestJobs = result.jobs;

  return (
    <section className="bg-[#fbfaf7] py-14 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8a8175]">
              Peluang Karier
            </p>

            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#25211c]">
              Lowongan Terkini
            </h2>

            <p className="mt-2 text-sm text-[#766e63]">
              Temukan pekerjaan yang sesuai dengan keahlianmu.
            </p>
          </div>

          <Link
            href="/lowongan"
            className="w-fit border-b border-[#8a8175] pb-1 text-xs font-medium text-[#51483e] transition-colors hover:border-[#b65b35] hover:text-[#b65b35]"
          >
            Lihat semua lowongan
          </Link>
        </div>

        {latestJobs.length > 0 ? (
          <ul className="mt-8 divide-y divide-[#e8e2d8] border-y border-[#e8e2d8]">
            {latestJobs.map((job) => (
              <li key={job.id}>
                <JobCard job={job} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-8 border-y border-[#e8e2d8] py-12 text-center">
            <p className="text-sm font-medium text-[#51483e]">
              Belum ada lowongan aktif.
            </p>
            <p className="mt-1 text-sm text-[#8a8175]">
              Silakan periksa kembali nanti.
            </p>
          </div>
        )}

        <div className="mt-8">
          <Link
            href="/lowongan"
            className="inline-flex items-center justify-center border border-[#25211c] px-5 py-3 text-xs font-medium text-[#25211c] transition-colors hover:bg-[#25211c] hover:text-white"
          >
            Jelajahi seluruh lowongan
          </Link>
        </div>
      </div>
    </section>
  );
}
