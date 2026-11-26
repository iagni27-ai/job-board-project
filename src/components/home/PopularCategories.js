
import Link from "next/link";
import { getPopularCategories } from "@/lib/home";

export default async function PopularCategories() {
  const categories = await getPopularCategories();

  return (
    <section className="border-b border-[#e8e2d8] bg-white py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9a6a4e]">
              Jelajahi berdasarkan bidang
            </p>

            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#25211c] sm:text-3xl">
              Temukan bidang pekerjaan
            </h2>

            <p className="mt-2 max-w-lg text-sm leading-6 text-[#766e63]">
              Pilih bidang yang sesuai dengan minat, pengalaman, dan
              keahlianmu.
            </p>
          </div>

          <Link
            href="/lowongan"
            className="w-fit border-b border-[#b8aa98] pb-1 text-xs font-semibold text-[#51483e] transition-colors hover:border-[#b65b35] hover:text-[#b65b35]"
          >
            Jelajahi semua lowongan →
          </Link>
        </div>

        {categories.length > 0 ? (
          <ul className="mt-9 grid grid-cols-1 gap-x-12 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category, index) => (
              <li
                key={category.slug}
                className="border-t border-[#e8e2d8]"
              >
                <Link
                  href={`/lowongan?kategori=${encodeURIComponent(category.slug)}`}
                  className="group flex min-h-[82px] items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    <span className="text-xs tabular-nums text-[#b3a899]">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <span className="text-sm font-semibold text-[#383128] transition-colors group-hover:text-[#b65b35]">
                      {category.name}
                    </span>
                  </div>

                  <span className="shrink-0 text-xs tabular-nums text-[#8a8175]">
                    {category.jobCount} lowongan
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-8 border-t border-[#e8e2d8] py-7 text-sm text-[#766e63]">
            Belum ada kategori pekerjaan dengan lowongan aktif.
          </p>
        )}
      </div>
    </section>
  );
}
