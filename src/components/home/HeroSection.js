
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

          <div className="mx-auto block w-full max-w-[460px] lg:max-w-none">
            <div className="relative border border-[#e2d9cc] bg-[#f2eee6] p-8">
              <div className="flex items-center justify-between border-b border-[#dcd3c6] pb-5">
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8a8175]">
                  Your next chapter
                </span>
                <span className="text-xs text-[#9a6a4e]">01 / 01</span>
              </div>

              <div className="relative my-5 overflow-hidden rounded-lg bg-[#e9e2d6]">
                <svg viewBox="0 0 460 250" role="img" aria-label="Ilustrasi seseorang menemukan peluang karier baru" className="h-auto w-full">
                  <rect width="460" height="250" fill="#E9E2D6" />
                  <circle cx="365" cy="65" r="36" fill="#D9A77E" />
                  <path d="M24 204h412M45 204V117h70v87m15 0V88h83v116m13 0v-68h64v68m14 0v-99h87v99" fill="#D8CFBF" stroke="#BBAF9D" strokeWidth="2" />
                  <path d="M58 137h14m19 0h14M142 108h17m18 0h17m-52 27h17m18 0h17M317 128h18m18 0h18m-53 25h18m18 0h18" stroke="#F7F3EC" strokeWidth="6" strokeLinecap="round" />
                  <path d="M0 202c55-20 105-15 153 0s104 17 154 0 102-16 153 1v47H0z" fill="#B7C3AE" />
                  <path d="M180 207c0-32 15-53 37-53s37 21 37 53v24h-74z" fill="#A65F40" />
                  <circle cx="217" cy="136" r="22" fill="#C88D69" />
                  <path d="M196 134c2-20 14-31 29-29 14 1 22 13 20 27-12-2-24-9-30-17-4 9-11 16-19 19" fill="#332D27" />
                  <path d="M188 229h60l15 15h-90z" fill="#29251F" />
                  <rect x="265" y="172" width="72" height="47" rx="5" fill="#FBFAF7" stroke="#D8CDBD" />
                  <path d="M278 186h44m-44 10h31m-31 10h37" stroke="#A65F40" strokeWidth="3" strokeLinecap="round" />
                  <path d="m105 55 6 12 13 2-9 9 2 13-12-6-11 6 2-13-10-9 14-2z" fill="#B65B35" />
                </svg>
                <div className="absolute bottom-3 left-3 rounded-lg border border-[#e8e2d8] bg-white/95 p-2.5 shadow-lg sm:bottom-4 sm:left-4">
                  <p className="text-[9px] font-semibold uppercase tracking-[.14em] text-[#8a8175]">Peluang untukmu</p>
                  <p className="mt-1 text-xs font-semibold text-[#29251f]">Frontend Developer</p>
                </div>
              </div>

              <div className="py-6 sm:py-8">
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
