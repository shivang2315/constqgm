import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { WorkspaceProvider } from "@/components/dashboard/WorkspaceContext";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    redirect("/login?config=missing");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirect=/dashboard");
  }

  return (
    <WorkspaceProvider userId={user.id} userEmail={user.email ?? ""}>
      <DashboardShell>{children}</DashboardShell>
    </WorkspaceProvider>
  );
}
