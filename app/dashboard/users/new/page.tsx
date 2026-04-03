import { requireAdmin } from "@/lib/auth/sessions";
import { createUserAction } from "@/app/dashboard/users/actions";
import { UserForm } from "@/components/users/user-form";

export default async function NewUserPage() {
  await requireAdmin();

  return (
    <UserForm
      title="Create User"
      description="Add a new staff or admin account to the ERP."
      submitLabel="Create User"
      action={createUserAction}
    />
  );
}