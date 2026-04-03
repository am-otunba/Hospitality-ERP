"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import {
  updateBookingAction,
  type UpdateBookingFormState,
} from "@/app/dashboard/bookings/[id]/edit/actions";

type GuestOption = {
  id: string;
  firstName: string;
  lastName: string;
};

type RoomOption = {
  id: string;
  roomNumber: string;
  type: string;
  price: number;
  status: "AVAILABLE" | "OCCUPIED" | "MAINTENANCE";
};

type BookingFormData = {
  id: string;
  guestId: string;
  roomId: string;
  checkInDate: string;
  checkOutDate: string;
  status: "PENDING" | "CONFIRMED" | "CANCELLED";
};

type EditBookingFormProps = {
  booking: BookingFormData;
  guests: GuestOption[];
  rooms: RoomOption[];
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

type FieldErrorProps = {
  id: string;
  error?: string[];
};

function FieldError({ id, error }: FieldErrorProps) {
  if (!error?.length) return null;

  return (
    <p id={id} className="text-sm text-red-600">
      {error[0]}
    </p>
  );
}

export function EditBookingForm({
  booking,
  guests,
  rooms,
}: EditBookingFormProps) {
  const initialState: UpdateBookingFormState = {
    error: null,
    values: {
      guestId: booking.guestId,
      roomId: booking.roomId,
      checkInDate: booking.checkInDate,
      checkOutDate: booking.checkOutDate,
      status: booking.status,
    },
  };

  const updateBookingWithId = updateBookingAction.bind(null, booking.id);
  const [state, formAction] = useActionState(
    updateBookingWithId,
    initialState
  );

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
        <div className="space-y-2">
          <label
            htmlFor="guestId"
            className="block text-sm font-medium text-slate-700"
          >
            Guest
          </label>

          <select
            id="guestId"
            name="guestId"
            defaultValue={state.values?.guestId ?? ""}
            aria-invalid={!!state.fieldErrors?.guestId?.length}
            aria-describedby={
              state.fieldErrors?.guestId?.length ? "guestId-error" : undefined
            }
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
          >
            <option value="">Select a guest</option>
            {guests.map((guest) => (
              <option key={guest.id} value={guest.id}>
                {guest.firstName} {guest.lastName}
              </option>
            ))}
          </select>

          <FieldError id="guestId-error" error={state.fieldErrors?.guestId} />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="roomId"
            className="block text-sm font-medium text-slate-700"
          >
            Room
          </label>

          <select
            id="roomId"
            name="roomId"
            defaultValue={state.values?.roomId ?? ""}
            aria-invalid={!!state.fieldErrors?.roomId?.length}
            aria-describedby={
              state.fieldErrors?.roomId?.length ? "roomId-error" : undefined
            }
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
          >
            <option value="">Select a room</option>
            {rooms.map((room) => (
              <option key={room.id} value={room.id}>
                Room {room.roomNumber} — {room.type} — ₦
                {room.price.toLocaleString("en-NG")}
                {room.status === "MAINTENANCE" ? " (Maintenance)" : ""}
              </option>
            ))}
          </select>

          <FieldError id="roomId-error" error={state.fieldErrors?.roomId} />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="checkInDate"
            className="block text-sm font-medium text-slate-700"
          >
            Check-in date
          </label>

          <input
            id="checkInDate"
            name="checkInDate"
            type="date"
            defaultValue={state.values?.checkInDate ?? ""}
            aria-invalid={!!state.fieldErrors?.checkInDate?.length}
            aria-describedby={
              state.fieldErrors?.checkInDate?.length
                ? "checkInDate-error"
                : undefined
            }
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
          />

          <FieldError
            id="checkInDate-error"
            error={state.fieldErrors?.checkInDate}
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="checkOutDate"
            className="block text-sm font-medium text-slate-700"
          >
            Check-out date
          </label>

          <input
            id="checkOutDate"
            name="checkOutDate"
            type="date"
            defaultValue={state.values?.checkOutDate ?? ""}
            aria-invalid={!!state.fieldErrors?.checkOutDate?.length}
            aria-describedby={
              state.fieldErrors?.checkOutDate?.length
                ? "checkOutDate-error"
                : undefined
            }
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
          />

          <FieldError
            id="checkOutDate-error"
            error={state.fieldErrors?.checkOutDate}
          />
        </div>

        <div className="space-y-2 md:col-span-2">
          <label
            htmlFor="status"
            className="block text-sm font-medium text-slate-700"
          >
            Status
          </label>

          <select
            id="status"
            name="status"
            defaultValue={state.values?.status ?? "PENDING"}
            aria-invalid={!!state.fieldErrors?.status?.length}
            aria-describedby={
              state.fieldErrors?.status?.length ? "status-error" : undefined
            }
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
          >
            <option value="PENDING">PENDING</option>
            <option value="CONFIRMED">CONFIRMED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>

          <FieldError id="status-error" error={state.fieldErrors?.status} />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <SubmitButton />
      </div>
    </form>
  );
}