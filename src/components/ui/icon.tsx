import {
  Boxes, Briefcase, CircleDot, Droplets, Factory, Globe, HandHeart, Handshake, Layers, Leaf, Lightbulb,
  Package, PencilRuler, Recycle, Scissors, Settings2, Shirt, ShieldCheck, Sprout, Sun, Users, Wind, Award,
  Truck, Sparkles, HeartHandshake, TreePine, Spool, Cog, ShoppingBag, Palette, Wrench, Gem, BadgeCheck, type LucideIcon,
} from "lucide-react";

/**
 * Curated icon set available to editors. Content stores the icon name; only
 * these icons are bundled (keeps the client bundle small).
 */
export const ICONS: Record<string, LucideIcon> = {
  award: Award,
  "badge-check": BadgeCheck,
  boxes: Boxes,
  briefcase: Briefcase,
  circle: CircleDot,
  cog: Cog,
  droplets: Droplets,
  factory: Factory,
  gem: Gem,
  globe: Globe,
  "hand-heart": HandHeart,
  handshake: Handshake,
  "heart-handshake": HeartHandshake,
  layers: Layers,
  leaf: Leaf,
  lightbulb: Lightbulb,
  package: Package,
  palette: Palette,
  "pencil-ruler": PencilRuler,
  recycle: Recycle,
  scissors: Scissors,
  "settings-2": Settings2,
  "shield-check": ShieldCheck,
  shirt: Shirt,
  "shopping-bag": ShoppingBag,
  sparkles: Sparkles,
  spool: Spool,
  sprout: Sprout,
  sun: Sun,
  "tree-pine": TreePine,
  truck: Truck,
  users: Users,
  wind: Wind,
  wrench: Wrench,
};

export const ICON_NAMES = Object.keys(ICONS).sort();

export function ContentIcon({ name, className }: { name: string | null | undefined; className?: string }) {
  const Icon = (name && ICONS[name]) || Leaf;
  return <Icon className={className} aria-hidden="true" strokeWidth={1.5} />;
}
