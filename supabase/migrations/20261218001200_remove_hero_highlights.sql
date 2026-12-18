-- The hero no longer shows the number boxes ("4+ Years building", ...) beside the portrait.
-- Drop the old setting from stored configs so it does not linger in the section editor.
update public.site_sections
set config = config - 'highlights'
where key = 'hero' and config ? 'highlights';
