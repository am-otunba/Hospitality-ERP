import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createWalkInStaySchema } from "@/lib/validations/stay";

type SettlementStatus = "PENDING" | "PARTIAL" | "PAID";

function calculateSettlementStatus(
  totalCharges: number,
  totalPayments: number
): SettlementStatus {
  if (totalCharges <= 0 || totalPayments <= 0) {
    return "PENDING";
  }

  if (totalPayments < totalCharges) {
    return "PARTIAL";
  }

  return "PAID";
}

function calculateStayTotals(stay: {
  charges: Array<{ amount: number }>;
  payments: Array<{ amount: number }>;
}) {
  const totalCharges = stay.charges.reduce(
    (sum, charge) => sum + Number(charge.amount),
    0
  );

  const totalPayments = stay.payments.reduce(
    (sum, payment) => sum + Number(payment.amount),
    0
  );

  const balance = totalCharges - totalPayments;

  return {
    totalCharges,
    totalPayments,
    balance,
  };
}

async function assertRoomCanBeOccupied(
  tx: Prisma.TransactionClient,
  roomId: string
) {
  const room = await tx.room.findUnique({
    where: { id: roomId },
    select: { id: true, status: true },
  });

  if (!room) {
    throw new Error("Room not found");
  }

  if (room.status === "MAINTENANCE") {
    throw new Error("Room is under maintenance");
  }


  const activeStayForRoom = await tx.stay.findFirst({
    where: {
      roomId,
      status: "ACTIVE",
    },
    select: { id: true },
  });

  if (activeStayForRoom) {
    throw new Error("Room already has an active stay");
  }

  return room;
}

async function assertGuestHasNoActiveStay(
  tx: Prisma.TransactionClient,
  guestId: string
) {
  const activeStayForGuest = await tx.stay.findFirst({
    where: {
      guestId,
      status: "ACTIVE",
    },
    select: { id: true },
  });

  if (activeStayForGuest) {
    throw new Error("Guest already has an active stay");
  }
}

