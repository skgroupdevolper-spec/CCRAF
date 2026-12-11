import { all } from "@/lib/db";
import { PageBanner } from "@/components/site/Cards";
import SmartForm from "@/components/site/Forms";
import { safeHtml, cx } from "@/lib/utils";
import { Briefcase, MapPin, ChevronDown } from "lucide-react";
import Link from "next/link";
export const metadata = { title: "Careers & Internships" };
export default async function Page({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  const rows = await all("jobs", type ? { active: true, kind: type } : { active: true });
  return (
    <>
      <PageBanner title="Careers & Internship Program" subtitle="Work with purpose. Grow with a team that cares." crumbs={[{ label: "Careers" }]} />
      <section className="container-x py-14 grid lg:grid-cols-[1fr_420px] gap-10">
        <div>
          <div className="flex gap-2 mb-6">
            {[["", "All"], ["Job", "Jobs"], ["Internship", "Internships"]].map(([k, l]) => <Link key={k} href={k ? `/careers?type=${k}` : "/careers"} className={cx("btn !py-2 text-sm", (type || "") === k ? "btn-primary" : "btn-ghost")}>{l}</Link>)}
          </div>
          <div className="space-y-4">
            {rows.length === 0 && <p className="text-muted">No open positions right now — send us a general application.</p>}
            {rows.map((j) => (
              <details key={j.id} className="card p-6 group reveal">
                <summary className="list-none cursor-pointer flex items-start justify-between gap-4">
                  <span>
                    <span className="text-xs font-bold uppercase tracking-wider text-secondary">{j.kind}</span>
                    <h3 className="mt-1">{j.title}</h3>
                    <span className="flex gap-4 text-sm text-muted mt-1"><span className="flex items-center gap-1"><MapPin size={14} />{j.location}</span><span className="flex items-center gap-1"><Briefcase size={14} />{j.kind}</span></span>
                    <p className="text-muted mt-2">{j.summary}</p>
                  </span>
                  <ChevronDown className="shrink-0 group-open:rotate-180 transition text-primary" />
                </summary>
                <div className="prose-c mt-4 pt-4 border-t border-black/5" dangerouslySetInnerHTML={{ __html: safeHtml(j.description) }} />
                <a href="#apply" className="btn btn-primary mt-2">Apply for this role</a>
              </details>
            ))}
          </div>
        </div>
        <div id="apply" className="card p-6 md:p-8 self-start lg:sticky lg:top-28">
          <h2 className="text-2xl mb-1">Apply now</h2>
          <p className="text-muted mb-5 text-[15px]">Tell us about yourself and we&apos;ll be in touch.</p>
          <SmartForm kind={type === "Internship" ? "internship" : "career"} compact />
        </div>
      </section>
    </>
  );
}
