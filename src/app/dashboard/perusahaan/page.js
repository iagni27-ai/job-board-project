import Link from "next/link";
import DashboardHome from "@/components/auth/DashboardHome";
import StatusBadge from "@/components/dashboard/StatusBadge";
import StatusButtons from "@/components/dashboard/StatusButtons";
import { requireRole } from "@/lib/auth/dal";
import { listApplicantsForCompany } from "@/lib/applications";

export const metadata = { title: "Dashboard Perusahaan" };

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export default async function PerusahaanDashboardPage() {
  const user = await requireRole("perusahaan");
  const jobs = await listApplicantsForCompany(user.id);

  return (
    <DashboardHome title="Dashboard Perusahaan">
      <h2 className="mt-8 text-lg font-semibold text-[#25211c]">Lowongan & Pendaftar</h2>

      {jobs.length === 0 ? (
        <p className="mt-4 border border-dashed border-[#dcd3c6] p-8 text-center text-[#655d52]">
          Perusahaanmu belum punya lowongan.
        </p>
      ) : (
        <div className="mt-4 space-y-6">
          {jobs.map((job) => (
            <section key={job.id} className="border border-[#e8e2d8] bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link
                  href={`/lowongan/${job.id}`}
                  className="font-semibold text-[#25211c] hover:text-[#b65b35]"
                >
                  {job.title}
                </Link>
                <p className="text-sm text-[#766e63]">
                  {job.applicants.length} pendaftar ·{" "}
                  {job.status === "aktif" ? "Aktif" : "Ditutup"}
                </p>
              </div>

              {job.applicants.length === 0 ? (
                <p className="mt-3 text-sm text-[#766e63]">Belum ada pendaftar.</p>
              ) : (
                <ul className="mt-3 divide-y divide-[#f2eee6]">
                  {job.applicants.map((applicant) => (
                    <li
                      key={applicant.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3"
                    >
                      <div>
                        <p className="font-medium text-[#25211c]">{applicant.name}</p>
                        <p className="text-sm text-[#655d52]">{applicant.email}</p>
                        <p className="text-xs text-[#766e63]">
                          Melamar {dateFormatter.format(applicant.appliedAt)}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <StatusBadge status={applicant.status} />
                        <StatusButtons applicationId={applicant.id} status={applicant.status} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      )}
    </DashboardHome>
  );
}
