"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Role } from "@prisma/client";

import type { UserActionState } from "@/app/dashboard/users/actions";

type UserFormProps = {
  title: string;
  description: string;
  submitLabel: string;
  action: (
    prevState: UserActionState,
    formData: FormData
  ) => Promise<UserActionState>;
  initialValues?: {
    name?: string;
    email?: string;
    role?: Role;
  };
  isEditing?: boolean;
};

const initialState: UserActionState = {};

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center rounded-lg bg-black px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "Saving..." : label}
    </button>
  );
}

function FieldError({ errors }: { errors?: string[] }) {
  if (!errors || errors.length === 0) return null;

  return <p className="mt-1 text-sm text-red-600">{errors[0]}</p>;
}

export function UserForm({
  title,
  description,
  submitLabel,
  action,
  initialValues,
  isEditing = false,
}: UserFormProps) {
  const [state, formAction] = useActionState(action, initialState);

  return (
    <div className="mx-auto w-full max-w-2xl rounded-2xl border bg-white p-6 shadow-sm">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">{title}</h1>
        <p className="mt-1 text-sm text-gray-600">{description}</p>
      </div>

      <form action={formAction} className="space-y-5">
        {state.error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {state.error}
          </div>
        ) : null}

        <div>
          <label
            htmlFor="name"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Full name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            defaultValue={initialValues?.name ?? ""}
            className="w-full rounded-lg border px-3 py-2 text-sm outline-none ring-0 transition focus:border-black"
            placeholder="Enter full name"
          />
          <FieldError errors={state.fieldErrors?.name} />
        </div>

        <div>
          <label
            htmlFor="email"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            defaultValue={initialValues?.email ?? ""}
            className="w-full rounded-lg border px-3 py-2 text-sm outline-none ring-0 transition focus:border-black"
            placeholder="Enter email address"
          />
          <FieldError errors={state.fieldErrors?.email} />
        </div>

        <div>
          <label
            htmlFor="role"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Role
          </label>
          <select
            id="role"
            name="role"
            defaultValue={initialValues?.role ?? Role.STAFF}
            className="w-full rounded-lg border px-3 py-2 text-sm outline-none ring-0 transition focus:border-black"
          >
            <option value={Role.ADMIN}>ADMIN</option>
            <option value={Role.STAFF}>STAFF</option>
          </select>
          <FieldError errors={state.fieldErrors?.role} />
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            {isEditing ? "New password (optional)" : "Password"}
          </label>
          <input
            id="password"
            name="password"
            type="password"
            className="w-full rounded-lg border px-3 py-2 text-sm outline-none ring-0 transition focus:border-black"
            placeholder={
              isEditing
                ? "Leave blank to keep current password"
                : "Enter password"
            }
          />
          {isEditing ? (
            <p className="mt-1 text-xs text-gray-500">
              Leave blank if you do not want to change the current password.
            </p>
          ) : null}
          <FieldError errors={state.fieldErrors?.password} />
        </div>

        <div className="pt-2">
          <SubmitButton label={submitLabel} />
        </div>
      </form>
    </div>
  );
}