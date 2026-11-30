import Link from "next/link";
import DashboardHome from "@/components/auth/DashboardHome";
import CompanyJobActions from "@/components/dashboard/CompanyJobActions";
import { requireRole } from "@/lib/auth/dal";
import { listCompanyJobs } from "@/lib/companyJobs";

export const metadata = {
  title: "Kelola Lowongan",
};

const JOB_TYPE_LABELS = {
  full_time: "Full-time",
  part_time: "Part-time",
  kontrak: "Kontrak",
  magang: "Magang",
};

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export default async function CompanyJobsPage() {
  const user = await requireRole("perusahaan");
  const jobs = await listCompanyJobs(user);

  const now = new Date();
  const activeCount = jobs.filter((job) => job.status === "aktif").length;
  const closedCount = jobs.filter((job) => job.status === "ditutup").length;

  return (
    <DashboardHome
      title="Kelola Lowongan"
      description="Buat, perbarui, tutup, atau hapus lowongan pekerjaan perusahaanmu."
    >
      <section className="border border-[#e8e2d8] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#eee9e1] px-5 py-5">
          <div>
            <h2 className="text-base font-semibold text-[#29251f]">
              Daftar Lowongan Perusahaan
            </h2>
            <p className="mt-1 text-xs text-[#91877b]">
              Total {jobs.length} lowongan ({activeCount} aktif, {closedCount}{" "}
              ditutup)
            </p>
          </div>

          <Link
            href="/dashboard/perusahaan/lowongan/baru"
            className="bg-[#29251f] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#a65f40]"
          >
            + Pasang Lowongan
          </Link>
        </div>

        {jobs.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center bg-[#f7f1eb] text-2xl text-[#a65f40]">
              +
            </div>

            <h3 className="mt-5 text-sm font-semibold text-[#29251f]">
              Belum ada lowongan dibuat
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-[#91877b]">
              Mulai pasang lowongan pekerjaan pertama untuk menjangkau kandidat
              di JobBoard.
            </p>

            <Link
              href="/dashboard/perusahaan/lowongan/baru"
              className="mt-5 inline-flex bg-[#29251f] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#a65f40]"
            >
              Buat Lowongan Pertama
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-[#f0ece5]">
            {jobs.map((job) => {
              const isExpired = Boolean(
                job.deadline && new Date(job.deadline) < now,
              );

              return (
                <article
                  key={job.id}
                  className="flex flex-col gap-4 px-5 py-5 transition-colors hover:bg-[#fdfcf9] lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/dashboard/perusahaan/lowongan/${job.id}/edit`}
                        className="text-sm font-semibold text-[#29251f] transition-colors hover:text-[#a65f40]"
                      >
                        {job.title}
                      </Link>

                      <span
                        className={`border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                          job.status === "aktif"
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-[#e8e2d8] bg-[#faf8f4] text-[#81786c]"
                        }`}
                      >
                        {job.status === "aktif" ? "Aktif" : "Ditutup"}
                      </span>

                      {job.status === "aktif" && isExpired && (
                        <span className="border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-800">
                          Batas Lamar Lewat
                        </span>
                      )}
                    </div>

                    <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[#766e63]">
                      <span>{job.categoryName}</span>
                      <span className="text-[#c9c0b5]">·</span>
                      <span>{job.location}</span>
                      <span className="text-[#c9c0b5]">·</span>
                      <span>{JOB_TYPE_LABELS[job.jobType] ?? job.jobType}</span>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#91877b]">
                      <span>{job.applicantCount} pelamar</span>
                      <span>
                        Dibuat {dateFormatter.format(new Date(job.createdAt))}
                      </span>
                      <span>
                        Batas lamar:{" "}
                        {job.deadline
                          ? dateFormatter.format(new Date(job.deadline))
                          : "Tidak dibatasi"}
                      </span>
                    </div>
                  </div>

                  <CompanyJobActions
                    jobId={job.id}
                    status={job.status}
                    applicantCount={job.applicantCount}
                  />
                </article>
              );
            })}
          </div>
        )}
      </section>
    </DashboardHome>
  );
}
