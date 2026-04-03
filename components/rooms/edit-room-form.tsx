"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";

import {
  updateRoomAction,
  type UpdateRoomFormState,
} from "@/app/dashboard/rooms/[id]/edit/actions";

type EditRoomFormProps = {
  room: {
    id: string;
    roomNumber: string;
    type: string;
    price: number;
    status: "AVAILABLE" | "OCCUPIED" | "MAINTENANCE";
  };
};

const initialState: UpdateRoomFormState = {
  error: null,
};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "Saving..." : "Save changes"}
    </button>
  );
}

export default function EditRoomForm({ room }: EditRoomFormProps) {
  const updateActionWithId = updateRoomAction.bind(null, room.id);
  const [state, formAction] = useActionState(updateActionWithId, initialState);

  return (
    <form action={formAction} className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <label
            htmlFor="roomNumber"
            className="block text-sm font-medium text-slate-700"
          >
            Room number
          </label>
          <input
            id="roomNumber"
            name="roomNumber"
            type="text"
            required
            defaultValue={room.roomNumber}
            className="block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-900"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="type"
            className="block text-sm font-medium text-slate-700"
          >
            Room type
          </label>
          <input
            id="type"
            name="type"
            type="text"
            required
            defaultValue={room.type}
            className="block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-900"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="price"
            className="block text-sm font-medium text-slate-700"
          >
            Price (NGN)
          </label>
          <input
            id="price"
            name="price"
            type="number"
            inputMode="decimal"
            min="0.01"
            step="0.01"
            required
            defaultValue={room.price}
            className="block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-900"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="status"
            className="block text-sm font-medium text-slate-700"
          >
            Status
          </label>
          <select
            id="status"
            name="status"
            defaultValue={room.status}
            className="block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-900"
          >
            <option value="AVAILABLE">AVAILABLE</option>
            <option value="OCCUPIED">OCCUPIED</option>
            <option value="MAINTENANCE">MAINTENANCE</option>
          </select>
        </div>
      </div>

      {state.error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </div>
      ) : null}

      <div className="flex items-center gap-3">
        <SubmitButton />
      </div>
    </form>
  );
}