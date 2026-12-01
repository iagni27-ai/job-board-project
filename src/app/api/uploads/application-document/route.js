import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getCurrentUser } from "@/lib/auth/dal";
import { createAdminClient, safeExtension } from "@/lib/supabase/admin";

const TYPES = { pdf: "application/pdf", doc: "application/msword", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" };

export async function POST(request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
  if (user.role !== "pelamar") return NextResponse.json({ error: "Hanya pelamar yang dapat mengunggah dokumen." }, { status: 403 });
  const form = await request.formData();
  const files = form.getAll("files").filter((file) => file instanceof File && file.size > 0);
  if (!files.length || files.length > 5) return NextResponse.json({ error: "Pilih 1 sampai 5 berkas." }, { status: 400 });
  for (const file of files) {
    const ext = safeExtension(file, Object.keys(TYPES));
    if (!ext || (file.type && file.type !== TYPES[ext]) || file.size > 10 * 1024 * 1024) return NextResponse.json({ error: "Berkas harus PDF/DOC/DOCX, maksimal 10 MB per file." }, { status: 400 });
  }
  const storage = createAdminClient().storage.from("application-files");
  const keys = [];
  for (const file of files) {
    const ext = safeExtension(file, Object.keys(TYPES));
    const key = `${user.id}/${randomUUID()}.${ext}`;
    const { error } = await storage.upload(key, file, { contentType: TYPES[ext], upsert: false });
    if (error) {
      if (keys.length) await storage.remove(keys);
      return NextResponse.json({ error: /bucket not found/i.test(error.message)
        ? 'Bucket "application-files" belum dibuat di Supabase Storage. Ikuti panduan docs/supabase-storage.md.'
        : error.message }, { status: 500 });
    }
    keys.push(key);
  }
  return NextResponse.json({ keys });
}
