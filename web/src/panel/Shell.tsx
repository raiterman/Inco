"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { Icon } from "@/components/Icon";
import { textKeys } from "./Texts";
import { PAGES } from "./Editor";
import { Brand, SITE } from "./brand";
import { ALL, entry, idOf, pathOf } from "./nav";
import { Sidebar } from "./Sidebar";
import { Here, textOf, useStore } from "./store";

export const ACCENTS = [["Tünd göy", "#10355c"], ["Bənövşəyi", "#6d28d9"], ["Yaşıl", "#11694a"], ["Qırmızı", "#a51f39"], ["Narıncı", "#a34a0b"], ["Qara", "#111827"]] as const;
const low = (s: string) => s.toLocaleLowerCase("az");

function Popup({ open, onClose, label, children }: { open: boolean; onClose: () => void; label: string; children: ReactNode }) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (open) box.current?.showModal(); else box.current?.close(); }, [open]);
  return <dialog ref={box} className="pn-popup" aria-label={label} onClose={onClose} onClick={(e) => { if (e.target === box.current) onClose(); }}>{open && children}</dialog>;
}

function Palette({ onGo, recent }: { onGo: (place: string) => void; recent: string[] }) {
  const { content } = useStore();
  const [q, setQ] = useState("");
  const found = useMemo(() => {
    const s = low(q.trim());
    const sections = ALL.filter((e) => !s || low(`${e.name} ${e.path}`).includes(s)).map((e) => ({ place: e.id, name: e.name, note: e.path, icon: e.icon }));
    if (!s) return [...recent.map((i) => ({ place: i, name: entry(i).name, note: "Son açılan", icon: entry(i).icon })), ...sections.filter((e) => !recent.includes(e.place))];
    if (s.length < 2) return sections;
    const pages = PAGES.filter(([, t]) => low(t).includes(s)).map(([p, t]) => ({ place: `editor:${p}`, name: t, note: "Səhifəni aç və redaktə et", icon: "pencil-simple" as const }));
    const texts = textKeys(content).filter((k) => { const v = textOf(content, k); return low(`${v.az}\n${v.ru}\n${v.en}`).includes(s); }).slice(0, 8).map((k) => ({ place: `texts:${textOf(content, k).az}`, name: textOf(content, k).az, note: "Mətn", icon: "translate" as const }));
    return [...sections, ...pages, ...texts];
  }, [q, content, recent]);
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (found[0]) onGo(found[0].place); }}>
      <label className="pn-search"><Icon name="magnifying-glass" /><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Bölmə, səhifə və ya saytdakı mətn" aria-label="Axtarış" /></label>
      <ul className="pn-found">{found.map((f, i) => <li key={`${f.place}${i}`}><button type="button" onClick={() => onGo(f.place)}><Icon name={f.icon} /><span>{f.name}</span><small>{f.note}</small></button></li>)}</ul>
      {!found.length && <p className="pn-note">Heç nə tapılmadı.</p>}
    </form>
  );
}

const GUIDE: [string, string, string][] = [
  ["Mətni və ya şəkli dəyişmək", "“Saytı redaktə et” bölməsini açın, saytda həmin yerə klikləyin, üç dildə yazıb yadda saxlayın.", "editor"],
  ["Nəsə əlavə etmək və ya silmək", "Komanda və qalereya soldakı menyudadır. Suallar, günün rejimi və digər siyahılar “Veb-sayt” altındakı “Səhifə blokları”ndadır.", "blocks"],
  ["Xəbər və ya tədbir yazmaq", "“Yazılar” bölməsində “Yeni yazı” basın. Hazır olmayanı qaralama kimi saxlayın.", "posts"],
  ["Müraciətlərə baxmaq", "Saytdakı form doldurulanda “Müraciətlər” bölməsində görünür. E-poçta da gəlsin deyə SMTP-ni qurun.", "applications"],
  ["Səhvi geri qaytarmaq", "“Ehtiyat nüsxə” bölməsində əvvəlki versiyalardan birinə qayıdın.", "backup"],
];

