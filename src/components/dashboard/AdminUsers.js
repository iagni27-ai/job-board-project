"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminUsers({ users, currentUserId }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [pending, setPending] = useState(false);

  async function request(url, method, body) {
    setPending(true); setMessage(""); setError(false);
    try {
      const response = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Permintaan gagal diproses.");
      setMessage(data.message || "Status akun berhasil diperbarui.");
      router.refresh();
      return true;
    } catch (cause) { setMessage(cause.message); setError(true); return false; }
    finally { setPending(false); }
  }

  async function invite(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const ok = await request("/api/admin/users", "POST", {
      name: form.get("name"), email: form.get("email"), role: form.get("role"),
    });
    if (ok) formElement.reset();
  }

  return <section className="border border-[#e8e2d8] bg-white p-5 sm:p-6">
    <div className="mb-4"><h2 className="font-semibold text-[#29251f]">Akun pengguna</h2><p className="mt-1 text-xs text-[#81786c]">Akun baru dikirim lewat undangan email Supabase. Nonaktifkan akun untuk mencabut akses tanpa menghapus riwayatnya.</p></div>
    <form onSubmit={invite} className="grid gap-2 sm:grid-cols-[1fr_1fr_10rem_auto]">
      <label className="sr-only" htmlFor="new-user-name">Nama pengguna</label>
      <input id="new-user-name" name="name" required minLength={2} maxLength={100} placeholder="Nama lengkap" className="border border-[#dcd5ca] px-3 py-2 text-sm outline-none focus:border-[#a65f40]" />
      <label className="sr-only" htmlFor="new-user-email">Email pengguna</label>
      <input id="new-user-email" name="email" required type="email" placeholder="nama@email.com" className="border border-[#dcd5ca] px-3 py-2 text-sm outline-none focus:border-[#a65f40]" />
      <label className="sr-only" htmlFor="new-user-role">Role pengguna</label>
      <select id="new-user-role" name="role" defaultValue="pelamar" className="border border-[#dcd5ca] bg-white px-3 py-2 text-sm">
        <option value="pelamar">Pelamar</option><option value="perusahaan">Perusahaan</option>
      </select>
      <button disabled={pending} className="bg-[#29251f] px-4 py-2 text-xs font-semibold text-white hover:bg-[#a65f40] disabled:opacity-50">Undang akun</button>
    </form>
    {message && <p role={error ? "alert" : "status"} className={`mt-3 text-xs ${error ? "text-red-700" : "text-emerald-700"}`}>{message}</p>}
    {users.length ? <ul className="mt-4 divide-y divide-[#eee9e1]">
      {users.map((user) => <li key={user.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
        <div className="min-w-0"><p className="truncate text-sm font-medium text-[#29251f]">{user.fullName || "Tanpa nama"}</p><p className="truncate text-xs text-[#81786c]">{user.email} · {user.role} · {user.isActive ? "Aktif" : "Dinonaktifkan"}</p></div>
        {user.role !== "admin" && <button type="button" disabled={pending || user.id === currentUserId} onClick={() => request("/api/admin/users", "PATCH", { id: user.id, isActive: !user.isActive })} className="border border-[#d9cabc] px-3 py-2 text-xs font-semibold text-[#9c5b3c] disabled:opacity-50">{user.isActive ? "Nonaktifkan" : "Aktifkan"}</button>}
      </li>)}
    </ul> : <p className="py-5 text-sm text-[#81786c]">Belum ada pengguna.</p>}
    {users.length >= 100 && <p className="mt-3 text-xs text-[#81786c]">Daftar menampilkan 100 akun terbaru.</p>}
  </section>;
}
