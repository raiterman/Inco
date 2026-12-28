"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { METHODS, PAGE_META, SERVICES } from "@/lib/content";
import { ICON_SLOTS, iconOr, type IconSlot } from "@/lib/iconChoices";
import { SLOTS, type SlotName } from "@/lib/slots";
import { BLOCKS } from "@/lib/blocks";
import { Mark, PANEL, VERSION } from "./brand";
import { IconPicker, mayLeave, Picture, SaveBar, Tabs, Tri } from "./fields";
import { ListEditor } from "./Lists";
import { detailOf, entry, idOf } from "./nav";
import { textOf, useStore, withText, type Lang3 } from "./store";

export const PAGES = [["/", "Ana səhifə"], ...Object.entries(PAGE_META).map(([p, m]) => [`/${p}`, m.title]), ...[...SERVICES, ...METHODS].map((s) => [`/${s.slug}`, s.title])];
const GROUP = "h1,h2,h3,p,a,button,li,label,dt,dd,summary,figcaption,small";
const MARK = `@media(hover:hover){[data-slot]:hover,[data-art]:hover{outline:4px solid #ffc043;outline-offset:-4px}:is(${GROUP}):hover{outline:3px dashed #7b2ff7;outline-offset:3px;border-radius:6px}}[data-sa]{outline:3px solid #2c6ecb!important;outline-offset:-3px}*{cursor:pointer!important}`;
type Text = { key: string; was: Lang3; value: Lang3 };
/** What the right side shows: a whole section, a list inside it, or the one thing that was clicked. */
type Picked = { title: string; texts: Text[]; pictures: string[]; lists: string[]; list?: string; icon?: IconSlot };
interface Part { el: HTMLElement; name: string; group: string; lists: string[] }

const tidy = (text: string) => text.replace(/\s+/g, " ").trim();

/** The sentences under a click: only the line that was touched, always whole, never the words inside it. */
export function textsAt(target: Element, seen: Map<string, string>): string[] {
  const known = new Map([...seen].map(([text, key]) => [tidy(text), key]));
  const find = (raw: string | null): string[] => {
    const text = tidy(raw ?? "");
    const exact = known.get(text);
    if (exact || !text) return exact ? [exact] : [];
    const inside = [...known.keys()].filter((t) => t.length > 3 && t.length * 2 >= text.length && text.includes(t)).sort((a, b) => b.length - a.length);
    return inside.length ? [known.get(inside[0])!] : [];
  };
  const words = target.closest(".word")?.parentElement ?? (target.querySelector(":scope > .word") ? target : null);
  if (words) return find(words.textContent);
  const line = [...target.childNodes].filter((n) => n.nodeType === 3 && /\p{L}/u.test(n.textContent!));
  if (line.length) return [...new Set(line.flatMap((n) => find(n.textContent)))];
  const group = target.closest(GROUP) ?? target;
  const all = new Set<string>();
  const walk = group.ownerDocument.createTreeWalker(group, NodeFilter.SHOW_TEXT);
  while (walk.nextNode() && all.size < 6) if (!walk.currentNode.parentElement!.closest(".word")) for (const key of find(walk.currentNode.textContent)) all.add(key);
  return [...all];
}

const PASS = ".hero-ctl button,.need,summary";
const listName = (place: string) => (BLOCKS[detailOf(place)] ?? entry(idOf(place))).name;
const unique = <T,>(list: T[]) => [...new Set(list)];
const listsIn = (el: HTMLElement) => unique([el, ...el.querySelectorAll<HTMLElement>("[data-list]")].flatMap((x) => x.dataset.list ?? []));

