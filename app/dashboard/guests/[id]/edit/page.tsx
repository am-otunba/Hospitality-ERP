import Link from "next/link";
import { notFound } from "next/navigation";
import { EditGuestForm } from "@/components/guests/edit-guest-form";
import { getGuestById } from "@/lib/services/guest.service";

type EditGuestPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditGuestPage({
  params,
}: EditGuestPageProps) {
  const { id } = await params;
  const guest = await getGuestById(id);

  if (!guest) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Edit guest</h1>
          <p className="text-sm text-slate-600">
            Update guest profile information.
          </p>
        </div>

        <Link
          href="/dashboard/guests"
          className="text-sm font-medium text-slate-700 hover:text-slate-900"
        >
          Back to guests
        </Link>
      </div>

      <EditGuestForm
        guest={{
          id: guest.id,
          firstName: guest.firstName,
          lastName: guest.lastName,
          email: guest.email,
          phone: guest.phone,
        }}
      />
    </div>
  );
}