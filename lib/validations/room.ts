import { z } from "zod";

export const roomStatusSchema = z.enum([
  "AVAILABLE",
  "OCCUPIED",
  "MAINTENANCE",
]);

export const createRoomSchema = z.object({
  roomNumber: z
    .string()
    .trim()
    .min(1, "Room number is required")
    .max(20, "Room number is too long"),
  type: z
    .string()
    .trim()
    .min(1, "Room type is required")
    .max(50, "Room type is too long"),
  price: z.coerce.number().positive("Price must be greater than 0"),
  status: roomStatusSchema.default("AVAILABLE"),
});

export const updateRoomSchema = z.object({
  roomNumber: z
    .string()
    .trim()
    .min(1, "Room number is required")
    .max(20, "Room number is too long")
    .optional(),
  type: z
    .string()
    .trim()
    .min(1, "Room type is required")
    .max(50, "Room type is too long")
    .optional(),
  price: z.coerce.number().positive("Price must be greater than 0").optional(),
  status: roomStatusSchema.optional(),
});