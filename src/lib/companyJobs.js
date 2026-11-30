import "server-only";
import { prisma } from "@/lib/prisma";
import { parseDeadlineDate } from "@/lib/validation/job";

const JOB_SELECT = {
  id: true,
  title: true,
  description: true,
  imageKey: true,
  responsibilities: true,
  qualifications: true,
  location: true,
  jobType: true,
  salaryMin: true,
  salaryMax: true,
  status: true,
  deadline: true,
  createdAt: true,
  updatedAt: true,
  categoryId: true,
  category: {
    select: {
      id: true,
      name: true,
      slug: true,
    },
  },
  _count: {
    select: {
      applications: true,
    },
  },
};

function mapCompanyJob(job) {
  return {
    id: job.id,
    title: job.title,
    description: job.description,
    imageKey: job.imageKey,
    imageUrl: job.imageKey && process.env.NEXT_PUBLIC_SUPABASE_URL
      ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/job-images/${job.imageKey}`
      : null,
    responsibilities: job.responsibilities ?? [],
    qualifications: job.qualifications ?? [],
    location: job.location,
    jobType: job.jobType,
    salaryMin: job.salaryMin != null ? Number(job.salaryMin) : null,
    salaryMax: job.salaryMax != null ? Number(job.salaryMax) : null,
    status: job.status,
    deadline: job.deadline ? job.deadline.toISOString() : null,
    createdAt: job.createdAt.toISOString(),
    updatedAt: job.updatedAt.toISOString(),
    categoryId: job.categoryId,
    categoryName: job.category.name,
    applicantCount: job._count.applications,
  };
}

// Memastikan akun perusahaan selalu memiliki record Company di database
// (termasuk akun yang mendaftar sebelum auto-create profil ditambahkan).
export async function ensureCompanyForUser(user) {
  const existing = await prisma.company.findUnique({
    where: { userId: user.id },
  });

  if (existing) return existing;

  try {
    return await prisma.company.create({
      data: {
        userId: user.id,
        name: user.name?.trim() || "Perusahaan",
      },
    });
  } catch (error) {
    if (error.code === "P2002") {
      return prisma.company.findUnique({
        where: { userId: user.id },
      });
    }
    throw error;
  }
}

export async function listJobCategories() {
  return prisma.category.findMany({
    select: {
      id: true,
      name: true,
      slug: true,
    },
    orderBy: { name: "asc" },
  });
}

export async function listCompanyJobs(user) {
  await ensureCompanyForUser(user);

  const jobs = await prisma.job.findMany({
    where: {
      company: { userId: user.id },
    },
    select: JOB_SELECT,
    orderBy: { createdAt: "desc" },
  });

  return jobs.map(mapCompanyJob);
}

export async function getCompanyJobById(user, jobId) {
  if (!user || user.role !== "perusahaan") return null;

  const job = await prisma.job.findFirst({
    where: {
      id: jobId,
      company: { userId: user.id },
    },
    select: JOB_SELECT,
  });

  return job ? mapCompanyJob(job) : null;
}

export async function createCompanyJob(user, data) {
  if (user.role !== "perusahaan") {
    return { error: "Hanya perusahaan yang dapat membuat lowongan.", status: 403 };
  }

  const company = await ensureCompanyForUser(user);
  if (data.imageKey && !data.imageKey.startsWith(`${user.id}/`)) {
    return { error: "Gambar lowongan tidak valid.", status: 400 };
  }

  const category = await prisma.category.findUnique({
    where: { id: data.categoryId },
    select: { id: true },
  });
  if (!category) {
    return { error: "Kategori pekerjaan tidak ditemukan.", status: 400 };
  }

  const deadlineDate = parseDeadlineDate(data.deadline);
  const nextStatus = data.status ?? "aktif";

  if (nextStatus === "aktif" && deadlineDate && deadlineDate < new Date()) {
    return {
      error: "Batas lamar untuk lowongan aktif tidak boleh di masa lalu.",
      status: 400,
    };
  }

  const job = await prisma.job.create({
    data: {
      companyId: company.id,
      categoryId: category.id,
      title: data.title,
      description: data.description,
      imageKey: data.imageKey ?? null,
      responsibilities: data.responsibilities,
      qualifications: data.qualifications,
      location: data.location,
      jobType: data.jobType,
      salaryMin: data.salaryMin ?? null,
      salaryMax: data.salaryMax ?? null,
      deadline: deadlineDate,
      status: nextStatus,
    },
    select: JOB_SELECT,
  });

  return { job: mapCompanyJob(job) };
}

export async function updateCompanyJobStatus(user, jobId, status) {
  if (user.role !== "perusahaan") {
    return { error: "Hanya perusahaan yang dapat mengubah status lowongan.", status: 403 };
  }

  const existing = await prisma.job.findFirst({
    where: { id: jobId, company: { userId: user.id } },
    select: { id: true, deadline: true },
  });
  if (!existing) {
    return { error: "Lowongan tidak ditemukan.", status: 404 };
  }
  if (status === "aktif" && existing.deadline && existing.deadline < new Date()) {
    return {
      error: "Perbarui batas lamar terlebih dahulu sebelum mengaktifkan kembali lowongan yang sudah kedaluwarsa.",
      status: 400,
    };
  }

  const updated = await prisma.job.update({
    where: { id: existing.id },
    data: { status },
    select: JOB_SELECT,
  });

  return { job: mapCompanyJob(updated) };
}

export async function updateCompanyJob(user, jobId, data) {
  if (user.role !== "perusahaan") {
    return { error: "Hanya perusahaan yang dapat mengubah lowongan.", status: 403 };
  }

  const existing = await prisma.job.findFirst({
    where: { id: jobId, company: { userId: user.id } },
    select: { id: true, status: true, imageKey: true },
  });
  if (!existing) {
    return { error: "Lowongan tidak ditemukan.", status: 404 };
  }
  if (data.imageKey && !data.imageKey.startsWith(`${user.id}/`)) {
    return { error: "Gambar lowongan tidak valid.", status: 400 };
  }

  const category = await prisma.category.findUnique({
    where: { id: data.categoryId },
    select: { id: true },
  });
  if (!category) {
    return { error: "Kategori pekerjaan tidak ditemukan.", status: 400 };
  }

  const deadlineDate = parseDeadlineDate(data.deadline);
  const nextStatus = data.status ?? existing.status;

  if (nextStatus === "aktif" && deadlineDate && deadlineDate < new Date()) {
    return {
      error: "Batas lamar untuk lowongan aktif tidak boleh di masa lalu.",
      status: 400,
    };
  }

  const updated = await prisma.job.update({
    where: { id: existing.id },
    data: {
      categoryId: category.id,
      title: data.title,
      description: data.description,
      imageKey: data.imageKey ?? existing.imageKey,
      responsibilities: data.responsibilities,
      qualifications: data.qualifications,
      location: data.location,
      jobType: data.jobType,
      salaryMin: data.salaryMin ?? null,
      salaryMax: data.salaryMax ?? null,
      deadline: deadlineDate,
      status: nextStatus,
    },
    select: JOB_SELECT,
  });

  return { job: mapCompanyJob(updated) };
}

export async function deleteCompanyJob(user, jobId) {
  if (user.role !== "perusahaan") {
    return { error: "Hanya perusahaan yang dapat menghapus lowongan.", status: 403 };
  }

  const existing = await prisma.job.findFirst({
    where: { id: jobId, company: { userId: user.id } },
    select: {
      id: true,
      _count: { select: { applications: true } },
    },
  });

  if (!existing) {
    return { error: "Lowongan tidak ditemukan.", status: 404 };
  }

  // Cegah hard-delete bila sudah ada pelamar agar riwayat lamaran tidak ikut terhapus (cascade).
  if (existing._count.applications > 0) {
    return {
      error:
        "Lowongan yang sudah memiliki pelamar tidak dapat dihapus. Ubah status menjadi Ditutup agar tidak menerima lamaran baru.",
      status: 409,
    };
  }

  await prisma.job.delete({
    where: { id: existing.id },
  });

  return { ok: true };
}
