import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignInButton } from "@/components/admin/SignInButton";
import { ADMIN_ROUTES } from "@/constants";
import { getAdminSession } from "@/handlers/firebase/services/adminAuthGuard";

export const metadata: Metadata = {
  title: "Admin login",
};

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) redirect(ADMIN_ROUTES.root);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-6">
      <div className="text-center">
        <h1 className="text-heading text-foreground">Admin</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Restricted to a single Google account.
        </p>
      </div>
      <SignInButton />
    </main>
  );
}
