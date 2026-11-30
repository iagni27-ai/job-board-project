import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import ApplyButton from "@/components/jobs/ApplyButton";
import JobListCard from "@/components/jobs/JobListCard";
import { getCurrentUser } from "@/lib/auth/dal";
import { getApplicantProfile } from "@/lib/profiles";
import { getJobById, getOtherJobsByCompany } from "@/lib/jobs";
import { idParamSchema } from "@/lib/validation/jobSearch";

export const metadata = {
  title: "Detail Lowongan",
};

export default function DetailLowonganPage({ params }) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <Link
        href="/lowongan"
        className="text-sm text-[#b65b35] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9a6a4e]"
      >
        Kembali ke lowongan
      </Link>

      <Suspense fallback={<DetailSkeleton />}>
        <JobDetail params={params} />
      </Suspense>
    </div>
  );
}

async function JobDetail({ params }) {
  const { id } = await params;

  const parsedId = idParamSchema.safeParse(id);
  if (!parsedId.success) notFound();

  const job = await getJobById(parsedId.data);
  if (!job) notFound();

  const others = await getOtherJobsByCompany(job.companyId, job.id);
  const user = await getCurrentUser();
  const profile = user?.role === "pelamar" ? await getApplicantProfile(user) : null;

  const closedMessage =
    job.status !== "aktif"
      ? "Lowongan ini sudah ditutup oleh perusahaan."
      : job.isExpired
        ? "Batas waktu lamaran untuk lowongan ini sudah berakhir."
        : "";

  const summary = [
    ["Gaji", job.salary],
    ["Lokasi", job.location],
    ["Tipe kerja", job.type],
    ["Batas lamar", job.deadline],
  ];

  return (
    <>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_18rem]">
        <article className="min-w-0">
          {job.imageUrl && <div role="img" aria-label={`Gambar lowongan ${job.title}`} className="mb-6 h-64 w-full bg-cover bg-center" style={{ backgroundImage: `url("${job.imageUrl}")` }} />}
          <header className="flex items-start gap-4">
            <div
              aria-hidden="true"
              className={`flex h-14 w-14 shrink-0 items-center justify-center text-xl font-semibold ${job.logoColor}`}
            >
              {job.company.charAt(0)}
            </div>
            <div className="min-w-0">
              <h1 className="text-2xl font-bold text-[#25211c]">{job.title}</h1>
              <p className="mt-1">
                <Link
                  href={`/perusahaan/${job.companyId}`}
                  className="font-medium text-[#b65b35] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9a6a4e]"
                >
                  {job.company}
                </Link>
              </p>
              <ul className="mt-3 flex flex-wrap gap-2 text-xs text-[#51483e]">
                <li className="bg-[#f2eee6] px-2.5 py-1">
                  {job.location}
                </li>
                <li className="bg-[#f2eee6] px-2.5 py-1">
                  {job.type}
                </li>
                <li className="bg-[#f2eee6] px-2.5 py-1">
                  {job.category}
                </li>
                <li className="bg-[#f2eee6] px-2.5 py-1">
                  {job.postedAt}
                </li>
              </ul>
            </div>
          </header>

          <section className="mt-8">
            <h2 className="text-lg font-semibold text-[#25211c]">
              Deskripsi pekerjaan
            </h2>
            <p className="mt-2 max-w-prose whitespace-pre-line leading-relaxed text-[#51483e]">
              {job.description}
            </p>
          </section>

          {job.responsibilities.length > 0 && (
            <section className="mt-8">
              <h2 className="text-lg font-semibold text-[#25211c]">
                Tanggung jawab
              </h2>
              <ul className="mt-2 max-w-prose list-disc space-y-1 pl-5 text-[#51483e]">
                {job.responsibilities.map((item, idx) => (
                  <li key={`${idx}-${item}`}>{item}</li>
                ))}
              </ul>
            </section>
          )}

          {job.qualifications.length > 0 && (
            <section className="mt-8">
              <h2 className="text-lg font-semibold text-[#25211c]">
                Kualifikasi
              </h2>
              <ul className="mt-2 max-w-prose list-disc space-y-1 pl-5 text-[#51483e]">
                {job.qualifications.map((item, idx) => (
                  <li key={`${idx}-${item}`}>{item}</li>
                ))}
              </ul>
            </section>
          )}
        </article>

        <aside
          aria-label="Ringkasan lowongan"
          className="h-fit border border-[#e8e2d8] bg-white p-5 lg:sticky lg:top-6"
        >
          <h2 className="text-base font-semibold text-[#25211c]">Ringkasan</h2>
          <dl className="mt-4 space-y-3 text-sm">
            {summary.map(([label, value]) => (
              <div key={label}>
                <dt className="text-[#766e63]">{label}</dt>
                <dd className="font-medium text-[#25211c]">{value}</dd>
              </div>
            ))}
          </dl>

          <ApplyButton
            jobId={job.id}
            role={user?.role ?? null}
            hasCv={Boolean(profile?.cvKey)}
            isOpen={job.isAcceptingApplications}
            closedMessage={closedMessage}
          />
        </aside>
      </div>

      {others.length > 0 && (
        <section className="mt-12">
          <h2 className="text-lg font-semibold text-[#25211c]">
            Lowongan lain dari {job.company}
          </h2>
          <ul className="mt-4 grid gap-4 md:grid-cols-2">
            {others.map((item) => (
              <li key={item.id}>
                <JobListCard job={item} as="h3" />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function DetailSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Memuat detail lowongan"
      className="mt-6 grid gap-8 lg:grid-cols-[1fr_18rem]"
    >
      <div className="space-y-4">
        <div className="h-20 animate-pulse bg-[#f2eee6]" />
        <div className="h-40 animate-pulse bg-[#f2eee6]" />
        <div className="h-40 animate-pulse bg-[#f2eee6]" />
      </div>
      <div className="h-64 animate-pulse bg-[#f2eee6]" />
    </div>
  );
}
