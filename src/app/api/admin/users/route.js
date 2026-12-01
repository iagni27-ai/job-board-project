import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/dal";
import { prisma } from "@/lib/prisma";
import { createAdminClient } from "@/lib/supabase/admin";

const response = (error, status) => NextResponse.json({ error }, { status });

async function adminOnly() {
  const user = await getCurrentUser();
  if (!user) return { error: response("Silakan masuk terlebih dahulu.", 401) };
  if (user.role !== "admin") return { error: response("Akses administrator diperlukan.", 403) };
  return { user };
}

export async function GET() {
  const auth = await adminOnly();
  if (auth.error) return auth.error;
  const users = await prisma.user.findMany({
    select: { id: true, email: true, fullName: true, role: true, isActive: true, createdAt: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return NextResponse.json({ users });
}

export async function POST(request) {
  const auth = await adminOnly();
  if (auth.error) return auth.error;
  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const role = body?.role;
  if (name.length < 2 || name.length > 100 || !/^\S+@\S+\.\S+$/.test(email) || !["pelamar", "perusahaan"].includes(role)) {
    return response("Isi nama, email yang valid, dan role pelamar atau perusahaan.", 400);
  }
  if (await prisma.user.findUnique({ where: { email }, select: { id: true } })) {
    return response("Email sudah memiliki akun di JobBoard.", 409);
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase.auth.admin.inviteUserByEmail(email, {
    data: { full_name: name },
  });
  if (error || !data.user) {
    return response(error?.message || "Undangan akun gagal dibuat. Periksa pengaturan email Supabase.", 400);
  }

  try {
    await prisma.user.create({
      data: {
        id: data.user.id,
        email,
        fullName: name,
        role,
        company: role === "perusahaan" ? { create: { name } } : undefined,
        applicantProfile: role === "pelamar" ? { create: {} } : undefined,
      },
    });
  } catch (cause) {
    await supabase.auth.admin.deleteUser(data.user.id);
    if (cause.code === "P2002") return response("Email sudah terdaftar.", 409);
    console.error("Gagal membuat profil undangan:", cause);
    return response("Undangan terkirim, tetapi profil database gagal dibuat. Cek koneksi database.", 500);
  }

  revalidatePath("/dashboard/admin");
  return NextResponse.json({ message: `Undangan dikirim ke ${email}.` }, { status: 201 });
}

export async function PATCH(request) {
  const auth = await adminOnly();
  if (auth.error) return auth.error;
  const body = await request.json().catch(() => null);
  if (!body || typeof body.id !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(body.id) || typeof body.isActive !== "boolean") {
    return response("Perubahan status akun tidak valid.", 400);
  }
  if (body.id === auth.user.id && !body.isActive) {
    return response("Akun admin yang sedang digunakan tidak dapat dinonaktifkan.", 400);
  }
  const target = await prisma.user.findUnique({ where: { id: body.id }, select: { id: true, role: true } });
  if (!target) return response("Akun tidak ditemukan.", 404);
  if (target.role === "admin") return response("Status akun admin lain tidak dapat diubah dari menu ini.", 403);

  await prisma.user.update({ where: { id: target.id }, data: { isActive: body.isActive } });
  revalidatePath("/dashboard/admin");
  return NextResponse.json({ ok: true });
}
