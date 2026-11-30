
import Link from "next/link";

export default function JobListCard({ job, as: Heading = "h2" }) {
  return (
    <article className="group py-6">
      {job.imageUrl && <Link href={`/lowongan/${job.id}`} aria-label={`Lihat lowongan ${job.title}`}><div role="img" aria-label={`Gambar lowongan ${job.title}`} className="mb-4 h-40 w-full bg-cover bg-center" style={{ backgroundImage: `url("${job.imageUrl}")` }} /></Link>}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <Heading className="text-base font-semibold leading-snug text-[#25211c] sm:text-lg">
            <Link
              href={`/lowongan/${job.id}`}
              className="transition-colors hover:text-[#b65b35] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b65b35]"
            >
              {job.title}
            </Link>
          </Heading>

          <Link
            href={`/perusahaan/${job.companyId}`}
            className="mt-1 inline-block text-sm text-[#655d52] hover:text-[#b65b35]"
          >
            {job.company}
          </Link>

          <p className="mt-3 text-xs leading-relaxed text-[#766e63]">
            {job.location}
            <span className="mx-2 text-[#c2b9ac]">·</span>
            {job.type}
            <span className="mx-2 text-[#c2b9ac]">·</span>
            {job.category}
          </p>
        </div>

        <div className="flex shrink-0 flex-row items-center justify-between gap-4 sm:flex-col sm:items-end">
          <span className="text-sm font-semibold tabular-nums text-[#25211c]">
            {job.salary}
          </span>
          <span className="text-xs text-[#8a8175]">{job.postedAt}</span>
        </div>
      </div>
    </article>
  );
}
