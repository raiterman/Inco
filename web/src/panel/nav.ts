import type { IconName } from "@/icons/names";
import { BLOCKS, PAGE_BLOCKS } from "@/lib/blocks";

export interface Entry { id: string; name: string; icon: IconName }
/** One row of the menu. It opens its first page (or `home`); the pages under it show only while one of them is open. */
export interface Row { name: string; icon: IconName; items: string[]; home?: string }

const ENTRIES: Record<string, [name: string, icon: IconName]> = {
  overview: ["Ana səhifə", "house"],
  stats: ["Statistika", "chart-line-up"],
  visits: ["Ziyarət jurnalı", "list-bullets"],
  security: ["Təhlükəsizlik", "shield-check"],
  applications: ["Müraciətlər", "tray"],
  donations: ["İanələr", "hand-heart"],
  editor: ["Saytı redaktə et", "pencil-simple"],
  posts: ["Yazılar", "article"],
  texts: ["Mətnlər", "translate"],
  blocks: ["Səhifə blokları", "stack"],
  services: ["Xidmətlər", "tag"],
  icons: ["İkonlar", "sparkle"],
  contact: ["Əlaqə və logo", "map-pin"],
  donate: ["Bank rekvizitləri", "receipt"],
  colors: ["Rənglər", "palette"],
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
  { name: "Xidmətlər", icon: "tag", items: ["services"] },
  { name: "Komanda", icon: "user", items: ["team", "leadership", "reviews"] },
  { name: "Yazılar", icon: "article", items: ["posts"] },
  { name: "Qalereya", icon: "image", items: ["gallery", "rooms"] },
  { name: "Statistika", icon: "chart-line-up", items: ["stats", "visits", "security"] },
];
export const WEBSITE: Row[] = [
  { name: "Veb-sayt", icon: "storefront", items: ["editor", "blocks", "texts", "colors", "icons", "seo"], home: "blocks" },
  { name: "Menyular", icon: "list", items: ["menu", "menuTop", "footerLinks", "footerServices", "footerMethods", "socials"] },
];
export const SETTINGS: Row = { name: "Ayarlar", icon: "gear", items: ["contact", "mail", "admins", "account", "backup"] };
const ROWS = [...MAIN, ...WEBSITE, SETTINGS];
export const rowOf = (id: string) => ROWS.find((r) => r.items.includes(spotOf(id)));
/** The menu shows one row for all page lists; an open list lights that row up. */
export const spotOf = (id: string) => (PAGE_LISTS.includes(id) ? "blocks" : id);

/** A place in the panel is "section" or "section:detail". */
export const idOf = (place: string) => place.split(":")[0];
export const detailOf = (place: string) => place.slice(idOf(place).length + 1);
export const entry = (id: string): Entry => ({ id, name: ENTRIES[id]?.[0] ?? BLOCKS[id]?.name ?? id, icon: ENTRIES[id]?.[1] ?? LIST_ICONS[id] ?? "article" });
export const ALL: (Entry & { path: string })[] = [
  ...ROWS.flatMap((r) => r.items.map((i) => ({ ...entry(i), path: r.name === entry(i).name ? "" : r.name }))),
  ...PAGE_LISTS.map((i) => ({ ...entry(i), path: entry("blocks").name })),
];
export const pathOf = (id: string) => ALL.find((e) => e.id === id)?.path ?? "";
export const known = (id: string) => ALL.some((e) => e.id === id);
