import DashboardHome from "@/components/auth/DashboardHome";
import ApplicantProfileForm from "@/components/dashboard/ApplicantProfileForm";
import { requireRole } from "@/lib/auth/dal";
import { getApplicantProfile } from "@/lib/profiles";
import CvUpload from "@/components/dashboard/CvUpload";

export const metadata = {
  title: "Profil Pelamar",
};

export default async function PelamarProfilPage() {
  const user = await requireRole("pelamar");
  const profile = await getApplicantProfile(user);

  return (
    <DashboardHome
      title="Profil Pelamar"
      description="Lengkapi data dirimu agar perusahaan mudah mengenal latar belakangmu."
    >
      <section className="border border-[#e8e2d8] bg-white p-6 sm:p-8">
        <h2 className="text-base font-semibold text-[#29251f]">
          Informasi Pribadi
        </h2>
        <p className="mt-1 mb-6 text-xs text-[#91877b]">
          Data ini akan terlihat oleh perusahaan saat kamu mengirim lamaran.
        </p>

        <ApplicantProfileForm initialProfile={profile} />
      </section>

      <section className="mt-6 border border-[#e8e2d8] bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#29251f]">
              Dokumen CV
            </h2>
            <p className="mt-1 text-xs text-[#91877b]">
              CV dibutuhkan sebelum kamu dapat mengirim lamaran pekerjaan.
            </p>
          </div>

          <span
            className={`border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider ${
              profile?.cvKey
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-amber-200 bg-amber-50 text-amber-800"
            }`}
          >
            {profile?.cvKey ? "CV Tersimpan" : "Belum Ada CV"}
          </span>
        </div>

        <p className="mt-4 border border-[#eee9e1] bg-[#faf8f4] px-4 py-3 text-xs leading-6 text-[#655d52]">{profile?.cvKey ? "CV tersimpan aman di Supabase Storage." : "Unggah CV terlebih dahulu agar dapat melamar."}</p>
        <CvUpload hasCv={Boolean(profile?.cvKey)} />
      </section>
    </DashboardHome>
  );
}

