import { notFound } from "next/navigation";
import { RESOURCE_MAP } from "@/lib/resources";
import ResourceForm from "@/components/admin/ResourceForm";

export default async function Page({ params }: { params: Promise<{ resource: string; id: string }> }) {
  const { resource, id } = await params;
  if (!RESOURCE_MAP[resource] || (id !== "new" && !/^\d+$/.test(id))) notFound();
  return <ResourceForm key={resource + id} resource={resource} id={id} />;
}
