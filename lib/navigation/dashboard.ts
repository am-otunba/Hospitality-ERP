import { Role } from "@prisma/client";

export type DashboardNavItem = {
  title: string;
  href: string;
  roles?: Role[];
};

export const dashboardNavItems: DashboardNavItem[] = [
  {
    title: "Dashboard",
    href: "/dashboard",
  },
  {
    title: "Rooms",
    href: "/dashboard/rooms",
  },
  {
    title: "Guests",
    href: "/dashboard/guests",
  },
  {
    title: "Bookings",
    href: "/dashboard/bookings",
  },
  {
    title: "Stays",
    href: "/dashboard/stays",
  },
  {
    title: "Charges",
    href: "/dashboard/charges",
  },
  {
    title: "Payments",
    href: "/dashboard/payments",
  },
  {
    title: "Finance",
    href: "/dashboard/finance",
  },
  {
    title: "Users",
    href: "/dashboard/users",
    roles: [Role.ADMIN],
  },
];

export function getVisibleDashboardNav(role: Role) {
  return dashboardNavItems.filter((item) => {
    if (!item.roles || item.roles.length === 0) {
      return true;
    }

    return item.roles.includes(role);
  });
}