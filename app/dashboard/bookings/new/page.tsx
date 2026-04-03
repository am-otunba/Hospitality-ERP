import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { CreateBookingForm } from "@/components/bookings/create-booking-form";

export default async function NewBookingPage() {
  const [guests, rooms] = await Promise.all([
    prisma.guest.findMany({
      select: {
        id: true,
        firstName: true,
        lastName: true,
      },
      orderBy: [
        { firstName: "asc" },
        { lastName: "asc" },
      ],
    }),
    prisma.room.findMany({
      select: {
        id: true,
        roomNumber: true,
        type: true,
        price: true,
        status: true,
      },
      orderBy: {
        roomNumber: "asc",
      },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Create booking
          </h1>
          <p className="text-sm text-slate-600">
            Reserve a room for a guest over a date range.
          </p>
        </div>

        <Link
          href="/dashboard/bookings"
          className="text-sm font-medium text-slate-700 hover:text-slate-900"
        >
          Back to bookings
        </Link>
      </div>

      <CreateBookingForm guests={guests} rooms={rooms} />
    </div>
  );
}