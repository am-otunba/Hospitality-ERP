import { prisma } from "@/lib/prisma";
import { createWalkInCheckInAction } from "../actions";

type WalkInCheckInPageProps = {
  searchParams?: Promise<{
    error?: string;
  }>;
};

export default async function WalkInCheckInPage({
  searchParams,
}: WalkInCheckInPageProps) {
  const params = searchParams ? await searchParams : {};
  const error = params?.error;

  const [guests, rooms] = await Promise.all([
    prisma.guest.findMany({
      orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
    }),
    prisma.room.findMany({
      where: {
        status: "AVAILABLE",
      },
      orderBy: {
        roomNumber: "asc",
      },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Walk-in Check-in</h1>
          <p className="text-sm text-muted-foreground">
            Check in a guest directly without creating a booking first.
          </p>
        </div>
      </div>

      {error ? (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <form action={createWalkInCheckInAction} className="max-w-xl space-y-6 rounded-lg border bg-white p-6 shadow-sm">
        <div className="space-y-2">
          <label htmlFor="guestId" className="block text-sm font-medium text-gray-700">
            Guest
          </label>
          <select
            id="guestId"
            name="guestId"
            defaultValue=""
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-black"
            required
          >
            <option value="" disabled>
              Select guest
            </option>
            {guests.map((guest) => (
              <option key={guest.id} value={guest.id}>
                {guest.firstName} {guest.lastName} - {guest.phone}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label htmlFor="roomId" className="block text-sm font-medium text-gray-700">
            Room
          </label>
          <select
            id="roomId"
            name="roomId"
            defaultValue=""
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-black"
            required
          >
            <option value="" disabled>
              Select room
            </option>
            {rooms.map((room) => (
              <option key={room.id} value={room.id}>
                Room {room.roomNumber} - {room.type} - ₦{room.price.toLocaleString()}
              </option>
            ))}
          </select>
        </div>

        <div>
          <button
            type="submit"
            className="inline-flex items-center rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
          >
            Check in guest
          </button>
        </div>
      </form>
    </div>
  );
}