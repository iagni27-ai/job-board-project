import type { Metadata } from "next";
import Link from "next/link";
import DashboardHome from "@/components/auth/DashboardHome";
import DashboardPagination from "@/components/dashboard/DashboardPagination";
import StatusBadge from "@/components/dashboard/StatusBadge";
import StatusButtons from "@/components/dashboard/StatusButtons";
import ApplicationDocuments from "@/components/dashboard/ApplicationDocuments";
import ApplicantAvatar from "@/components/dashboard/ApplicantAvatar";
import { requireRole } from "@/lib/auth/dal";
import { listApplicantsForCompany, statusLabel } from "@/lib/applications";
import {
  APPLICATION_STATUSES,
  perusahaanListQuerySchema,
} from "@/lib/validation/application";

export const metadata: Metadata = {
  title: "Dashboard Perusahaan",
};

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

type StatCardProps = { label: string; value: number; description: string };

function StatCard({ label, value, description }: StatCardProps) {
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

const fieldClass =
  "w-full border border-[#dcd5ca] bg-white px-3 py-2 text-xs text-[#29251f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a65f40]";

export default async function PerusahaanDashboardPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const user = await requireRole("perusahaan");

  // Query string divalidasi (Zod); nilai tidak valid diganti nilai bawaan.
  const raw = await searchParams;
  const query = perusahaanListQuerySchema.parse({
    page: firstValue(raw.page),
    status: firstValue(raw.status),
    lowongan: firstValue(raw.lowongan),
  });

  const { jobs, summary, applicants, total, page, totalPages } =
    await listApplicantsForCompany(user.id, {
      page: query.page,
      status: query.status,
      jobId: query.lowongan,
    });

  const filtered = Boolean(query.status || query.lowongan);

  return (
    <DashboardHome title="Dashboard Perusahaan">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Lowongan"
          value={summary.totalJobs}
          description="Seluruh lowongan perusahaan"
        />

        <StatCard
          label="Lowongan Aktif"
          value={summary.activeJobs}
          description="Lowongan yang masih dibuka"
        />

        <StatCard
          label="Lowongan Ditutup"
          value={summary.closedJobs}
          description="Lowongan yang sudah ditutup"
        />

        <StatCard
          label="Total Kandidat"
          value={summary.totalApplicants}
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
            <Link href="/dashboard/perusahaan/lowongan" className="border border-[#ded6ca] px-4 py-2.5 text-xs font-semibold text-[#29251f] hover:border-[#a65f40]">Kelola Lowongan</Link>
            <Link href="/dashboard/perusahaan/lowongan/baru" className="bg-[#29251f] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#a65f40]">+ Pasang Lowongan</Link>
          </div>
        </div>

        {jobs.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div
              aria-hidden="true"
              className="mx-auto flex h-14 w-14 items-center justify-center bg-[#f7f1eb] text-2xl text-[#a65f40]"
            >
              +
            </div>

            <h3 className="mt-5 text-sm font-semibold text-[#29251f]">
              Belum ada lowongan
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-[#91877b]">
              Perusahaanmu belum memiliki lowongan pekerjaan yang terdaftar.
            </p>

            <p className="mt-4 text-xs text-[#9c5b3c]">
              Buat dan kelola lowongan perusahaanmu dari halaman manajemen lowongan.
            </p>
            <Link href="/dashboard/perusahaan/lowongan" className="mt-4 inline-flex bg-[#29251f] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#a65f40]">Kelola Lowongan</Link>
          </div>
        ) : (
          <>
            <form
              method="get"
              action="/dashboard/perusahaan"
              className="grid gap-3 border-b border-[#eee9e1] px-5 py-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
            >
              <div>
                <label
                  htmlFor="filter-lowongan"
                  className="mb-1 block text-[11px] font-medium text-[#81786c]"
                >
                  Lowongan
                </label>
                <select
                  id="filter-lowongan"
                  name="lowongan"
                  defaultValue={query.lowongan ?? ""}
                  className={fieldClass}
                >
                  <option value="">Semua lowongan</option>
                  {jobs.map((job) => (
                    <option key={job.id} value={job.id}>
                      {job.title} ({job.applicantCount})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="filter-status"
                  className="mb-1 block text-[11px] font-medium text-[#81786c]"
                >
                  Status lamaran
                </label>
                <select
                  id="filter-status"
                  name="status"
                  defaultValue={query.status ?? ""}
                  className={fieldClass}
                >
                  <option value="">Semua status</option>
                  {APPLICATION_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {statusLabel(status)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="bg-[#29251f] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#a65f40] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a65f40]"
                >
                  Terapkan
                </button>

                {filtered && (
                  <Link
                    href="/dashboard/perusahaan"
                    className="border border-[#dcd5ca] px-4 py-2 text-xs font-semibold text-[#51483e] transition-colors hover:border-[#25211c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25211c]"
                  >
                    Reset
                  </Link>
                )}
              </div>
            </form>

            <p className="px-5 pt-4 text-xs text-[#91877b]" aria-live="polite">
              {total} kandidat ditemukan
            </p>

            {applicants.length === 0 ? (
              <p className="px-5 py-10 text-center text-xs text-[#91877b]">
                {filtered
                  ? "Tidak ada kandidat yang cocok dengan filter ini."
                  : "Belum ada kandidat yang mendaftar pada lowongan perusahaanmu."}
              </p>
            ) : (
              <>
                <div className="mt-2 divide-y divide-[#f0ece5]">
                  {applicants.map((applicant) => (
                    <div
                      key={applicant.id}
                      className="flex flex-col gap-4 px-5 py-4 lg:flex-row lg:items-center lg:justify-between"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <ApplicantAvatar applicationId={applicant.id} name={applicant.name} hasAvatar={Boolean(applicant.avatarKey)} />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#29251f]">
                            {applicant.name}
                          </p>

                        <p className="mt-1 break-all text-xs text-[#81786c]">
                          {applicant.email}
                          {applicant.phone ? ` · ${applicant.phone}` : ""}
                        </p>
                        {(applicant.education || applicant.location) && <p className="mt-1 text-xs text-[#655d52]">{[applicant.education, applicant.location].filter(Boolean).join(" · ")}</p>}

                        <p className="mt-1 text-[11px] text-[#a49a8e]">
                          Melamar{" "}
                          <Link
                            href={`/lowongan/${applicant.jobId}`}
                            className="font-medium text-[#655d52] hover:text-[#a65f40] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a65f40]"
                          >
                            {applicant.jobTitle}
                          </Link>{" "}
                          · {dateFormatter.format(applicant.appliedAt)}
                        </p>
                          <ApplicationDocuments applicationId={applicant.id} documentCount={applicant.documentKeys.length} />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 lg:justify-end">
                        <StatusBadge status={applicant.status} />

                        <StatusButtons
                          applicationId={applicant.id}
                          status={applicant.status}
                        />
                        {applicant.status === "diterima" && (
                          <a
                            href={`mailto:${encodeURIComponent(applicant.email)}?subject=${encodeURIComponent(`Tindak lanjut lamaran - ${applicant.jobTitle}`)}&body=${encodeURIComponent(`Halo ${applicant.name},\n\nSelamat, lamaran kamu untuk posisi ${applicant.jobTitle} di perusahaan kami diterima. Kami ingin menghubungi kamu untuk membahas tahapan berikutnya. Silakan balas email ini untuk mengatur jadwal.\n\nSalam,\nTim Rekrutmen`)}`}
                            className="border border-[#d9cabc] px-3 py-2 text-xs font-semibold text-[#9c5b3c] hover:bg-[#fbf4ef]"
                          >
                            Email konfirmasi
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <DashboardPagination
                  basePath="/dashboard/perusahaan"
                  params={{ status: query.status, lowongan: query.lowongan }}
                  page={page}
                  totalPages={totalPages}
                />
              </>
            )}
          </>
        )}
      </section>
    </DashboardHome>
  );
}
