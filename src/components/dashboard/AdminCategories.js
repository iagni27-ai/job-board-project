"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminCategories({ categories }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [pending, setPending] = useState(false);

  async function send(url, method, body) {
    setPending(true); setMessage(""); setError(false);
    try {
      const response = await fetch(url, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Perubahan gagal disimpan.");
      setMessage(result.message || "Kategori berhasil diperbarui.");
      router.refresh();
      return true;
    } catch (cause) { setMessage(cause.message); setError(true); return false; }
    finally { setPending(false); }
  }

  async function create(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const ok = await send("/api/admin/categories", "POST", { name: form.get("name") });
    if (ok) formElement.reset();
  }

  return <section className="border border-[#e8e2d8] bg-white p-5 sm:p-6">
    <div className="mb-4"><h2 className="font-semibold text-[#29251f]">Kategori pekerjaan</h2><p className="mt-1 text-xs text-[#81786c]">Kategori yang dipakai lowongan tidak bisa dihapus sebelum lowongannya dipindahkan.</p></div>
    <form onSubmit={create} className="mb-4 flex flex-wrap gap-2">
      <label htmlFor="new-category" className="sr-only">Nama kategori baru</label>
      <input id="new-category" name="name" required minLength={2} maxLength={80} placeholder="Contoh: Teknologi" className="min-w-0 flex-1 border border-[#dcd5ca] px-3 py-2 text-sm outline-none focus:border-[#a65f40]" />
      <button disabled={pending} className="bg-[#29251f] px-4 py-2 text-xs font-semibold text-white hover:bg-[#a65f40] disabled:opacity-50">Tambah kategori</button>
    </form>
    {message && <p role={error ? "alert" : "status"} className={`mb-3 text-xs ${error ? "text-red-700" : "text-emerald-700"}`}>{message}</p>}
    {categories.length ? <ul className="divide-y divide-[#eee9e1]">
      {categories.map((category) => <li key={category.id} className="flex flex-wrap items-center gap-2 py-3">
        <form onSubmit={(event) => { event.preventDefault(); const form = new FormData(event.currentTarget); send("/api/admin/categories", "PATCH", { id: category.id, name: form.get("name") }); }} className="flex min-w-0 flex-1 gap-2">
          <label className="sr-only" htmlFor={`category-${category.id}`}>Nama kategori {category.name}</label>
          <input id={`category-${category.id}`} name="name" required minLength={2} maxLength={80} defaultValue={category.name} className="min-w-0 flex-1 border border-[#e8e2d8] px-3 py-2 text-sm outline-none focus:border-[#a65f40]" />
          <button disabled={pending} className="border border-[#d9cabc] px-3 py-2 text-xs font-semibold text-[#9c5b3c] disabled:opacity-50">Simpan</button>
        </form>
        <span className="w-24 text-right text-xs text-[#81786c]">{category._count.jobs} lowongan</span>
        <button type="button" disabled={pending} onClick={() => send(`/api/admin/categories?id=${encodeURIComponent(category.id)}`, "DELETE")} className="border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 disabled:opacity-50">Hapus</button>
      </li>)}
    </ul> : <p className="py-4 text-sm text-[#81786c]">Belum ada kategori.</p>}
  </section>;
}
