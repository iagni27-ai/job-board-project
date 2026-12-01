import type { Metadata } from "next";
import type { PrismaClient } from "@prisma/client";
import Link from "next/link";
import DashboardHome from "@/components/auth/DashboardHome";
import DashboardPagination from "@/components/dashboard/DashboardPagination";
import PushSettings from "@/components/push/PushSettings";
import StatusBadge from "@/components/dashboard/StatusBadge";
import ApplicationDocuments from "@/components/dashboard/ApplicationDocuments";
import { requireRole } from "@/lib/auth/dal";
import { listApplicationsForApplicant } from "@/lib/applications";
import { pelamarListQuerySchema } from "@/lib/validation/application";
<<<<<<< Updated upstream
import { prisma } from "@/lib/prisma";
=======
import { prisma as prismaClient } from "@/lib/prisma";

// src/lib/prisma.js bertipe any; beri tipe eksplisit agar callback .map() ter-infer (sama seperti applications.ts).
const prisma: PrismaClient = prismaClient;
>>>>>>> Stashed changes

export const metadata: Metadata = {
  title: "Dashboard Pelamar",
};

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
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

export default async function PelamarDashboardPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const user = await requireRole("pelamar");

  const query = pelamarListQuerySchema.parse({
    page: firstValue((await searchParams).page),
  });

  const { items, counts, total, page, totalPages } =
    await listApplicationsForApplicant(user.id, query.page);
  const notifications = await prisma.notification.findMany({
    where: { userId: user.id, applicationId: { not: null } },
    select: { id: true, title: true, body: true, createdAt: true },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  return (
    <DashboardHome title="Dashboard Pelamar">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Lamaran"
          value={total}
          description="Seluruh lamaran pekerjaan"
        />

        <StatCard
          label="Dalam Proses"
          value={counts.dikirim}
          description="Lamaran menunggu keputusan"
        />

        <StatCard
          label="Diterima"
          value={counts.diterima}
          description="Lamaran berhasil diterima"
        />

        <StatCard
          label="Ditolak"
          value={counts.ditolak}
          description="Lamaran tidak dilanjutkan"
        />
      </div>

      <section className="mt-6 border border-[#e8e2d8] bg-white p-5">
        <h2 className="text-base font-semibold text-[#29251f]">Pemberitahuan lamaran</h2>

        <p className="mt-1 text-xs text-[#91877b]">
          Hasil keputusan tetap tersimpan di sini. Notifikasi browser adalah pilihan tambahan.
        </p>

        {notifications.length ? <ul className="mt-4 divide-y divide-[#eee9e1] border-y border-[#eee9e1]">
          {notifications.map((notification) => <li key={notification.id} className="py-3">
            <p className="text-sm font-semibold text-[#29251f]">{notification.title}</p>
            <p className="mt-1 text-xs leading-5 text-[#655d52]">{notification.body}</p>
            <time className="mt-1 block text-[11px] text-[#91877b]" dateTime={notification.createdAt.toISOString()}>{dateFormatter.format(notification.createdAt)}</time>
          </li>)}
        </ul> : <p className="mt-4 border-y border-[#eee9e1] py-3 text-xs text-[#81786c]">Belum ada perubahan status. Jika perusahaan membuat keputusan, pemberitahuannya tampil di sini.</p>}

        <div className="mt-4">
          <p className="mb-2 text-xs font-semibold text-[#51483e]">Notifikasi browser (opsional)</p>
        <PushSettings />
        </div>
      </section>

      <section className="mt-6 border border-[#e8e2d8] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eee9e1] px-5 py-5">
          <div>
            <h2 className="text-base font-semibold text-[#29251f]">
              Riwayat Lamaran
            </h2>

            <p className="mt-1 text-xs text-[#91877b]">
              Pantau perkembangan lamaran pekerjaanmu.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link href="/dashboard/pelamar/profil" className="border border-[#ded6ca] px-4 py-2.5 text-xs font-semibold text-[#29251f] hover:border-[#a65f40]">Profil &amp; CV</Link>
            <Link
              href="/lowongan"
              className="bg-[#29251f] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#a65f40] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a65f40]"
            >
              Cari Lowongan
            </Link>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div
              aria-hidden="true"
              className="mx-auto flex h-14 w-14 items-center justify-center bg-[#f7f1eb] text-2xl text-[#a65f40]"
            >
              ↗
            </div>

            <h3 className="mt-5 text-sm font-semibold text-[#29251f]">
              Belum ada lamaran
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-[#91877b]">
              Kamu belum mengirim lamaran pekerjaan. Temukan lowongan yang
              sesuai dengan minat dan kemampuanmu.
            </p>

            <Link
              href="/lowongan"
              className="mt-5 inline-flex border border-[#d9cabc] px-4 py-2.5 text-xs font-semibold text-[#9c5b3c] transition-colors hover:bg-[#fbf4ef] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9c5b3c]"
            >
              Jelajahi lowongan
            </Link>
          </div>
        ) : (
          <>
            <div className="divide-y divide-[#f0ece5]">
              {items.map((app) => (
                <article
                  key={app.id}
                  className="flex flex-col gap-4 px-5 py-5 transition-colors hover:bg-[#fdfcf9] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/lowongan/${app.jobId}`}
                      className="text-sm font-semibold text-[#29251f] transition-colors hover:text-[#a65f40]"
                    >
                      {app.jobTitle}
                    </Link>

                    <p className="mt-1 text-xs text-[#655d52]">
                      {app.companyName}
                    </p>
                    <ApplicationDocuments applicationId={app.id} documentCount={app.documentKeys.length} />

                    <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#a49a8e]">
                      <span>{app.jobLocation}</span>
                      <span>
                        Dilamar {dateFormatter.format(app.appliedAt)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <StatusBadge status={app.status} />

                    <Link
                      href={`/lowongan/${app.jobId}`}
                      className="text-xs font-semibold text-[#9c5b3c] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9c5b3c]"
                    >
                      Detail
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            <DashboardPagination
              basePath="/dashboard/pelamar"
              page={page}
              totalPages={totalPages}
            />
          </>
        )}
      </section>
    </DashboardHome>
  );
}