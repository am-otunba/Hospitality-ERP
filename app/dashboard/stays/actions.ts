"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  checkInGuest,
  checkOutGuest,
  createStayFromBooking,
} from "@/lib/services/stay.service";
import { createCharge } from "@/lib/services/charge.service";
import { createPayment } from "@/lib/services/payment.service";

export async function checkInFromBookingAction(bookingId: string) {
  try {
    await createStayFromBooking(bookingId);

    revalidatePath("/dashboard/bookings");
    revalidatePath("/dashboard/bookings/history");
    revalidatePath("/dashboard/stays");
    revalidatePath("/dashboard/stays/history");
    revalidatePath("/dashboard/rooms");
  } catch (error) {
    if (error instanceof Error) {
      redirect(`/dashboard/bookings?error=${encodeURIComponent(error.message)}`);
    }

    redirect(
      "/dashboard/bookings?error=Something%20went%20wrong%20while%20checking%20in%20guest"
    );
  }

  redirect("/dashboard/stays");
}

export async function createWalkInCheckInAction(formData: FormData) {
  const guestId = String(formData.get("guestId") ?? "");
  const roomId = String(formData.get("roomId") ?? "");

  try {
    await checkInGuest({
      guestId,
      roomId,
    });

    revalidatePath("/dashboard/stays");
    revalidatePath("/dashboard/stays/history");
    revalidatePath("/dashboard/bookings");
    revalidatePath("/dashboard/bookings/history");
    revalidatePath("/dashboard/rooms");
  } catch (error) {
    if (error instanceof Error) {
      redirect(
        `/dashboard/stays/walk-in?error=${encodeURIComponent(error.message)}`
      );
    }

    redirect(
      "/dashboard/stays/walk-in?error=Something%20went%20wrong%20while%20checking%20in%20walk-in%20guest"
    );
  }

  redirect("/dashboard/stays");
}

export async function createChargeAction(formData: FormData) {
  const stayId = String(formData.get("stayId") ?? "");
  const amount = Number(formData.get("amount") ?? 0);
  const description = String(formData.get("description") ?? "");

  try {
    await createCharge({
      stayId,
      amount,
      description,
    });

    revalidatePath(`/dashboard/stays/${stayId}`);
    revalidatePath("/dashboard/stays");
    revalidatePath("/dashboard/stays/history");
  } catch (error) {
    if (error instanceof Error) {
      redirect(
        `/dashboard/stays/${stayId}?error=${encodeURIComponent(error.message)}`
      );
    }

    redirect(`/dashboard/stays/${stayId}?error=Failed%20to%20add%20charge`);
  }

  redirect(`/dashboard/stays/${stayId}`);
}

export async function createPaymentAction(formData: FormData) {
  const stayId = String(formData.get("stayId") ?? "");
  const amount = Number(formData.get("amount") ?? 0);
  const method = String(formData.get("method") ?? "") as
    | "CASH"
    | "CARD"
    | "TRANSFER"
    | "OTHER";
  const note = String(formData.get("note") ?? "");

  try {
    await createPayment({
      stayId,
      amount,
      method,
      note,
    });

    revalidatePath(`/dashboard/stays/${stayId}`);
    revalidatePath("/dashboard/stays");
    revalidatePath("/dashboard/stays/history");
  } catch (error) {
    if (error instanceof Error) {
      redirect(
        `/dashboard/stays/${stayId}?error=${encodeURIComponent(error.message)}`
      );
    }

    redirect(`/dashboard/stays/${stayId}?error=Failed%20to%20record%20payment`);
  }

  redirect(`/dashboard/stays/${stayId}`);
}

export async function checkOutStayAction(stayId: string) {
  try {
    await checkOutGuest(stayId);

    revalidatePath("/dashboard/stays");
    revalidatePath("/dashboard/stays/history");
    revalidatePath("/dashboard/bookings");
    revalidatePath("/dashboard/bookings/history");
    revalidatePath("/dashboard/rooms");
    revalidatePath(`/dashboard/stays/${stayId}`);
  } catch (error) {
    if (error instanceof Error) {
      redirect(`/dashboard/stays?error=${encodeURIComponent(error.message)}`);
    }

    redirect(
      "/dashboard/stays?error=Something%20went%20wrong%20while%20checking%20out%20guest"
    );
  }

  redirect("/dashboard/stays");
}