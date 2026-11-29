const STYLES: Record<string, string> = {
  dikirim: "bg-amber-50 text-amber-800 border-amber-200",
  diterima: "bg-emerald-50 text-emerald-800 border-emerald-200",
  ditolak: "bg-rose-50 text-rose-800 border-rose-200",
};

const LABELS: Record<string, string> = {
  dikirim: "Dikirim",
  diterima: "Diterima",
  ditolak: "Ditolak",
};

type StatusBadgeProps = { status: string };

// Teks selalu tampil (tidak hanya warna) supaya status bisa dibaca semua pengguna.
export default function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${
        STYLES[status] ?? "bg-slate-50 text-slate-700 border-slate-200"
      }`}
    >
      {LABELS[status] ?? status}
    </span>
  );
}
