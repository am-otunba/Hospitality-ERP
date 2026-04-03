import Link from "next/link";

import { requireAdmin } from "@/lib/auth/sessions";
import { listUsers } from "@/lib/services/user.service";
import { UsersTable } from "@/components/users/users-table";

export default async function UsersPage() {
  await requireAdmin();

  const users = await listUsers();

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Users</h1>
          <p className="mt-1 text-sm text-gray-600">
            Manage operational system users and their assigned roles.
          </p>
        </div>

        <Link
          href="/dashboard/users/new"
          className="inline-flex items-center rounded-lg bg-black px-4 py-2 text-sm font-medium text-white"
        >
          Create User
        </Link>
      </div>

      <UsersTable users={users} />
    </div>
  );
}