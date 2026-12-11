import { all } from "@/lib/db";
import { PageBanner } from "@/components/site/Cards";
import { TeamGrid } from "@/components/sections/Render";
export const metadata = { title: "Our Team" };
const ORDER = ["Founder", "Advisory Team", "Resource Person", "Core Team"];
export default async function Page() {
  const rows = await all("team");
  const groups = Array.from(new Set([...ORDER, ...rows.map((r) => r.groupName)])).filter((g) => rows.some((r) => r.groupName === g));
  return (
    <>
      <PageBanner title="Our Team" subtitle="Advisors, resource persons and a committed core team." crumbs={[{ label: "About", href: "/about-us" }, { label: "Team" }]} />
      <div className="container-x py-14 space-y-16">
        {groups.map((g) => (
          <section key={g}><h2 className="mb-8"><span className="text-gradient">{g}</span></h2><TeamGrid rows={rows.filter((r) => r.groupName === g)} /></section>
        ))}
      </div>
    </>
  );
}
