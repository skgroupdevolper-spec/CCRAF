import { all } from "@/lib/db";
import { PageBanner } from "@/components/site/Cards";
import { PublicationGrid } from "@/components/sections/Render";
export const metadata = { title: "Publications" };
export default async function Page() {
  const rows = await all("publications");
  return (
    <>
      <PageBanner title="Publications" subtitle="Newsletters, best practices and reports." crumbs={[{ label: "Publications" }]} />
      <section className="container-x py-14"><PublicationGrid rows={rows} /></section>
    </>
  );
}
