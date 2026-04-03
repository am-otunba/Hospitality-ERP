"use server";

import { ZodError } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createUser, updateUser } from "@/lib/services/user.service";
import { requireAdmin } from "@/lib/auth/sessions";

export type UserActionState = {
  error?: string;
  fieldErrors?: {
    name?: string[];
    email?: string[];
    password?: string[];
    role?: string[];
  };
};

function formDataToObject(formData: FormData) {
  return {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    role: String(formData.get("role") ?? ""),
  };
}

export async function createUserAction(
  _prevState: UserActionState,
  formData: FormData
): Promise<UserActionState> {
  await requireAdmin();

  const values = formDataToObject(formData);

  try {
    await createUser(values);

    revalidatePath("/dashboard/users");
    redirect("/dashboard/users");
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        fieldErrors: error.flatten().fieldErrors,
        error: "Please correct the highlighted fields",
      };
    }

    return {
      error:
        error instanceof Error
          ? error.message
          : "Failed to create user. Please try again.",
    };
  }
}

export async function updateUserAction(
  userId: string,
  _prevState: UserActionState,
  formData: FormData
): Promise<UserActionState> {
  await requireAdmin();

  const values = formDataToObject(formData);

  try {
    await updateUser(userId, values);

    revalidatePath("/dashboard/users");
    revalidatePath(`/dashboard/users/${userId}/edit`);
    redirect("/dashboard/users");
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        fieldErrors: error.flatten().fieldErrors,
        error: "Please correct the highlighted fields",
      };
    }

    return {
      error:
        error instanceof Error
          ? error.message
          : "Failed to update user. Please try again.",
    };
  }
}