import OPTIONS from "@/content/donations.json";
import { BENEFITS, DAY, DAY_NOTES, DONATE, EXTRA_FAQ, FACTS, FAQS, FEED, GALLERY, LEADERS, LETTER, METHODS, NEEDS, PLATFORM, PROMISE, ROLES, ROOMS, SAFETY, SERVICES, SESSION, SLIDES, STEPS, TIPS, TRUST, type Pair } from "./content";

/** text: the same in every language. tri and long: three languages. */
export type FieldKind = "text" | "tri" | "long" | "image" | "flag" | "topics" | "icon" | "look" | "id" | "link" | "page" | "choice" | "lines";
export type BlockRow = Record<string, unknown>;
export interface Block {
  name: string; add: string; text: string;
  fields: Record<string, [label: string, kind: FieldKind]>;
  start: BlockRow[];
  /** Drawings a "look" field chooses from: name and figure. */
  looks?: [name: string, figure: string][];
  choices?: [value: string, name: string][];
  /** A field that is only asked when another one has this value. */
  when?: Record<string, [field: string, value: string]>;
  /** What a row has where nothing was saved yet. */
  usual?: BlockRow;
  max?: number;
  /** May be saved with nothing in it. */
  empty?: boolean;
}

const pair = (name: string, text: string, start: Pair[], more: Partial<Block> = {}): Block => ({ name, add: "Bənd əlavə et", text, fields: { title: ["Başlıq", "tri"], text: ["Mətn", "long"] }, start: start.map(([title, t]) => ({ title, text: t })), ...more });
const faq = (name: string, text: string, start: Pair[]): Block => ({ name, add: "Sual əlavə et", text, fields: { q: ["Sual", "tri"], a: ["Cavab", "long"] }, start: start.map(([q, a]) => ({ q, a })) });
const lines = (name: string, text: string, start: string[]): Block => ({ name, add: "Sətir əlavə et", text, fields: { title: ["Mətn", "tri"] }, start: start.map((title) => ({ title })) });

const withIcons = (b: Block, icons: string[]): Block => ({ ...b, fields: { icon: ["İkon", "icon"], ...b.fields }, start: b.start.map((r, i) => ({ icon: icons[i % icons.length], ...r })) });

/** Lists that were stored at the top level of the content from the beginning. */
const FIRST: Record<string, Block> = {
  team: { name: "Komanda", add: "Əməkdaş əlavə et", text: "Ana səhifədə ilk 8 nəfər görünür.", fields: { image: ["Foto", "image"], name: ["Ad, soyad", "text"], role: ["Vəzifə", "tri"] }, start: ROLES.map((role) => ({ role })) },
  leadership: { name: "Rəhbərlik", add: "Rəhbər əlavə et", text: "Ad yazılmayıbsa, saytda yalnız vəzifə görünür.", fields: { image: ["Foto", "image"], name: ["Ad, soyad", "text"], role: ["Vəzifə", "tri"], quote: ["Qısa sözü", "long"] }, start: LEADERS.map((role) => ({ role })) },
  reviews: { name: "Valideyn rəyləri", add: "Rəy əlavə et", text: "Yalnız valideynin razılığı ilə yazılmış real rəyləri əlavə edin.", fields: { author: ["Valideynin adı", "text"], text: ["Rəy", "long"] }, start: [], empty: true },
  faqs: faq("Tez-tez verilən suallar", "Ana səhifə və “Valideynlər üçün” səhifəsi.", FAQS),
  rooms: { name: "Otaqlar", add: "Otaq əlavə et", text: "“Məkanımız” səhifəsi.", fields: { image: ["Foto", "image"], title: ["Otaq", "tri"], description: ["Təsvir", "long"] }, start: ROOMS.map(([title, description]) => ({ title, description })) },
  gallery: { name: "Qalereya", add: "Şəkil əlavə et", text: "İstədiyiniz qədər şəkil əlavə edin, silin, sırasını dəyişin. İlk 4 şəkil ana səhifədə, ilk 3 şəkil xidmət səhifələrində də görünür.", fields: { image: ["Foto", "image"], caption: ["Şəklin adı", "tri"] }, start: GALLERY.map((caption) => ({ caption })), empty: true },
};

