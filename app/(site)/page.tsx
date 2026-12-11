import RenderSections from "@/components/sections/Render";
import { loadPage } from "@/lib/pages";
import { notFound } from "next/navigation";

export default async function Home({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const page = await loadPage("home");
  if (!page) notFound();
  return (
    <>
      {page.customCss ? <style dangerouslySetInnerHTML={{ __html: page.customCss }} /> : null}
      <RenderSections sections={page.sections || []} query={await searchParams} />
    </>
  );
}
