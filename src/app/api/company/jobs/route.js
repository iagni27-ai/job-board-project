import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/dal";
import { toFieldErrors } from "@/lib/auth/schemas";
import { jobPayloadSchema } from "@/lib/validation/job";
import { createCompanyJob, listCompanyJobs } from "@/lib/companyJobs";

async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

function revalidateJobPages() {
  revalidatePath("/");
  revalidatePath("/lowongan");
  revalidatePath("/perusahaan");
  revalidatePath("/dashboard/perusahaan");
  revalidatePath("/dashboard/perusahaan/lowongan");
}

// Ambil seluruh lowongan milik perusahaan yang sedang login.
export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Belum login" }, { status: 401 });
  }
  if (user.role !== "perusahaan") {
    return NextResponse.json(
      { error: "Hanya perusahaan yang dapat mengakses fitur ini." },
      { status: 403 },
    );
  }

  const jobs = await listCompanyJobs(user);
  return NextResponse.json({ jobs });
}

// Buat lowongan baru. Perusahaan diambil dari sesi server, bukan dari body.
export async function POST(request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Belum login" }, { status: 401 });
  }
  if (user.role !== "perusahaan") {
    return NextResponse.json(
      { error: "Hanya perusahaan yang dapat membuat lowongan." },
      { status: 403 },
    );
  }

  const parsed = jobPayloadSchema.safeParse(await readJson(request));
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Data lowongan tidak valid.",
        errors: toFieldErrors(parsed.error),
      },
      { status: 400 },
    );
  }

  const result = await createCompanyJob(user, parsed.data);
  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  revalidateJobPages();
  return NextResponse.json({ job: result.job }, { status: 201 });
}
