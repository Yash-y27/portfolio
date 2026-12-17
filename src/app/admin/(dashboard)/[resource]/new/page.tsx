import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminPageHeader } from "@/modules/admin/components/page-header";
import { ResourceForm } from "@/modules/admin/components/resource-form";
import { orNotFound } from "@/modules/admin/page-helpers";
import { getResource } from "@/modules/admin/registry";
import { getEditor } from "@/modules/admin/service";

export async function generateMetadata({ params }: PageProps<"/admin/[resource]/new">): Promise<Metadata> {
  const { resource } = await params;
  const def = getResource(resource);
  return { title: def ? `New ${def.singular.toLowerCase()}` : "Not found" };
}

export default async function NewResourcePage({ params }: PageProps<"/admin/[resource]/new">) {
  const { resource } = await params;
  const def = getResource(resource);
  if (!def || def.singleton) notFound();
  const editor = await orNotFound(getEditor(resource, null));

  return (
    <>
      <AdminPageHeader
        title={`New ${def.singular.toLowerCase()}`}
        back={{ href: `/admin/${resource}`, label: def.plural }}
      />
      <ResourceForm resource={resource} id={null} values={null} options={editor.options} />
    </>
  );
}
