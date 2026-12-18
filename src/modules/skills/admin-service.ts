import "server-only";
import type { AdminContext } from "@/lib/auth";
import { mapDbError } from "@/lib/db-errors";
import type { SelectOption } from "@/modules/admin/types";
import { sameSkillName, skillSlug, uniqueSlug } from "./quick-add";

/** Category for skills added from another form; the owner can move them later. */
const FALLBACK_CATEGORY = { name: "Other", slug: "other" };

async function fallbackCategoryId(ctx: AdminContext): Promise<string> {
  const { supabase } = ctx;
  const found = await supabase
    .from("skill_categories")
    .select("id")
    .eq("slug", FALLBACK_CATEGORY.slug)
    .maybeSingle();
  if (found.error) throw mapDbError(found.error);
  if (found.data) return found.data.id;

  const last = await supabase
    .from("skill_categories")
    .select("display_order")
    .order("display_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (last.error) throw mapDbError(last.error);
  const created = await supabase
    .from("skill_categories")
    .insert({ ...FALLBACK_CATEGORY, display_order: (last.data?.display_order ?? -1) + 1 })
    .select("id")
    .single();
  if (created.error) throw mapDbError(created.error);
  return created.data.id;
}

/**
 * Adds a skill by name from the project form, or returns the existing one with the
 * same name. New skills are published (a project's skills are only shown when
 * published) and filed under "Other".
 */
export async function quickAddSkill(ctx: AdminContext, name: string): Promise<SelectOption> {
  const { supabase } = ctx;
  const existing = await supabase.from("skills").select("id, name, slug, display_order");
  if (existing.error) throw mapDbError(existing.error);
  const match = existing.data.find((s) => sameSkillName(s.name, name));
  if (match) return { value: match.id, label: match.name };

  const categoryId = await fallbackCategoryId(ctx);
  const slug = uniqueSlug(skillSlug(name), new Set(existing.data.map((s) => s.slug)));
  const displayOrder = Math.max(-1, ...existing.data.map((s) => s.display_order)) + 1;
  const { data, error } = await supabase
    .from("skills")
    .insert({ name, slug, category_id: categoryId, status: "published", display_order: displayOrder })
    .select("id, name")
    .single();
  if (error) throw mapDbError(error);
  return { value: data.id, label: data.name };
}
