import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/dal";
import { prisma } from "@/lib/prisma";

export async function PATCH(request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
  if (user.role !== "admin") return NextResponse.json({ error: "Akses administrator diperlukan." }, { status: 403 });

  const { kind, id, value } = await request.json().catch(() => ({}));
  if (!id || typeof id !== "string") return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });

  try {
    if (kind === "job" && ["aktif", "ditutup"].includes(value)) {
      await prisma.job.update({ where: { id }, data: { status: value } });
    } else if (kind === "company" && typeof value === "boolean") {
      await prisma.company.update({ where: { id }, data: { isVerified: value } });
    } else if (kind === "application" && ["dikirim", "diterima", "ditolak"].includes(value)) {
      await prisma.application.update({ where: { id }, data: { status: value } });
    } else {
      return NextResponse.json({ error: "Perubahan tidak didukung." }, { status: 400 });
    }
  } catch (error) {
    if (error.code === "P2025") return NextResponse.json({ error: "Data tidak ditemukan." }, { status: 404 });
    throw error;
  }

  revalidatePath("/dashboard/admin");
  revalidatePath("/lowongan");
  revalidatePath("/perusahaan");
  return NextResponse.json({ ok: true });
}