export function Frame({ place, recent, fresh, go, leave, onTour, accent, setAccent, children }: {
  place: string; recent: string[]; fresh: number; go: (place: string) => void; leave: () => void; onTour: () => void; accent: string; setAccent: (c: string) => void; children: ReactNode;
}) {
  const id = idOf(place);
  const [menu, setMenu] = useState(false);
  const [small, setSmall] = useState(false);
  const [popup, setPopup] = useState<"find" | "guide" | null>(null);
  const at = (to: string) => { setPopup(null); setMenu(false); go(to); };

  useEffect(() => { setSmall(localStorage.getItem("inclo_panel_small") === "1"); }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPopup("find"); } };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const shrink = () => { setSmall(!small); localStorage.setItem("inclo_panel_small", small ? "" : "1"); };

  // The site editor takes the whole window and has its own bar.
  if (id === "editor") return <div className="pn pn-full" style={{ "--pa": accent } as React.CSSProperties}>{children}</div>;

  return (
    <div className="pn" style={{ "--pa": accent } as React.CSSProperties}>
      <header className="pn-top">
        <div className="pn-top-side">
          <button type="button" className="pn-burger" aria-label="Menyu" aria-expanded={menu} aria-controls="pn-nav" onClick={() => setMenu(true)}><Icon name="list" /></button>
          <Brand />
          <button type="button" className="pn-fold" aria-label={small ? "Menyunu genişləndir" : "Menyunu yığ"} title={small ? "Menyunu genişləndir" : "Menyunu yığ"} onClick={shrink}><Icon name="sidebar-simple" /></button>
        </div>
        <button type="button" className="pn-ask-find" aria-label="Axtarış" onClick={() => setPopup("find")}><Icon name="magnifying-glass" /><span>Axtarış</span><kbd>⌘</kbd><kbd>K</kbd></button>
        <div className="pn-top-side end">
          <button type="button" className="pn-help" aria-label="Bələdçi" title="Bələdçi" onClick={() => setPopup("guide")}><Icon name="question" /></button>
          <Menu.Root modal={false}>
            <Menu.Trigger className="pn-me"><span>{SITE}</span><b aria-hidden="true">{SITE.split(" ").map((w) => w[0]).join("")}</b></Menu.Trigger>
            <Menu.Content className="pn-menu" align="end" sideOffset={6} collisionPadding={8}>
              <Menu.Item asChild><a href="/" target="_blank" rel="noopener"><Icon name="storefront" />Saytı aç</a></Menu.Item>
              <Menu.Item onSelect={() => setPopup("guide")}><Icon name="question" />Bələdçi</Menu.Item>
              <Menu.Item onSelect={() => at("backup")}><Icon name="database" />Ehtiyat nüsxə</Menu.Item>
              <Menu.Item onSelect={() => at("account")}><Icon name="lock-key" />Şifrəm</Menu.Item>
              <Menu.Separator />
              <Menu.Label>Panelin rəngi</Menu.Label>
              <Menu.RadioGroup value={accent} onValueChange={setAccent}>{ACCENTS.map(([n, c]) => <Menu.RadioItem key={c} value={c} aria-label={n} title={n} style={{ background: c }}><Menu.ItemIndicator><Icon name="check" /></Menu.ItemIndicator></Menu.RadioItem>)}</Menu.RadioGroup>
              <Menu.Separator />
              <Menu.Item onSelect={leave}><Icon name="sign-out" />Çıxış</Menu.Item>
            </Menu.Content>
          </Menu.Root>
        </div>
        <div id="pn-save-top" />
      </header>
      <div className="pn-under">
        <Sidebar id={id} fresh={fresh} small={small} open={menu} onClose={() => setMenu(false)} go={(to) => { setPopup(null); go(to); }} />
        <main key={place} className="pn-main"><div><Here value={id}>{children}</Here></div></main>
      </div>
      <Popup open={popup === "find"} onClose={() => setPopup(null)} label="Axtarış"><Palette onGo={at} recent={recent} /></Popup>
      <Popup open={popup === "guide"} onClose={() => setPopup(null)} label="Bələdçi">
        <div className="pn-guide"><h2>Bələdçi</h2><button type="button" onClick={() => { setPopup(null); onTour(); }}><span><b>Panel turu</b><small>Bütün bölmələri addım-addım yenidən göstərir.</small></span><Icon name="arrow-right" /></button>{GUIDE.map(([t, p, to]) => <button key={t} type="button" onClick={() => at(to)}><span><b>{t}</b><small>{p}</small></span><Icon name="arrow-right" /></button>)}<button type="button" className="btn btn-line" onClick={() => setPopup(null)}>Bağla</button></div>
      </Popup>
    </div>
  );
}

export const fromHash = () => { try { return decodeURIComponent(location.hash.slice(1)); } catch { return ""; } };
