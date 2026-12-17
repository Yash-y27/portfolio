import { CONTENT_ICON_NAMES } from "@/components/icons/content-icon";
import type { SelectOption } from "./types";

export const iconOptions: SelectOption[] = CONTENT_ICON_NAMES.map((name) => ({ value: name, label: name }));