const PAGE: Record<string, Block> = {
  slides: { name: "Ana banner", add: "Slayd əlavə et", text: "Ana səhifənin yuxarısındakı slaydlar, ən çox 8. Şəkil yükləməsəniz, seçdiyiniz illüstrasiya görünür.", max: 8, looks: [["Terapiya", "t-aba"], ["Komanda", "crowd"], ["Bacarıqlar", "t-erqo"], ["Ailə", "family"]], fields: { look: ["Rəng və illüstrasiya", "look"], image: ["Şəkil", "image"], eyebrow: ["Kiçik yazı", "tri"], title: ["Başlıq", "tri"], lead: ["Mətn", "long"] }, start: SLIDES.map(({ eyebrow, title, lead }, i) => ({ look: String(i), eyebrow, title, lead })) },
  facts: { name: "Rəqəmlər", add: "Rəqəm əlavə et", text: "Ana səhifədə bannerin altındakı rəngli bloklar, ən çox 6.", max: 6, fields: { value: ["Rəqəm və ya söz", "tri"], label: ["İzah", "tri"] }, start: FACTS.map((f) => ({ ...f })) },
  promise: { name: "Bizim vədimiz", add: "Blok əlavə et", text: "Ana səhifə və “Haqqımızda”: rəngli bloklar, ən çox 6.", max: 6, looks: [["Plan", "plan"], ["Komanda", "crowd"], ["Gündəlik", "daily"], ["Ailə", "family"]], fields: { look: ["İllüstrasiya", "look"], title: ["Başlıq", "tri"], text: ["Mətn", "long"] }, start: PROMISE.map(([title, text], i) => ({ look: String(i), title, text })) },
  trust: pair("Bizə niyə güvənirlər", "Ana səhifə və “Haqqımızda”. İlk 2 bənd ana səhifənin “Haqqımızda” hissəsində də görünür.", TRUST),
  letter: { name: "Haqqımızda məktubu", add: "Abzas əlavə et", text: "“Haqqımızda” səhifəsinin əsas mətni.", fields: { text: ["Abzas", "long"], quote: ["Sitat kimi seçilsin", "flag"] }, start: LETTER.map((l) => ({ text: l.text, quote: l.kind === "quote" ? "1" : "" })) },
  benefits: pair("Proqramın faydaları", "Ana səhifə, “Proqramlarımız” və xidmət səhifələri.", BENEFITS),
  needs: { name: "Ehtiyaca görə seçim", add: "Ehtiyac əlavə et", text: "Ana səhifə və “Xidmətlərimiz”: “Uşağınızın ehtiyacı nədir?”", fields: { title: ["Ehtiyac", "tri"], text: ["Mətn", "long"], links: ["Tövsiyə olunan xidmətlər", "topics"] }, start: NEEDS.map((n) => ({ ...n, links: n.links.join(",") })) },
  day: { name: "Günün rejimi", add: "Saat əlavə et", text: "“Proqramlarımız” səhifəsi.", fields: { time: ["Saat", "text"], title: ["Başlıq", "tri"], text: ["Mətn", "long"], seen: ["Valideyn platformada nə görür (boş ola bilər)", "tri"] }, start: DAY.map(([time, title, text, seen]) => ({ time, title, text, seen })) },
  dayNotes: pair("Valideyn platforması: qısa", "“Proqramlarımız” səhifəsi.", DAY_NOTES),
  platform: pair("Valideyn platforması: ətraflı", "“Valideynlər üçün” səhifəsi.", PLATFORM),
  feed: withIcons({ name: "Telefon nümunəsi", add: "Bildiriş əlavə et", text: "Telefon şəklinin içindəki nümunə bildirişlər.", fields: { time: ["Saat", "text"], text: ["Mətn", "tri"] }, start: FEED.map(([time, text]) => ({ time, text })) }, ["house", "heartbeat", "chat-circle-dots", "fork-knife", "pill", "clipboard-text"]),
  safety: pair("Sizə söz veririk", "“Valideynlər üçün” səhifəsi.", SAFETY),
  tips: withIcons(pair("Valideyn üçün məsləhətlər", "“Valideynlər üçün” və xidmət səhifələri.", TIPS), ["heart", "house", "star"]),
  steps: pair("Xidmətin addımları", "“Xidmətlərimiz” və “Metodlarımız” səhifələri. Ən çox 4 addım.", STEPS, { max: 4, add: "Addım əlavə et" }),
  session: pair("Seans necə keçir", "Bütün xidmət səhifələri.", SESSION),
  extraFaq: faq("Xidmətlər üçün ümumi suallar", "Hər xidmətin öz suallarından sonra görünür.", EXTRA_FAQ),
  packages: { name: "İanə paketləri", add: "Paket əlavə et", text: "“Dəstək ol” səhifəsindəki seçimlər.", max: 12, fields: { id: ["", "id"], title: ["Ad", "tri"], desc: ["Təsvir", "long"], price: ["Məbləğ, AZN", "text"], free: ["İanə edən məbləği özü yazsın", "flag"], qtys: ["Seans sayı seçimləri, vergüllə (yalnız seans üçün)", "text"], featured: ["“Ən böyük təsir” nişanı ilə seçilsin", "flag"] }, start: OPTIONS.map((o) => ({ id: o.id, title: o.title, desc: o.desc, price: String(o.amount), free: o.kind === "free" ? "1" : "", qtys: o.qtys?.join(", ") ?? "", featured: o.featured ? "1" : "" })) },
  menu: { name: "Əsas menyu", add: "Bənd əlavə et", text: "Saytın yuxarısındakı menyu. Alt bəndlər özündən əvvəlki bəndin altında açılır.", fields: { label: ["Ad", "tri"], href: ["Hara aparsın", "page"], sub: ["Alt bənd (əvvəlki bəndin altında)", "flag"], icon: ["İkon", "icon"], services: ["Altında xidmət və metodların siyahısı açılsın", "flag"] }, when: { icon: ["sub", "1"], services: ["sub", ""] }, start: [
    ["Haqqımızda", "/haqqimizda"], ["Biz kimik", "/haqqimizda", "heart"], ["Məkanımız", "/mekan", "house"], ["Qalereya", "/qalereya", "image"], ["Valideyn rəyləri", "/reyler", "quotes"],
    ["Proqramlarımız", "/proqramlar"], ["Xidmətlərimiz", "/xidmetler"], ["Valideynlər üçün", "/valideynler"], ["Əlaqə", "/elaqe"],
  ].map(([label, href, icon]) => ({ label, href, sub: icon ? "1" : "", icon: icon ?? "star", services: href === "/xidmetler" ? "1" : "" })) },
  menuTop: { name: "Yuxarı zolaq", add: "Link əlavə et", text: "Menyunun üstündəki nazik zolağın linkləri. Telefonda menyunun sonunda görünür.", max: 5, empty: true, fields: { label: ["Ad", "tri"], href: ["Hara aparsın", "page"], accent: ["“Dəstək ol” ikonu ilə seçilsin", "flag"] }, start: [{ label: "Elanlar və bloq", href: "/elanlar", accent: "" }, { label: "Dəstək ol", href: "/destek", accent: "1" }] },
  footerLinks: { name: "Alt hissə: səhifələr", add: "Link əlavə et", text: "Saytın sonundakı “Səhifələr” sütunu.", fields: { label: ["Ad", "tri"], href: ["Hara aparsın", "page"] }, start: [["/haqqimizda", "Haqqımızda"], ["/mekan", "Məkanımız"], ["/qalereya", "Qalereya"], ["/reyler", "Valideyn rəyləri"], ["/proqramlar", "Proqramlarımız"], ["/valideynler", "Valideynlər üçün"], ["/elanlar", "Elanlar və bloq"], ["/destek", "Dəstək ol"]].map(([href, label]) => ({ label, href })) },
  footerServices: { name: "Alt hissə: xidmətlər", add: "Xidmət əlavə et", text: "Saytın sonundakı “Xidmətlərimiz” sütunu. Siyahı boş qalsa, sütun görünmür.", empty: true, fields: { label: ["Ad", "tri"], href: ["Hara aparsın", "page"] }, start: SERVICES.map((s) => ({ label: s.title, href: `/${s.slug}` })) },
  footerMethods: { name: "Alt hissə: metodlar", add: "Metod əlavə et", text: "Saytın sonundakı “Metodlarımız” sütunu. Siyahı boş qalsa, sütun görünmür.", empty: true, fields: { label: ["Ad", "tri"], href: ["Hara aparsın", "page"] }, start: METHODS.map((m) => ({ label: m.title, href: `/${m.slug}` })) },
  socials: { name: "Sosial şəbəkələr", add: "Sosial şəbəkə əlavə et", text: "Şəbəkəni seçin, linki və ya istifadəçi adını yazın, sonra saytın harasında görünəcəyini işarələyin.", max: 12, empty: true, usual: { header: "", footer: "1", contact: "" }, fields: { icon: ["İkon", "icon"], name: ["Ad", "text"], url: ["Link və ya istifadəçi adı", "link"], header: ["Yuxarıda (header)", "flag"], footer: ["Aşağıda (footer)", "flag"], contact: ["“Əlaqə” səhifəsində", "flag"] }, start: [] },
  formFields: { name: "Müraciət formu", add: "Sahə əlavə et", text: "Ad və telefon həmişə soruşulur, qalan sahələri özünüz qurun. Formun başlığını və düymələrini “Saytı redaktə et” bölməsində dəyişin.", max: 20, empty: true,
    fields: { id: ["", "id"], label: ["Sahənin adı", "tri"], kind: ["Növü", "choice"], options: ["Seçimlər, hər biri ayrı sətirdə", "lines"], hint: ["Sahənin içindəki nümunə (boş ola bilər)", "tri"], required: ["Doldurulması vacibdir", "flag"] },
    choices: [["text", "Qısa yazı"], ["long", "Uzun yazı"], ["number", "Rəqəm"], ["email", "E-poçt"], ["date", "Tarix"], ["choice", "Siyahıdan seçim"], ["check", "İşarə qutusu"]], when: { options: ["kind", "choice"] },
    start: [{ id: "childAge", label: "Uşağın yaşı", kind: "number", hint: "məs. 4" }, { id: "interest", label: "Nə ilə maraqlanırsınız", kind: "choice", options: ["Tam gün proqramı", ...[...SERVICES, ...METHODS].map((s) => s.title), "Digər"].join("\n") }, { id: "message", label: "Mesaj", kind: "long" }] },
  donateSteps: pair("İanə: addımlar", "“Dəstək ol” səhifəsi. Ən çox 4 addım.", DONATE.steps, { max: 4, add: "Addım əlavə et" }),
  donateOther: withIcons(pair("İanə: başqa yollar", "“Dəstək ol” səhifəsi.", DONATE.other), ["gift", "hand-heart", "share-network"]),
  donateFaq: faq("İanə: suallar", "“Dəstək ol” səhifəsi.", DONATE.faq),
};

