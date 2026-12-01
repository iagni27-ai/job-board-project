
"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { jobSearchSchema } from "@/lib/validation/jobSearch";
import { buildHref } from "@/lib/jobQuery";

const SALARY_OPTIONS = [
  { value: "0", label: "Semua nominal" },
  { value: "2000000", label: "Rp2.000.000" },
  { value: "3000000", label: "Rp3.000.000" },
  { value: "5000000", label: "Rp5.000.000" },
  { value: "7000000", label: "Rp7.000.000" },
  { value: "10000000", label: "Rp10.000.000" },
  { value: "15000000", label: "Rp15.000.000" },
  { value: "20000000", label: "Rp20.000.000" },
];

function CheckboxGroup({ legend, name, options, selected, onToggle }) {
  return (
    <fieldset>
      <legend className="text-xs font-semibold uppercase tracking-[0.12em] text-[#51483e]">
        {legend}
      </legend>

      <div className="mt-4 space-y-3">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex cursor-pointer items-start gap-3 text-sm text-[#655d52]"
          >
            <input
              type="checkbox"
              checked={selected.includes(option.value)}
              onChange={() => onToggle(name, option.value)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-[#9a6a4e]"
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function SalarySelect({ label, name, value, onChange }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-[#655d52]">{label}</span>
      <select
        name={name}
        value={value ?? ""}
        onChange={onChange}
        className="mt-2 w-full border border-[#dcd5ca] bg-white px-3 py-2.5 text-sm text-[#25211c] outline-none focus:border-[#9a6a4e]"
      >
        <option value="">Tidak dibatasi</option>
        {SALARY_OPTIONS.filter((option) => option.value !== "0").map(
          (option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ),
        )}
      </select>
    </label>
  );
}

export default function JobSearch({
  categories,
  locations,
  types,
  initial,
  children,
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [values, setValues] = useState(initial);
  const [error, setError] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    const query = values.q.trim();
    if (query.length < 2) {
      setSuggestions([]);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/jobs/suggestions?q=${encodeURIComponent(query)}`, { signal: controller.signal });
        if (response.ok) setSuggestions((await response.json()).suggestions ?? []);
      } catch (error) {
        if (error.name !== "AbortError") setSuggestions([]);
      }
    }, 180);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [values.q]);

  const initialKey = JSON.stringify(initial);
  const [syncedKey, setSyncedKey] = useState(initialKey);

  if (syncedKey !== initialKey) {
    setSyncedKey(initialKey);
    setValues(initial);
  }

  useEffect(() => {
    if (!sheetOpen) return;

    function handleKey(event) {
      if (event.key === "Escape") setSheetOpen(false);
    }

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [sheetOpen]);

  function apply(next) {
    const result = jobSearchSchema.safeParse({
      ...next,
      urut: initial.urut,
      page: 1,
    });

    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }

    setError("");
    startTransition(() => router.push(buildHref(result.data)));
    setSheetOpen(false);
  }

  function handleText(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    apply(values);
  }

  function handleToggle(name, value) {
    const current = values[name] ?? [];
    const nextList = current.includes(value)
      ? current.filter((item) => item !== value)
      : [...current, value];

    const next = { ...values, [name]: nextList };
    setValues(next);
    apply(next);
  }

  function handleSalaryChange(event) {
    const { name, value } = event.target;
    const next = {
      ...values,
      [name]: value === "" ? undefined : Number(value),
    };

    setValues(next);
    setError("");
  }

  function handleReset() {
    const next = {
      ...values,
      q: "",
      lokasi: "",
      kategori: [],
      tipe: [],
      gajiMin: undefined,
      gajiMax: undefined,
      page: 1,
    };

    setValues(next);
    setError("");
    setSheetOpen(false);
    startTransition(() => router.push("/lowongan"));
  }

  const activeCount =
    values.kategori.length +
    values.tipe.length +
    (values.gajiMin !== undefined ? 1 : 0) +
    (values.gajiMax !== undefined ? 1 : 0) +
    (values.lokasi ? 1 : 0);

  const filters = (
    <div className="space-y-7">
      <CheckboxGroup
        legend="Kategori pekerjaan"
        name="kategori"
        options={categories.map((item) => ({
          value: item.slug,
          label: item.name,
        }))}
        selected={values.kategori}
        onToggle={handleToggle}
      />

      <div className="border-t border-[#e8e2d8]" />

      <CheckboxGroup
        legend="Tipe pekerjaan"
        name="tipe"
        options={types.map((item) => ({
          value: item,
          label: item,
        }))}
        selected={values.tipe}
        onToggle={handleToggle}
      />

      <div className="border-t border-[#e8e2d8]" />

      <fieldset>
        <legend className="text-xs font-semibold uppercase tracking-[0.12em] text-[#51483e]">
          Rentang gaji per bulan
        </legend>

        <div className="mt-4 space-y-4">
          <SalarySelect
            label="Gaji minimum"
            name="gajiMin"
            value={values.gajiMin}
            onChange={handleSalaryChange}
          />

          <SalarySelect
            label="Gaji maksimum"
            name="gajiMax"
            value={values.gajiMax}
            onChange={handleSalaryChange}
          />
        </div>
      </fieldset>

      <button
        type="button"
        onClick={() => apply(values)}
        disabled={isPending}
        className="w-full bg-[#25211c] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#51483e] disabled:opacity-60"
      >
        Terapkan filter
      </button>

      <button
        type="button"
        onClick={handleReset}
        disabled={isPending}
        className="border-b border-[#b65b35] pb-1 text-xs font-medium text-[#9a5638] hover:text-[#25211c]"
      >
        Hapus semua filter
      </button>
    </div>
  );

  return (
    <div>
      <form
        onSubmit={handleSubmit}
        noValidate
        role="search"
        aria-label="Cari lowongan"
        className="grid gap-2 border border-[#dcd5ca] bg-white p-2 sm:grid-cols-[1fr_15rem_auto]"
      >
        <div className="relative">
          <label htmlFor="q" className="sr-only">
            Posisi, perusahaan, atau keahlian
          </label>
          <input
            id="q"
            name="q"
            type="search"
            value={values.q}
            onChange={(event) => { handleText(event); setShowSuggestions(true); }}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => window.setTimeout(() => setShowSuggestions(false), 120)}
            placeholder="Posisi, perusahaan, atau keahlian"
            className="h-11 w-full border-0 bg-transparent px-3 text-sm text-[#25211c] outline-none placeholder:text-[#958c80]"
          />
          {showSuggestions && suggestions.length > 0 && (
            <ul role="listbox" aria-label="Saran lowongan" className="absolute inset-x-0 top-full z-30 border border-[#e8e2d8] bg-white shadow-lg">
              {suggestions.map((item) => (
                <li key={item.id} role="option" aria-selected="false">
                  <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => { setValues((prev) => ({ ...prev, q: item.title })); setShowSuggestions(false); apply({ ...values, q: item.title }); }} className="block w-full px-4 py-3 text-left hover:bg-[#faf8f4]">
                    <span className="block text-sm font-medium text-[#25211c]">{item.title}</span>
                    <span className="mt-0.5 block text-xs text-[#766e63]">{item.company}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="border-t border-[#e8e2d8] sm:border-t-0 sm:border-l">
          <label htmlFor="lokasi" className="sr-only">
            Lokasi
          </label>
          <select
            id="lokasi"
            name="lokasi"
            value={values.lokasi}
            onChange={handleText}
            className="h-11 w-full border-0 bg-transparent px-3 text-sm text-[#51483e] outline-none"
          >
            <option value="">Semua lokasi</option>
            {locations.map((location) => (
              <option key={location} value={location}>
                {location}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="h-11 bg-[#25211c] px-6 text-sm font-medium text-white transition-colors hover:bg-[#51483e] disabled:opacity-60"
        >
          {isPending ? "Mencari..." : "Cari lowongan"}
        </button>
      </form>

      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mt-5 flex items-center justify-between border-b border-[#e8e2d8] pb-3 lg:hidden">
        <span className="text-sm text-[#766e63]">
          {activeCount ? `${activeCount} filter aktif` : "Saring lowongan"}
        </span>
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="text-sm font-medium text-[#9a5638] underline underline-offset-4"
          aria-expanded={sheetOpen}
        >
          Filter
        </button>
      </div>

      {sheetOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 lg:hidden">
          <button
            type="button"
            aria-label="Tutup filter"
            onClick={() => setSheetOpen(false)}
            className="absolute inset-0 h-full w-full"
          />
          <div className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto bg-[#fbfaf7] p-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#25211c]">
                Filter lowongan
              </h2>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                className="text-sm text-[#766e63]"
              >
                Tutup
              </button>
            </div>
            {filters}
          </div>
        </div>
      )}

      <div className="mt-8 grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside
          aria-label="Filter lowongan"
          className="hidden border-r border-[#e8e2d8] pr-7 lg:block"
        >
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#25211c]">
              Filter
            </h2>
            <span className="text-xs text-[#8a8175]">
              {activeCount || ""}
            </span>
          </div>
          {filters}
        </aside>

        <div
          aria-busy={isPending}
          className={`min-w-0 transition-opacity ${
            isPending ? "opacity-60" : ""
          }`}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
