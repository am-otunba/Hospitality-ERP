import { prisma } from "@/lib/prisma";
import {
  createBookingSchema,
  updateBookingSchema,
  type CreateBookingInput,
  type UpdateBookingInput,
} from "@/lib/validations/booking";

function isBookingLive(status: "PENDING" | "CONFIRMED" | "CANCELLED") {
  return status !== "CANCELLED";
}

async function assertGuestExists(guestId: string) {
  const guest = await prisma.guest.findUnique({
    where: { id: guestId },
    select: { id: true },
  });

  if (!guest) {
    throw new Error("Guest not found");
  }
}

async function assertRoomCanBeBooked(roomId: string) {
  const room = await prisma.room.findUnique({
    where: { id: roomId },
    select: { id: true, status: true },
  });

  if (!room) {
    throw new Error("Room not found");
  }

  if (room.status === "MAINTENANCE") {
    throw new Error("Room is under maintenance and cannot be booked");
  }

  return room;
}

export async function checkRoomAvailability(
  roomId: string,
  checkInDate: Date,
  checkOutDate: Date,
  excludeBookingId?: string
) {
  const overlappingBooking = await prisma.booking.findFirst({
    where: {
      roomId,
      status: {
        not: "CANCELLED",
      },
      ...(excludeBookingId ? { id: { not: excludeBookingId } } : {}),
      checkInDate: {
        lt: checkOutDate,
      },
      checkOutDate: {
        gt: checkInDate,
      },
    },
    select: {
      id: true,
    },
  });

  return !overlappingBooking;
}

export async function createBooking(input: CreateBookingInput) {
  const validatedData = createBookingSchema.parse(input);

  await assertGuestExists(validatedData.guestId);
  await assertRoomCanBeBooked(validatedData.roomId);

  const isAvailable = await checkRoomAvailability(
    validatedData.roomId,
    validatedData.checkInDate,
    validatedData.checkOutDate
  );

  if (!isAvailable) {
    throw new Error("Room is not available for the selected dates");
  }

  return prisma.booking.create({
    data: {
      guestId: validatedData.guestId,
      roomId: validatedData.roomId,
      checkInDate: validatedData.checkInDate,
      checkOutDate: validatedData.checkOutDate,
      status: validatedData.status ?? "PENDING",
    },
    include: {
      guest: true,
      room: true,
      stay: true,
    },
  });
}

export async function getBookings() {
  return prisma.booking.findMany({
    where: {
      status: {
        not: "CANCELLED",
      },
      OR: [
        {
          stay: null,
        },
        {
          stay: {
            status: "ACTIVE",
          },
        },
      ],
    },
    include: {
      guest: true,
      room: true,
      stay: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getBookingHistory() {
  return prisma.booking.findMany({
    where: {
      OR: [
        {
          status: "CANCELLED",
        },
        {
          stay: {
            status: "COMPLETED",
          },
        },
      ],
    },
    include: {
      guest: true,
      room: true,
      stay: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getBookingById(id: string) {
  return prisma.booking.findUnique({
    where: { id },
    include: {
      guest: true,
      room: true,
      stay: true,
    },
  });
}

export async function updateBooking(id: string, input: UpdateBookingInput) {
  const validatedData = updateBookingSchema.parse(input);

  const existingBooking = await prisma.booking.findUnique({
    where: { id },
    include: {
      stay: {
        select: {
          id: true,
          status: true,
        },
      },
    },
  });

  if (!existingBooking) {
    throw new Error("Booking not found");
  }

  if (existingBooking.stay) {
    throw new Error(
      "Bookings that already have a stay cannot be edited from the booking module"
    );
  }

  await assertGuestExists(validatedData.guestId);
  await assertRoomCanBeBooked(validatedData.roomId);

  const isAvailable = await checkRoomAvailability(
    validatedData.roomId,
    validatedData.checkInDate,
    validatedData.checkOutDate,
    id
  );

  if (!isAvailable) {
    throw new Error("Room is not available for the selected dates");
  }

  return prisma.booking.update({
    where: { id },
    data: {
      guestId: validatedData.guestId,
      roomId: validatedData.roomId,
      checkInDate: validatedData.checkInDate,
      checkOutDate: validatedData.checkOutDate,
      status: validatedData.status,
    },
    include: {
      guest: true,
      room: true,
      stay: true,
    },
  });
}

export async function cancelBooking(id: string) {
  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      stay: {
        select: {
          id: true,
          status: true,
        },
      },
    },
  });

  if (!booking) {
    throw new Error("Booking not found");
  }

  if (!isBookingLive(booking.status)) {
    throw new Error("Booking is already cancelled");
  }

  if (booking.stay) {
    throw new Error(
      "Bookings that already have a stay cannot be cancelled from the booking module"
    );
  }

  return prisma.booking.update({
    where: { id },
    data: {
      status: "CANCELLED",
    },
    include: {
      guest: true,
      room: true,
      stay: true,
    },
  });
}