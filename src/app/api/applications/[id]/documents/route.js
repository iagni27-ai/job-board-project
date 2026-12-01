import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/dal";
import { prisma } from "@/lib/prisma";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(request, { params }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
  const { id } = await params;
  const app = await prisma.application.findFirst({
    where: { id, OR: [{ applicantId: user.id }, { job: { company: { userId: user.id } } }] },
    select: { applicantId: true, cvKey: true, documentKeys: true, applicant: { select: { applicantProfile: { select: { avatarKey: true } } } } },
  });
  if (!app) return NextResponse.json({ error: "Dokumen tidak ditemukan." }, { status: 404 });
  const file = new URL(request.url).searchParams.get("file");
  const key = file === "cv"
    ? app.cvKey
    : file === "avatar"
      ? app.applicant.applicantProfile?.avatarKey
      : /^\d+$/.test(file ?? "")
        ? app.documentKeys[Number(file)]
        : null;
  if (!key) return NextResponse.json({ error: "Dokumen tidak ditemukan." }, { status: 404 });
  if (!key.startsWith(`${app.applicantId}/`)) return NextResponse.json({ error: "Dokumen tidak ditemukan." }, { status: 404 });
  const { data, error } = await createAdminClient().storage.from("application-files").createSignedUrl(key, 60);
  if (error) return NextResponse.json({ error: "Tidak dapat membuat tautan dokumen." }, { status: 500 });
  return NextResponse.redirect(data.signedUrl);
}
