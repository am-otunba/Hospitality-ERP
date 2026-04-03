import { Prisma, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

import { prisma } from "@/lib/prisma";
import {
  createUserSchema,
  updateUserSchema,
  type CreateUserInput,
  type UpdateUserInput,
} from "@/lib/validations/user";

const PASSWORD_SALT_ROUNDS = 10;

export type UserListItem = {
  id: string;
  name: string | null;
  email: string;
  role: Role;
  createdAt: Date;
};

export type UserFormRecord = {
  id: string;
  name: string | null;
  email: string;
  role: Role;
};

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function normalizeName(name: string) {
  return name.trim();
}

export async function listUsers(): Promise<UserListItem[]> {
  return await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getUserById(id: string): Promise<UserFormRecord | null> {
  if (!id) return null;

  return await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  });
}

export async function createUser(rawInput: unknown) {
  const input: CreateUserInput = createUserSchema.parse(rawInput);

  const email = normalizeEmail(input.email);
  const name = normalizeName(input.name);

  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existingUser) {
    throw new Error("A user with this email already exists");
  }

  const passwordHash = await bcrypt.hash(input.password, PASSWORD_SALT_ROUNDS);

  return await prisma.user.create({
    data: {
      name,
      email,
      password: passwordHash,
      role: input.role,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
    },
  });
}

export async function updateUser(id: string, rawInput: unknown) {
  if (!id) {
    throw new Error("User ID is required");
  }

  const input: UpdateUserInput = updateUserSchema.parse(rawInput);

  const email = normalizeEmail(input.email);
  const name = normalizeName(input.name);

  const existingUser = await prisma.user.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existingUser) {
    throw new Error("User not found");
  }

  const duplicateEmailUser = await prisma.user.findFirst({
    where: {
      email,
      NOT: {
        id,
      },
    },
    select: { id: true },
  });

  if (duplicateEmailUser) {
    throw new Error("Another user already uses this email address");
  }

  const data: Prisma.UserUpdateInput = {
    name,
    email,
    role: input.role,
  };

  if (input.password) {
    data.password = await bcrypt.hash(input.password, PASSWORD_SALT_ROUNDS);
  }

  return await prisma.user.update({
    where: { id },
    data,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
    },
  });
}