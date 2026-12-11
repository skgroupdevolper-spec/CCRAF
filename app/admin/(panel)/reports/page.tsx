import Link from "next/link";
import { ArrowRight, DatabaseBackup, FileDown } from "lucide-react";
import { REPORTS } from "@/lib/reports";
import { getSession } from "@/lib/auth";
import Icon from "@/components/Icon";

export const metadata = { title: "Reports" };

export default async function ReportsHome() {
  const s = await getSession();
  const groups = ["Overview", "Fundraising", "People", "Engagement"] as const;
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl">Reports</h1>
        <p className="text-gray-500 text-sm">Pick a report, choose the period and filters, then download it as a branded <b>PDF</b> or an Excel-ready <b>CSV</b>.</p>
      </div>
      {groups.map((g) => (
        <div key={g}>
          <div className="text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-3">{g}</div>
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {REPORTS.filter((r) => r.group === g).map((r) => (
              <Link key={r.key} href={`/admin/reports/${r.key}`} className="bg-white rounded-2xl p-5 shadow-sm group flex flex-col">
                <span className="w-11 h-11 rounded-2xl grid place-items-center text-white shadow-sm" style={{ background: `linear-gradient(135deg, ${r.color}, color-mix(in srgb, ${r.color} 70%, #000))` }}><Icon name={r.icon} size={20} /></span>
                <b className="mt-3 font-head">{r.title}</b>
                <p className="text-sm text-gray-500 mt-1 flex-1">{r.description}</p>
                <span className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-[var(--c-primary)]"><FileDown size={15} /> Open & download <ArrowRight size={14} className="group-hover:translate-x-1 transition" /></span>
              </Link>
            ))}
          </div>
        </div>
      ))}
      {s?.role === "admin" && (
        <div className="bg-white rounded-2xl p-5 shadow-sm flex flex-wrap items-center gap-4">
          <span className="w-11 h-11 rounded-2xl grid place-items-center bg-gray-900 text-white"><DatabaseBackup size={20} /></span>
          <div className="flex-1 min-w-[220px]"><b className="font-head">Full data backup</b><p className="text-sm text-gray-500">Download all website data (pages, donations, applications, settings…) as one file. Keep a copy every month. Passwords and payment keys are never included.</p></div>
          <a href="/api/admin/backup" className="btn btn-ghost !py-2 text-sm"><DatabaseBackup size={15} /> Download backup</a>
        </div>
      )}
    </div>
  );
}
