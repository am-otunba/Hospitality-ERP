import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { Role } from "@prisma/client";

import { authOptions } from "@/lib/auth";

export type CurrentUser = {
  id: string;
  name: string | null;
  email: string;
  role: Role;
};

export async function getCurrentSession() {
  return getServerSession(authOptions);
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await getCurrentSession();

  if (!session?.user?.id || !session.user.email || !session.user.role) {
    return null;
  }

  return {
    id: session.user.id,
    name: session.user.name ?? null,
    email: session.user.email,
    role: session.user.role,
  };
}

export async function requireAuth(): Promise<CurrentUser> {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?callbackUrl=/dashboard");
  }

  return user;
}

export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireAuth();

  if (user.role !== Role.ADMIN) {
    redirect("/dashboard");
  }

  return user;
}