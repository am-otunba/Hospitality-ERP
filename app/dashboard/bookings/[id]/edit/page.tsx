import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getBookingById } from "@/lib/services/booking.service";
import { EditBookingForm } from "@/components/bookings/edit-booking-form";

type EditBookingPageProps = {
  params: Promise<{
    id: string;
  }>;
};

function toDateInputValue(date: Date) {
  return new Date(date).toISOString().split("T")[0];
}

export default async function EditBookingPage({
  params,
}: EditBookingPageProps) {
  const { id } = await params;

  const [booking, guests, rooms] = await Promise.all([
    getBookingById(id),
    prisma.guest.findMany({
      select: {
        id: true,
        firstName: true,
        lastName: true,
      },
      orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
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

  if (!booking) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Edit booking
          </h1>
          <p className="text-sm text-slate-600">
            Update reservation details, dates, room, or status.
          </p>
        </div>

        <Link
          href="/dashboard/bookings"
          className="text-sm font-medium text-slate-700 hover:text-slate-900"
        >
          Back to bookings
        </Link>
      </div>

      <EditBookingForm
        booking={{
          id: booking.id,
          guestId: booking.guestId,
          roomId: booking.roomId,
          checkInDate: toDateInputValue(booking.checkInDate),
          checkOutDate: toDateInputValue(booking.checkOutDate),
          status: booking.status,
        }}
        guests={guests}
        rooms={rooms}
      />
    </div>
  );
}