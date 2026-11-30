import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/dal";
import { toFieldErrors } from "@/lib/auth/schemas";
import {
  jobIdSchema,
  jobPayloadSchema,
  jobStatusSchema,
} from "@/lib/validation/job";
import {
  deleteCompanyJob,
  getCompanyJobById,
  updateCompanyJob,
  updateCompanyJobStatus,
} from "@/lib/companyJobs";

async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

function revalidateJobPages(jobId) {
  revalidatePath("/");
  revalidatePath("/lowongan");
  revalidatePath(`/lowongan/${jobId}`);
  revalidatePath("/perusahaan");
  revalidatePath("/dashboard/perusahaan");
  revalidatePath("/dashboard/perusahaan/lowongan");
}

async function authorizeCompany(params) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: NextResponse.json({ error: "Belum login" }, { status: 401 }) };
  }
  if (user.role !== "perusahaan") {
    return {
      error: NextResponse.json(
        { error: "Hanya perusahaan yang dapat mengakses fitur ini." },
        { status: 403 },
      ),
    };
  }

  const { id } = await params;
  const idCheck = jobIdSchema.safeParse(id);
  if (!idCheck.success) {
    return {
      error: NextResponse.json(
        { error: "ID lowongan tidak valid." },
        { status: 400 },
      ),
    };
  }

  return { user, jobId: idCheck.data };
}

export async function GET(_request, { params }) {
  const auth = await authorizeCompany(params);
  if (auth.error) return auth.error;

  const job = await getCompanyJobById(auth.user, auth.jobId);
  if (!job) {
    return NextResponse.json(
      { error: "Lowongan tidak ditemukan." },
      { status: 404 },
    );
  }

  return NextResponse.json({ job });
}

export async function PATCH(request, { params }) {
  const auth = await authorizeCompany(params);
  if (auth.error) return auth.error;

  const body = await readJson(request);
  const isStatusOnly =
    body &&
    typeof body === "object" &&
    !Array.isArray(body) &&
    Object.keys(body).length === 1 &&
    "status" in body;

  if (isStatusOnly) {
    const parsed = jobStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Status tidak valid." },
        { status: 400 },
      );
    }

    const result = await updateCompanyJobStatus(
      auth.user,
      auth.jobId,
      parsed.data.status,
    );
    if (result.error) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status },
      );
    }

    revalidateJobPages(auth.jobId);
    return NextResponse.json({ job: result.job });
  }

  const parsed = jobPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Data lowongan tidak valid.",
        errors: toFieldErrors(parsed.error),
      },
      { status: 400 },
    );
  }

  const result = await updateCompanyJob(auth.user, auth.jobId, parsed.data);
  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  revalidateJobPages(auth.jobId);
  return NextResponse.json({ job: result.job });
}

export async function DELETE(_request, { params }) {
  const auth = await authorizeCompany(params);
  if (auth.error) return auth.error;

  const result = await deleteCompanyJob(auth.user, auth.jobId);
  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  revalidateJobPages(auth.jobId);
  return NextResponse.json({ ok: true });
}
