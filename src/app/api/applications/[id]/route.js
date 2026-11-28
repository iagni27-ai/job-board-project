import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/dal";
import { applicationIdSchema, statusSchema } from "@/lib/validation/application";
import { updateApplicationStatus } from "@/lib/applications";

async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

// Ubah status lamaran (diterima/ditolak). Hanya perusahaan pemilik lowongan.
export async function PATCH(request, { params }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Belum login" }, { status: 401 });

  const { id } = await params;
  const idCheck = applicationIdSchema.safeParse(id);
  if (!idCheck.success) {
    return NextResponse.json({ error: "ID lamaran tidak valid" }, { status: 400 });
  }

  const parsed = statusSchema.safeParse(await readJson(request));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data tidak valid" },
      { status: 400 }
    );
  }

  const result = await updateApplicationStatus(user, idCheck.data, parsed.data.status);
  if (result.error) return NextResponse.json({ error: result.error }, { status: result.status });

  return NextResponse.json({ application: result.application });
}
