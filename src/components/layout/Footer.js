
import Link from "next/link";
import { navLinks, siteName } from "@/data/site";

export default function Footer() {
  return (
    <footer className="border-t border-[#e8e2d8] bg-[#fbfaf7]">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
          <div className="max-w-sm">
            <Link
              href="/"
              className="text-lg font-semibold tracking-tight text-[#25211c]"
            >
              {siteName}
            </Link>

            <p className="mt-3 text-sm leading-6 text-[#766e63]">
              Platform pencarian kerja untuk membantu pencari kerja
              menemukan peluang karier dan perusahaan menemukan talenta.
            </p>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#25211c]">
              Navigasi
            </h2>

            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-[#766e63] hover:text-[#b65b35]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-[#e8e2d8] pt-5">
          <p className="text-xs text-[#8a8175]">
            © 2026 {siteName}. Hak cipta dilindungi.
          </p>
        </div>
      </div>
    </footer>
  );
}