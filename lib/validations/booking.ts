import { z } from "zod";

const bookingBaseSchema = z.object({
  guestId: z.string().min(1, "Guest is required"),
  roomId: z.string().min(1, "Room is required"),
  checkInDate: z.coerce.date({
    error: "Check-in date is required",
  }),
  checkOutDate: z.coerce.date({
    error: "Check-out date is required",
  }),
});

export const createBookingSchema = bookingBaseSchema
  .extend({
    status: z.enum(["PENDING", "CONFIRMED", "CANCELLED"]).optional(),
  })
  .refine((data) => data.checkOutDate > data.checkInDate, {
    message: "Check-out date must be after check-in date",
    path: ["checkOutDate"],
  });

export const updateBookingSchema = bookingBaseSchema
  .extend({
    status: z.enum(["PENDING", "CONFIRMED", "CANCELLED"]),
  })
  .refine((data) => data.checkOutDate > data.checkInDate, {
    message: "Check-out date must be after check-in date",
    path: ["checkOutDate"],
  });

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type UpdateBookingInput = z.infer<typeof updateBookingSchema>;