import { all } from "@/lib/db";
import { PageBanner, ProgramCard } from "@/components/site/Cards";
import RenderSections from "@/components/sections/Render";
export const metadata = { title: "What We Do – Focus Areas" };
export default async function Page() {
  const rows = await all("programs", { published: true });
  return (
    <>
      <PageBanner title="What We Do" subtitle="Five connected focus areas that build resilience from the individual to the community." crumbs={[{ label: "Focus Areas" }]} />
      <section className="container-x py-16"><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">{rows.map((r, i) => <ProgramCard key={r.id} p={r} i={i} />)}</div></section>
      <RenderSections sections={[{ type: "stats", props: { title: "Our Impact & Reach", bg: "soft" } }, { type: "cta", props: { title: "Support our programmes", text: "Every rupee goes to the field.", buttonLabel: "Donate Now", buttonHref: "/donate" } }]} />
    </>
  );
}
