
import Link from "next/link";

export default function JobCard({ job }) {
  return (
    <article className="group py-6 sm:py-7">
      {job.imageUrl && <Link href={`/lowongan/${job.id}`} aria-label={`Lihat lowongan ${job.title}`}><div role="img" aria-label={`Gambar lowongan ${job.title}`} className="mb-4 h-40 w-full bg-cover bg-center" style={{ backgroundImage: `url("${job.imageUrl}")` }} /></Link>}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h3 className="text-base font-semibold leading-snug text-[#25211c] sm:text-lg">
            <Link
              href={`/lowongan/${job.id}`}
              className="transition-colors hover:text-[#b65b35] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b65b35]"
            >
              {job.title}
            </Link>
          </h3>

          {job.companyId ? (
            <Link
              href={`/perusahaan/${job.companyId}`}
              className="mt-1 inline-block text-sm text-[#655d52] transition-colors hover:text-[#b65b35]"
            >
              {job.company}
            </Link>
          ) : (
            <p className="mt-1 text-sm text-[#655d52]">
              {job.company}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#766e63]">
            <span>{job.location}</span>
            <span className="text-[#c2b9ac]">·</span>
            <span>{job.type}</span>
            <span className="text-[#c2b9ac]">·</span>
            <span>{job.category}</span>
          </div>
        </div>

        <div className="flex shrink-0 flex-row items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-2">
          <span className="text-sm font-semibold tabular-nums text-[#25211c]">
            {job.salary}
          </span>

          <span className="text-xs text-[#8a8175]">
            {job.postedAt}
          </span>
        </div>
      </div>
    </article>
  );
}
