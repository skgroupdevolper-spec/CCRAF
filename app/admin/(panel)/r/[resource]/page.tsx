import { notFound } from "next/navigation";
import { Suspense } from "react";
import { RESOURCE_MAP } from "@/lib/resources";
import ResourceList from "@/components/admin/ResourceList";

export default async function Page({ params }: { params: Promise<{ resource: string }> }) {
  const { resource } = await params;
  if (!RESOURCE_MAP[resource]) notFound();
  return <Suspense><ResourceList key={resource} resource={resource} /></Suspense>;
}
