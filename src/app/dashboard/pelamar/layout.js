import { Suspense } from "react";
import RoleGuard from "@/components/auth/RoleGuard";

export default function PelamarDashboardLayout({ children }) {
  return (
    <Suspense fallback={<p className="p-8 text-center text-[#766e63]">Memuat...</p>}>
      <RoleGuard role="pelamar">{children}</RoleGuard>
    </Suspense>
  );
}
