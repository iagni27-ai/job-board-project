import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/dal";
import { toFieldErrors } from "@/lib/auth/schemas";
import { applicantProfileSchema } from "@/lib/validation/profile";
import {
  getApplicantProfile,
  updateApplicantProfile,
} from "@/lib/profiles";

async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Belum login" }, { status: 401 });
  }
  if (user.role !== "pelamar") {
    return NextResponse.json(
      { error: "Hanya akun pelamar yang dapat mengakses profil pelamar." },
      { status: 403 },
    );
  }

  const profile = await getApplicantProfile(user);
  return NextResponse.json({ profile });
}

export async function PATCH(request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Belum login" }, { status: 401 });
  }
  if (user.role !== "pelamar") {
    return NextResponse.json(
      { error: "Hanya akun pelamar yang dapat mengubah profil pelamar." },
      { status: 403 },
    );
  }

  const parsed = applicantProfileSchema.safeParse(await readJson(request));
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Data profil tidak valid.",
        errors: toFieldErrors(parsed.error),
      },
      { status: 400 },
    );
  }

  const result = await updateApplicantProfile(user, parsed.data);
  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  revalidatePath("/dashboard/pelamar");
  revalidatePath("/dashboard/pelamar/profil");

  return NextResponse.json({ profile: result.profile });
}

