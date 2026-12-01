import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getCurrentUser } from "@/lib/auth/dal";
import { prisma } from "@/lib/prisma";
import { createAdminClient, safeExtension } from "@/lib/supabase/admin";



export async function POST(request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
  if (user.role !== "pelamar") return NextResponse.json({ error: "Hanya pelamar yang dapat mengunggah CV." }, { status: 403 });
  const file = (await request.formData()).get("file");
  const ext = file instanceof File ? safeExtension(file, ["pdf", "doc", "docx"]) : null;
  if (!ext || file.size > 10 * 1024 * 1024) return NextResponse.json({ error: "CV harus PDF/DOC/DOCX maksimal 10 MB." }, { status: 400 });
  const key = `${user.id}/${randomUUID()}.${ext}`;
  const storage = createAdminClient().storage.from("application-files");
  const { error } = await storage.upload(key, file, { contentType: file.type || "application/octet-stream", upsert: false });
  if (error) return NextResponse.json({ error: /bucket not found/i.test(error.message)
    ? 'Bucket "application-files" belum dibuat di Supabase Storage. Ikuti panduan docs/supabase-storage.md.'
    : error.message }, { status: 500 });
  await prisma.applicantProfile.upsert({ where: { userId: user.id }, create: { userId: user.id, cvKey: key }, update: { cvKey: key } });
  return NextResponse.json({ key });
}
