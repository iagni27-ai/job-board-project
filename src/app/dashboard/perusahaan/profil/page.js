import DashboardHome from "@/components/auth/DashboardHome";
import CompanyProfileForm from "@/components/dashboard/CompanyProfileForm";
import { requireRole } from "@/lib/auth/dal";
import { getCompanyProfile } from "@/lib/profiles";

export const metadata = {
  title: "Profil Perusahaan",
};

export default async function PerusahaanProfilPage() {
  const user = await requireRole("perusahaan");
  const company = await getCompanyProfile(user);

  return (
    <DashboardHome
      title="Profil Perusahaan"
      description="Kelola identitas perusahaan yang tampil di halaman publik JobBoard."
    >
      <section className="border border-[#e8e2d8] bg-white p-6 sm:p-8">
        <h2 className="text-base font-semibold text-[#29251f]">
          Informasi Perusahaan
        </h2>
        <p className="mt-1 mb-6 text-xs text-[#91877b]">
          Perubahan akan tampil di direktori perusahaan dan setiap lowongan
          yang kamu terbitkan.
        </p>

        <CompanyProfileForm initialCompany={company} />
      </section>
    </DashboardHome>
  );
}

