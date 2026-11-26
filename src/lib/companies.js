
import { prisma } from "@/lib/prisma";

export async function getCompanies() {
  const companies = await prisma.company.findMany({
    where: {
      jobs: {
        some: {
          status: "aktif",
        },
      },
    },
    select: {
      id: true,
      name: true,
      location: true,
      website: true,
      description: true,
      jobs: {
        where: {
          status: "aktif",
        },
        select: {
          id: true,
          category: {
            select: {
              name: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
    orderBy: {
      name: "asc",
    },
  });

  return companies.map((company) => ({
    id: company.id,
    name: company.name,
    location: company.location || "Lokasi belum dicantumkan",
    website: company.website,
    description: company.description,
    jobCount: company.jobs.length,
    categories: [
      ...new Set(company.jobs.map((job) => job.category.name)),
    ],
  }));
}