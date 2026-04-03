import { prisma } from "@/lib/prisma";
import { refreshStaySettlementStatus } from "@/lib/services/stay.service";

export async function createCharge(input: {
  stayId: string;
  amount: number;
  description: string;
}) {
  if (!input.stayId) {
    throw new Error("Stay is required");
  }

  if (!input.description || !input.description.trim()) {
    throw new Error("Description is required");
  }

  if (!input.amount || Number.isNaN(input.amount) || input.amount <= 0) {
    throw new Error("Charge amount must be greater than 0");
  }

  return prisma.$transaction(async (tx) => {
    const stay = await tx.stay.findUnique({
      where: { id: input.stayId },
      select: {
        id: true,
        status: true,
      },
    });

    if (!stay) {
      throw new Error("Stay not found");
    }

    if (stay.status !== "ACTIVE") {
      throw new Error("Charges can only be added to an active stay");
    }

    await tx.charge.create({
      data: {
        stayId: input.stayId,
        amount: input.amount,
        description: input.description.trim(),
      },
    });

    return refreshStaySettlementStatus(tx, input.stayId);
  });
}

export async function getChargesByStay(stayId: string) {
  if (!stayId) {
    throw new Error("Stay is required");
  }

  return prisma.charge.findMany({
    where: { stayId },
    orderBy: {
      createdAt: "desc",
    },
  });
}