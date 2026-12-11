import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import SettingsEditor from "@/components/admin/SettingsEditor";

export default async function Page({ params }: { params: Promise<{ tab: string }> }) {
  const s = await getSession();
  if (s?.role !== "admin") redirect("/admin");
  const { tab } = await params;
  return <SettingsEditor key={tab} tab={tab} />;
}
