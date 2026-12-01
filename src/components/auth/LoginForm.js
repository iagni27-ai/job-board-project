"use client";

import { useActionState, useState } from "react";
import { login } from "@/app/actions/auth";
import FormField from "@/components/auth/FormField";
import PasswordField from "@/components/auth/PasswordField";
import { useFormValidation } from "@/components/auth/useFormValidation";
import { loginSchema } from "@/lib/auth/schemas";

const DEMO_ACCOUNTS = [
  {
    role: "Pelamar",
    email: "demo.pelamar@jobboard.test",
    password: "KELOMPOK5",
  },
  {
    role: "Perusahaan",
    email: "demo.perusahaan@jobboard.test",
    password: "KELOMPOK5",
  },
  {
    role: "Admin",
    email: "demo.admin@jobboard.test",
    password: "KELOMPOK5",
  },
];

export default function LoginForm({ next = "" }) {
  const [state, formAction, pending] = useActionState(login, undefined);
  const v = useFormValidation(loginSchema, state?.errors);
  const [email, setEmail] = useState(state?.values?.email ?? "");
  const [password, setPassword] = useState("");
  const [showDemo, setShowDemo] = useState(true);

  function fillDemo(account) {
    setEmail(account.email);
    setPassword(account.password);
  }

  return (
    <div className="space-y-6">
      <form
        action={formAction}
        onSubmit={v.onSubmit}
        onBlur={v.onBlur}
        onInput={v.onInput}
        noValidate
        aria-busy={pending}
        className="space-y-5"
      >
        <input type="hidden" name="next" value={next} />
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
          id="email"
          label="Alamat email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="nama@email.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={v.errorFor("email")}
        />

        <PasswordField
          id="password"
          label="Password"
          autoComplete="current-password"
          placeholder="Masukkan password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={v.errorFor("password")}
        />

        <button
          type="submit"
          disabled={pending}
          className="flex h-12 w-full items-center justify-center bg-[#29251f] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#a65f40] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a65f40] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Sedang masuk..." : "Masuk ke akun"}
        </button>

        <p className="text-center text-xs leading-5 text-[#91877b]">
          Pastikan email dan password yang kamu masukkan sudah benar.
        </p>
      </form>

      <aside
        aria-label="Contekan akun uji"
        className="border border-[#e8e2d8] bg-[#faf8f4] p-4"
      >
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9c5b3c]">
            Akun Demo
          </p>
          <button
            type="button"
            onClick={() => setShowDemo((prev) => !prev)}
            className="text-xs font-medium text-[#766e63] hover:text-[#25211c]"
          >
            {showDemo ? "Sembunyikan" : "Tampilkan"}
          </button>
        </div>

        {showDemo && (
          <>
            <p className="mt-1.5 text-[11px] leading-5 text-[#766e63]">
              Klik &ldquo;Isi Form&rdquo; untuk mengisi email dan password uji
              secara otomatis sesuai role.
            </p>

            <ul className="mt-3 divide-y divide-[#e8e2d8] border border-[#e8e2d8] bg-white">
              {DEMO_ACCOUNTS.map((account) => (
                <li
                  key={account.role}
                  className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-semibold text-[#25211c]">
                      {account.role}
                    </span>
                    <p className="truncate text-[11px] text-[#655d52]">
                      {account.email} ·{" "}
                      <span className="font-mono">{account.password}</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => fillDemo(account)}
                    className="shrink-0 border border-[#d9cabc] bg-[#fbf4ef] px-2.5 py-1 text-[11px] font-semibold text-[#9c5b3c] transition-colors hover:bg-[#f4e9df]"
                  >
                    Isi Form
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </aside>
    </div>
  );
}
