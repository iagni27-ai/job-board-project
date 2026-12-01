import "server-only";
import type { ApplicationStatus, Prisma, PrismaClient } from "@prisma/client";
import { prisma as prismaClient } from "@/lib/prisma";
import { enqueuePushNotification } from "@/lib/queue";
import type { ApplyInput, DecisionStatus } from "@/lib/validation/application";
const prisma: PrismaClient = prismaClient;
// Semua fungsi menerima `user` hasil getCurrentUser(). Identitas dan role
// SELALU dari sesi server, tidak pernah dari body request.

export type SessionUser = { id: string; role: string };
export type Failure = { error: string; status: number };

export const DASHBOARD_PAGE_SIZE = 10;

const STATUS_LABELS: Record<string, string> = {
  dikirim: "Dikirim",
  diterima: "Diterima",
  ditolak: "Ditolak",
};

export function statusLabel(status: string): string {
  return STATUS_LABELS[status] ?? status;
}

// Kode Prisma P2002 = pelanggaran constraint UNIQUE di database.
function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    (error as { code?: unknown }).code === "P2002"
  );
}

function totalPagesFor(total: number): number {
  return Math.max(1, Math.ceil(total / DASHBOARD_PAGE_SIZE));
}

// ---------------------------------------------------------------------
// Pelamar
// ---------------------------------------------------------------------

export async function createApplication(
  user: SessionUser,
  { jobId, documentKeys = [] }: ApplyInput
): Promise<
  | { application: { id: string; status: ApplicationStatus; appliedAt: Date } }
  | Failure
> {
  if (user.role !== "pelamar") return { error: "Hanya pelamar yang bisa melamar", status: 403 };

  const job = await prisma.job.findUnique({
    where: { id: jobId },
    select: { id: true, status: true, deadline: true },
  });
  if (!job) return { error: "Lowongan tidak ditemukan", status: 404 };
  if (job.status !== "aktif") return { error: "Lowongan sudah ditutup", status: 409 };
  if (job.deadline && job.deadline < new Date()) {
    return { error: "Batas lamar sudah lewat", status: 409 };
  }

  const profile = await prisma.applicantProfile.findUnique({
    where: { userId: user.id },
    select: { cvKey: true },
  });
  const finalCvKey = profile?.cvKey ?? null;
  if (!finalCvKey) {
    return { error: "Unggah CV dulu di profilmu sebelum melamar", status: 400 };
  }
  if (!finalCvKey.startsWith(`${user.id}/`) || documentKeys.some((key) => !key.startsWith(`${user.id}/`))) {
    return { error: "Berkas lamaran tidak valid", status: 400 };
  }

  try {
    const application = await prisma.application.create({
      data: { jobId, applicantId: user.id, cvKey: finalCvKey, documentKeys },
      select: { id: true, status: true, appliedAt: true },
    });
    return { application };
  } catch (error) {
    // Constraint unik (jobId, applicantId): satu pelamar satu lamaran per lowongan.
    if (isUniqueViolation(error)) {
      return { error: "Kamu sudah melamar lowongan ini", status: 409 };
    }
    throw error;
  }
}

export type ApplicantApplicationItem = {
  id: string;
  status: ApplicationStatus;
  appliedAt: Date;
  jobId: string;
  jobTitle: string;
  jobLocation: string;
  companyName: string;
  documentKeys: string[];
};

export type ApplicantApplicationList = {
  items: ApplicantApplicationItem[];
  counts: Record<ApplicationStatus, number>;
  total: number;
  page: number;
  totalPages: number;
};

// Dua query tetap (ringkasan per status + satu halaman data), bukan query per baris.
export async function listApplicationsForApplicant(
  userId: string,
  requestedPage = 1
): Promise<ApplicantApplicationList> {
  const grouped = await prisma.application.groupBy({
    by: ["status"],
    where: { applicantId: userId },
    _count: { _all: true },
  });

  const counts: Record<ApplicationStatus, number> = { dikirim: 0, diterima: 0, ditolak: 0 };
  for (const row of grouped) counts[row.status] = row._count._all;

  const total = counts.dikirim + counts.diterima + counts.ditolak;
  const totalPages = totalPagesFor(total);
  const page = Math.min(Math.max(1, requestedPage), totalPages);

  const rows = await prisma.application.findMany({
    where: { applicantId: userId },
    orderBy: { appliedAt: "desc" },
    skip: (page - 1) * DASHBOARD_PAGE_SIZE,
    take: DASHBOARD_PAGE_SIZE,
    select: {
      id: true,
      status: true,
      appliedAt: true,
      documentKeys: true,
      job: {
        select: {
          id: true,
          title: true,
          location: true,
          company: { select: { name: true } },
        },
      },
    },
  });

  const items = rows.map((row) => ({
    id: row.id,
    status: row.status,
    appliedAt: row.appliedAt,
    jobId: row.job.id,
    jobTitle: row.job.title,
    jobLocation: row.job.location,
    companyName: row.job.company.name,
    documentKeys: row.documentKeys,
  }));

  return { items, counts, total, page, totalPages };
}

// ---------------------------------------------------------------------
// Perusahaan
// ---------------------------------------------------------------------

export type CompanyJobSummary = {
  id: string;
  title: string;
  status: string;
  applicantCount: number;
};

export type CompanyApplicantItem = {
  id: string;
  status: ApplicationStatus;
  appliedAt: Date;
  cvKey: string;
  name: string;
  email: string;
  jobId: string;
  jobTitle: string;
  documentKeys: string[];
  phone: string;
  education: string;
  location: string;
  avatarKey: string | null;
};

