import Link from "next/link";
import { notFound } from "next/navigation";
import DashboardHome from "@/components/auth/DashboardHome";
import JobForm from "@/components/dashboard/JobForm";
import { requireRole } from "@/lib/auth/dal";
import { getCompanyJobById, listJobCategories } from "@/lib/companyJobs";
import { jobIdSchema } from "@/lib/validation/job";

export const metadata = {
  title: "Edit Lowongan",
};

export default async function EditCompanyJobPage({ params }) {
  const user = await requireRole("perusahaan");
  const { id } = await params;

  const parsedId = jobIdSchema.safeParse(id);
  if (!parsedId.success) notFound();

  const [job, categories] = await Promise.all([
    getCompanyJobById(user, parsedId.data),
    listJobCategories(),
  ]);

  if (!job) notFound();

  return (
    <DashboardHome
      title="Edit Lowongan"
      description={`Perbarui informasi lowongan "${job.title}".`}
    >
      <div className="mb-4">
        <Link
          href="/dashboard/perusahaan/lowongan"
          className="text-xs font-semibold text-[#9c5b3c] hover:underline"
        >
          ← Kembali ke daftar lowongan
        </Link>
      </div>

      <section className="border border-[#e8e2d8] bg-white p-6 sm:p-8">
        <JobForm mode="edit" categories={categories} initialJob={job} />
      </section>
    </DashboardHome>
  );
}
