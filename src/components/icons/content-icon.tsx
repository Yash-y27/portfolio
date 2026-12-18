import { createElement } from "react";
import {
  Atom,
  BarChart3,
  Blocks,
  Boxes,
  Braces,
  Brush,
  Cloud,
  Code2,
  Container,
  Cpu,
  Database,
  GitBranch,
  Globe,
  Layers,
  LayoutTemplate,
  type LucideIcon,
  Palette,
  PenTool,
  Server,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Terminal,
  TestTube2,
  Wrench,
} from "lucide-react";

/**
 * Icons that content (skills, services) may reference by name. A fixed map keeps the
 * bundle small and means an unknown name in the database renders a neutral fallback.
 */
const ICONS = {
  atom: Atom,
  chart: BarChart3,
  blocks: Blocks,
  boxes: Boxes,
  braces: Braces,
  brush: Brush,
  cloud: Cloud,
  code: Code2,
  container: Container,
  cpu: Cpu,
  database: Database,
  git: GitBranch,
  globe: Globe,
  layers: Layers,
  layout: LayoutTemplate,
  palette: Palette,
  pen: PenTool,
  server: Server,
  shield: ShieldCheck,
  mobile: Smartphone,
  sparkles: Sparkles,
  terminal: Terminal,
  test: TestTube2,
  tool: Wrench,
} satisfies Record<string, LucideIcon>;

export type ContentIconName = keyof typeof ICONS;
export const CONTENT_ICON_NAMES = Object.keys(ICONS) as ContentIconName[];

export function resolveContentIcon(name: string | null | undefined): LucideIcon {
  return (name && name in ICONS ? ICONS[name as ContentIconName] : Sparkles) satisfies LucideIcon;
}

export function ContentIcon({ name, className }: { name: string | null | undefined; className?: string }) {
  // createElement with a module-level component; nothing is defined during render.
  return createElement(resolveContentIcon(name), { "aria-hidden": true, className });
}
