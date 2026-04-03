import { prisma } from "@/lib/prisma";

function startOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
}

function endOfToday() {
  const now = new Date();
  return new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    23,
    59,
    59,
    999
  );
}

function toNumber(value: unknown) {
  if (typeof value === "number") return value;
  if (typeof value === "bigint") return Number(value);
  if (value == null) return 0;

  const parsed = Number(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export async function getDashboardKpis() {
  const todayStart = startOfToday();
  const todayEnd = endOfToday();

  const [
    totalRooms,
    occupiedRooms,
    availableRooms,
    activeStays,
    completedStaysToday,
    todayCheckIns,
    todayCheckOuts,
    unpaidCompletedStays,
    chargeAggregate,
    paymentAggregate,
  ] = await Promise.all([
    prisma.room.count(),
    prisma.room.count({
      where: {
        status: "OCCUPIED",
      },
    }),
    prisma.room.count({
      where: {
        status: "AVAILABLE",
      },
    }),
    prisma.stay.count({
      where: {
        status: "ACTIVE",
      },
    }),
    prisma.stay.count({
      where: {
        status: "COMPLETED",
        checkOutTime: {
          gte: todayStart,
          lte: todayEnd,
        },
      },
    }),
    prisma.stay.count({
      where: {
        checkInTime: {
          gte: todayStart,
          lte: todayEnd,
        },
      },
    }),
    prisma.stay.count({
      where: {
        checkOutTime: {
          gte: todayStart,
          lte: todayEnd,
        },
      },
    }),
    prisma.stay.count({
      where: {
        status: "COMPLETED",
        settlementStatus: {
          in: ["PENDING", "PARTIAL"],
        },
      },
    }),
    prisma.charge.aggregate({
      _sum: {
        amount: true,
      },
    }),
    prisma.payment.aggregate({
      _sum: {
        amount: true,
      },
    }),
  ]);

  const totalCharges = toNumber(chargeAggregate._sum.amount);
  const totalPayments = toNumber(paymentAggregate._sum.amount);
  const outstandingBalances = Math.max(0, totalCharges - totalPayments);

  const occupancyRate =
    totalRooms > 0 ? Number(((occupiedRooms / totalRooms) * 100).toFixed(1)) : 0;

  return {
    occupancy: {
      totalRooms,
      occupiedRooms,
      availableRooms,
      occupancyRate,
    },
    stays: {
      activeStays,
      completedStaysToday,
      todayCheckIns,
      todayCheckOuts,
    },
    financials: {
      totalCharges,
      totalPayments,
      outstandingBalances,
      unpaidCompletedStays,
    },
  };
}