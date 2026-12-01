import Link from "next/link";
import { requireRole } from "@/lib/auth/dal";
import { prisma } from "@/lib/prisma";
import DashboardHome from "@/components/auth/DashboardHome";
import AdminControls from "@/components/dashboard/AdminControls";
import AdminCategories from "@/components/dashboard/AdminCategories";
import AdminUsers from "@/components/dashboard/AdminUsers";

export const metadata = { title: "Dashboard Admin" };

export default async function AdminDashboardPage() {
  const currentUser = await requireRole("admin");
  const [userCount, companyCount, jobCount, applicationCount, companies, jobs, applications, users, categories] = await Promise.all([
    prisma.user.count(),
    prisma.company.count(),
    prisma.job.count(),
    prisma.application.count(),
    prisma.company.findMany({
      select: { id: true, name: true, location: true, isVerified: true, _count: { select: { jobs: true } } },
      orderBy: { createdAt: "desc" }, take: 8,
    }),
    prisma.job.findMany({
      select: { id: true, title: true, status: true, company: { select: { name: true } }, _count: { select: { applications: true } } },
      orderBy: { createdAt: "desc" }, take: 8,
    }),
    prisma.application.findMany({
      select: { id: true, status: true, appliedAt: true, applicant: { select: { fullName: true, email: true } }, job: { select: { title: true, company: { select: { name: true } } } } },
      orderBy: { appliedAt: "desc" }, take: 8,
    }),
    prisma.user.findMany({
      select: { id: true, email: true, fullName: true, role: true, isActive: true, createdAt: true },
      orderBy: { createdAt: "desc" }, take: 100,
    }),
    prisma.category.findMany({
      select: { id: true, name: true, slug: true, _count: { select: { jobs: true } } },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <DashboardHome title="Dashboard Admin" description="Pantau dan moderasi data JobBoard.">
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[["Akun terdaftar", userCount], ["Perusahaan", companyCount], ["Lowongan", jobCount], ["Lamaran", applicationCount]].map(([label, count]) => (
          <article key={label} className="border border-[#e8e2d8] bg-white p-5">
            <p className="text-xs font-medium text-[#81786c]">{label}</p>
            <p className="mt-2 text-3xl font-semibold text-[#29251f]">{count}</p>
          </article>
        ))}
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-2">
        <div className="border border-[#e8e2d8] bg-white p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div><h2 className="font-semibold text-[#29251f]">Perusahaan terbaru</h2><p className="mt-1 text-xs text-[#81786c]">Verifikasi profil langsung dari daftar ini.</p></div>
            <Link href="/perusahaan" className="text-xs font-semibold text-[#a65f40]">Lihat direktori</Link>
          </div>
          {companies.length ? <ul className="divide-y divide-[#eee9e1]">
            {companies.map((company) => <li key={company.id} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0"><p className="truncate text-sm font-medium text-[#29251f]">{company.name}</p><p className="mt-1 text-xs text-[#81786c]">{company.location || "Lokasi belum diisi"} · {company._count.jobs} lowongan · {company.isVerified ? "Terverifikasi" : "Belum diverifikasi"}</p></div>
              <AdminControls kind="company" id={company.id} value={company.isVerified} />
            </li>)}
          </ul> : <p className="py-6 text-sm text-[#81786c]">Belum ada perusahaan.</p>}
        </div>

        <div className="border border-[#e8e2d8] bg-white p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3"><div><h2 className="font-semibold text-[#29251f]">Moderasi lowongan</h2><p className="mt-1 text-xs text-[#81786c]">Buka atau tutup lowongan yang tampil.</p></div><Link href="/lowongan" className="text-xs font-semibold text-[#a65f40]">Lihat lowongan</Link></div>
          {jobs.length ? <ul className="divide-y divide-[#eee9e1]">
            {jobs.map((job) => <li key={job.id} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0"><p className="truncate text-sm font-medium text-[#29251f]">{job.title}</p><p className="mt-1 text-xs text-[#81786c]">{job.company.name} · {job._count.applications} lamaran · {job.status === "aktif" ? "Aktif" : "Ditutup"}</p></div>
              <AdminControls kind="job" id={job.id} value={job.status} />
            </li>)}
          </ul> : <p className="py-6 text-sm text-[#81786c]">Belum ada lowongan.</p>}
        </div>
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-2">
        <AdminCategories categories={categories} />
        <AdminUsers users={users} currentUserId={currentUser.id} />
      </section>

      <section className="mt-6 border border-[#e8e2d8] bg-white p-5 sm:p-6">
        <div className="mb-4"><h2 className="font-semibold text-[#29251f]">Lamaran terbaru</h2><p className="mt-1 text-xs text-[#81786c]">Status diperbarui pada data lamaran yang sebenarnya.</p></div>
        {applications.length ? <div className="divide-y divide-[#eee9e1]">
          {applications.map((application) => <article key={application.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div><p className="text-sm font-medium text-[#29251f]">{application.applicant.fullName || application.applicant.email}</p><p className="mt-1 text-xs text-[#81786c]">{application.job.title} · {application.job.company.name} · {new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(application.appliedAt)}</p></div>
            <div className="flex items-center gap-3"><span className="text-xs font-medium text-[#655d52]">{application.status === "dikirim" ? "Dalam tinjauan" : application.status === "diterima" ? "Diterima" : "Ditolak"}</span><AdminControls kind="application" id={application.id} value={application.status} /></div>
          </article>)}
        </div> : <p className="py-6 text-sm text-[#81786c]">Belum ada lamaran masuk. Lamaran yang dikirim pelamar akan muncul di sini.</p>}
      </section>
    </DashboardHome>
  );
}
