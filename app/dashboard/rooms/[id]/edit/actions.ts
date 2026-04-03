"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ZodError } from "zod";

import { RoomServiceError, updateRoom } from "@/lib/services/room.service";

export type UpdateRoomFormState = {
  error: string | null;
};

export async function updateRoomAction(
  roomId: string,
  _prevState: UpdateRoomFormState,
  formData: FormData
): Promise<UpdateRoomFormState> {
  try {
    await updateRoom(roomId, {
      roomNumber: String(formData.get("roomNumber") ?? ""),
      type: String(formData.get("type") ?? ""),
      price: String(formData.get("price") ?? ""),
      status: String(formData.get("status") ?? "AVAILABLE"),
    });
  } catch (error) {
    console.error("Update room action failed:", error);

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

    return { error: "Failed to update room. Please try again." };
  }

  revalidatePath("/dashboard/rooms");
  revalidatePath(`/dashboard/rooms/${roomId}/edit`);
  redirect("/dashboard/rooms");
}