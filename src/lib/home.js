
import { prisma } from "@/lib/prisma";

export async function getPopularCategories() {
  const categories = await prisma.category.findMany({
    where: {
      jobs: {
        some: {
          status: "aktif",
        },
      },
    },
    select: {
      name: true,
      slug: true,
      _count: {
        select: {
          jobs: {
            where: {
              status: "aktif",
            },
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
