import Link from "next/link";
import { CreateGuestForm } from "@/components/guests/create-guest-form";

export default function NewGuestPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Create guest</h1>
          <p className="text-sm text-slate-600">
            Add a new guest profile to the system.
          </p>
        </div>

        <Link
          href="/dashboard/guests"
          className="text-sm font-medium text-slate-700 hover:text-slate-900"
        >
          Back to guests
        </Link>
      </div>

      <CreateGuestForm />
    </div>
  );
}