import { notFound } from "next/navigation";
import { REPORT_MAP } from "@/lib/reports";
import ReportView from "@/components/admin/ReportView";

export default async function ReportPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const d = REPORT_MAP[key];
  if (!d) notFound();
  return <ReportView rkey={key} title={d.title} description={d.description} filters={d.filters} statusOptions={d.statusOptions || []} hasCards={["volunteers", "partners", "interns", "careers"].includes(key)} />;
}
