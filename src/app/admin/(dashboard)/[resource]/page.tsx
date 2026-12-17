import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/modules/admin/components/data-table";
import { ListToolbar } from "@/modules/admin/components/list-toolbar";
import { AdminPageHeader } from "@/modules/admin/components/page-header";
import { Pagination } from "@/modules/admin/components/pagination";
import { ResourceForm } from "@/modules/admin/components/resource-form";
import { orNotFound, pageParam, param } from "@/modules/admin/page-helpers";
import { getResource } from "@/modules/admin/registry";
import { getEditor, listResource } from "@/modules/admin/service";

export async function generateMetadata({ params }: PageProps<"/admin/[resource]">): Promise<Metadata> {
  const { resource } = await params;
  return { title: getResource(resource)?.plural ?? "Not found" };
}

export default async function ResourcePage({ params, searchParams }: PageProps<"/admin/[resource]">) {
  const { resource } = await params;
  const def = getResource(resource);

  // Profile and settings have one row each, so the "list" is the form itself.
  if (def?.singleton) {
    const editor = await orNotFound(getEditor(resource, null));
    return (
      <>
        <AdminPageHeader title={def.plural} description={def.description} />
        <ResourceForm resource={resource} id={editor.id} values={editor.values} options={editor.options} />
      </>
    );
  }

  const sp = await searchParams;
  const q = param(sp.q);
  const status = param(sp.status);
  const { rows, total, page, pageCount } = await orNotFound(
    listResource(resource, { q, status, page: pageParam(sp.page) }),
  );
  const list = getResource(resource)!;
  const filtered = Boolean(q || status);

  return (
    <>
      <AdminPageHeader
        title={list.plural}
        description={list.description}
        actions={
          <Button asChild>
            <Link href={`/admin/${resource}/new`}>
              <Plus aria-hidden /> New {list.singular.toLowerCase()}
            </Link>
          </Button>
        }
      />
      <ListToolbar
        action={`/admin/${resource}`}
        q={q}
        status={status}
        searchLabel={`Search ${list.plural.toLowerCase()}`}
        statusOptions={
          list.hasStatus
            ? [
                { value: "", label: "All statuses" },
                { value: "published", label: "Published" },
                { value: "draft", label: "Drafts" },
              ]
            : undefined
        }
      />
      <DataTable
        def={list}
        rows={rows}
        allowReorder={!filtered && pageCount === 1}
        emptyMessage={filtered ? "Nothing matches that search." : `No ${list.plural.toLowerCase()} yet.`}
      />
      <Pagination
        basePath={`/admin/${resource}`}
        page={page}
        pageCount={pageCount}
        total={total}
        params={{ q, status }}
      />
      {list.orderable && (filtered || pageCount > 1) ? (
        <p className="mt-2 text-xs text-muted-foreground">
          Clear the search and filters to change the order.
        </p>
      ) : null}
    </>
  );
}