/** The page as a list of sections, the way they follow each other on the site. */
function partsOf(doc: Document): Part[] {
  const part = (el: HTMLElement, group: string, name?: string): Part[] => {
    if (!el.offsetHeight && group !== "Başlıq") return [];
    const lists = listsIn(el);
    const title = name ?? tidy((el.querySelector("h1 .over,h2 .over") ?? el.querySelector("h1,h2"))?.textContent ?? "");
    const shown = title || (lists[0] && listName(lists[0]));
    return shown ? [{ el, group, lists, name: shown }] : [];
  };
  const one = (q: string, group: string, name?: string) => [...doc.querySelectorAll<HTMLElement>(q)].slice(0, 1).flatMap((el) => part(el, group, name));
  return [...one(".hdr", "Başlıq", "Menyu və yuxarı zolaq"), ...[...(doc.querySelector("main")?.children ?? [])].flatMap((el) => part(el as HTMLElement, "Səhifə", el.classList.contains("hero") ? "Ana banner" : undefined)), ...one("section.cta", "Alt hissə"), ...one("footer", "Alt hissə", "Saytın sonu")];
}

/** Texts and photos of a section that do not belong to one of its lists. */
function looseIn(el: HTMLElement, seen: Map<string, string>) {
  const known = new Map([...seen].map(([text, key]) => [tidy(text), key]));
  const own = (x: Element) => !x.closest("[data-list]");
  return {
    keys: unique([...el.querySelectorAll(`${GROUP},span`)].filter(own).flatMap((x) => [x, ...[...x.childNodes].filter((n) => n.nodeType === 3)].flatMap((n) => known.get(tidy(n.textContent ?? "")) ?? []))).slice(0, 16),
    pictures: unique([...el.querySelectorAll<HTMLElement>("[data-slot],[data-art]")].filter((x) => own(x) && x.dataset.own === undefined && !x.parentElement!.closest("[data-slot]")).flatMap((x) => x.dataset.slot || x.dataset.art || [])).slice(0, 6),
  };
}

/** Shows typed text in the preview before it is saved. */
function preview(doc: Document | null | undefined, from: string, to: string) {
  if (!doc || !tidy(from) || !tidy(to)) return;
  for (const word of doc.querySelectorAll(".word")) {
    const line = word.parentElement;
    if (line && tidy(line.textContent ?? "") === tidy(from)) line.innerHTML = Object.assign(doc.createElement("span"), { className: "word", textContent: to }).outerHTML;
  }
  const walk = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) if (tidy(walk.currentNode.nodeValue ?? "") === tidy(from)) walk.currentNode.nodeValue = to;
}

