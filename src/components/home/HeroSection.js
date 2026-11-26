
import Link from "next/link";

const quickSearches = [
  "Frontend Developer",
  "UI/UX Designer",
  "Product Manager",
  "Remote",
];

export default function HeroSection() {
  return (
    <section className="overflow-hidden border-b border-[#e8e2d8] bg-[#fbfaf7]">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-[1.35fr_0.65fr] lg:gap-16">
          <div>
            <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9a6a4e]">
              <span className="h-px w-8 bg-[#9a6a4e]" />
              Temukan Peluang Karier
            </p>

            <h1 className="mt-6 max-w-3xl text-[40px] font-semibold leading-[1.12] tracking-[-0.045em] text-[#25211c] sm:text-5xl lg:text-[64px]">
              Temukan pekerjaan.
              <span className="block text-[#a65f40]">
                Bangun masa depan.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-sm leading-7 text-[#766e63] sm:text-base">
              Jelajahi peluang kerja dari berbagai bidang dan temukan
              pekerjaan yang sesuai dengan keahlian serta tujuan kariermu.
            </p>

            <form
              action="/lowongan"
              method="get"
              role="search"
              className="mt-9 max-w-3xl border border-[#dcd5ca] bg-white p-2 shadow-[0_8px_30px_rgba(37,33,28,0.04)]"
            >
              <div className="grid gap-2 sm:grid-cols-[1.3fr_1fr_auto]">
                <div className="min-w-0">
                  <label htmlFor="search-q" className="sr-only">
                    Posisi atau kata kunci
                  </label>
                  <input
                    id="search-q"
                    name="q"
                    type="search"
                    placeholder="Posisi, perusahaan, atau keahlian"
                    className="h-12 w-full border-0 bg-transparent px-3 text-sm text-[#25211c] placeholder:text-[#958c80] focus:outline-none focus:ring-1 focus:ring-inset focus:ring-[#9a6a4e]"
                  />
                </div>

                <div className="min-w-0 border-t border-[#e8e2d8] sm:border-t-0 sm:border-l">
                  <label htmlFor="search-lokasi" className="sr-only">
                    Lokasi pekerjaan
                  </label>
                  <input
                    id="search-lokasi"
                    name="lokasi"
                    type="text"
                    placeholder="Kota atau lokasi"
                    className="h-12 w-full border-0 bg-transparent px-3 text-sm text-[#25211c] placeholder:text-[#958c80] focus:outline-none focus:ring-1 focus:ring-inset focus:ring-[#9a6a4e]"
                  />
                </div>

                <button
                  type="submit"
                  className="h-12 bg-[#25211c] px-6 text-sm font-medium text-white transition-colors hover:bg-[#a65f40] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9a6a4e]"
                >
                  Cari Lowongan
                </button>
              </div>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3 text-xs">
              <span className="font-semibold text-[#766e63]">
                Pencarian populer
              </span>

              {quickSearches.map((keyword) => (
                <Link
                  key={keyword}
                  href={`/lowongan?q=${encodeURIComponent(keyword)}`}
                  className="text-[#51483e] underline decoration-[#c9bfb1] underline-offset-4 transition-colors hover:text-[#b65b35] hover:decoration-[#b65b35]"
                >
                  {keyword}
                </Link>
              ))}
            </div>
          </div>

          <div className="hidden lg:block">
            <div className="relative border border-[#e2d9cc] bg-[#f2eee6] p-8">
              <div className="flex items-center justify-between border-b border-[#dcd3c6] pb-5">
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8a8175]">
                  Your next chapter
                </span>
                <span className="text-xs text-[#9a6a4e]">01 / 01</span>
              </div>

              <div className="py-12">
                <p className="text-sm text-[#766e63]">
                  Karier bukan hanya tentang pekerjaan.
                </p>
                <p className="mt-4 text-4xl font-semibold leading-tight tracking-[-0.04em] text-[#25211c]">
                  Ini tentang
                  <span className="block text-[#a65f40]">
                    kesempatan baru.
                  </span>
                </p>
              </div>

              <div className="flex items-end justify-between border-t border-[#dcd3c6] pt-5">
                <p className="max-w-[180px] text-xs leading-5 text-[#766e63]">
                  Mulai langkah berikutnya bersama peluang yang tepat.
                </p>
                <span className="text-3xl font-light text-[#a65f40]">
                  →
                </span>
              </div>

              <div className="absolute -right-3 -top-3 h-12 w-12 border border-[#c9b9a6] bg-[#fbfaf7]" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