/** Every service and method page has its own lists. */
const TOPICS: Record<string, Block> = Object.fromEntries([
  ...SERVICES.flatMap((s) => [[`${s.id}.builds`, lines(s.buildsTitle, "", s.builds)], [`${s.id}.who`, lines("Kimlər üçündür", "", s.who)], [`${s.id}.faq`, faq("Suallar", "", s.faq)]]),
  ...METHODS.flatMap((m) => [[`${m.id}.builds`, lines(m.principlesTitle, "", m.principles)], [`${m.id}.who`, lines("Kimlər üçündür", "", m.who)], [`${m.id}.steps`, pair("Necə keçir", "Ən çox 4 addım.", m.steps, { max: 4, add: "Addım əlavə et" })], [`${m.id}.faq`, faq("Suallar", "", m.faq)]]),
]);

const ELSEWHERE = ["menu", "menuTop", "footerLinks", "footerServices", "footerMethods", "socials", "formFields", "packages"];
export const PAGE_BLOCKS = Object.keys(PAGE).filter((id) => !ELSEWHERE.includes(id));
export const BLOCKS: Record<string, Block> = { ...FIRST, ...PAGE, ...TOPICS };
/** Older lists live at the top level, newer ones under "blocks". */
export const isFirst = (id: string) => id in FIRST;