export function Editor({ start }: { start?: string }) {
  const { content, save, go } = useStore();
  const frame = useRef<HTMLIFrameElement>(null);
  const [page, setPage] = useState(() => (PAGES.some(([p]) => p === start) ? start! : "/"));
  const [mode, setMode] = useState<"edit" | "walk">("edit");
  const [size, setSize] = useState<"wide" | "phone">(() => (window.innerWidth <= 640 ? "phone" : "wide"));
  const [lang, setLang] = useState<keyof Lang3>("az");
  const [picked, setPicked] = useState<Picked | null>(null);
  const [parts, setParts] = useState<Part[]>([]);
  const [on, setOn] = useState(-1);
  const [tree, setTree] = useState(false);
  const [past, setPast] = useState<(typeof content)[]>([]);
  const latest = useRef({ content, mode, on });
  latest.current = { content, mode, on };
  const scroll = useRef(0);
  const stage = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const watch = new ResizeObserver(([e]) => setRoom({ w: e.contentRect.width, h: e.contentRect.height }));
    watch.observe(stage.current!);
    return () => watch.disconnect();
  }, []);
  const scale = size === "wide" && room.w ? Math.min(1, room.w / 1320) : 1;
  const fit = size === "wide" && room.w ? { width: room.w / scale, height: room.h / scale, transform: `scale(${scale})` } : undefined;

  const reload = () => {
    const win = frame.current?.contentWindow;
    if (!win) return;
    scroll.current = win.scrollY;
    win.location.reload();
  };
  useEffect(() => { localStorage.setItem("inclo_lang", lang); frame.current?.contentWindow?.location.reload(); }, [lang]);
  useEffect(() => () => localStorage.setItem("inclo_lang", "az"), []);

  // Every save, wherever it was pressed, refreshes the preview and can be undone.
  const before = useRef(content);
  const undoing = useRef(false);
  useEffect(() => {
    if (before.current === content) return;
    const old = before.current;
    before.current = content;
    if (!undoing.current) setPast((list) => [...list.slice(-19), old]);
    undoing.current = false;
    reload();
  }, [content]);
  async function undo() {
    if (!past.length || !mayLeave()) return;
    undoing.current = true;
    if (!(await save(past.at(-1)!, "Son dəyişiklik geri qaytarıldı"))) { undoing.current = false; return; }
    setPast((list) => list.slice(0, -1));
    setPicked(null);
  }

  const texts = (keys: string[]): Text[] => keys.map((key) => { const value = textOf(latest.current.content, key); return { key, was: value, value }; });
  const pick = (next: Picked | null) => { if (mayLeave()) { setPicked(next); return true; } return false; };
  const openList = (place: string) => {
    const id = detailOf(place) || place;
    if (BLOCKS[id]) return pick({ title: listName(place), texts: [], pictures: [], lists: [], list: id });
    go(place);
  };

  function select(i: number, list?: string) {
    const p = parts[i];
    if (!p) return;
    const loose = looseIn(p.el, (frame.current!.contentWindow as Window & { incloTexts?: Map<string, string> }).incloTexts ?? new Map());
    const only = !loose.keys.length && !loose.pictures.length && p.lists.length === 1 ? p.lists[0] : list;
    if (only ? openList(only) === false : !pick({ title: p.name, texts: texts(loose.keys), pictures: loose.pictures, lists: p.lists })) return;
    setOn(i);
    setTree(false);
    // Twice: sections above may still change height while they load.
    const win = frame.current!.contentWindow!;
    const show = () => win.scrollTo({ top: p.el.getBoundingClientRect().top + win.scrollY - 90, behavior: "instant" });
    show();
    setTimeout(show, 400);
  }
  const light = (i: number) => parts.forEach((p, n) => p.el.toggleAttribute("data-sa", n === i));
  useEffect(() => { light(on); }, [on, parts]);

  function ready() {
    const win = frame.current!.contentWindow! as Window & { incloTexts?: Map<string, string> };
    const doc = win.document;
    const style = doc.head.appendChild(Object.assign(doc.createElement("style"), { textContent: MARK }));
    style.media = latest.current.mode === "edit" ? "all" : "not all";
    style.id = "panel-mark";
    const found = partsOf(doc);
    setParts(found);
    if (PAGES.some(([p]) => p === win.location.pathname)) setPage(win.location.pathname);
    if (scroll.current) setTimeout(() => win.scrollTo({ top: scroll.current, behavior: "instant" }), 350);
    const stop = (e: Event) => { if (latest.current.mode === "edit" && !(e.target as Element).closest?.(PASS)) { e.preventDefault(); e.stopImmediatePropagation(); } };
    win.addEventListener("pointerdown", stop, true);
    win.addEventListener("click", (e) => {
      if (latest.current.mode !== "edit") return;
      stop(e);
      const under = doc.elementsFromPoint(e.clientX, e.clientY) as HTMLElement[];
      const target = e.target as HTMLElement;
      const keys = new Set(textsAt(target, win.incloTexts ?? new Map()));
      const hint = win.incloTexts?.get(target.getAttribute("placeholder") ?? "");
      if (hint) keys.add(hint);
      const art = under.find((x) => x.dataset?.slot || x.dataset?.art);
      const listed = art?.dataset.own !== undefined;
      const place = target.closest<HTMLElement>("[data-list]")?.dataset.list;
      const icon = target.closest<HTMLElement>("[data-icon]")?.dataset.icon as IconSlot | undefined;
      if (icon) keys.clear();
      const picture = art && !listed ? art.dataset.slot || art.dataset.art : undefined;
      if (!pick({ title: icon ? "İkon" : keys.size ? "Mətn" : picture ? "Şəkil" : place ? listName(place) : "Seçilən hissə", icon, texts: texts([...keys]), pictures: picture ? [picture] : [], lists: place ? [place] : [] })) return;
      setOn(found.findIndex((p) => p.el.contains(target)));
    }, true);
  }

  useEffect(() => {
    const style = frame.current?.contentDocument?.getElementById("panel-mark") as HTMLStyleElement | null;
    if (style) style.media = mode === "edit" ? "all" : "not all";
  }, [mode]);

  const changed = picked?.texts.filter((t) => t.value !== t.was) ?? [];
  const withTexts = (c: typeof content) => changed.reduce((all, t) => withText(all, t.key, t.value), c);
  async function store(next: typeof content) {
    if (await save(withTexts(next), "Saytda yeniləndi")) setPicked((p) => p && { ...p, texts: p.texts.map((t) => ({ ...t, was: t.value })) });
  }
  const images = content.images ?? {};
  const groups = unique(parts.map((p) => p.group));

  return (
    <div className="sf">
      <header className="sf-top">
        <button type="button" className="sf-ico" aria-label="Editordan çıx" title="Editordan çıx" onClick={() => go("overview")}><Icon name="sign-out" /></button>
        <p className="sf-brand"><Mark /><b>{PANEL}</b><small>{VERSION}</small></p>
        <button type="button" className="sf-ico sf-more" aria-label="Bölmələr" aria-expanded={tree} onClick={() => setTree(!tree)}><Icon name="stack" /></button>
        <label className="sf-page"><Icon name="house" /><select aria-label="Səhifə" value={page} onChange={(e) => { if (!pick(null)) return; scroll.current = 0; setOn(-1); setPage(e.target.value); if (frame.current) frame.current.src = e.target.value; }}>{PAGES.map(([p, t]) => <option key={p} value={p}>{t}</option>)}</select></label>
        <Tabs items={[["az", "AZ"], ["ru", "RU"], ["en", "EN"]]} value={lang} onChange={(l) => { if (pick(null)) { scroll.current = frame.current?.contentWindow?.scrollY ?? 0; setLang(l); } }} />
        <div className="sf-set" role="group" aria-label="Önizləmə">
          <button type="button" className="sf-ico" aria-pressed={mode === "edit"} title="Klikləyib dəyiş" aria-label="Klikləyib dəyiş" onClick={() => setMode(mode === "edit" ? "walk" : "edit")}><Icon name="cursor-click" /></button>
          <button type="button" className="sf-ico sf-size" aria-pressed={size === "wide"} title="Kompüter" aria-label="Kompüter" onClick={() => setSize("wide")}><Icon name="desktop" /></button>
          <button type="button" className="sf-ico sf-size" aria-pressed={size === "phone"} title="Telefon" aria-label="Telefon" onClick={() => setSize("phone")}><Icon name="device-mobile" /></button>
        </div>
        <button type="button" className="sf-ico" disabled={!past.length} title="Son saxlanan dəyişikliyi geri qaytar" aria-label="Geri qaytar" onClick={undo}><Icon name="arrow-counter-clockwise" /></button>
        <div id="pn-save-slot"><span className="btn btn-main" aria-disabled="true">Yadda saxla</span></div>
      </header>
      <div className="sf-body">
        <nav className={tree ? "sf-tree on" : "sf-tree"} aria-label="Səhifənin bölmələri" onMouseLeave={() => light(on)}>
          <h1>{PAGES.find(([p]) => p === page)?.[1]}</h1>
          {groups.map((g) => (
            <section key={g}><h2>{g}</h2>
              <ul>{parts.map((p, i) => p.group === g && (
                <li key={i} onMouseEnter={() => light(i)}>
                  <button type="button" aria-current={i === on ? "true" : undefined} onClick={() => select(i)}><Icon name="article" /><span>{p.name}</span></button>
                  {(p.lists.length > 1 || (i === on && p.lists.some((l) => listName(l) !== p.name))) && <ul>{p.lists.map((l) => <li key={l}><button type="button" aria-current={picked?.list === (detailOf(l) || l) ? "true" : undefined} onClick={() => select(i, l)}><Icon name={entry(idOf(l)).icon} /><span>{listName(l)}</span></button></li>)}</ul>}
                </li>
              ))}</ul>
            </section>
          ))}
        </nav>
        <div ref={stage} className={size === "phone" ? "sf-view handheld" : "sf-view"}><iframe ref={frame} name="inclo-edit" src={start && PAGES.some(([p]) => p === start) ? start : "/"} style={fit} title="Saytın önizləməsi" onLoad={ready} /></div>
        <aside className={picked ? "sf-side on" : "sf-side"} aria-label="Seçilən hissənin ayarları">
          {picked ? (
            <>
              <header><h2>{picked.title}</h2><button type="button" className="sf-ico" aria-label="Bağla" onClick={() => { if (pick(null)) setOn(-1); }}><Icon name="x" /></button></header>
              {picked.list ? <ListEditor key={picked.list} id={picked.list} bare /> : <>
                {picked.icon && <IconPicker label={ICON_SLOTS[picked.icon][0]} value={iconOr(content.icons?.[picked.icon], ICON_SLOTS[picked.icon][1])} onChange={(v) => store({ ...content, icons: { ...content.icons, [picked.icon!]: v } })} />}
                {picked.texts.map((t, i) => <Tri key={t.key} long={t.key.length > 60} value={t.value} onChange={(value) => { preview(frame.current?.contentDocument, t.value[lang], value[lang]); setPicked({ ...picked, texts: picked.texts.map((x, n) => (n === i ? { ...x, value } : x)) }); }} />)}
                {picked.texts.length > 0 && <p className="pn-note">Eyni mətn saytın başqa yerində də varsa, orada da dəyişəcək. Boş saxlasanız, əvvəlki mətn qayıdır.</p>}
                {picked.pictures.map((name) => (
                  <div key={name} className="sf-photo">
                    {name in SLOTS && <p className="pn-note">{SLOTS[name as SlotName].subject}. Ən yaxşı ölçü: {SLOTS[name as SlotName].size.join(" × ")} px</p>}
                    <Picture value={images[name]} empty="İndi saytın öz şəklidir" onChange={(url) => { const next = { ...images }; if (url) next[name] = url; else delete next[name]; void store({ ...content, images: next }); }} />
                    {images[name] && <p className="pn-note">“Sil” desəniz, əvvəlki illüstrasiya qayıdır.</p>}
                  </div>
                ))}
                {picked.lists.length > 0 && <div className="sf-lists"><p className="pn-note">Əlavə etmək, silmək və sıralamaq üçün:</p>{picked.lists.map((l) => <button key={l} type="button" className="btn btn-line" onClick={() => openList(l)}><Icon name={entry(idOf(l)).icon} />{listName(l)}<Icon name="arrow-right" /></button>)}</div>}
                {!picked.icon && !picked.texts.length && !picked.pictures.length && !picked.lists.length && <p className="pn-note">Burada dəyişən mətn yoxdur. Yanındakı mətnə və ya şəklə klikləyin.</p>}
                <SaveBar dirty={changed.length > 0} onCancel={() => { setPicked({ ...picked, texts: picked.texts.map((t) => ({ ...t, value: t.was })) }); reload(); }} onSave={() => store(content)} />
              </>}
            </>
          ) : <div className="pn-hint"><Icon name="cursor-click" /><h2>Dəyişmək istədiyiniz yeri seçin</h2><p>Solda bölməni açın və ya saytın üzərində mətnə, şəklə, ikona klikləyin.</p></div>}
        </aside>
      </div>
    </div>
  );
}
