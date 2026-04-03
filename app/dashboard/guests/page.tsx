import Link from "next/link";
import { getGuests } from "@/lib/services/guest.service";

export default async function GuestsPage() {
  const guests = await getGuests();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Guests</h1>
          <p className="text-sm text-slate-600">
            Manage guest profiles in the system.
          </p>
        </div>

        <Link
          href="/dashboard/guests/new"
          className="inline-flex items-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
        >
          Create guest
        </Link>
      </div>

      {guests.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <h2 className="text-lg font-medium text-slate-900">No guests yet</h2>
          <p className="mt-2 text-sm text-slate-600">
            Create your first guest profile to get started.
          </p>

          <div className="mt-6">
            <Link
              href="/dashboard/guests/new"
              className="inline-flex items-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
            >
              Create guest
            </Link>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
                  Full name
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
                  Email
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
                  Phone
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
                  Created
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200">
              {guests.map((guest) => (
                <tr key={guest.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-sm text-slate-900">
                    {guest.firstName} {guest.lastName}
                  </td>

                  <td className="px-4 py-3 text-sm text-slate-600">
                    {guest.email ?? "—"}
                  </td>

                  <td className="px-4 py-3 text-sm text-slate-600">
                    {guest.phone}
                  </td>

                  <td className="px-4 py-3 text-sm text-slate-600">
                    {new Intl.DateTimeFormat("en-NG", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    }).format(new Date(guest.createdAt))}
                  </td>

                  <td className="px-4 py-3">
                    <Link
                      href={`/dashboard/guests/${guest.id}/edit`}
                      className="inline-flex items-center rounded-md border px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}