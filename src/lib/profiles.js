import "server-only";
import { prisma } from "@/lib/prisma";
import { ensureCompanyForUser } from "@/lib/companyJobs";

export async function ensureApplicantProfileForUser(user) {
  const existing = await prisma.applicantProfile.findUnique({
    where: { userId: user.id },
  });

  if (existing) return existing;

  try {
    return await prisma.applicantProfile.create({
      data: { userId: user.id },
    });
  } catch (error) {
    if (error.code === "P2002") {
      return prisma.applicantProfile.findUnique({
        where: { userId: user.id },
      });
    }
    throw error;
  }
}

export async function getApplicantProfile(user) {
  const [dbUser, profile] = await Promise.all([
    prisma.user.findUnique({
      where: { id: user.id },
      select: { id: true, email: true, fullName: true, role: true },
    }),
    ensureApplicantProfileForUser(user),
  ]);

  if (!dbUser) return null;

  return {
    id: dbUser.id,
    email: dbUser.email,
    fullName: dbUser.fullName ?? "",
    role: dbUser.role,
    phone: profile?.phone ?? "",
    education: profile?.education ?? "",
    location: profile?.location ?? "",
    cvKey: profile?.cvKey ?? null,
    avatarKey: profile?.avatarKey ?? null,
    avatarUrl: profile?.avatarKey ? "/api/profile/applicant/avatar" : null,
  };
}

export async function updateApplicantProfile(user, data) {
  if (user.role !== "pelamar") {
    return {
      error: "Hanya akun pelamar yang dapat mengubah profil pelamar.",
      status: 403,
    };
  }

  const [updatedUser, updatedProfile] = await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: { fullName: data.fullName },
      select: { id: true, email: true, fullName: true, role: true },
    }),
    prisma.applicantProfile.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        phone: data.phone ?? null,
        education: data.education ?? null,
        location: data.location ?? null,
      },
      update: {
        phone: data.phone ?? null,
        education: data.education ?? null,
        location: data.location ?? null,
      },
    }),
  ]);

  return {
    profile: {
      id: updatedUser.id,
      email: updatedUser.email,
      fullName: updatedUser.fullName ?? "",
      role: updatedUser.role,
      phone: updatedProfile.phone ?? "",
      education: updatedProfile.education ?? "",
      location: updatedProfile.location ?? "",
      cvKey: updatedProfile.cvKey ?? null,
    },
  };
}

export async function getCompanyProfile(user) {
  const company = await ensureCompanyForUser(user);

  return {
    id: company.id,
    name: company.name,
    description: company.description ?? "",
    location: company.location ?? "",
    website: company.website ?? "",
    isVerified: company.isVerified,
  };
}

export async function updateCompanyProfile(user, data) {
  if (user.role !== "perusahaan") {
    return {
      error: "Hanya akun perusahaan yang dapat mengubah profil perusahaan.",
      status: 403,
    };
  }

  const company = await ensureCompanyForUser(user);

  // Hanya field profil yang boleh diubah; isVerified dan userId tidak boleh disentuh pemilik.
  const updated = await prisma.company.update({
    where: { id: company.id },
    data: {
      name: data.name,
      description: data.description ?? null,
      location: data.location ?? null,
      website: data.website ?? null,
    },
  });

  return {
    company: {
      id: updated.id,
      name: updated.name,
      description: updated.description ?? "",
      location: updated.location ?? "",
      website: updated.website ?? "",
      isVerified: updated.isVerified,
    },
  };
}

