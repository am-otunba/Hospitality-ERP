import Link from "next/link";
import { notFound } from "next/navigation";
import { getStayById } from "@/lib/services/stay.service";
import {
  checkOutStayAction,
  createChargeAction,
  createPaymentAction,
} from "@/app/dashboard/stays/actions";

type StayDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
  searchParams?: Promise<{
    error?: string;
  }>;
};

function formatDateTime(value: Date | string | null) {
  if (!value) return "—";

  const date = value instanceof Date ? value : new Date(value);

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function formatCurrency(value: number) {
  return `₦${value.toLocaleString()}`;
}

function getSettlementBadgeClasses(status: "PENDING" | "PARTIAL" | "PAID") {
  switch (status) {
    case "PAID":
      return "bg-emerald-100 text-emerald-700";
    case "PARTIAL":
      return "bg-amber-100 text-amber-700";
    case "PENDING":
    default:
      return "bg-red-100 text-red-700";
  }
}

export default async function StayDetailPage({
  params,
  searchParams,
}: StayDetailPageProps) {
  const { id } = await params;
  const resolvedSearchParams = searchParams ? await searchParams : {};
  const error = resolvedSearchParams?.error;

  const stay = await getStayById(id);

  if (!stay) {
    notFound();
  }

  const hasOutstandingBalance = stay.balance > 0;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="mb-2">
            <Link
              href="/dashboard/stays"
              className="text-sm text-slate-600 hover:text-slate-900"
            >
              ← Back to stays
            </Link>
          </div>

          <h1 className="text-2xl font-semibold text-slate-900">
            Stay details
          </h1>
          <p className="text-sm text-slate-600">
            Review occupancy, billing, and settlement for this stay.
          </p>
        </div>

        {stay.status === "ACTIVE" ? (
          <form action={checkOutStayAction.bind(null, stay.id)}>
            <button
              type="submit"
              className="inline-flex items-center rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
            >
              Check out guest
            </button>
          </form>
        ) : (
          <span className="inline-flex items-center rounded-md bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700">
            Completed
          </span>
        )}
      </div>

      {error ? (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      {stay.status === "ACTIVE" && hasOutstandingBalance ? (
        <div className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          This stay has an outstanding balance of{" "}
          <span className="font-semibold">{formatCurrency(stay.balance)}</span>.
          Checkout is allowed, but the stay will be completed with settlement
          status{" "}
          <span className="font-semibold">{stay.settlementStatus}</span> until
          full payment is recorded.
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border bg-white p-6">
          <h2 className="text-base font-semibold text-slate-900">
            Stay summary
          </h2>

          <dl className="mt-4 space-y-4 text-sm">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
              <dt className="text-slate-500">Stay ID</dt>
              <dd className="text-right font-medium text-slate-900">
                {stay.id}
              </dd>
            </div>

            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
              <dt className="text-slate-500">Occupancy status</dt>
              <dd className="text-right font-medium text-slate-900">
                {stay.status}
              </dd>
            </div>

            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
              <dt className="text-slate-500">Settlement status</dt>
              <dd className="text-right">
                <span
                  className={`inline-flex items-center rounded-md px-3 py-1 text-sm font-medium ${getSettlementBadgeClasses(
                    stay.settlementStatus
                  )}`}
                >
                  {stay.settlementStatus}
                </span>
              </dd>
            </div>

            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
              <dt className="text-slate-500">Check-in time</dt>
              <dd className="text-right font-medium text-slate-900">
                {formatDateTime(stay.checkInTime)}
              </dd>
            </div>

            <div className="flex items-start justify-between gap-4">
              <dt className="text-slate-500">Check-out time</dt>
              <dd className="text-right font-medium text-slate-900">
                {formatDateTime(stay.checkOutTime)}
              </dd>
            </div>
          </dl>
        </section>

        <section className="rounded-xl border bg-white p-6">
          <h2 className="text-base font-semibold text-slate-900">
            Guest details
          </h2>

          <dl className="mt-4 space-y-4 text-sm">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
              <dt className="text-slate-500">Name</dt>
              <dd className="text-right font-medium text-slate-900">
                {stay.guest.firstName} {stay.guest.lastName}
              </dd>
            </div>

            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
              <dt className="text-slate-500">Phone</dt>
              <dd className="text-right font-medium text-slate-900">
                {stay.guest.phone}
              </dd>
            </div>

            <div className="flex items-start justify-between gap-4">
              <dt className="text-slate-500">Email</dt>
              <dd className="text-right font-medium text-slate-900">
                {stay.guest.email ?? "—"}
              </dd>
            </div>
          </dl>
        </section>

        <section className="rounded-xl border bg-white p-6">
          <h2 className="text-base font-semibold text-slate-900">
            Room details
          </h2>

          <dl className="mt-4 space-y-4 text-sm">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
              <dt className="text-slate-500">Room number</dt>
              <dd className="text-right font-medium text-slate-900">
                {stay.room.roomNumber}
              </dd>
            </div>

            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
              <dt className="text-slate-500">Type</dt>
              <dd className="text-right font-medium text-slate-900">
                {stay.room.type}
              </dd>
            </div>

            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
              <dt className="text-slate-500">Price</dt>
              <dd className="text-right font-medium text-slate-900">
                {formatCurrency(stay.room.price)}
              </dd>
            </div>

            <div className="flex items-start justify-between gap-4">
              <dt className="text-slate-500">Room status</dt>
              <dd className="text-right font-medium text-slate-900">
                {stay.room.status}
              </dd>
            </div>
          </dl>
        </section>

        <section className="rounded-xl border bg-white p-6">
          <h2 className="text-base font-semibold text-slate-900">
            Booking linkage
          </h2>

          {stay.booking ? (
            <dl className="mt-4 space-y-4 text-sm">
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
                <dt className="text-slate-500">Booking ID</dt>
                <dd className="text-right font-medium text-slate-900">
                  {stay.booking.id}
                </dd>
              </div>

              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
                <dt className="text-slate-500">Booking status</dt>
                <dd className="text-right font-medium text-slate-900">
                  {stay.booking.status}
                </dd>
              </div>

              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
                <dt className="text-slate-500">Reserved check-in</dt>
                <dd className="text-right font-medium text-slate-900">
                  {formatDateTime(stay.booking.checkInDate)}
                </dd>
              </div>

              <div className="flex items-start justify-between gap-4">
                <dt className="text-slate-500">Reserved check-out</dt>
                <dd className="text-right font-medium text-slate-900">
                  {formatDateTime(stay.booking.checkOutDate)}
                </dd>
              </div>
            </dl>
          ) : (
            <div className="mt-4 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600">
              This stay was created as a walk-in and is not linked to a booking.
            </div>
          )}
        </section>

        <section className="rounded-xl border bg-white p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Charges
              </h2>
              <p className="text-sm text-slate-600">
                Manual service charges and the final room bill appear here.
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-4">
            {stay.charges.length === 0 ? (
              <p className="text-sm text-slate-600">No charges added yet.</p>
            ) : (
              <div className="space-y-3">
                {stay.charges.map((charge) => (
                  <div
                    key={charge.id}
                    className="flex items-center justify-between border-b border-slate-100 pb-2 text-sm"
                  >
                    <div>
                      <span className="block text-slate-700">
                        {charge.description}
                      </span>
                      <span className="text-xs text-slate-500">
                        {formatDateTime(charge.createdAt)}
                      </span>
                    </div>

                    <span className="font-medium text-slate-900">
                      {formatCurrency(charge.amount)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="border-t pt-4">
              <p className="text-xs text-slate-500">Total charges</p>
              <p className="text-lg font-semibold text-slate-900">
                {formatCurrency(stay.totalCharges)}
              </p>
            </div>

            {stay.balance > 0 ? (
              <div className="mt-4">
                <Link
                  href="/dashboard/finance/outstanding"
                  className="text-sm font-medium text-blue-600 hover:underline"
                >
                  View all outstanding balances →
                </Link>
              </div>
            ) : null}
          </div>

          {stay.status === "ACTIVE" ? (
            <form action={createChargeAction} className="mt-6 space-y-4">
              <input type="hidden" name="stayId" value={stay.id} />

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Description
                </label>
                <input
                  name="description"
                  type="text"
                  className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
                  placeholder="e.g. Laundry, Room service"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Amount (₦)
                </label>
                <input
                  name="amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
                  required
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
              >
                Add charge
              </button>
            </form>
          ) : null}
        </section>

        <section className="rounded-xl border bg-white p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Payments
              </h2>
              <p className="text-sm text-slate-600">
                Record guest payments and monitor settlement.
              </p>
            </div>

            <span
              className={`inline-flex items-center rounded-md px-3 py-2 text-sm font-medium ${getSettlementBadgeClasses(
                stay.settlementStatus
              )}`}
            >
              {stay.settlementStatus}
            </span>
          </div>

          <div className="mt-4 space-y-4">
            {stay.payments.length === 0 ? (
              <p className="text-sm text-slate-600">No payments recorded yet.</p>
            ) : (
              <div className="space-y-3">
                {stay.payments.map((payment) => (
                  <div
                    key={payment.id}
                    className="flex items-center justify-between border-b border-slate-100 pb-2 text-sm"
                  >
                    <div>
                      <span className="block text-slate-700">
                        {payment.method}
                        {payment.note ? ` — ${payment.note}` : ""}
                      </span>
                      <span className="text-xs text-slate-500">
                        {formatDateTime(payment.createdAt)}
                      </span>
                    </div>

                    <span className="font-medium text-slate-900">
                      {formatCurrency(payment.amount)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="grid gap-4 border-t pt-4 sm:grid-cols-3">
              <div>
                <p className="text-xs text-slate-500">Total charges</p>
                <p className="text-lg font-semibold text-slate-900">
                  {formatCurrency(stay.totalCharges)}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Total paid</p>
                <p className="text-lg font-semibold text-slate-900">
                  {formatCurrency(stay.totalPayments)}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Balance</p>
                <p
                  className={`text-lg font-semibold ${
                    stay.balance > 0 ? "text-amber-700" : "text-emerald-700"
                  }`}
                >
                  {formatCurrency(stay.balance)}
                </p>
              </div>
            </div>
          </div>

          {stay.balance > 0 ? (
            <form action={createPaymentAction} className="mt-6 space-y-4">
              <input type="hidden" name="stayId" value={stay.id} />

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Amount (₦)
                </label>
                <input
                  name="amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  max={stay.balance}
                  className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Payment method
                </label>
                <select
                  name="method"
                  className="mt-1 w-full rounded-md border bg-white px-3 py-2 text-sm"
                  required
                  defaultValue="CASH"
                >
                  <option value="CASH">Cash</option>
                  <option value="CARD">Card</option>
                  <option value="TRANSFER">Transfer</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Note
                </label>
                <input
                  name="note"
                  type="text"
                  className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
                  placeholder="Optional note"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
              >
                Record payment
              </button>
            </form>
          ) : null}
        </section>

        {stay.status === "COMPLETED" ? (
          <section className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 lg:col-span-2">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-emerald-700">Settlement summary</p>
                <p className="mt-1 text-sm text-emerald-800">
                  This stay has been checked out with settlement state{" "}
                  <span className="font-semibold">{stay.settlementStatus}</span>.
                </p>
              </div>

              <span
                className={`inline-flex items-center rounded-md px-3 py-2 text-sm font-medium ${getSettlementBadgeClasses(
                  stay.settlementStatus
                )}`}
              >
                {stay.settlementStatus}
              </span>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <p className="text-xs text-emerald-700/80">Final bill</p>
                <p className="text-xl font-semibold text-emerald-900">
                  {formatCurrency(stay.totalCharges)}
                </p>
              </div>

              <div>
                <p className="text-xs text-emerald-700/80">Paid</p>
                <p className="text-xl font-semibold text-emerald-900">
                  {formatCurrency(stay.totalPayments)}
                </p>
              </div>

              <div>
                <p className="text-xs text-emerald-700/80">Balance</p>
                <p
                  className={`text-xl font-semibold ${
                    stay.balance > 0 ? "text-amber-700" : "text-emerald-900"
                  }`}
                >
                  {formatCurrency(stay.balance)}
                </p>
              </div>
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}