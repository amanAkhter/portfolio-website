import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";
import { SignOutButton } from "@/components/admin/SignOutButton";
import { Toaster } from "@/components/ui/sonner";
import { ADMIN_ROUTES } from "@/constants";
import { getAdminSession } from "@/handlers/firebase/services/adminAuthGuard";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();
  if (!session) redirect(ADMIN_ROUTES.login);

  return (
    <div className="grade-bg flex min-h-screen flex-col md:flex-row">
      <aside className="panel relative shrink-0 overflow-y-auto rounded-none border-x-0 border-t-0 p-4 md:sticky md:top-0 md:h-screen md:w-64 md:rounded-none md:border-y-0 md:border-r md:p-6">
        <div className="flex items-center justify-between gap-4 md:flex-col md:items-start">
          <p className="display text-2xl">Admin</p>
          <SignOutButton />
        </div>
        <div className="mt-6">
          <AdminNav />
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-4 md:p-8">{children}</main>
      <Toaster />
    </div>
  );
}
