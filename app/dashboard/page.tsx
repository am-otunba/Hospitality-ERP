import Link from "next/link";
import { getDashboardKpis } from "@/lib/services/dashboard.service";

function formatCurrency(value: number) {
  return `₦${value.toLocaleString()}`;
}

function KpiCard({
  title,
  value,
  helper,
}: {
  title: string;
  value: string | number;
  helper?: string;
}) {
  return (
    <div className="rounded-xl border bg-white p-6 shadow-sm">
      <p className="text-sm text-slate-500">{title}</p>
      <p className="mt-2 text-3xl font-semibold text-slate-900">{value}</p>
      {helper ? <p className="mt-2 text-sm text-slate-600">{helper}</p> : null}
    </div>
  );
}

export default async function DashboardPage() {
  const kpis = await getDashboardKpis();

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-600">
            Live operational snapshot for occupancy, stays, and hotel finances.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/dashboard/stays"
            className="inline-flex items-center rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            View stays
          </Link>

          <Link
            href="/dashboard/finance/outstanding"
            className="inline-flex items-center rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Outstanding balances
          </Link>
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Occupancy Metrics
          </h2>
          <p className="text-sm text-slate-600">
            Monitor room availability and current hotel utilization.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            title="Total Rooms"
            value={kpis.occupancy.totalRooms}
            helper="All rooms currently configured in the system."
          />

          <KpiCard
            title="Occupied Rooms"
            value={kpis.occupancy.occupiedRooms}
            helper="Rooms currently assigned to active stays."
          />

          <KpiCard
            title="Available Rooms"
            value={kpis.occupancy.availableRooms}
            helper="Rooms ready for reservation or walk-in check-in."
          />

          <KpiCard
            title="Occupancy Rate"
            value={`${kpis.occupancy.occupancyRate}%`}
            helper="Occupied rooms as a percentage of total rooms."
          />
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Stay Metrics</h2>
          <p className="text-sm text-slate-600">
            Track current occupancy operations and today’s stay movement.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            title="Active Stays"
            value={kpis.stays.activeStays}
            helper="Guests currently checked in."
          />

          <KpiCard
            title="Completed Stays Today"
            value={kpis.stays.completedStaysToday}
            helper="Guests successfully checked out today."
          />

          <KpiCard
            title="Today's Check-ins"
            value={kpis.stays.todayCheckIns}
            helper="Stays that started today."
          />

          <KpiCard
            title="Today's Check-outs"
            value={kpis.stays.todayCheckOuts}
            helper="Stays that ended today."
          />
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Financial Metrics
          </h2>
          <p className="text-sm text-slate-600">
            View billed revenue, collected cash, and current receivables.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            title="Total Charges"
            value={formatCurrency(kpis.financials.totalCharges)}
            helper="All charges billed across stays."
          />

          <KpiCard
            title="Total Payments"
            value={formatCurrency(kpis.financials.totalPayments)}
            helper="All guest payments collected so far."
          />

          <KpiCard
            title="Outstanding Balances"
            value={formatCurrency(kpis.financials.outstandingBalances)}
            helper="Unsettled amount still owed across all stays."
          />

          <KpiCard
            title="Unpaid Completed Stays"
            value={kpis.financials.unpaidCompletedStays}
            helper="Checked-out stays still carrying a balance."
          />
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <h3 className="text-base font-semibold text-slate-900">
            Operational Summary
          </h3>

          <dl className="mt-4 space-y-4 text-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <dt className="text-slate-500">Current active stays</dt>
              <dd className="font-medium text-slate-900">
                {kpis.stays.activeStays}
              </dd>
            </div>

            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <dt className="text-slate-500">Occupied rooms</dt>
              <dd className="font-medium text-slate-900">
                {kpis.occupancy.occupiedRooms}
              </dd>
            </div>

            <div className="flex items-center justify-between">
              <dt className="text-slate-500">Available rooms</dt>
              <dd className="font-medium text-slate-900">
                {kpis.occupancy.availableRooms}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <h3 className="text-base font-semibold text-slate-900">
            Financial Summary
          </h3>

          <dl className="mt-4 space-y-4 text-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <dt className="text-slate-500">Revenue billed</dt>
              <dd className="font-medium text-slate-900">
                {formatCurrency(kpis.financials.totalCharges)}
              </dd>
            </div>

            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <dt className="text-slate-500">Cash collected</dt>
              <dd className="font-medium text-slate-900">
                {formatCurrency(kpis.financials.totalPayments)}
              </dd>
            </div>

            <div className="flex items-center justify-between">
              <dt className="text-slate-500">Still outstanding</dt>
              <dd className="font-medium text-amber-700">
                {formatCurrency(kpis.financials.outstandingBalances)}
              </dd>
            </div>
          </dl>
        </div>
      </section>
    </div>
  );
}