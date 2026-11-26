
"use client";

import Link from "next/link";
import { useActionState, useRef } from "react";
import { login } from "@/app/actions/auth";
import FormField from "@/components/auth/FormField";
import PasswordField from "@/components/auth/PasswordField";
import { useFormValidation } from "@/components/auth/useFormValidation";
import { loginSchema } from "@/lib/auth/schemas";

const demoAccounts = [
  {
    role: "Pelamar",
    description: "Untuk mencoba fitur pencari kerja",
    email: "demo.pelamar@jobboard.test",
    password: "KELOMPOK5",
  },
  {
    role: "Perusahaan",
    description: "Untuk mencoba fitur pemberi kerja",
    email: "demo.perusahaan@jobboard.test",
    password: "KELOMPOK5",
  },
  {
    role: "Admin",
    description: "Untuk mencoba fitur administrator",
    email: "demo.admin@jobboard.test",
    password: "KELOMPOK5",
  },
];

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(login, undefined);
  const v = useFormValidation(loginSchema, state?.errors);
  const formRef = useRef(null);

  function useDemoAccount(account) {
    const form = formRef.current;

    if (!form) return;

    const emailInput = form.querySelector("#email");
    const passwordInput = form.querySelector("#password");

    if (!emailInput || !passwordInput) return;

    emailInput.value = account.email;
    passwordInput.value = account.password;

    emailInput.dispatchEvent(
      new Event("input", { bubbles: true })
    );

    passwordInput.dispatchEvent(
      new Event("input", { bubbles: true })
    );
  }

  return (
    <form
      ref={formRef}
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

      {state?.success && (
        <p
          role="status"
          className="border border-green-200 bg-green-50 px-4 py-3 text-sm leading-6 text-green-700"
        >
          {state.message}
        </p>
      )}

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
        autoComplete="current-password"
        placeholder="Masukkan password"
        error={v.errorFor("password")}
      />

      <button
        type="submit"
        disabled={pending}
        className="h-12 w-full bg-[#25211c] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#a65f40] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9a6a4e] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Memproses..." : "Masuk ke akun"}
      </button>

      <p className="pt-2 text-center text-sm text-[#766e63]">
        Belum punya akun?{" "}
        <Link
          href="/register"
          className="font-semibold text-[#a65f40] underline decoration-[#d8b49e] underline-offset-4 hover:text-[#25211c]"
        >
          Daftar sekarang
        </Link>
      </p>

      <div className="border-t border-[#e8e2d8] pt-6">
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-[#25211c]">
            Akun Demo untuk Pengujian
          </h3>
          <p className="mt-1 text-xs leading-5 text-[#8a8175]">
            Gunakan akun berikut untuk mencoba masing-masing role di JobBoard.
          </p>
        </div>

        <div className="space-y-3">
          {demoAccounts.map((account) => (
            <div
              key={account.role}
              className="border border-[#e8e2d8] bg-[#f7f6f3] p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="text-sm font-semibold text-[#25211c]">
                    {account.role}
                  </h4>
                  <p className="mt-1 text-xs text-[#8a8175]">
                    {account.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => useDemoAccount(account)}
                  className="shrink-0 text-xs font-semibold text-[#a65f40] underline underline-offset-4 transition-colors hover:text-[#25211c]"
                >
                  Gunakan akun
                </button>
              </div>

              <div className="mt-3 space-y-2">
                <div>
                  <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[#9a9186]">
                    Email
                  </p>
                  <div className="border border-[#e8e2d8] bg-white px-3 py-2 text-xs text-[#766e63]">
                    {account.email}
                  </div>
                </div>

                <div>
                  <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[#9a9186]">
                    Password
                  </p>
                  <div className="border border-[#e8e2d8] bg-white px-3 py-2 text-xs text-[#766e63]">
                    {account.password}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-3 text-[11px] leading-5 text-[#9a9186]">
          Akun ini disediakan khusus untuk keperluan demonstrasi dan pengujian website.
        </p>
      </div>
    </form>
  );
}
