import Link from "next/link";
import { notFound } from "next/navigation";

import EditRoomForm from "@/components/rooms/edit-room-form";
import { RoomServiceError, getRoomById } from "@/lib/services/room.service";

type EditRoomPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditRoomPage({ params }: EditRoomPageProps) {
  const { id } = await params;

  try {
    const room = await getRoomById(id);

    return (
      <section className="space-y-6">
        <div className="flex items-start justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <p className="text-sm text-slate-500">Rooms</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
              Edit Room
            </h2>
            <p className="mt-3 text-slate-600">
              Update room details, pricing, and operational status.
            </p>
          </div>

          <Link
            href="/dashboard/rooms"
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Back to rooms
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <EditRoomForm room={room} />
        </div>
      </section>
    );
  } catch (error) {
    if (error instanceof RoomServiceError) {
      notFound();
    }

    throw error;
  }
}