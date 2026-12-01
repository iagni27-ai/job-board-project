
import "server-only";
import { prisma } from "@/lib/prisma";

function mapUser(user) {
  if (!user) return null;

  return {
    id: user.id,
    name: user.fullName || "Pengguna",
    email: user.email,
    role: user.role,
    isActive: user.isActive ?? true,
  };
}

export async function findUserByEmail(email) {
  const user = await prisma.user.findUnique({
    where: {
      email: email.toLowerCase().trim(),
    },
  });

  return mapUser(user);
}

export async function findUserById(id) {
  if (!id) return null;

  const user = await prisma.user.findUnique({
    where: { id },
  });

  return mapUser(user);
}

export async function createUser({ id, name, email, role }) {
  try {
    const cleanName = name?.trim() || "Pengguna";

    const user = await prisma.user.create({
      data: {
        id,
        email: email.toLowerCase().trim(),
        fullName: cleanName,
        role,
        company:
          role === "perusahaan"
            ? {
                create: {
                  name: cleanName,
                },
              }
            : undefined,
        applicantProfile:
          role === "pelamar"
            ? {
                create: {},
              }
            : undefined,
      },
    });

    return mapUser(user);
  } catch (error) {
    if (error.code === "P2002") return null;
    throw error;
  }
}
