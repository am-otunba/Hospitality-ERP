"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Role } from "@prisma/client";

type NavItem = {
  name: string;
  href: string;
  roles?: Role[];
};

const navItems: NavItem[] = [
  { name: "Overview", href: "/dashboard" },
  { name: "Rooms", href: "/dashboard/rooms" },
  { name: "Guests", href: "/dashboard/guests" },
  { name: "Bookings", href: "/dashboard/bookings" },
  { name: "Stays", href: "/dashboard/stays" },
  { name: "Finance", href: "/dashboard/finance/outstanding" },
  { name: "Users", href: "/dashboard/users", roles: [Role.ADMIN] },
];

function isActive(pathname: string, href: string) {
  if (href === "/dashboard") {
    return pathname === "/dashboard";
  }

  return pathname.startsWith(href);
}

type SidebarProps = {
  role: Role;
};

export default function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();

  const visibleNavItems = navItems.filter((item) => {
    if (!item.roles || item.roles.length === 0) {
      return true;
    }

    return item.roles.includes(role);
  });

  return (
    <aside className="flex h-full w-64 flex-col border-r border-slate-200 bg-white">
      <div className="border-b border-slate-200 px-6 py-5">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
          Hospitality ERP
        </p>
        <h2 className="mt-2 text-lg font-semibold text-slate-900">
          Operations
        </h2>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {visibleNavItems.map((item) => {
          const active = isActive(pathname, item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-xl px-4 py-3 text-sm font-medium transition ${
                active
                  ? "bg-slate-900 text-white"
                  : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              {item.name}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}