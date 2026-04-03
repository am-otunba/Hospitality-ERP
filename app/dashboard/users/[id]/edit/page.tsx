import { notFound } from "next/navigation";

import { requireAdmin } from "@/lib/auth/sessions";
import { updateUserAction } from "@/app/dashboard/users/actions";
import { UserForm } from "@/components/users/user-form";
import { getUserById } from "@/lib/services/user.service";

type EditUserPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditUserPage({ params }: EditUserPageProps) {
  await requireAdmin();

  const { id } = await params;

  const user = await getUserById(id);

  if (!user) {
    notFound();
  }

  const boundUpdateUserAction = updateUserAction.bind(null, user.id);

  return (
    <UserForm
      title="Edit User"
      description="Update user details, role assignment, and password if necessary."
      submitLabel="Save Changes"
      action={boundUpdateUserAction}
      initialValues={{
        name: user.name ?? "",
        email: user.email,
        role: user.role,
      }}
      isEditing
    />
  );
}