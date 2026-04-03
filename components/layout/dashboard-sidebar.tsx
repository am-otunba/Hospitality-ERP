import Link from "next/link";

import { getVisibleDashboardNav } from "@/lib/navigation/dashboard";
import { requireAuth } from "@/lib/auth/sessions";

type DashboardSidebarProps = {
  className?: string;
};

export default async function DashboardSidebar({
  className,
}: DashboardSidebarProps) {
  const currentUser = await requireAuth();
  const navItems = getVisibleDashboardNav(currentUser.role);

  return (
    <aside
      className={`flex h-full w-full flex-col border-r bg-white ${className ?? ""}`}
    >
      <div className="border-b px-6 py-5">
        <h2 className="text-lg font-semibold text-gray-900">Hospitality ERP</h2>
        <p className="mt-1 text-sm text-gray-500">
          Signed in as {currentUser.name ?? currentUser.email}
        </p>
        <p className="mt-1 text-xs font-medium uppercase tracking-wide text-gray-400">
          {currentUser.role}
        </p>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 hover:text-gray-900"
          >
            {item.title}
          </Link>
        ))}
      </nav>
    </aside>
  );
}