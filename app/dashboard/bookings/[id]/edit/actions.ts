"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
import { updateBooking } from "@/lib/services/booking.service";

export type UpdateBookingFormState = {
  error: string | null;
  fieldErrors?: {
    guestId?: string[];
    roomId?: string[];
    checkInDate?: string[];
    checkOutDate?: string[];
    status?: string[];
  };
  values?: {
    guestId?: string;
    roomId?: string;
    checkInDate?: string;
    checkOutDate?: string;
    status?: "PENDING" | "CONFIRMED" | "CANCELLED" | "";
  };
};

export async function updateBookingAction(
  bookingId: string,
  _prevState: UpdateBookingFormState,
  formData: FormData
): Promise<UpdateBookingFormState> {
  const values = {
    guestId: String(formData.get("guestId") ?? ""),
    roomId: String(formData.get("roomId") ?? ""),
    checkInDate: String(formData.get("checkInDate") ?? ""),
    checkOutDate: String(formData.get("checkOutDate") ?? ""),
    status: String(formData.get("status") ?? "") as
      | "PENDING"
      | "CONFIRMED"
      | "CANCELLED"
      | "",
  };

  try {
    await updateBooking(bookingId, {
      guestId: values.guestId,
      roomId: values.roomId,
      checkInDate: new Date(values.checkInDate),
      checkOutDate: new Date(values.checkOutDate),
      status: values.status as "PENDING" | "CONFIRMED" | "CANCELLED",
    });

    revalidatePath("/dashboard/bookings");
    redirect("/dashboard/bookings");
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "digest" in error &&
      typeof (error as { digest?: unknown }).digest === "string" &&
      (error as { digest: string }).digest.includes("NEXT_REDIRECT")
    ) {
      throw error;
    }

    if (error instanceof ZodError) {
      return {
        error: "Please correct the highlighted fields.",
        fieldErrors: error.flatten().fieldErrors,
        values,
      };
    }

    if (error instanceof Error) {
      return {
        error: error.message || "Failed to update booking.",
        values,
      };
    }

    return {
      error: "Something went wrong while updating the booking.",
      values,
    };
  }
}