"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function DashboardSidebarNav({ links }) {
  const pathname = usePathname();

  function isActive(href) {
    if (pathname === href) return true;
    if (
      href !== "/" &&
      href !== "/dashboard/pelamar" &&
      href !== "/dashboard/perusahaan" &&
      href !== "/dashboard/admin" &&
      pathname.startsWith(`${href}/`)
    ) {
      return true;
    }
    return false;
  }

  return (
    <ul className="space-y-1">
      {links.map((link) => {
        const active = isActive(link.href);
        return (
          <li key={link.href}>
            <Link
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 text-sm transition-colors ${
                active
                  ? "bg-[#f7f1eb] font-semibold text-[#9c5b3c]"
                  : "text-[#655d52] hover:bg-[#faf8f4] hover:text-[#29251f]"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  active ? "bg-[#a65f40]" : "bg-[#c9c0b5]"
                }`}
              />
              {link.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
