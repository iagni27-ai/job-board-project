import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/dal";
import { toFieldErrors } from "@/lib/auth/schemas";
import { companyProfileSchema } from "@/lib/validation/profile";
import { getCompanyProfile, updateCompanyProfile } from "@/lib/profiles";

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
  if (user.role !== "perusahaan") {
    return NextResponse.json(
      { error: "Hanya akun perusahaan yang dapat mengakses profil perusahaan." },
      { status: 403 },
    );
  }

  const company = await getCompanyProfile(user);
  return NextResponse.json({ company });
}

export async function PATCH(request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Belum login" }, { status: 401 });
  }
  if (user.role !== "perusahaan") {
    return NextResponse.json(
      { error: "Hanya akun perusahaan yang dapat mengubah profil perusahaan." },
      { status: 403 },
    );
  }

  const parsed = companyProfileSchema.safeParse(await readJson(request));
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Data profil perusahaan tidak valid.",
        errors: toFieldErrors(parsed.error),
      },
      { status: 400 },
    );
  }

  const result = await updateCompanyProfile(user, parsed.data);
  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  revalidatePath("/perusahaan");
  revalidatePath(`/perusahaan/${result.company.id}`);
  revalidatePath("/lowongan");
  revalidatePath("/dashboard/perusahaan");
  revalidatePath("/dashboard/perusahaan/profil");

  return NextResponse.json({ company: result.company });
}

