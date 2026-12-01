
import { getCurrentUser } from "@/lib/auth/dal";
import { dashboardPathFor } from "@/lib/auth/roles";
import NavbarClient from "@/components/layout/NavbarClient";
import { prisma } from "@/lib/prisma";

export default async function Navbar() {
  const user = await getCurrentUser();

  const dashboardHref = user
    ? dashboardPathFor(user.role)
    : null;
  const applicantProfile = user?.role === "pelamar"
    ? await prisma.applicantProfile.findUnique({ where: { userId: user.id }, select: { avatarKey: true } })
    : null;

  return (
    <NavbarClient
      user={user}
      dashboardHref={dashboardHref}
      avatarUrl={applicantProfile?.avatarKey ? "/api/profile/applicant/avatar" : null}
    />
  );
}
