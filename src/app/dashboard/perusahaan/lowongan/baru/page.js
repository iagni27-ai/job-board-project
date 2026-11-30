import Link from "next/link";
import DashboardHome from "@/components/auth/DashboardHome";
import JobForm from "@/components/dashboard/JobForm";
import { requireRole } from "@/lib/auth/dal";
import { ensureCompanyForUser, listJobCategories } from "@/lib/companyJobs";

export const metadata = {
  title: "Pasang Lowongan Baru",
};

export default async function NewCompanyJobPage() {
  const user = await requireRole("perusahaan");
  const [company, categories] = await Promise.all([
    ensureCompanyForUser(user),
    listJobCategories(),
  ]);

  return (
    <DashboardHome
      title="Pasang Lowongan Baru"
      description={`Terbitkan lowongan pekerjaan atas nama ${company.name}.`}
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
        <JobForm mode="create" categories={categories} />
      </section>
    </DashboardHome>
  );
}
