import Link from "next/link";
import DashboardHome from "@/components/auth/DashboardHome";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { requireRole } from "@/lib/auth/dal";
import { listApplicationsForApplicant } from "@/lib/applications";

export const metadata = { title: "Dashboard Pelamar" };

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export default async function PelamarDashboardPage() {
  const user = await requireRole("pelamar");
  const applications = await listApplicationsForApplicant(user.id);

  return (
    <DashboardHome title="Dashboard Pelamar">
      <h2 className="mt-8 text-lg font-semibold text-[#25211c]">Riwayat Lamaran</h2>

      {applications.length === 0 ? (
        <div className="mt-4 border border-dashed border-[#dcd3c6] p-8 text-center">
          <p className="text-[#655d52]">Kamu belum melamar lowongan apa pun.</p>
          <Link
            href="/lowongan"
            className="mt-4 inline-block bg-[#25211c] px-4 py-2 text-sm font-medium text-white hover:bg-[#51483e]"
          >
            Cari lowongan
          </Link>
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          {applications.map((app) => (
            <li
              key={app.id}
              className="flex flex-wrap items-center justify-between gap-3 border border-[#e8e2d8] bg-white p-4"
            >
              <div>
                <Link
                  href={`/lowongan/${app.jobId}`}
                  className="font-medium text-[#25211c] hover:text-[#b65b35]"
                >
                  {app.jobTitle}
                </Link>
                <p className="text-sm text-[#655d52]">
                  {app.companyName} · {app.jobLocation}
                </p>
                <p className="text-xs text-[#766e63]">
                  Dilamar pada {dateFormatter.format(app.appliedAt)}
                </p>
              </div>
              <StatusBadge status={app.status} />
            </li>
          ))}
        </ul>
      )}
    </DashboardHome>
  );
}
