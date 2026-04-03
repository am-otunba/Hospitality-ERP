import { z } from "zod";

export const createWalkInStaySchema = z.object({
  guestId: z.string().min(1, "Guest is required"),
  roomId: z.string().min(1, "Room is required"),
  checkInTime: z.coerce.date().optional(),
});

export const checkOutStaySchema = z.object({
  stayId: z.string().min(1, "Stay is required"),
  checkOutTime: z.coerce.date().optional(),
});

export type CreateWalkInStayInput = z.infer<typeof createWalkInStaySchema>;
export type CheckOutStayInput = z.infer<typeof checkOutStaySchema>;