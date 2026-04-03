"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import {
  updateGuestAction,
  type UpdateGuestFormState,
} from "@/app/dashboard/guests/[id]/edit/actions";

type EditGuestFormProps = {
  guest: {
    id: string;
    firstName: string;
    lastName: string;
    email: string | null;
    phone: string;
  };
};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "Saving..." : "Save changes"}
    </button>
  );
}

type FieldProps = {
  label: string;
  name: "firstName" | "lastName" | "email" | "phone";
  type?: string;
  defaultValue?: string;
  error?: string[];
  required?: boolean;
};

function Field({
  label,
  name,
  type = "text",
  defaultValue,
  error,
  required = false,
}: FieldProps) {
  return (
    <div className="space-y-2">
      <label
        htmlFor={name}
        className="block text-sm font-medium text-slate-700"
      >
        {label}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue}
        required={required}
        aria-invalid={!!error?.length}
        aria-describedby={error?.length ? `${name}-error` : undefined}
        className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
      />

      {error?.length ? (
        <p id={`${name}-error`} className="text-sm text-red-600">
          {error[0]}
        </p>
      ) : null}
    </div>
  );
}

export function EditGuestForm({ guest }: EditGuestFormProps) {
  const initialState: UpdateGuestFormState = {
    error: null,
    values: {
      firstName: guest.firstName,
      lastName: guest.lastName,
      email: guest.email ?? "",
      phone: guest.phone,
    },
  };

  const updateGuestWithId = updateGuestAction.bind(null, guest.id);
  const [state, formAction] = useActionState(updateGuestWithId, initialState);

  return (
    <form
      action={formAction}
      className="space-y-6 rounded-xl border bg-white p-6 shadow-sm"
    >
      {state.error ? (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </div>
      ) : null}

      <div className="grid gap-6 md:grid-cols-2">
        <Field
          label="First name"
          name="firstName"
          required
          defaultValue={state.values?.firstName ?? ""}
          error={state.fieldErrors?.firstName}
        />

        <Field
          label="Last name"
          name="lastName"
          required
          defaultValue={state.values?.lastName ?? ""}
          error={state.fieldErrors?.lastName}
        />

        <Field
          label="Email"
          name="email"
          type="email"
          defaultValue={state.values?.email ?? ""}
          error={state.fieldErrors?.email}
        />

        <Field
          label="Phone"
          name="phone"
          type="tel"
          required
          defaultValue={state.values?.phone ?? ""}
          error={state.fieldErrors?.phone}
        />
      </div>

      <div className="flex items-center gap-3">
        <SubmitButton />
      </div>
    </form>
  );
}