interface Saved { form?: { hide?: string[] }; social?: Record<string, string>; blocks?: Record<string, BlockRow[]>; donations?: Record<string, { amount?: number; hidden?: boolean; qtys?: string } | undefined>; [id: string]: unknown }
/** The rows of a list: as saved, from an older way of saving it, or the ones the site ships with. */
export function rowsOf(c: Saved, id: string): BlockRow[] {
  const { usual } = BLOCKS[id];
  const rows = savedRows(c, id);
  return usual ? rows.map((r) => ({ ...usual, ...r })) : rows;
}
function savedRows(c: Saved, id: string): BlockRow[] {
  const saved = (isFirst(id) ? c[id] : c.blocks?.[id]) as BlockRow[] | undefined;
  const { start } = BLOCKS[id];
  if (saved && (saved.length || BLOCKS[id].empty)) return saved;
  if (id === "formFields") return start.filter((f) => !c.form?.hide?.includes(String(f.id)));
  if (id === "socials") return ["Instagram", "Facebook", "YouTube"].filter((n) => c.social?.[n.toLowerCase()]).map((name) => ({ icon: `${name.toLowerCase()}-logo`, name, url: c.social![name.toLowerCase()] }));
  const older = c[id] as BlockRow[] | undefined;
  if (id === "facts" && older?.length) return older;
  if (id === "slides" && older?.length) return start.map((s, i) => {
    const o = older[i] ?? {};
    return { ...s, eyebrow: o.eyebrow || s.eyebrow, title: [o.title, o.accent].filter(Boolean).join(" ") || s.title, lead: o.lead || s.lead, image: o.image };
  });
  if (id === "packages") return start.filter((p) => !c.donations?.[String(p.id)]?.hidden).map((p) => { const o = c.donations?.[String(p.id)]; return { ...p, price: String(o?.amount || p.price), qtys: o?.qtys || p.qtys }; });
  return start;
}

/** Which of the four drawings and colours a row uses. */
export const lookOf = (look: unknown, i: number) => (/^[0-3]$/.test(String(look)) ? Number(look) : i % 4);

type MenuRow = Record<string, string>;
/** Menu rows with their sub-items under them. */
export function menuTree(rows: MenuRow[]): (MenuRow & { label: string; href: string; subs: MenuRow[] })[] {
  const tree: (MenuRow & { label: string; href: string; subs: MenuRow[] })[] = [];
  for (const r of rows) {
    const last = tree.at(-1);
    if (r.sub && last) last.subs.push(r);
    else tree.push(Object.assign({}, r, { label: r.label ?? "", href: r.href ?? "/", subs: [] as MenuRow[] }) as (typeof tree)[number]);
  }
  return tree;
}
