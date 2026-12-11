import { getBy } from "@/lib/db";
import RenderSections from "@/components/sections/Render";
import { notFound } from "next/navigation";

export default async function Home() {
  const page = await getBy("pages", "slug", "home");
  if (!page) notFound();
  return <RenderSections sections={page.sections || []} />;
}
