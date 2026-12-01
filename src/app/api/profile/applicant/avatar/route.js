import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getCurrentUser } from "@/lib/auth/dal";
import { prisma } from "@/lib/prisma";
import { createAdminClient, safeExtension } from "@/lib/supabase/admin";

const MIME_TYPES = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" };

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
  if (user.role !== "pelamar") return NextResponse.json({ error: "Hanya pelamar yang dapat melihat foto profil ini." }, { status: 403 });
  const profile = await prisma.applicantProfile.findUnique({ where: { userId: user.id }, select: { avatarKey: true } });
  if (!profile?.avatarKey || !profile.avatarKey.startsWith(`${user.id}/`)) {
    return NextResponse.json({ error: "Foto profil belum tersedia." }, { status: 404 });
  }
  const { data, error } = await createAdminClient().storage.from("application-files").createSignedUrl(profile.avatarKey, 300);
  if (error) return NextResponse.json({ error: "Foto profil tidak dapat dibuka." }, { status: 500 });
  return NextResponse.redirect(data.signedUrl, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
  if (user.role !== "pelamar") return NextResponse.json({ error: "Hanya pelamar yang dapat mengubah foto profil." }, { status: 403 });

  const file = (await request.formData()).get("file");
  const ext = file instanceof File ? safeExtension(file, Object.keys(MIME_TYPES)) : null;
  if (!ext || file.type !== MIME_TYPES[ext] || file.size > 3 * 1024 * 1024) {
    return NextResponse.json({ error: "Pilih gambar JPG, PNG, atau WebP maksimal 3 MB." }, { status: 400 });
  }

  const storage = createAdminClient().storage.from("application-files");
  const key = `${user.id}/avatar-${randomUUID()}.${ext}`;
  const { error } = await storage.upload(key, file, { contentType: MIME_TYPES[ext], upsert: false });
  if (error) return NextResponse.json({ error: /bucket not found/i.test(error.message)
    ? 'Bucket "application-files" belum dibuat di Supabase Storage.'
    : error.message }, { status: 500 });

  const previous = await prisma.applicantProfile.findUnique({ where: { userId: user.id }, select: { avatarKey: true } });
  try {
    await prisma.applicantProfile.upsert({
      where: { userId: user.id },
      create: { userId: user.id, avatarKey: key },
      update: { avatarKey: key },
    });
  } catch (cause) {
    await storage.remove([key]);
    throw cause;
  }
  if (previous?.avatarKey?.startsWith(`${user.id}/`)) await storage.remove([previous.avatarKey]);

  return NextResponse.json({ avatarUrl: `/api/profile/applicant/avatar?v=${Date.now()}` });
}
