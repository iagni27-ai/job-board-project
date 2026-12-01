
"use client";

import Link from "next/link";
import { useState } from "react";
import { navLinks, siteName } from "@/data/site";
import { logout } from "@/app/actions/auth";

function AuthLinks({ user, dashboardHref, avatarUrl, closeMenu, mobile = false }) {
  if (user) {
    const profileHref = user.role === "pelamar"
      ? "/dashboard/pelamar/profil"
      : user.role === "perusahaan"
        ? "/dashboard/perusahaan/profil"
        : dashboardHref;
    const initials = user.name?.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "U";

    return (
      <>
        <Link
          href={profileHref}
          onClick={closeMenu}
          aria-label={`Buka profil ${user.name}`}
          className={`flex items-center gap-2 rounded-full hover:bg-[#f2eee6] ${mobile ? "mr-4 min-w-0 py-1 pr-3" : "mr-1 px-2 py-1"}`}
        >
          <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#dfd4c5] bg-[#f2e6da] bg-cover bg-center text-xs font-bold text-[#8e5034]" style={avatarUrl ? { backgroundImage: `url("${avatarUrl}")` } : undefined}>
            <span className={avatarUrl ? "sr-only" : ""}>{initials}</span>
          </span>
          <span className={`${mobile ? "max-w-[12rem]" : "max-w-[5.5rem] xl:max-w-[8rem]"} truncate text-xs font-semibold text-[#51483e]`}>
            {user.name || "Profil saya"}
          </span>
        </Link>
        <Link
          href={dashboardHref}
          onClick={closeMenu}
          className={
            mobile
              ? "text-sm font-medium text-[#51483e]"
              : "px-3 py-2 text-sm font-medium text-[#51483e] hover:text-[#b65b35]"
          }
        >
          Dashboard
        </Link>

        <form action={logout}>
          <button
            type="submit"
            className={
              mobile
                ? "ml-6 bg-[#25211c] px-5 py-2.5 text-sm font-medium text-white"
                : "ml-3 bg-[#25211c] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#51483e]"
            }
          >
            Keluar
          </button>
        </form>
      </>
    );
  }

  return (
    <>
      <Link
        href="/login"
        onClick={closeMenu}
        className={
          mobile
            ? "text-sm font-medium text-[#51483e]"
            : "px-3 py-2 text-sm font-medium text-[#51483e] hover:text-[#b65b35]"
        }
      >
        Masuk
      </Link>

      <Link
        href="/register"
        onClick={closeMenu}
        className={
          mobile
            ? "ml-6 bg-[#25211c] px-5 py-2.5 text-sm font-medium text-white"
            : "ml-3 bg-[#25211c] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#51483e]"
        }
      >
        Daftar Akun
      </Link>
    </>
  );
}

export default function NavbarClient({ user, dashboardHref, avatarUrl }) {
  const [isOpen, setIsOpen] = useState(false);

  function closeMenu() {
    setIsOpen(false);
  }

  return (
    <header className="relative z-40 w-full border-b border-[#e8e2d8] bg-[#fbfaf7]">
      <nav className="mx-auto grid min-h-[76px] max-w-[1280px] grid-cols-[1fr_auto_1fr] items-center px-5 sm:px-8 lg:px-10">
        <Link
          href="/"
          onClick={closeMenu}
          className="flex w-fit items-center gap-2.5 text-xl font-semibold tracking-tight text-[#25211c]"
        >
          <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#29251f] text-xs font-bold tracking-tight text-white">JB</span>
          <span>{siteName}</span>
        </Link>

        <ul className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="whitespace-nowrap text-[13px] font-medium text-[#655d52] transition-colors hover:text-[#b65b35]"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center justify-self-end md:flex">
          <AuthLinks
            user={user}
            dashboardHref={dashboardHref}
            avatarUrl={avatarUrl}
            closeMenu={closeMenu}
          />
        </div>

        <button
          type="button"
          onClick={() => setIsOpen((value) => !value)}
          className="col-start-3 justify-self-end p-2 text-[#25211c] md:hidden"
          aria-label={isOpen ? "Tutup menu" : "Buka menu"}
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            className="h-6 w-6"
            aria-hidden="true"
          >
            {isOpen ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </nav>

      {isOpen && (
        <div
          id="mobile-menu"
          className="border-t border-[#e8e2d8] bg-[#fbfaf7] px-6 py-5 md:hidden"
        >
          <ul className="divide-y divide-[#e8e2d8]">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={closeMenu}
                  className="block py-3 text-sm font-medium text-[#51483e]"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-5 flex items-center border-t border-[#e8e2d8] pt-5">
            <AuthLinks
              user={user}
              dashboardHref={dashboardHref}
              avatarUrl={avatarUrl}
              closeMenu={closeMenu}
              mobile
            />
          </div>
        </div>
      )}
    </header>
  );
}
