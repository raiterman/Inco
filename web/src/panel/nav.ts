import type { IconName } from "@/icons/names";
import { BLOCKS, PAGE_BLOCKS } from "@/lib/blocks";

export interface Entry { id: string; name: string; icon: IconName }
/** One row of the menu. It opens its first page; the pages under it show only while one of them is open. */
export interface Row { name: string; icon: IconName; items: string[]; quiet?: boolean }

const ENTRIES: Record<string, [name: string, icon: IconName]> = {
  overview: ["Ana səhifə", "house"],
  applications: ["Müraciətlər", "tray"],
  donations: ["İanələr", "hand-heart"],
  editor: ["Saytı redaktə et", "pencil-simple"],
  posts: ["Yazılar", "newspaper"],
  texts: ["Mətnlər və tərcümə", "translate"],
  blocks: ["Səhifə blokları", "stack"],
  services: ["Xidmət və metodlar", "puzzle-piece"],
  icons: ["Saytın ikonları", "sparkle"],
  contact: ["Əlaqə və logo", "map-pin"],
  donate: ["Bank rekvizitləri", "receipt"],
  colors: ["Saytın rəngləri", "palette"],
  seo: ["Google və paylaşım", "globe-hemisphere-east"],
  mail: ["E-poçt (SMTP)", "envelope-simple"],
  admins: ["Adminlər", "users-three"],
  account: ["Şifrəm", "lock-key"],
  backup: ["Ehtiyat nüsxə", "database"],
};
const LIST_ICONS: Record<string, IconName> = { team: "users-three", leadership: "star", reviews: "quotes", rooms: "house", gallery: "image", formFields: "clipboard-text", packages: "gift" };

export const PAGE_LISTS = [...PAGE_BLOCKS.slice(0, 3), "faqs", ...PAGE_BLOCKS.slice(3)];
export const MAIN: Row[] = [
  { name: "Ana səhifə", icon: "house", items: ["overview"] },
  { name: "Müraciətlər", icon: "tray", items: ["applications", "formFields"] },
  { name: "İanələr", icon: "hand-heart", items: ["donations", "packages", "donate"] },
  { name: "Yazılar", icon: "newspaper", items: ["posts"] },
  { name: "Komanda və rəylər", icon: "users-three", items: ["team", "leadership", "reviews"] },
  { name: "Şəkillər", icon: "image", items: ["gallery", "rooms"] },
  { name: "Xidmətlər", icon: "puzzle-piece", items: ["services"] },
  { name: "Səhifə blokları", icon: "stack", items: ["blocks", ...PAGE_LISTS], quiet: true },
];
export const WEBSITE: Row[] = [
  { name: "Saytı redaktə et", icon: "pencil-simple", items: ["editor"] },
  { name: "Menyu və linklər", icon: "list", items: ["menu", "menuTop", "footerLinks", "socials"] },
  { name: "Mətnlər və tərcümə", icon: "translate", items: ["texts"] },
  { name: "Görünüş", icon: "palette", items: ["colors", "icons", "seo"] },
];
export const SETTINGS: Row = { name: "Ayarlar", icon: "sliders-horizontal", items: ["contact", "mail", "admins", "account", "backup"] };
const ROWS = [...MAIN, ...WEBSITE, SETTINGS];

/** A place in the panel is "section" or "section:detail". */
export const idOf = (place: string) => place.split(":")[0];
export const detailOf = (place: string) => place.slice(idOf(place).length + 1);
export const entry = (id: string): Entry => ({ id, name: ENTRIES[id]?.[0] ?? BLOCKS[id]?.name ?? id, icon: ENTRIES[id]?.[1] ?? LIST_ICONS[id] ?? "article" });
export const ALL: (Entry & { path: string })[] = ROWS.flatMap((r) => r.items.map((i) => ({ ...entry(i), path: r.name === entry(i).name ? "" : r.name })));
export const pathOf = (id: string) => ALL.find((e) => e.id === id)?.path ?? "";
export const known = (id: string) => ALL.some((e) => e.id === id);
