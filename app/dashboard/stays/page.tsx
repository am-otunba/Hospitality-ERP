import Link from "next/link";
import { getActiveStays } from "@/lib/services/stay.service";
import { StayTable } from "@/components/stays/stay-table";

export default async function StaysPage() {
  const stays = await getActiveStays();

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Active stays
          </h1>
          <p className="text-sm text-slate-600">
            Monitor guests currently checked in and manage departures.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/stays/history"
            className="inline-flex items-center rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Stay History
          </Link>

          <Link
            href="/dashboard/stays/walk-in"
            className="inline-flex items-center rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
          >
            Walk-in Check-in
          </Link>
        </div>
      </div>

      {stays.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <h2 className="text-lg font-medium text-slate-900">
            No active stays
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Checked-in guests will appear here.
          </p>
        </div>
      ) : (
        <StayTable stays={stays} />
      )}
    </div>
  );

}