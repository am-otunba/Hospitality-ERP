import Link from "next/link";
import { getBookings } from "@/lib/services/booking.service";
import { checkInFromBookingAction } from "@/app/dashboard/stays/actions";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-NG", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(date));
}

function getBookingStatusBadgeClass(
  status: "PENDING" | "CONFIRMED" | "CANCELLED"
) {
  switch (status) {
    case "CONFIRMED":
      return "bg-emerald-100 text-emerald-700";
    case "CANCELLED":
      return "bg-red-100 text-red-700";
    case "PENDING":
    default:
      return "bg-amber-100 text-amber-700";
  }
}

function getStayStateBadge(
  stay: { status: "ACTIVE" | "COMPLETED" } | null
) {
  if (!stay) {
    return {
      label: "Not checked in",
      className: "bg-slate-100 text-slate-700",
    };
  }

  if (stay.status === "ACTIVE") {
    return {
      label: "In stay",
      className: "bg-blue-100 text-blue-700",
    };
  }

  return {
    label: "Completed",
    className: "bg-purple-100 text-purple-700",
  };
}

export default async function BookingsPage() {
  const bookings = await getBookings();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Bookings</h1>
          <p className="text-sm text-slate-600">
            Manage room reservations and monitor check-in progress.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/bookings/history"
            className="inline-flex items-center rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Booking History
          </Link>

          <Link
            href="/dashboard/bookings/new"
            className="inline-flex items-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            Create booking
          </Link>
        </div>
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <h2 className="text-lg font-medium text-slate-900">
            No active bookings
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Upcoming and in-progress bookings will appear here.
          </p>

          <div className="mt-6 flex items-center justify-center gap-3">
            <Link
              href="/dashboard/bookings/history"
              className="inline-flex items-center rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              View Booking History
            </Link>

            <Link
              href="/dashboard/bookings/new"
              className="inline-flex items-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
            >
              Create booking
            </Link>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
                  Guest
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
                  Room
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
                  Check-in
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
                  Check-out
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
                  Booking status
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
                  Stay state
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
                  Created
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200">
              {bookings.map((booking) => {
                const stayState = getStayStateBadge(booking.stay);

                return (
                  <tr key={booking.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-sm text-slate-900">
                      {booking.guest.firstName} {booking.guest.lastName}
                    </td>

                    <td className="px-4 py-3 text-sm text-slate-600">
                      Room {booking.room.roomNumber}
                    </td>

                    <td className="px-4 py-3 text-sm text-slate-600">
                      {formatDate(booking.checkInDate)}
                    </td>

                    <td className="px-4 py-3 text-sm text-slate-600">
                      {formatDate(booking.checkOutDate)}
                    </td>

                    <td className="px-4 py-3 text-sm">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getBookingStatusBadgeClass(
                          booking.status
                        )}`}
                      >
                        {booking.status}
                      </span>
                    </td>

                    <td className="px-4 py-3 text-sm">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${stayState.className}`}
                      >
                        {stayState.label}
                      </span>
                    </td>

                    <td className="px-4 py-3 text-sm text-slate-600">
                      {formatDate(booking.createdAt)}
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/dashboard/bookings/${booking.id}/edit`}
                          className="inline-flex items-center rounded-md border px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          Edit
                        </Link>

                        {booking.status !== "CANCELLED" && booking.stay === null ? (
                          <form action={checkInFromBookingAction.bind(null, booking.id)}>
                            <button
                              type="submit"
                              className="inline-flex items-center rounded-md bg-slate-900 px-3 py-1 text-xs font-medium text-white hover:bg-slate-800"
                            >
                              Check in
                            </button>
                          </form>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}