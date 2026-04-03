import { prisma } from "@/lib/prisma";
import { refreshStaySettlementStatus } from "@/lib/services/stay.service";

export async function createPayment(input: {
  stayId: string;
  amount: number;
  method: "CASH" | "CARD" | "TRANSFER" | "OTHER";
  note?: string;
}) {
  if (!input.stayId) {
    throw new Error("Stay is required");
  }

  if (!input.amount || Number.isNaN(input.amount) || input.amount <= 0) {
    throw new Error("Payment amount must be greater than 0");
  }

  return prisma.$transaction(async (tx) => {
    const stay = await tx.stay.findUnique({
      where: { id: input.stayId },
      include: {
        charges: true,
        payments: true,
      },
    });

    if (!stay) {
      throw new Error("Stay not found");
    }

    if (stay.status !== "ACTIVE" && stay.status !== "COMPLETED") {
      throw new Error(
        "Payments can only be recorded for active or completed stays"
      );
    }

    const totalCharges = stay.charges.reduce(
      (sum: number, charge) => sum + Number(charge.amount),
      0
    );

    const totalPayments = stay.payments.reduce(
      (sum: number, payment) => sum + Number(payment.amount),
      0
    );

    const balance = totalCharges - totalPayments;

    if (balance <= 0) {
      throw new Error("This stay has already been fully paid");
    }

    if (input.amount > balance) {
      throw new Error("Payment cannot be greater than the outstanding balance");
    }

    await tx.payment.create({
      data: {
        stayId: input.stayId,
        amount: input.amount,
        method: input.method,
        note: input.note?.trim() ? input.note.trim() : null,
      },
    });

    return refreshStaySettlementStatus(tx, input.stayId);
  });
}