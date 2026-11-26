
"use client";

import { useRouter } from "next/navigation";
import { buildHref } from "@/lib/jobQuery";

export default function SortSelect({ filters }) {
  const router = useRouter();

  function handleChange(event) {
    router.push(
      buildHref({
        ...filters,
        urut: event.target.value,
        page: 1,
      }),
    );
  }

  return (
    <div className="flex items-center gap-3 text-sm">
      <label htmlFor="urut" className="text-[#766e63]">
        Urutkan:
      </label>
      <select
        id="urut"
        value={filters.urut}
        onChange={handleChange}
        className="border-b border-[#c9bfb1] bg-transparent py-1 text-sm font-medium text-[#25211c] outline-none focus:border-[#9a6a4e]"
      >
        <option value="terbaru">Terbaru</option>
        <option value="judul">Judul (A–Z)</option>
      </select>
    </div>
  );
}
