import "server-only";
import { prisma } from "@/lib/prisma";

// Semua fungsi menerima `user` hasil getCurrentUser(). Identitas dan role
// SELALU dari sesi server, tidak pernah dari body request.

const STATUS_LABELS = {
  dikirim: "Dikirim",
  diterima: "Diterima",
  ditolak: "Ditolak",
};

export function statusLabel(status) {
  return STATUS_LABELS[status] ?? status;
}

// ---------------------------------------------------------------------
// Pelamar
// ---------------------------------------------------------------------

export async function createApplication(user, { jobId, documentKeys = [] }) {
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
  if (!finalCvKey) return { error: "CV wajib diunggah sebelum melamar", status: 400 };
  if (!finalCvKey.startsWith(`${user.id}/`) || documentKeys.some((key) => !key.startsWith(`${user.id}/`))) {
    return { error: "Berkas lamaran tidak valid.", status: 400 };
  }

  try {
    const application = await prisma.application.create({
      data: { jobId, applicantId: user.id, cvKey: finalCvKey, documentKeys },
      select: { id: true, status: true, appliedAt: true },
    });
    return { application };
  } catch (error) {
    // Constraint unik (jobId, applicantId): satu pelamar satu lamaran per lowongan.
    if (error.code === "P2002") return { error: "Kamu sudah melamar lowongan ini", status: 409 };
    throw error;
  }
}

export async function listApplicationsForApplicant(userId) {
  const rows = await prisma.application.findMany({
    where: { applicantId: userId },
    orderBy: { appliedAt: "desc" },
    select: {
      id: true,
      status: true,
      appliedAt: true,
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

  return rows.map((row) => ({
    id: row.id,
    status: row.status,
    appliedAt: row.appliedAt,
    jobId: row.job.id,
    jobTitle: row.job.title,
    jobLocation: row.job.location,
    companyName: row.job.company.name,
  }));
}

// ---------------------------------------------------------------------
// Perusahaan
// ---------------------------------------------------------------------

// Satu query (relasi di-include) supaya tidak terjadi N+1.
export async function listApplicantsForCompany(userId) {
  const jobs = await prisma.job.findMany({
    where: { company: { userId } },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      status: true,
      applications: {
        orderBy: { appliedAt: "desc" },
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
              applicantProfile: {
                select: {
                  phone: true,
                  education: true,
                  location: true,
                },
              },
            },
          },
        },
      },
    },
  });

  return jobs.map((job) => ({
    id: job.id,
    title: job.title,
    status: job.status,
    applicants: job.applications.map((app) => ({
      id: app.id,
      status: app.status,
      appliedAt: app.appliedAt,
      cvKey: app.cvKey,
      documentKeys: app.documentKeys,
      name: app.applicant.fullName || "Pelamar",
      email: app.applicant.email,
      phone: app.applicant.applicantProfile?.phone || "",
      education: app.applicant.applicantProfile?.education || "",
      location: app.applicant.applicantProfile?.location || "",
    })),
  }));
}

// Hak akses dicek di server: lamaran hanya bisa diubah oleh perusahaan pemilik
// lowongannya. Jika bukan pemilik, hasilnya sama dengan "tidak ditemukan".
export async function updateApplicationStatus(user, applicationId, status) {
  if (user.role !== "perusahaan") return { error: "Hanya perusahaan yang bisa mengubah status", status: 403 };

  const application = await prisma.application.findFirst({
    where: { id: applicationId, job: { company: { userId: user.id } } },
    select: { id: true, applicantId: true, job: { select: { title: true } } },
  });
  if (!application) return { error: "Lamaran tidak ditemukan", status: 404 };

  const label = statusLabel(status).toLowerCase();

  const [updated] = await prisma.$transaction([
    prisma.application.update({
      where: { id: application.id },
      data: { status },
      select: { id: true, status: true },
    }),
    // Antrean notifikasi untuk worker Web Push (Minggu 4). Idempotent lewat
    // idempotencyKey: mengklik status yang sama dua kali tidak menggandakan notifikasi.
    prisma.notification.createMany({
      data: [
        {
          userId: application.applicantId,
          applicationId: application.id,
          title: "Status lamaran diperbarui",
          body: `Lamaran kamu untuk "${application.job.title}" ${label}.`,
          idempotencyKey: `application:${application.id}:${status}`,
        },
      ],
      skipDuplicates: true,
    }),
  ]);

  return { application: updated };
}
