import { prisma } from "@/lib/prisma";
import { createGuestSchema, updateGuestSchema } from "@/lib/validations/guest";

export class GuestServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GuestServiceError";
  }
}

const guestSelect = {
  id: true,
  firstName: true,
  lastName: true,
  email: true,
  phone: true,
  createdAt: true,
} as const;

export async function createGuest(input: unknown) {
  const data = createGuestSchema.parse(input);

  const guest = await prisma.guest.create({
    data: {
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email || null,
      phone: data.phone,
    },
    select: guestSelect,
  });

  return guest;
}

export async function getGuests() {
  const guests = await prisma.guest.findMany({
    orderBy: [
      { firstName: "asc" },
      { lastName: "asc" },
    ],
    select: guestSelect,
  });

  return guests;
}

export async function getGuestById(id: string) {
  const guest = await prisma.guest.findUnique({
    where: { id },
    select: guestSelect,
  });

  if (!guest) {
    throw new GuestServiceError("Guest not found.");
  }

  return guest;
}

export async function updateGuest(id: string, input: unknown) {
  const data = updateGuestSchema.parse(input);

  const existingGuest = await prisma.guest.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existingGuest) {
    throw new GuestServiceError("Guest not found.");
  }

  const guest = await prisma.guest.update({
    where: { id },
    data: {
      ...(data.firstName !== undefined ? { firstName: data.firstName } : {}),
      ...(data.lastName !== undefined ? { lastName: data.lastName } : {}),
      ...(data.phone !== undefined ? { phone: data.phone } : {}),
      ...(data.email !== undefined ? { email: data.email || null } : {}),
    },
    select: guestSelect,
  });

  
  return guest;
}