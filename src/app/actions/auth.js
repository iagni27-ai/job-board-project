
"use server";

import { redirect } from "next/navigation";
import {
  loginSchema,
  registerSchema,
  toFieldErrors,
} from "@/lib/auth/schemas";
import { createClient } from "@/lib/supabase/server";
import { createUser, findUserById } from "@/lib/auth/users";
import {
  REGISTERABLE_ROLES,
  dashboardPathFor,
} from "@/lib/auth/roles";
import {
  checkRateLimit,
  resetRateLimit,
} from "@/lib/auth/rateLimit";

const text = (formData, key) => {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
};

export async function register(_prevState, formData) {
  const parsed = registerSchema.safeParse({
    name: text(formData, "name"),
    email: text(formData, "email").toLowerCase(),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
    role: text(formData, "role"),
  });

  const values = {
    name: text(formData, "name"),
    email: text(formData, "email").toLowerCase(),
    role: text(formData, "role"),
  };

  if (!parsed.success) {
    return {
      errors: toFieldErrors(parsed.error),
      values,
    };
  }

  const { name, email, password, role } = parsed.data;

  if (!REGISTERABLE_ROLES.includes(role)) {
    return {
      message: "Pilihan role tidak valid.",
      values,
    };
  }

  const supabase = await createClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.NODE_ENV === "development" ? "http://localhost:3000" : "");
  if (!siteUrl) {
    return {
      message: "URL aplikasi belum dikonfigurasi. Hubungi administrator.",
      values,
    };
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: name,
      },
      emailRedirectTo: `${siteUrl.replace(/\/$/, "")}/auth/callback`,
    },
  });

  if (error) {
    return {
      message: error.message,
      values,
    };
  }

  if (!data.user || data.user.identities?.length === 0) {
    return {
      message: "Email sudah terdaftar. Silakan gunakan email lain.",
      values,
    };
  }

  try {
    const user = await createUser({
      id: data.user.id,
      name,
      email,
      role,
    });

    if (!user) {
      return {
        message: "Akun sudah terdaftar. Silakan masuk.",
        values,
      };
    }
  } catch (error) {
    console.error("Gagal menyimpan profil pengguna:", error);

    return {
      message:
        "Akun autentikasi berhasil dibuat, tetapi profil belum tersimpan. Hubungi administrator.",
      values,
    };
  }

  if (data.session) {
    redirect(dashboardPathFor(role));
  }

  return {
    success: true,
    message:
      "Pendaftaran berhasil. Silakan periksa email untuk verifikasi sebelum masuk.",
    values,
  };
}

export async function login(_prevState, formData) {
  const requestedNext = text(formData, "next");
  const nextPath = requestedNext.startsWith("/") && !requestedNext.startsWith("//") ? requestedNext : "";
  const parsed = loginSchema.safeParse({
    email: text(formData, "email").toLowerCase(),
    password: formData.get("password"),
  });

  const values = {
    email: text(formData, "email").toLowerCase(),
  };

  if (!parsed.success) {
    return {
      errors: toFieldErrors(parsed.error),
      values,
    };
  }

  const { email, password } = parsed.data;

  const limit = checkRateLimit(`login:${email}`);

  if (!limit.allowed) {
    return {
      message: `Terlalu banyak percobaan. Coba lagi dalam ${limit.retryAfterMinutes} menit.`,
      values,
    };
  }

  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    return {
      message: "Email atau password salah.",
      values,
    };
  }

  const user = await findUserById(data.user.id);

  if (!user || !user.isActive) {
    await supabase.auth.signOut();

    return {
      message: user
        ? "Akun ini sedang dinonaktifkan. Hubungi administrator."
        : "Profil pengguna tidak ditemukan. Silakan hubungi administrator.",
      values,
    };
  }

  resetRateLimit(`login:${email}`);

  redirect(nextPath || dashboardPathFor(user.role));
}

export async function logout() {
  const supabase = await createClient();

  await supabase.auth.signOut();

  redirect("/login");
}
