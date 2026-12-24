import RenderSections from "@/components/sections/Render";
import { PageBanner } from "@/components/site/Cards";
import { loadPage } from "@/lib/pages";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

type P = { params: Promise<{ slug: string[] }>; searchParams: Promise<Record<string, string>> };

async function get(slug: string[]) {
  const s = slug.map(decodeURIComponent).join("/");
  if (s === "home" || s.startsWith("template-")) return null;
  return loadPage(s);
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const page = await get((await params).slug);
  return page ? { title: page.seoTitle || page.title, description: page.seoDescription || page.subtitle } : {};
}

export default async function CmsPage({ params, searchParams }: P) {
  const page = await get((await params).slug);
  if (!page) notFound();
  return (
    <>
      {page.customCss ? <style dangerouslySetInnerHTML={{ __html: page.customCss }} /> : null}
      {page.showBanner !== false && <PageBanner title={page.title} subtitle={page.subtitle} image={page.bannerImage} crumbs={[{ label: page.title }]} />}
      <RenderSections sections={page.sections || []} query={await searchParams} page={page.slug} />
    </>
  );
}
