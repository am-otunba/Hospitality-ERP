"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
import { updateGuest } from "@/lib/services/guest.service";

export type UpdateGuestFormState = {
  error: string | null;
  fieldErrors?: {
    firstName?: string[];
    lastName?: string[];
    email?: string[];
    phone?: string[];
  };
  values?: {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
  };
};

export async function updateGuestAction(
  guestId: string,
  _prevState: UpdateGuestFormState,
  formData: FormData
): Promise<UpdateGuestFormState> {
  const values = {
    firstName: String(formData.get("firstName") ?? ""),
    lastName: String(formData.get("lastName") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? ""),
  };

  try {
    await updateGuest(guestId, values);

    revalidatePath("/dashboard/guests");
    redirect("/dashboard/guests");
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
        error: error.message || "Failed to update guest.",
        values,
      };
    }

    return {
      error: "Something went wrong while updating the guest.",
      values,
    };
  }
}