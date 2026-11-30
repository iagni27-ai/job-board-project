import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/dal";
import { applySchema } from "@/lib/validation/application";
import { createApplication } from "@/lib/applications";

async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

// Kirim lamaran. Pelamar diambil dari sesi, bukan dari body.
export async function POST(request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Belum login" }, { status: 401 });
  if (user.role !== "pelamar") return NextResponse.json({ error: "Hanya pelamar yang dapat mengirim lamaran." }, { status: 403 });

  const parsed = applySchema.safeParse(await readJson(request));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data tidak valid" },
      { status: 400 }
    );
  }

  const result = await createApplication(user, parsed.data);
  if (result.error) return NextResponse.json({ error: result.error }, { status: result.status });

  return NextResponse.json({ application: result.application }, { status: 201 });
}
