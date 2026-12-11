import { getBy } from "@/lib/db";
import RenderSections from "@/components/sections/Render";
import { PageBanner } from "@/components/site/Cards";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

type P = { params: Promise<{ slug: string[] }> };

async function load(slug: string[]) {
  const page = await getBy("pages", "slug", slug.join("/"));
  return page && page.published ? page : null;
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const page = await load((await params).slug);
  return page ? { title: page.seoTitle || page.title, description: page.seoDescription || page.subtitle } : {};
}

export default async function CmsPage({ params }: P) {
  const page = await load((await params).slug);
  if (!page) notFound();
  return (
    <>
      {page.showBanner !== false && <PageBanner title={page.title} subtitle={page.subtitle} image={page.bannerImage} crumbs={[{ label: page.title }]} />}
      <RenderSections sections={page.sections || []} />
    </>
  );
}
