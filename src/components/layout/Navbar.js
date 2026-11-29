
import { getCurrentUser } from "@/lib/auth/dal";
import { dashboardPathFor } from "@/lib/auth/roles";
import NavbarClient from "@/components/layout/NavbarClient";

export default async function Navbar() {
  const user = await getCurrentUser();

  const dashboardHref = user
    ? dashboardPathFor(user.role)
    : null;

  return (
    <NavbarClient
      user={user}
      dashboardHref={dashboardHref}
    />
  );
}
