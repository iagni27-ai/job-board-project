import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/dal";
import { prisma } from "@/lib/prisma";

async function authorized() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
  if (user.role !== "admin") return NextResponse.json({ error: "Akses administrator diperlukan." }, { status: 403 });
  return null;
}

function parseName(body) {
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  if (name.length < 2 || name.length > 80) return null;
  const slug = name.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return slug ? { name, slug } : null;
}

export async function GET() {
  const denied = await authorized();
  if (denied) return denied;
  const categories = await prisma.category.findMany({
    select: { id: true, name: true, slug: true, _count: { select: { jobs: true } } },
    orderBy: { name: "asc" },
  });
  return NextResponse.json({ categories });
}

export async function POST(request) {
  const denied = await authorized();
  if (denied) return denied;
  const input = parseName(await request.json().catch(() => null));
  if (!input) return NextResponse.json({ error: "Nama kategori harus 2–80 karakter." }, { status: 400 });
  try {
    const category = await prisma.category.create({ data: input });
    revalidatePath("/dashboard/admin");
    revalidatePath("/dashboard/perusahaan/lowongan/baru");
    revalidatePath("/lowongan");
    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    if (error.code === "P2002") return NextResponse.json({ error: "Nama kategori sudah digunakan." }, { status: 409 });
    throw error;
  }
}

export async function PATCH(request) {
  const denied = await authorized();
  if (denied) return denied;
  const body = await request.json().catch(() => null);
  const input = parseName(body);
  if (!input || typeof body?.id !== "string") return NextResponse.json({ error: "Data kategori tidak valid." }, { status: 400 });
  try {
    const category = await prisma.category.update({ where: { id: body.id }, data: input });
    revalidatePath("/dashboard/admin");
    revalidatePath("/dashboard/perusahaan/lowongan/baru");
    revalidatePath("/lowongan");
    return NextResponse.json({ category });
  } catch (error) {
    if (error.code === "P2002") return NextResponse.json({ error: "Nama kategori sudah digunakan." }, { status: 409 });
    if (error.code === "P2025") return NextResponse.json({ error: "Kategori tidak ditemukan." }, { status: 404 });
    throw error;
  }
}

export async function DELETE(request) {
  const denied = await authorized();
  if (denied) return denied;
  const id = new URL(request.url).searchParams.get("id");
  if (!id || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return NextResponse.json({ error: "ID kategori tidak valid." }, { status: 400 });
  try {
    await prisma.category.delete({ where: { id } });
    revalidatePath("/dashboard/admin");
    revalidatePath("/dashboard/perusahaan/lowongan/baru");
    revalidatePath("/lowongan");
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error.code === "P2003") return NextResponse.json({ error: "Kategori masih dipakai lowongan. Ubah kategori lowongan tersebut terlebih dahulu." }, { status: 409 });
    if (error.code === "P2025") return NextResponse.json({ error: "Kategori tidak ditemukan." }, { status: 404 });
    throw error;
  }
}