export type CompanyApplicantList = {
  jobs: CompanyJobSummary[];
  summary: { totalJobs: number; activeJobs: number; closedJobs: number; totalApplicants: number };
  applicants: CompanyApplicantItem[];
  total: number;
  page: number;
  totalPages: number;
};

export type CompanyApplicantFilters = {
  page?: number;
  status?: ApplicationStatus;
  jobId?: string;
};

// Tanpa N+1: daftar lowongan + jumlah pendaftar diambil dalam satu query
// (relasi _count), lalu pendaftar satu halaman dalam satu query dengan
// include relasi pelamar dan lowongan.
export async function listApplicantsForCompany(
  userId: string,
  { page: requestedPage = 1, status, jobId }: CompanyApplicantFilters = {}
): Promise<CompanyApplicantList> {
  // Filter lowongan selalu digabung dengan kepemilikan: jobId milik perusahaan
  // lain menghasilkan daftar kosong, bukan data orang lain.
  const where: Prisma.ApplicationWhereInput = {
    job: { company: { userId }, ...(jobId ? { id: jobId } : {}) },
    ...(status ? { status } : {}),
  };

  const [jobRows, total] = await Promise.all([
    prisma.job.findMany({
      where: { company: { userId } },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        status: true,
        _count: { select: { applications: true } },
      },
    }),
    prisma.application.count({ where }),
  ]);

  const totalPages = totalPagesFor(total);
  const page = Math.min(Math.max(1, requestedPage), totalPages);

  const rows = await prisma.application.findMany({
    where,
    orderBy: { appliedAt: "desc" },
    skip: (page - 1) * DASHBOARD_PAGE_SIZE,
    take: DASHBOARD_PAGE_SIZE,
    select: {
      id: true,
      status: true,
      appliedAt: true,
      cvKey: true,
      documentKeys: true,
      applicant: {
        select: {
          fullName: true,
          email: true,
          applicantProfile: { select: { phone: true, education: true, location: true, avatarKey: true } },
        },
      },
      job: { select: { id: true, title: true } },
    },
  });

  const jobs = jobRows.map((job) => ({
    id: job.id,
    title: job.title,
    status: job.status,
    applicantCount: job._count.applications,
  }));

  return {
    jobs,
    summary: {
      totalJobs: jobs.length,
      activeJobs: jobs.filter((job) => job.status === "aktif").length,
      closedJobs: jobs.filter((job) => job.status === "ditutup").length,
      totalApplicants: jobs.reduce((sum, job) => sum + job.applicantCount, 0),
    },
    applicants: rows.map((row) => ({
      id: row.id,
      status: row.status,
      appliedAt: row.appliedAt,
      cvKey: row.cvKey,
      name: row.applicant.fullName || "Pelamar",
      email: row.applicant.email,
      jobId: row.job.id,
      jobTitle: row.job.title,
      documentKeys: row.documentKeys,
      phone: row.applicant.applicantProfile?.phone || "",
      education: row.applicant.applicantProfile?.education || "",
      location: row.applicant.applicantProfile?.location || "",
      avatarKey: row.applicant.applicantProfile?.avatarKey || null,
    })),
    total,
    page,
    totalPages,
  };
}

// Hak akses dicek di server: lamaran hanya bisa diubah oleh perusahaan pemilik
// lowongannya. Jika bukan pemilik, hasilnya sama dengan "tidak ditemukan".
// Transisi yang diizinkan hanya: dikirim -> diterima / ditolak (sekali putus).
export async function updateApplicationStatus(
  user: SessionUser,
  applicationId: string,
  status: DecisionStatus
): Promise<{ application: { id: string; status: ApplicationStatus } } | Failure> {
  if (user.role !== "perusahaan") {
    return { error: "Hanya perusahaan yang bisa mengubah status", status: 403 };
  }

  const application = await prisma.application.findFirst({
    where: { id: applicationId, job: { company: { userId: user.id } } },
    select: { id: true, status: true, applicantId: true, job: { select: { title: true } } },
  });
  if (!application) return { error: "Lamaran tidak ditemukan", status: 404 };

  const alreadyDecided: Failure = {
    error: "Lamaran ini sudah diputuskan dan tidak bisa diubah lagi",
    status: 409,
  };
  if (application.status !== "dikirim") return alreadyDecided;

  const label = statusLabel(status).toLowerCase();

  // Pengecekan status di dalam transaksi (updateMany dengan syarat status
  // "dikirim") menutup race condition: dua klik bersamaan hanya satu yang lolos.
  const updated = await prisma.$transaction(async (tx) => {
    const { count } = await tx.application.updateMany({
      where: { id: application.id, status: "dikirim" },
      data: { status },
    });
    if (count === 0) return null;

    // Baris notifikasi (status "antre") disimpan dalam transaksi yang sama dengan
    // perubahan status. Idempotent lewat idempotencyKey: klik ganda tidak
    // menggandakan notifikasi.
    const notification = await tx.notification.upsert({
      where: { idempotencyKey: `application:${application.id}:${status}` },
      create: {
        userId: application.applicantId,
        applicationId: application.id,
        title: "Status lamaran diperbarui",
        body: `Lamaran kamu untuk "${application.job.title}" ${label}.`,
        idempotencyKey: `application:${application.id}:${status}`,
      },
      update: {},
      select: { id: true },
    });

    return { id: application.id, status, notificationId: notification.id };
  });

  if (!updated) return alreadyDecided;

  // Masuk antrean SETELAH transaksi commit. Fungsi ini tidak pernah melempar
  // error: jika Redis bermasalah, status lamaran tetap tersimpan dan worker
  // menyusul notifikasi berstatus "antre" lewat rekonsiliasi (worker/index.mjs).
  await enqueuePushNotification(updated.notificationId);

  return { application: { id: updated.id, status: updated.status } };
}
