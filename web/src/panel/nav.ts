import type { IconName } from "@/icons/names";
import { BLOCKS, PAGE_BLOCKS } from "@/lib/blocks";

export interface Entry { id: string; name: string; icon: IconName }
interface Folder { name: string; icon: IconName; items: string[] }
interface Group { name: string; items: (string | Folder)[] }

const ENTRIES: Record<string, [name: string, icon: IconName]> = {
  overview: ["Canlı icmal", "squares-four"],
  applications: ["Müraciətlər", "tray"],
  donations: ["İanələr", "hand-heart"],
  editor: ["Saytı redaktə et", "pencil-simple"],
  posts: ["Yazılar", "newspaper"],
  texts: ["Mətnlər və tərcümə", "translate"],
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

export const GROUPS: Group[] = [
  { name: "Əsas idarəetmə", items: ["overview", "applications", "donations"] },
  { name: "Sayt", items: ["editor", "posts", "texts"] },
  { name: "Məzmun", items: [
    { name: "İnsanlar", icon: "users-three", items: ["team", "leadership", "reviews"] },
    { name: "Məkan və şəkillər", icon: "image", items: ["rooms", "gallery"] },
    { name: "Səhifə blokları", icon: "stack", items: [...PAGE_BLOCKS.slice(0, 3), "faqs", ...PAGE_BLOCKS.slice(3)] },
    { name: "Menyu və linklər", icon: "list", items: ["menu", "menuTop", "footerLinks", "socials"] },
    "services", "formFields", "packages",
  ] },
  { name: "Ayarlar", items: ["contact", "donate", "colors", "icons", "seo", "mail", "admins", "account", "backup"] },
];

/** A place in the panel is "section" or "section:detail". */
export const idOf = (place: string) => place.split(":")[0];
export const detailOf = (place: string) => place.slice(idOf(place).length + 1);
export const entry = (id: string): Entry => ({ id, name: ENTRIES[id]?.[0] ?? BLOCKS[id]?.name ?? id, icon: ENTRIES[id]?.[1] ?? LIST_ICONS[id] ?? "article" });
export const ALL: (Entry & { path: string })[] = GROUPS.flatMap((g) => g.items.flatMap((x) => (typeof x === "string" ? [{ ...entry(x), path: g.name }] : x.items.map((i) => ({ ...entry(i), path: x.name })))));
export const pathOf = (id: string) => ALL.find((e) => e.id === id)?.path ?? "";
export const known = (id: string) => ALL.some((e) => e.id === id);
