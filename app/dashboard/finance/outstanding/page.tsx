import Link from "next/link";
import { getOutstandingStays } from "@/lib/services/finance.service";

function formatCurrency(value: number) {
  return `₦${value.toLocaleString()}`;
}

function getStatusBadge(status: "ACTIVE" | "COMPLETED") {
  return status === "ACTIVE"
    ? "bg-blue-100 text-blue-700"
    : "bg-red-100 text-red-700";
}

function getSettlementBadge(status: "PENDING" | "PARTIAL" | "PAID") {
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

function getUrgencyText(status: "ACTIVE" | "COMPLETED") {
  return status === "ACTIVE"
    ? "In-house with outstanding balance"
    : "Left without full settlement";
}

export default async function OutstandingPage() {
  const stays = await getOutstandingStays();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">
          Outstanding Balances
        </h1>
        <p className="text-sm text-slate-600">
          Monitor unpaid and partially paid stays across active and completed
          occupancy records.
        </p>
      </div>

      {stays.length === 0 ? (
        <div className="rounded-lg border bg-white p-6 text-sm text-slate-600">
          No outstanding balances.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-225 text-sm">
              <thead className="border-b bg-slate-50 text-left text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-medium">Guest</th>
                  <th className="px-4 py-3 font-medium">Room</th>
                  <th className="px-4 py-3 font-medium">Stay Status</th>
                  <th className="px-4 py-3 font-medium">Settlement</th>
                  <th className="px-4 py-3 font-medium">Charges</th>
                  <th className="px-4 py-3 font-medium">Paid</th>
                  <th className="px-4 py-3 font-medium">Balance</th>
                  <th className="px-4 py-3 font-medium">Context</th>
                </tr>
              </thead>

              <tbody>
                {stays.map((stay) => (
                  <tr
                    key={stay.id}
                    className={`border-b ${
                      stay.status === "COMPLETED" ? "bg-red-50/60" : "bg-white"
                    }`}
                  >
                    <td className="px-4 py-3">
                      <Link
                        href={`/dashboard/stays/${stay.id}`}
                        className="font-medium text-slate-900 hover:text-blue-600 hover:underline"
                      >
                        {stay.guest.firstName} {stay.guest.lastName}
                      </Link>
                    </td>

                    <td className="px-4 py-3 text-slate-700">
                      {stay.room.roomNumber}
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-md px-2 py-1 text-xs font-medium ${getStatusBadge(
                          stay.status
                        )}`}
                      >
                        {stay.status}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-md px-2 py-1 text-xs font-medium ${getSettlementBadge(
                          stay.settlementStatus
                        )}`}
                      >
                        {stay.settlementStatus}
                      </span>
                    </td>

                    <td className="px-4 py-3 text-slate-700">
                      {formatCurrency(stay.totalCharges)}
                    </td>

                    <td className="px-4 py-3 text-slate-700">
                      {formatCurrency(stay.totalPayments)}
                    </td>

                    <td className="px-4 py-3 font-semibold text-red-600">
                      {formatCurrency(stay.balance)}
                    </td>

                    <td className="px-4 py-3 text-slate-600">
                      {getUrgencyText(stay.status)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}