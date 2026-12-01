
import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { findUserById } from "@/lib/auth/users";
import { dashboardPathFor } from "@/lib/auth/roles";

export const getCurrentUser = cache(async () => {
  const supabase = await createClient();

  const {
    data: { user: authUser },
    error,
  } = await supabase.auth.getUser();

  if (error || !authUser) {
    return null;
  }

  const user = await findUserById(authUser.id);

  return user?.isActive ? user : null;
});

export async function requireUser() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export async function requireRole(...allowedRoles) {
  const user = await requireUser();

  if (!allowedRoles.includes(user.role)) {
    redirect(dashboardPathFor(user.role));
  }

  return user;
}
