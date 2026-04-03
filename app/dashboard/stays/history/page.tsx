import Link from "next/link";
import { getCompletedStays } from "@/lib/services/stay.service";
import { StayTable } from "@/components/stays/stay-table";

export default async function StayHistoryPage() {
  const stays = await getCompletedStays();

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Stay history
          </h1>
          <p className="text-sm text-slate-600">
            Review completed stays and past occupancy records.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/stays"
            className="inline-flex items-center rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Active Stays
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
            No completed stays yet
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Checked-out guests will appear here once stays are completed.
          </p>
        </div>
      ) : (
        <StayTable stays={stays} />
      )}
    </div>
  );
}