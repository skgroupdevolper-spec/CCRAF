import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import AdminShell from "@/components/admin/AdminShell";
import { db } from "@/lib/db";

export const metadata = { title: "Admin", robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await db();
  const s = await getSession();
  if (!s) redirect("/admin/login");
  const settings = await getSettings();
  return <AdminShell user={s} siteName={settings.general.siteName} logo={settings.general.logo}>{children}</AdminShell>;
}
