import { prisma } from "@/lib/prisma";
import { connection } from "next/server";

export async function getPopularCategories() {
  // Pakai waktu sekarang (new Date). Dengan cacheComponents, tandai sebagai
  // data per-request dulu supaya prerender tidak gagal.
  await connection();
  const activeWhere = {
    status: "aktif",
    OR: [{ deadline: null }, { deadline: { gte: new Date() } }],
  };

  const categories = await prisma.category.findMany({
    where: {
      jobs: {
        some: activeWhere,
      },
    },
    select: {
      name: true,
      slug: true,
      _count: {
        select: {
          jobs: {
            where: activeWhere,
          },
        },
      },
    },
    orderBy: {
      name: "asc",
    },
  });

  return categories.map((category) => ({
    name: category.name,
    slug: category.slug,
    jobCount: category._count.jobs,
  }));
}