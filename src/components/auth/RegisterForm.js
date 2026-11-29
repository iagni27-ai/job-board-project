"use client";

import { useActionState, useState } from "react";
import { register } from "@/app/actions/auth";
import FormField from "@/components/auth/FormField";
import PasswordField from "@/components/auth/PasswordField";
import { useFormValidation } from "@/components/auth/useFormValidation";
import { registerSchema } from "@/lib/auth/schemas";

export default function RegisterForm() {
  const [state, formAction, pending] = useActionState(register, undefined);

  const [selectedRole, setSelectedRole] = useState(
    state?.values?.role || "pelamar"
  );

  const v = useFormValidation(registerSchema, state?.errors);
  const roleError = v.errorFor("role");

  return (
    <form
      action={formAction}
      onSubmit={v.onSubmit}
      onBlur={v.onBlur}
      onInput={v.onInput}
      noValidate
      aria-busy={pending}
      className="space-y-5"
    >
      {state?.message && (
        <div
          role={state.success ? "status" : "alert"}
          className={`border px-4 py-3 text-sm leading-6 ${
            state.success
              ? "border-green-200 bg-green-50 text-green-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {state.message}
        </div>
      )}

      <FormField
        id="name"
        label="Nama lengkap"
        autoComplete="name"
        placeholder="Masukkan nama lengkap"
        defaultValue={state?.values?.name ?? ""}
        error={v.errorFor("name")}
      />

      <FormField
        id="email"
        label="Alamat email"
        type="email"
        autoComplete="email"
        inputMode="email"
        placeholder="nama@email.com"
        defaultValue={state?.values?.email ?? ""}
        error={v.errorFor("email")}
      />

      <PasswordField
        id="password"
        label="Password"
        autoComplete="new-password"
        placeholder="Minimal 8 karakter"
        hint="Minimal 8 karakter, mengandung huruf dan angka."
        error={v.errorFor("password")}
      />

      <PasswordField
        id="confirmPassword"
        label="Konfirmasi password"
        autoComplete="new-password"
        placeholder="Masukkan ulang password"
        error={v.errorFor("confirmPassword")}
      />

      <fieldset aria-describedby={roleError ? "role-error" : undefined}>
        <legend className="text-sm font-semibold text-[#383128]">
          Pilih jenis akun
        </legend>

        <p className="mt-1 text-xs leading-5 text-[#8a8175]">
          Kamu bisa mendaftar sebagai pelamar atau perusahaan.
        </p>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label
            className={`flex cursor-pointer gap-3 border p-4 transition-colors ${
              selectedRole === "pelamar"
                ? "border-[#a65f40] bg-[#fbf4ef]"
                : "border-[#e8e2d8] hover:border-[#b8aa98]"
            }`}
          >
            <input
              type="radio"
              name="role"
              value="pelamar"
              checked={selectedRole === "pelamar"}
              onChange={() => setSelectedRole("pelamar")}
              className="mt-1 h-4 w-4 shrink-0 accent-[#a65f40]"
            />

            <span>
              <span className="block text-sm font-semibold text-[#25211c]">
                Pelamar
              </span>

              <span className="mt-1 block text-xs leading-5 text-[#766e63]">
                Mencari pekerjaan dan mengirim lamaran.
              </span>
            </span>
          </label>

          <label
            className={`flex cursor-pointer gap-3 border p-4 transition-colors ${
              selectedRole === "perusahaan"
                ? "border-[#a65f40] bg-[#fbf4ef]"
                : "border-[#e8e2d8] hover:border-[#b8aa98]"
            }`}
          >
            <input
              type="radio"
              name="role"
              value="perusahaan"
              checked={selectedRole === "perusahaan"}
              onChange={() => setSelectedRole("perusahaan")}
              className="mt-1 h-4 w-4 shrink-0 accent-[#a65f40]"
            />

            <span>
              <span className="block text-sm font-semibold text-[#25211c]">
                Perusahaan
              </span>

              <span className="mt-1 block text-xs leading-5 text-[#766e63]">
                Memasang lowongan dan mencari kandidat.
              </span>
            </span>
          </label>
        </div>

        {roleError && (
          <p
            id="role-error"
            role="alert"
            className="mt-2 text-xs text-red-600"
          >
            {roleError}
          </p>
        )}
      </fieldset>

      <button
        type="submit"
        disabled={pending}
        className="flex h-12 w-full items-center justify-center bg-[#29251f] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#a65f40] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a65f40] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Membuat akun..." : "Buat akun"}
      </button>
    </form>
  );
}