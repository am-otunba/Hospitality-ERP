import Link from "next/link";

import RoomsTable from "@/components/rooms/rooms-table";
import { getRooms } from "@/lib/services/room.service";

export default async function RoomsPage() {
  const rooms = await getRooms();

  return (
    <section className="space-y-6">
      <div className="flex items-start justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <p className="text-sm text-slate-500">Module</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
            Rooms
          </h2>
          <p className="mt-3 text-slate-600">
            Manage room inventory, pricing, and operational status across the hotel.
          </p>
        </div>

        <Link
          href="/dashboard/rooms/new"
          className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800"
        >
          Add room
        </Link>
      </div>

      <RoomsTable rooms={rooms} />
    </section>
  );
}