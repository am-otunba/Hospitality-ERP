"use client";

import Link from "next/link";
import { useTransition } from "react";
import { checkOutStayAction } from "@/app/dashboard/stays/actions";

type StayRow = {
  id: string;
  checkInTime: Date;
  status: "ACTIVE" | "COMPLETED";
  guest: {
    firstName: string;
    lastName: string;
    phone: string;
  };
  room: {
    roomNumber: string;
    type: string;
  };
  booking: {
    id: string;
  } | null;
};

type StayTableProps = {
  stays: StayRow[];
};

function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat("en-NG", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(date));
}

export function StayTable({ stays }: StayTableProps) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
      <table className="min-w-full divide-y divide-slate-200">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
              Guest
            </th>
            <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
              Phone
            </th>
            <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
              Room
            </th>
            <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
              Check-in time
            </th>
            <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
              Source
            </th>
            <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
              Status
            </th>
            <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
              Actions
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-200">
          {stays.map((stay) => (
            <tr key={stay.id} className="hover:bg-slate-50">
              <td className="px-4 py-3 text-sm text-slate-900">
                {stay.guest.firstName} {stay.guest.lastName}
              </td>

              <td className="px-4 py-3 text-sm text-slate-600">
                {stay.guest.phone}
              </td>

              <td className="px-4 py-3 text-sm text-slate-600">
                Room {stay.room.roomNumber} — {stay.room.type}
              </td>

              <td className="px-4 py-3 text-sm text-slate-600">
                {formatDateTime(stay.checkInTime)}
              </td>

              <td className="px-4 py-3 text-sm text-slate-600">
                {stay.booking ? "Booking" : "Walk-in"}
              </td>

              <td className="px-4 py-3 text-sm">
                <span
                  className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                    stay.status === "ACTIVE"
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {stay.status}
                </span>
              </td>

              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <Link
                    href={`/dashboard/stays/${stay.id}`}
                    className="text-xs font-medium text-blue-600 hover:text-blue-800"
                  >
                    View
                  </Link>

                  {stay.status === "ACTIVE" ? (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() =>
                        startTransition(async () => {
                          await checkOutStayAction(stay.id);
                        })
                      }
                      className="inline-flex items-center rounded-md border px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isPending ? "Processing..." : "Check out"}
                    </button>
                  ) : (
                    <span className="text-xs text-slate-500">Completed</span>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}