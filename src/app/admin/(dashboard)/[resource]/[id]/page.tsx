import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StatusBadge } from "@/modules/admin/components/status-badge";
import { AdminPageHeader } from "@/modules/admin/components/page-header";
import { ResourceForm } from "@/modules/admin/components/resource-form";
import { isUuid, orNotFound, param } from "@/modules/admin/page-helpers";
import { getResource } from "@/modules/admin/registry";
import { getEditor } from "@/modules/admin/service";

export async function generateMetadata({ params }: PageProps<"/admin/[resource]/[id]">): Promise<Metadata> {
  const { resource } = await params;
  const def = getResource(resource);
  return { title: def ? `Edit ${def.singular.toLowerCase()}` : "Not found" };
}

export default async function EditResourcePage({
  params,
  searchParams,
}: PageProps<"/admin/[resource]/[id]">) {
  const { resource, id } = await params;
  const def = getResource(resource);
  if (!def || def.singleton || !isUuid(id)) notFound();
  const editor = await orNotFound(getEditor(resource, id));
  const created = param((await searchParams).created) === "1";
  const title = String(editor.values?.[def.display.title] ?? def.singular);
  const status = editor.values?.status;

  return (
    <>
      <AdminPageHeader
        title={title}
        back={{ href: `/admin/${resource}`, label: def.plural }}
        actions={typeof status === "string" ? <StatusBadge status={status} /> : undefined}
      />
      <ResourceForm
        key={id}
        resource={resource}
        id={id}
        values={editor.values}
        options={editor.options}
        justCreated={created}
      />
    </>
  );
}
