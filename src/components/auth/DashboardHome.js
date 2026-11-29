import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/dal";
import LogoutButton from "@/components/auth/LogoutButton";

const roleLabels = {
  pelamar: "Pelamar",
  perusahaan: "Perusahaan",
  admin: "Administrator",
};

const dashboardLinks = {
  pelamar: [
    { href: "/dashboard/pelamar", label: "Ringkasan" },
    { href: "/lowongan", label: "Cari Lowongan" },
    { href: "/perusahaan", label: "Daftar Perusahaan" },
  ],
  perusahaan: [
    { href: "/dashboard/perusahaan", label: "Ringkasan" },
    { href: "/perusahaan", label: "Daftar Perusahaan" },
    { href: "/lowongan", label: "Lihat Lowongan" },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Ringkasan" },
    { href: "/lowongan", label: "Daftar Lowongan" },
    { href: "/perusahaan", label: "Daftar Perusahaan" },
  ],
};

/**
 * @param {{ title: string, description?: string, children?: import("react").ReactNode }} props
 */
export default async function DashboardHome({
  title,
  description,
  children,
}) {
  const user = await getCurrentUser();

  const links = dashboardLinks[user?.role] || [];
  const roleLabel = roleLabels[user?.role] || "Pengguna";

  const firstName = user?.name?.trim()?.split(" ")[0] || "Pengguna";

  return (
    <section className="min-h-[75vh] bg-[#f7f5f0] px-4 py-7 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#a65f40]">
              Personal workspace
            </p>

            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#29251f] sm:text-3xl">
              {title}
            </h1>

            <p className="mt-2 text-sm text-[#81786c]">
              Selamat datang kembali, {firstName}.
            </p>
          </div>

          <LogoutButton />
        </div>

        <div className="grid gap-6 lg:grid-cols-[230px_minmax(0,1fr)]">
          <aside className="h-fit border border-[#e8e2d8] bg-white p-5">
            <div className="border-b border-[#eee9e1] pb-5">
              <div className="flex h-11 w-11 items-center justify-center bg-[#f4e9df] text-lg font-semibold text-[#9c5b3c]">
                {firstName.charAt(0).toUpperCase()}
              </div>

              <p className="mt-3 truncate text-sm font-semibold text-[#29251f]">
                {user?.name || "Pengguna"}
              </p>

              <p className="mt-1 break-all text-xs leading-5 text-[#91877b]">
                {user?.email}
              </p>

              <span className="mt-3 inline-flex border border-[#ead8ca] bg-[#fbf4ef] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#9c5b3c]">
                {roleLabel}
              </span>
            </div>

            <nav className="mt-5">
              <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#a49a8e]">
                Menu utama
              </p>

              <ul className="space-y-1">
                {links.map((link, index) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className={`flex items-center gap-3 px-3 py-2.5 text-sm transition-colors ${
                        index === 0
                          ? "bg-[#f7f1eb] font-semibold text-[#9c5b3c]"
                          : "text-[#655d52] hover:bg-[#faf8f4] hover:text-[#29251f]"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          index === 0 ? "bg-[#a65f40]" : "bg-[#c9c0b5]"
                        }`}
                      />
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="mt-6 border-t border-[#eee9e1] pt-5">
              <Link
                href="/"
                className="text-xs font-medium text-[#81786c] transition-colors hover:text-[#a65f40]"
              >
                ← Kembali ke halaman utama
              </Link>
            </div>
          </aside>

          <div className="min-w-0">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs text-[#91877b]">
                  {roleLabel} / Dashboard
                </p>
                {description && (
                  <p className="mt-1 text-sm text-[#81786c]">
                    {description}
                  </p>
                )}
              </div>

              <span className="border border-[#e8e2d8] bg-white px-3 py-1.5 text-[10px] font-medium uppercase tracking-wider text-[#81786c]">
                JobBoard Workspace
              </span>
            </div>

            {children}
          </div>
        </div>
      </div>
    </section>
  );
}