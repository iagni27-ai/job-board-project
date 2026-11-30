import { prisma } from "@/lib/prisma";
import { connection } from "next/server";

export const PAGE_SIZE = 4;

const LOGO_COLOR =
  "bg-[#f3efe6] text-[#1f1b16] border border-[#e8e4dc]";

const JOB_TYPE_LABELS = {
  full_time: "Full-time",
  part_time: "Part-time",
  kontrak: "Kontrak",
  magang: "Magang",
};

const JOB_TYPE_VALUES = {
  "Full-time": "full_time",
  "Part-time": "part_time",
  Kontrak: "kontrak",
  Magang: "magang",
};

function formatSalary(min, max) {
  const formatter = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  });

  if (min != null && max != null) {
    return `${formatter.format(Number(min))} – ${formatter.format(Number(max))}`;
  }

  if (min != null) return `Mulai ${formatter.format(Number(min))}`;
  if (max != null) return `Hingga ${formatter.format(Number(max))}`;

  return "Gaji tidak dicantumkan";
}

function formatDate(date) {
  if (!date) return "Tidak dicantumkan";

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatPostedAt(date) {
  const now = new Date();
  const posted = new Date(date);
  const difference = Math.max(0, now.getTime() - posted.getTime());
  const days = Math.floor(difference / (1000 * 60 * 60 * 24));

  if (days === 0) return "Hari ini";
  if (days === 1) return "1 hari lalu";
  if (days < 7) return `${days} hari lalu`;
  if (days < 30) return `${Math.floor(days / 7)} minggu lalu`;
  if (days < 365) return `${Math.floor(days / 30)} bulan lalu`;

  return `${Math.floor(days / 365)} tahun lalu`;
}

function openJobWhere() {
  return {
    status: "aktif",
    OR: [{ deadline: null }, { deadline: { gte: new Date() } }],
  };
}

function mapJob(job) {
  const isExpired = Boolean(job.deadline && job.deadline < new Date());
  const isAcceptingApplications = job.status === "aktif" && !isExpired;

  return {
    id: job.id,
    title: job.title,
    company: job.company.name,
    companyId: job.company.id,
    location: job.location,
    type: JOB_TYPE_LABELS[job.jobType] ?? job.jobType,
    category: job.category.name,
    categoryId: job.category.id,
    salary: formatSalary(job.salaryMin, job.salaryMax),
    salaryMin: job.salaryMin != null ? Number(job.salaryMin) : null,
    salaryMax: job.salaryMax != null ? Number(job.salaryMax) : null,
    postedAt: formatPostedAt(job.createdAt),
    logoColor: LOGO_COLOR,
    description: job.description,
    imageUrl: job.imageKey && process.env.NEXT_PUBLIC_SUPABASE_URL
      ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/job-images/${job.imageKey}`
      : null,
    responsibilities: job.responsibilities ?? [],
    qualifications: job.qualifications ?? [],
    deadline: formatDate(job.deadline),
    status: job.status,
    isExpired,
    isAcceptingApplications,
    createdAt: job.createdAt,
  };
}

export async function getCategories() {
  // Pakai waktu sekarang (new Date). Dengan cacheComponents, tandai sebagai
  // data per-request dulu supaya prerender tidak gagal.
  await connection();
  return prisma.category.findMany({
    select: {
      slug: true,
      name: true,
    },
    orderBy: {
      name: "asc",
    },
  });
}

export async function getLocations() {
  // Pakai waktu sekarang (new Date). Dengan cacheComponents, tandai sebagai
  // data per-request dulu supaya prerender tidak gagal.
  await connection();
  const locations = await prisma.job.findMany({
    where: openJobWhere(),
    distinct: ["location"],
    select: {
      location: true,
    },
    orderBy: {
      location: "asc",
    },
  });

  return locations.map((item) => item.location);
}

export async function getJobTypes() {
  // Pakai waktu sekarang (new Date). Dengan cacheComponents, tandai sebagai
  // data per-request dulu supaya prerender tidak gagal.
  await connection();
  const jobTypes = await prisma.job.findMany({
    where: openJobWhere(),
    distinct: ["jobType"],
    select: {
      jobType: true,
    },
  });

  return jobTypes.map(
    (item) => JOB_TYPE_LABELS[item.jobType] ?? item.jobType,
  );
}

export async function getJobs(filters = {}) {
  // Pakai waktu sekarang (new Date). Dengan cacheComponents, tandai sebagai
  // data per-request dulu supaya prerender tidak gagal.
  await connection();
  const {
    q = "",
    lokasi = "",
    kategori = [],
    tipe = [],
    gajiMin,
    gajiMax,
    urut = "terbaru",
    page = 1,
  } = filters;

  const where = {
    ...openJobWhere(),
  };

  if (lokasi) {
    where.location = lokasi;
  }

  if (kategori.length > 0) {
    where.category = {
      slug: {
        in: kategori,
      },
    };
  }

  if (tipe.length > 0) {
    const selectedTypes = tipe
      .map((type) => JOB_TYPE_VALUES[type])
      .filter(Boolean);

    if (selectedTypes.length > 0) {
      where.jobType = {
        in: selectedTypes,
      };
    }
  }

  const keyword = q.trim();

  if (keyword) {
    where.OR = [
      {
        title: {
          contains: keyword,
          mode: "insensitive",
        },
      },
      {
        company: {
          is: {
            name: {
              contains: keyword,
              mode: "insensitive",
            },
          },
        },
      },
      {
        category: {
          is: {
            name: {
              contains: keyword,
              mode: "insensitive",
            },
          },
        },
      },
    ];
  }

  // Filter gaji minimum:
  // Lowongan harus memiliki gaji maksimum yang mencapai batas minimum.
  if (gajiMin !== undefined) {
    where.salaryMax = {
      gte: gajiMin,
    };
  }

  // Filter gaji maksimum:
  // Lowongan harus memiliki gaji minimum yang tidak melebihi batas maksimum.
  if (gajiMax !== undefined) {
    where.salaryMin = {
      lte: gajiMax,
    };
  }

  const orderBy =
    urut === "judul"
      ? { title: "asc" }
      : { createdAt: "desc" };

  const total = await prisma.job.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = Math.min(Math.max(1, Number(page) || 1), totalPages);

  const jobs = await prisma.job.findMany({
    where,
    include: {
      company: true,
      category: true,
    },
    orderBy,
    skip: (currentPage - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
  });

  return {
    jobs: jobs.map(mapJob),
    total,
    totalPages,
    page: currentPage,
  };
}

export async function getJobById(id) {
  // Pakai waktu sekarang (new Date). Dengan cacheComponents, tandai sebagai
  // data per-request dulu supaya prerender tidak gagal.
  await connection();
  const job = await prisma.job.findUnique({
    where: {
      id,
    },
    include: {
      company: true,
      category: true,
    },
  });

  if (!job) return null;

  return mapJob(job);
}

export async function getOtherJobsByCompany(companyId, excludeId) {
  // Pakai waktu sekarang (new Date). Dengan cacheComponents, tandai sebagai
  // data per-request dulu supaya prerender tidak gagal.
  await connection();
  const jobs = await prisma.job.findMany({
    where: {
      ...openJobWhere(),
      companyId,
      id: {
        not: excludeId,
      },
    },
    include: {
      company: true,
      category: true,
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 4,
  });

  return jobs.map(mapJob);
}

export async function getCompanyById(id) {
  // Pakai waktu sekarang (new Date). Dengan cacheComponents, tandai sebagai
  // data per-request dulu supaya prerender tidak gagal.
  await connection();
  const company = await prisma.company.findUnique({
    where: {
      id,
    },
    include: {
      jobs: {
        where: openJobWhere(),
        include: {
          company: true,
          category: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  if (!company) return null;

  return {
    id: company.id,
    name: company.name,
    industry: company.jobs[0]?.category.name ?? "Belum dicantumkan",
    city: company.location ?? "",
    website: company.website ?? "",
    description:
      company.description ?? "Informasi perusahaan belum tersedia.",
    logoColor: LOGO_COLOR,
    jobs: company.jobs.map(mapJob),
  };
}