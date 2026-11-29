import Link from "next/link";

type DashboardPaginationProps = {
  basePath: string;
  // Parameter lain yang harus ikut terbawa (mis. filter status). Nilai kosong diabaikan.
  params?: Record<string, string | undefined>;
  page: number;
  totalPages: number;
};

function hrefFor(basePath: string, params: Record<string, string | undefined>, page: number) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value);
  }
  if (page > 1) search.set("page", String(page));
  const query = search.toString();
  return query ? `${basePath}?${query}` : basePath;
}

export default function DashboardPagination({
  basePath,
  params = {},
  page,
  totalPages,
}: DashboardPaginationProps) {
  if (totalPages <= 1) return null;

  const linkClass =
    "border border-[#dcd5ca] px-3 py-2 text-xs text-[#51483e] transition-colors hover:border-[#25211c] hover:text-[#25211c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25211c]";

  return (
    <nav
      aria-label="Halaman daftar"
      className="flex flex-wrap items-center justify-center gap-2 border-t border-[#eee9e1] px-4 py-4"
    >
      {page > 1 && (
        <Link href={hrefFor(basePath, params, page - 1)} rel="prev" className={linkClass}>
          Sebelumnya
        </Link>
      )}

      <span className="px-2 text-xs text-[#766e63]" aria-current="page">
        Halaman {page} dari {totalPages}
      </span>

      {page < totalPages && (
        <Link href={hrefFor(basePath, params, page + 1)} rel="next" className={linkClass}>
          Berikutnya
        </Link>
      )}
    </nav>
  );
}
