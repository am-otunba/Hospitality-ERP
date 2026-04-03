import { ReactNode } from "react";

import { requireAuth } from "@/lib/auth/sessions";
import Sidebar from "@/components/dashboard/sidebar";
import LogoutButton from "@/components/auth/logout-btn";

type DashboardLayoutProps = {
  children: ReactNode;
};

export default async function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  const currentUser = await requireAuth();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="flex min-h-screen">
        <Sidebar role={currentUser.role} />

        <div className="flex flex-1 flex-col">
          <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
            <div>
              <p className="text-sm text-slate-500">Signed in as</p>
              <h1 className="text-base font-semibold text-slate-900">
                {currentUser.name ?? currentUser.email}
              </h1>
              <p className="text-sm text-slate-500">
                Role: {currentUser.role}
              </p>
            </div>

            <LogoutButton />
          </header>

          <main className="flex-1 p-6">{children}</main>
        </div>
      </div>
    </div>
  );
}