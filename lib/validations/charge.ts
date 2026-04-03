import { z } from "zod";

export const createChargeSchema = z.object({
  stayId: z.string().min(1, "Stay is required"),
  description: z
    .string()
    .trim()
    .min(1, "Description is required")
    .max(255, "Description cannot exceed 255 characters"),
  amount: z.coerce.number().positive("Charge amount must be greater than 0"),
});

export type CreateChargeInput = z.infer<typeof createChargeSchema>;