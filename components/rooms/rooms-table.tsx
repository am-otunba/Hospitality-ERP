import Link from "next/link";

type RoomRow = {
  id: string;
  roomNumber: string;
  type: string;
  price: number;
  status: "AVAILABLE" | "OCCUPIED" | "MAINTENANCE";
  createdAt: Date;
};

type RoomsTableProps = {
  rooms: RoomRow[];
};

function getStatusClasses(status: RoomRow["status"]) {
  switch (status) {
    case "AVAILABLE":
      return "bg-green-50 text-green-700 ring-1 ring-inset ring-green-200";
    case "OCCUPIED":
      return "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200";
    case "MAINTENANCE":
      return "bg-red-50 text-red-700 ring-1 ring-inset ring-red-200";
    default:
      return "bg-slate-50 text-slate-700 ring-1 ring-inset ring-slate-200";
  }
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(amount);
}

export default function RoomsTable({ rooms }: RoomsTableProps) {
  if (rooms.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <h3 className="text-lg font-semibold text-slate-900">No rooms yet</h3>
        <p className="mt-2 text-sm text-slate-600">
          Start by creating your first room to begin managing inventory.
        </p>

        <Link
          href="/dashboard/rooms/new"
          className="mt-4 inline-flex rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white"
        >
          Create first room
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-6 py-4">
        <h3 className="text-base font-semibold text-slate-900">Room Inventory</h3>
        <p className="mt-1 text-sm text-slate-500">
          View all rooms and their current operational status.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Room Number
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Price
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Created
              </th>
              <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 bg-white">
            {rooms.map((room) => (
              <tr key={room.id} className="hover:bg-slate-50">
                <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-slate-900">
                  {room.roomNumber}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-700">
                  {room.type}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-700">
                  {formatCurrency(room.price)}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getStatusClasses(
                      room.status
                    )}`}
                  >
                    {room.status}
                  </span>
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">
                  {new Date(room.createdAt).toLocaleDateString("en-NG", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-right text-sm">
                  <Link
                    href={`/dashboard/rooms/${room.id}/edit`}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}