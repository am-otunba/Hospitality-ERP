"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ZodError } from "zod";

import { createRoom, RoomServiceError } from "@/lib/services/room.service";

export type CreateRoomFormState = {
  error: string | null;
};

export async function createRoomAction(
  _prevState: CreateRoomFormState,
  formData: FormData
): Promise<CreateRoomFormState> {
  try {
    await createRoom({
      roomNumber: String(formData.get("roomNumber") ?? ""),
      type: String(formData.get("type") ?? ""),
      price: String(formData.get("price") ?? ""),
      status: String(formData.get("status") ?? "AVAILABLE"),
    });
  } catch (error) {
    console.error("Create room action failed:", error);

    if (error instanceof ZodError) {
      return {
        error: error.issues[0]?.message ?? "Invalid room data.",
      };
    }

    if (error instanceof RoomServiceError) {
      return { error: error.message };
    }

    if (error instanceof Error) {
      return { error: error.message };
    }

    return { error: "Failed to create room. Please try again." };
  }

  revalidatePath("/dashboard/rooms");
  redirect("/dashboard/rooms");
}