import { prisma } from "@/lib/prisma";

export async function getOutstandingStays() {
  const stays = await prisma.stay.findMany({
    where: {
      OR: [
        {
          status: "ACTIVE",
        },
        {
          status: "COMPLETED",
        },
      ],
    },
    include: {
      guest: true,
      room: true,
      charges: true,
      payments: true,
    },
  });

  const enriched = stays
    .map((stay) => {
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
        ...stay,
        totalCharges,
        totalPayments,
        balance,
      };
    })
    .filter((stay) => stay.balance > 0)
    .sort((a, b) => b.balance - a.balance); // highest first

  return enriched;
}