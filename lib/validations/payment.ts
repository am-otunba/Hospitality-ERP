import { z } from "zod";

export const paymentMethodSchema = z.enum([
  "CASH",
  "CARD",
  "TRANSFER",
  "OTHER",
]);

export const createPaymentSchema = z.object({
  stayId: z.string().min(1, "Stay is required"),
  amount: z.coerce.number().positive("Payment amount must be greater than 0"),
  method: paymentMethodSchema,
  note: z
    .string()
    .trim()
    .max(255, "Note cannot exceed 255 characters")
    .optional()
    .transform((value) => {
      if (!value) return undefined;
      const trimmed = value.trim();
      return trimmed.length === 0 ? undefined : trimmed;
    }),
});

export type CreatePaymentInput = z.infer<typeof createPaymentSchema>;