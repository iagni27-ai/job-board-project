"use client";

import { useActionState } from "react";
import { login } from "@/app/actions/auth";
import FormField from "@/components/auth/FormField";
import PasswordField from "@/components/auth/PasswordField";
import { useFormValidation } from "@/components/auth/useFormValidation";
import { loginSchema } from "@/lib/auth/schemas";

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(login, undefined);
  const v = useFormValidation(loginSchema, state?.errors);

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
        className="flex h-12 w-full items-center justify-center bg-[#29251f] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#a65f40] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a65f40] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Sedang masuk..." : "Masuk ke akun"}
      </button>

      <p className="text-center text-xs leading-5 text-[#91877b]">
        Pastikan email dan password yang kamu masukkan sudah benar.
      </p>
    </form>
  );
}