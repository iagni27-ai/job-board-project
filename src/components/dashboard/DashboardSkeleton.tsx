// State loading dashboard: kerangka kartu ringkasan + daftar. Dipakai oleh
// loading.tsx di tiap route dashboard.
export default function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-live="polite"
      className="mx-auto w-full max-w-6xl animate-pulse px-4 py-8 sm:px-6"
    >
      <span className="sr-only">Memuat dashboard...</span>

      <div className="h-7 w-56 bg-[#ece6dc]" />

      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="border border-[#e8e2d8] bg-white p-5">
            <div className="h-3 w-24 bg-[#ece6dc]" />
            <div className="mt-4 h-8 w-12 bg-[#ece6dc]" />
            <div className="mt-3 h-3 w-32 bg-[#f2eee6]" />
          </div>
        ))}
      </div>

      <div className="mt-6 divide-y divide-[#f0ece5] border border-[#e8e2d8] bg-white">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="flex items-center justify-between gap-4 px-5 py-5">
            <div className="space-y-2">
              <div className="h-4 w-48 bg-[#ece6dc]" />
              <div className="h-3 w-32 bg-[#f2eee6]" />
            </div>
            <div className="h-6 w-20 rounded-full bg-[#ece6dc]" />
          </div>
        ))}
      </div>
    </div>
  );
}
