import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request) {
  const query = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  const tokens = query.split(/\s+/).filter(Boolean).slice(0, 5);
  if (!tokens.length) return NextResponse.json({ suggestions: [] });

  const suggestions = await prisma.job.findMany({
    where: {
      status: "aktif",
      AND: tokens.map((token) => ({
        OR: [
          { title: { contains: token, mode: "insensitive" } },
          { company: { is: { name: { contains: token, mode: "insensitive" } } } },
          { category: { is: { name: { contains: token, mode: "insensitive" } } } },
        ],
      })),
    },
    select: { id: true, title: true, company: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 6,
  });

  return NextResponse.json({ suggestions: suggestions.map((job) => ({
    id: job.id,
    title: job.title,
    company: job.company.name,
  })) });
}
