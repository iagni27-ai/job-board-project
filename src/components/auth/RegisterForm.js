
"use client";

import Link from "next/link";
import { useActionState } from "react";
import { register } from "@/app/actions/auth";
import FormField from "@/components/auth/FormField";
import PasswordField from "@/components/auth/PasswordField";
import { useFormValidation } from "@/components/auth/useFormValidation";
import { registerSchema } from "@/lib/auth/schemas";

export default function RegisterForm() {
  const [state, formAction, pending] = useActionState(register, undefined);
  const v = useFormValidation(registerSchema, state?.errors);
  const roleError = v.errorFor("role");
  const selectedRole = state?.values?.role || "pelamar";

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
        <p
          role="alert"
          className="border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
        >
          {state.message}
        </p>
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

      <fieldset
        aria-describedby={roleError ? "role-error" : undefined}
      >
        <legend className="text-sm font-semibold text-[#383128]">
          Daftar sebagai
        </legend>

        <p className="mt-1 text-xs leading-5 text-[#8a8175]">
          Pilih jenis akun sesuai kebutuhanmu.
        </p>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label
            className={`flex cursor-pointer gap-3 border p-4 transition-colors ${
              selectedRole === "pelamar"
                ? "border-[#a65f40] bg-[#f8f1eb]"
                : "border-[#e8e2d8] hover:border-[#b8aa98]"
            }`}
          >
            <input
              type="radio"
              name="role"
              value="pelamar"
              defaultChecked={selectedRole === "pelamar"}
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
                ? "border-[#a65f40] bg-[#f8f1eb]"
                : "border-[#e8e2d8] hover:border-[#b8aa98]"
            }`}
          >
            <input
              type="radio"
              name="role"
              value="perusahaan"
              defaultChecked={selectedRole === "perusahaan"}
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
            className="mt-2 text-sm text-red-600"
          >
            {roleError}
          </p>
        )}
      </fieldset>

      <button
        type="submit"
        disabled={pending}
        className="h-12 w-full bg-[#25211c] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#a65f40] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9a6a4e] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Memproses..." : "Buat akun"}
      </button>

      <p className="pt-1 text-center text-sm text-[#766e63]">
        Sudah punya akun?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#a65f40] underline decoration-[#d8b49e] underline-offset-4 hover:text-[#25211c]"
        >
          Masuk
        </Link>
      </p>
    </form>
  );
}