export async function refreshStaySettlementStatus(
  tx: Prisma.TransactionClient,
  stayId: string
) {
  const stay = await tx.stay.findUnique({
    where: { id: stayId },
    include: {
      charges: true,
      payments: true,
    },
  });

  if (!stay) {
    throw new Error("Stay not found");
  }

  const { totalCharges, totalPayments, balance } = calculateStayTotals(stay);
  const settlementStatus = calculateSettlementStatus(
    totalCharges,
    totalPayments
  );

  const updatedStay = await tx.stay.update({
    where: { id: stayId },
    data: {
      settlementStatus,
    },
    include: {
      guest: true,
      room: true,
      booking: true,
      charges: {
        orderBy: {
          createdAt: "desc",
        },
      },
      payments: {
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  return {
    ...updatedStay,
    totalCharges,
    totalPayments,
    balance,
  };
}

export async function createStayFromBooking(bookingId: string) {
  if (!bookingId) {
    throw new Error("Booking is required");
  }

  return prisma.$transaction(async (tx) => {
    const booking = await tx.booking.findUnique({
      where: { id: bookingId },
      include: {
        guest: true,
        room: true,
        stay: true,
      },
    });

    if (!booking) {
      throw new Error("Booking not found");
    }

    if (booking.status === "CANCELLED") {
      throw new Error("Cancelled bookings cannot be checked in");
    }

    if (booking.status !== "CONFIRMED") {
      throw new Error("Only confirmed bookings can be checked in");
    }

    if (booking.stay) {
      throw new Error("A stay already exists for this booking");
    }

    await assertRoomCanBeOccupied(tx, booking.roomId);
    await assertGuestHasNoActiveStay(tx, booking.guestId);

    const stay = await tx.stay.create({
      data: {
        guestId: booking.guestId,
        roomId: booking.roomId,
        bookingId: booking.id,
        status: "ACTIVE",
        settlementStatus: "PENDING",
      },
      include: {
        guest: true,
        room: true,
        booking: true,
        charges: true,
        payments: true,
      },
    });

    await tx.room.update({
      where: { id: booking.roomId },
      data: {
        status: "OCCUPIED",
      },
    });

    const { totalCharges, totalPayments, balance } = calculateStayTotals(stay);

    return {
      ...stay,
      totalCharges,
      totalPayments,
      balance,
    };
  });
}

export async function checkInGuest(input: {
  guestId: string;
  roomId: string;
  bookingId?: string;
}) {
  const validated = createWalkInStaySchema.parse({
    guestId: input.guestId,
    roomId: input.roomId,
  });

  return prisma.$transaction(async (tx) => {
    const guest = await tx.guest.findUnique({
      where: { id: validated.guestId },
      select: { id: true },
    });

    if (!guest) {
      throw new Error("Guest not found");
    }

    await assertRoomCanBeOccupied(tx, validated.roomId);
    await assertGuestHasNoActiveStay(tx, validated.guestId);

    let booking: {
      id: string;
      guestId: string;
      roomId: string;
      status: "PENDING" | "CONFIRMED" | "CANCELLED";
    } | null = null;

    if (input.bookingId) {
      booking = await tx.booking.findUnique({
        where: { id: input.bookingId },
        select: {
          id: true,
          guestId: true,
          roomId: true,
          status: true,
        },
      });

      if (!booking) {
        throw new Error("Booking not found");
      }

      if (booking.status === "CANCELLED") {
        throw new Error("Cancelled bookings cannot be checked in");
      }

      if (booking.status !== "CONFIRMED") {
        throw new Error("Only confirmed bookings can be checked in");
      }

      if (booking.guestId !== validated.guestId) {
        throw new Error("Booking does not belong to the selected guest");
      }

      if (booking.roomId !== validated.roomId) {
        throw new Error("Booking does not belong to the selected room");
      }

      const existingStayForBooking = await tx.stay.findUnique({
        where: { bookingId: booking.id },
        select: { id: true },
      });

      if (existingStayForBooking) {
        throw new Error("A stay already exists for this booking");
      }
    }

    const stay = await tx.stay.create({
      data: {
        guestId: validated.guestId,
        roomId: validated.roomId,
        bookingId: input.bookingId ?? null,
        status: "ACTIVE",
        settlementStatus: "PENDING",
      },
      include: {
        guest: true,
        room: true,
        booking: true,
        charges: true,
        payments: true,
      },
    });

    await tx.room.update({
      where: { id: validated.roomId },
      data: {
        status: "OCCUPIED",
      },
    });

    const { totalCharges, totalPayments, balance } = calculateStayTotals(stay);

    return {
      ...stay,
      totalCharges,
      totalPayments,
      balance,
    };
  });
}

export async function checkOutGuest(stayId: string) {
  if (!stayId) {
    throw new Error("Stay is required");
  }

  return prisma.$transaction(async (tx) => {
    const stay = await tx.stay.findUnique({
      where: { id: stayId },
      include: {
        guest: true,
        room: true,
        booking: true,
        charges: true,
        payments: true,
      },
    });

    if (!stay) {
      throw new Error("Stay not found");
    }

    if (stay.status !== "ACTIVE") {
      throw new Error("Only active stays can be checked out");
    }

    const checkIn = new Date(stay.checkInTime);
    const checkOut = new Date();

    const diffInMs = checkOut.getTime() - checkIn.getTime();
    const nights = Math.max(1, Math.ceil(diffInMs / (1000 * 60 * 60 * 24)));
    const roomChargeDescription = `Room charge (${nights} night${
      nights > 1 ? "s" : ""
    })`;
    const roomChargeAmount = nights * Number(stay.room.price);

    const existingRoomCharge = await tx.charge.findFirst({
      where: {
        stayId: stay.id,
        description: roomChargeDescription,
      },
      select: { id: true },
    });

    if (!existingRoomCharge) {
      await tx.charge.create({
        data: {
          stayId: stay.id,
          amount: roomChargeAmount,
          description: roomChargeDescription,
        },
      });
    }

    await tx.stay.update({
      where: { id: stayId },
      data: {
        status: "COMPLETED",
        checkOutTime: checkOut,
      },
    });

    await tx.room.update({
      where: { id: stay.roomId },
      data: {
        status: "AVAILABLE",
      },
    });

    return refreshStaySettlementStatus(tx, stayId);
  });
}

export async function getActiveStays() {
  const stays = await prisma.stay.findMany({
    where: {
      status: "ACTIVE",
    },
    include: {
      guest: true,
      room: true,
      booking: true,
      charges: true,
      payments: true,
    },
    orderBy: {
      checkInTime: "desc",
    },
  });

  return stays.map((stay) => {
    const { totalCharges, totalPayments, balance } = calculateStayTotals(stay);

    return {
      ...stay,
      totalCharges,
      totalPayments,
      balance,
    };
  });
}

export async function getCompletedStays() {
  const stays = await prisma.stay.findMany({
    where: {
      status: "COMPLETED",
    },
    include: {
      guest: true,
      room: true,
      booking: true,
      charges: true,
      payments: true,
    },
    orderBy: {
      checkOutTime: "desc",
    },
  });

  return stays.map((stay) => {
    const { totalCharges, totalPayments, balance } = calculateStayTotals(stay);

    return {
      ...stay,
      totalCharges,
      totalPayments,
      balance,
    };
  });
}

export async function getStayById(id: string) {
  const stay = await prisma.stay.findUnique({
    where: { id },
    include: {
      guest: true,
      room: true,
      booking: true,
      charges: {
        orderBy: {
          createdAt: "desc",
        },
      },
      payments: {
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  if (!stay) return null;

  const { totalCharges, totalPayments, balance } = calculateStayTotals(stay);

  return {
    ...stay,
    totalCharges,
    totalPayments,
    balance,
  };
}