import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getCurrentUser } from "@/lib/auth/dal";
import { createAdminClient, safeExtension } from "@/lib/supabase/admin";



export async function POST(request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
  if (user.role !== "perusahaan") return NextResponse.json({ error: "Hanya perusahaan yang dapat mengunggah gambar." }, { status: 403 });
  const file = (await request.formData()).get("file");
  const ext = file instanceof File ? safeExtension(file, ["jpg", "jpeg", "png", "webp"]) : null;
  if (!ext || !["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) return NextResponse.json({ error: "Pilih gambar JPG, PNG, atau WebP maksimal 5 MB." }, { status: 400 });
  const key = `${user.id}/${randomUUID()}.${ext}`;
  const { error } = await createAdminClient().storage.from("job-images").upload(key, file, { contentType: file.type, upsert: false });
  if (error) return NextResponse.json({ error: /bucket not found/i.test(error.message)
    ? 'Bucket "job-images" belum dibuat di Supabase Storage. Ikuti panduan docs/supabase-storage.md.'
    : error.message }, { status: 500 });
  return NextResponse.json({ key });
}
