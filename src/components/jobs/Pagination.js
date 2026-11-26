
import Link from "next/link";
import { buildHref } from "@/lib/jobQuery";

export default function Pagination({ filters, page, totalPages }) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  const linkClass =
    "border border-[#dcd5ca] px-3 py-2 text-sm text-[#51483e] transition-colors hover:border-[#25211c] hover:text-[#25211c]";

  return (
    <nav
      aria-label="Halaman hasil"
      className="mt-8 flex flex-wrap items-center justify-center gap-2 border-t border-[#e8e2d8] pt-6"
    >
      {page > 1 && (
        <Link
          href={buildHref({ ...filters, page: page - 1 })}
          rel="prev"
          className={linkClass}
        >
          Sebelumnya
        </Link>
      )}

      {pages.map((number) =>
        number === page ? (
          <span
            key={number}
            aria-current="page"
            className="border border-[#25211c] bg-[#25211c] px-3 py-2 text-sm text-white"
          >
            {number}
          </span>
        ) : (
          <Link
            key={number}
            href={buildHref({ ...filters, page: number })}
            className={linkClass}
          >
            {number}
          </Link>
        ),
      )}

      {page < totalPages && (
        <Link
          href={buildHref({ ...filters, page: page + 1 })}
          rel="next"
          className={linkClass}
        >
          Berikutnya
        </Link>
      )}
    </nav>
  );
}