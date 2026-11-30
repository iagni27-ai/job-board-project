import Link from "next/link";
import DashboardHome from "@/components/auth/DashboardHome";
import StatusBadge from "@/components/dashboard/StatusBadge";
import StatusButtons from "@/components/dashboard/StatusButtons";
import ApplicationDocuments from "@/components/dashboard/ApplicationDocuments";
import { requireRole } from "@/lib/auth/dal";
import { listApplicantsForCompany } from "@/lib/applications";

export const metadata = {
  title: "Dashboard Perusahaan",
};

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function StatCard({ label, value, description }) {
  return (
    <div className="border border-[#e8e2d8] bg-white p-5">
      <p className="text-xs font-medium text-[#81786c]">{label}</p>

      <p className="mt-3 text-3xl font-semibold tracking-tight text-[#29251f]">
        {value}
      </p>

      <p className="mt-2 text-xs text-[#a49a8e]">{description}</p>
    </div>
  );
}

export default async function PerusahaanDashboardPage() {
  const user = await requireRole("perusahaan");

  const jobs = await listApplicantsForCompany(user.id);

  const totalJobs = jobs.length;

  const activeJobs = jobs.filter(
    (job) => job.status === "aktif"
  ).length;

  const closedJobs = jobs.filter(
    (job) => job.status === "ditutup"
  ).length;

  const totalApplicants = jobs.reduce(
    (total, job) => total + job.applicants.length,
    0
  );

  return (
    <DashboardHome title="Dashboard Perusahaan">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Lowongan"
          value={totalJobs}
          description="Seluruh lowongan perusahaan"
        />

        <StatCard
          label="Lowongan Aktif"
          value={activeJobs}
          description="Lowongan yang masih dibuka"
        />

        <StatCard
          label="Lowongan Ditutup"
          value={closedJobs}
          description="Lowongan yang sudah ditutup"
        />

        <StatCard
          label="Total Kandidat"
          value={totalApplicants}
          description="Seluruh pelamar yang masuk"
        />
      </div>

      <section className="mt-6 border border-[#e8e2d8] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eee9e1] px-5 py-5">
          <div>
            <h2 className="text-base font-semibold text-[#29251f]">
              Manajemen Kandidat
            </h2>

            <p className="mt-1 text-xs text-[#91877b]">
              Lihat kandidat yang mendaftar pada lowongan perusahaanmu.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/dashboard/perusahaan/profil"
              className="border border-[#ded6ca] bg-white px-4 py-2.5 text-xs font-semibold text-[#655d52] transition-colors hover:border-[#a65f40] hover:text-[#a65f40]"
            >
              Profil Perusahaan
            </Link>

            <Link
              href="/dashboard/perusahaan/lowongan"
              className="border border-[#ded6ca] bg-white px-4 py-2.5 text-xs font-semibold text-[#29251f] transition-colors hover:border-[#a65f40] hover:text-[#a65f40]"
            >
              Kelola Lowongan
            </Link>

            <Link
              href="/dashboard/perusahaan/lowongan/baru"
              className="bg-[#29251f] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#a65f40]"
            >
              + Pasang Lowongan
            </Link>
          </div>
        </div>

        {jobs.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center bg-[#f7f1eb] text-2xl text-[#a65f40]">
              +
            </div>

            <h3 className="mt-5 text-sm font-semibold text-[#29251f]">
              Belum ada lowongan
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-[#91877b]">
              Perusahaanmu belum memiliki lowongan pekerjaan yang terdaftar.
            </p>

            <Link
              href="/dashboard/perusahaan/lowongan/baru"
              className="mt-5 inline-flex bg-[#29251f] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#a65f40]"
            >
              Pasang Lowongan Pertama
            </Link>
          </div>
        ) : (
          <div className="space-y-5 p-4 sm:p-5">
            {jobs.map((job) => (
              <article
                key={job.id}
                className="border border-[#eee9e1]"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 bg-[#faf8f4] px-4 py-4">
                  <div>
                    <Link
                      href={`/lowongan/${job.id}`}
                      className="text-sm font-semibold text-[#29251f] transition-colors hover:text-[#a65f40]"
                    >
                      {job.title}
                    </Link>

                    <p className="mt-1 text-xs text-[#91877b]">
                      {job.applicants.length} kandidat terdaftar
                    </p>
                  </div>

                  <span
                    className={`border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider ${
                      job.status === "aktif"
                        ? "border-green-200 bg-green-50 text-green-700"
                        : "border-[#e8e2d8] bg-white text-[#81786c]"
                    }`}
                  >
                    {job.status === "aktif" ? "Aktif" : "Ditutup"}
                  </span>
                </div>

                {job.applicants.length === 0 ? (
                  <p className="px-4 py-6 text-xs text-[#91877b]">
                    Belum ada kandidat yang mendaftar pada lowongan ini.
                  </p>
                ) : (
                  <div className="divide-y divide-[#f0ece5]">
                    {job.applicants.map((applicant) => (
                      <div
                        key={applicant.id}
                        className="flex flex-col gap-4 px-4 py-4 lg:flex-row lg:items-center lg:justify-between"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#29251f]">
                            {applicant.name}
                          </p>

                          <p className="mt-1 break-all text-xs text-[#81786c]">
                            {applicant.email}
                            {applicant.phone ? ` · ${applicant.phone}` : ""}
                          </p>

                          {(applicant.education || applicant.location) && (
                            <p className="mt-1 text-xs text-[#655d52]">
                              {[applicant.education, applicant.location]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                          )}

                          <p className="mt-1 text-[11px] text-[#a49a8e]">
                            Melamar{" "}
                            {dateFormatter.format(applicant.appliedAt)}
                            {applicant.cvKey ? " · CV terlampir" : ""}
                          </p>
                          <ApplicationDocuments applicationId={applicant.id} documentCount={applicant.documentKeys?.length ?? 0} />
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 lg:justify-end">
                          <StatusBadge status={applicant.status} />

                          <StatusButtons
                            applicationId={applicant.id}
                            status={applicant.status}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </DashboardHome>
  );
}
