import { redirect } from "next/navigation";
import { ensureAdminSeeded, requireAdmin } from "@/lib/auth";
import { AdminDashboard } from "./AdminDashboard";

export default async function AdminPage() {
  await ensureAdminSeeded();
  const admin = await requireAdmin();
  if (!admin) redirect("/admin/login");
  return <AdminDashboard adminEmail={admin.email} />;
}
