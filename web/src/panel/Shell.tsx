"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { textKeys } from "./Texts";
import { PAGES } from "./Editor";
import { Brand, SITE } from "./brand";
import { ALL, entry, GROUPS, idOf, pathOf } from "./nav";
import { textOf, useStore } from "./store";

export const ACCENTS = [["Tünd göy", "#10355c"], ["Bənövşəyi", "#6d28d9"], ["Yaşıl", "#11694a"], ["Qırmızı", "#a51f39"], ["Narıncı", "#a34a0b"], ["Qara", "#111827"]] as const;
const low = (s: string) => s.toLocaleLowerCase("az");

function Popup({ open, onClose, label, children }: { open: boolean; onClose: () => void; label: string; children: ReactNode }) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (open) box.current?.showModal(); else box.current?.close(); }, [open]);
  return <dialog ref={box} className="pn-popup" aria-label={label} onClose={onClose} onClick={(e) => { if (e.target === box.current) onClose(); }}>{open && children}</dialog>;
}

function Palette({ onGo }: { onGo: (place: string) => void }) {
  const { content } = useStore();
  const [q, setQ] = useState("");
  const found = useMemo(() => {
    const s = low(q.trim());
    const sections = ALL.filter((e) => !s || low(`${e.name} ${e.path}`).includes(s)).map((e) => ({ place: e.id, name: e.name, note: e.path, icon: e.icon }));
    if (s.length < 2) return sections;
    const pages = PAGES.filter(([, t]) => low(t).includes(s)).map(([p, t]) => ({ place: `editor:${p}`, name: t, note: "Səhifəni aç və redaktə et", icon: "pencil-simple" as const }));
    const texts = textKeys(content).filter((k) => { const v = textOf(content, k); return low(`${v.az}\n${v.ru}\n${v.en}`).includes(s); }).slice(0, 8).map((k) => ({ place: `texts:${textOf(content, k).az}`, name: textOf(content, k).az, note: "Mətn", icon: "translate" as const }));
    return [...sections, ...pages, ...texts];
  }, [q, content]);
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
  ["Nəsə əlavə etmək və ya silmək", "Komanda, qalereya, suallar, günün rejimi və digər siyahılar soldakı “Məzmun” qrupundadır.", "faqs"],
  ["Xəbər və ya tədbir yazmaq", "“Yazılar” bölməsində “Yeni yazı” basın. Hazır olmayanı qaralama kimi saxlayın.", "posts"],
  ["Müraciətlərə baxmaq", "Saytdakı form doldurulanda “Müraciətlər” bölməsində görünür. E-poçta da gəlsin deyə SMTP-ni qurun.", "applications"],
  ["Səhvi geri qaytarmaq", "“Ehtiyat nüsxə” bölməsində əvvəlki versiyalardan birinə qayıdın.", "backup"],
];

export function Frame({ place, tabs, fresh, go, close, leave, accent, setAccent, children }: {
  place: string; tabs: string[]; fresh: number; go: (place: string) => void; close: (id: string) => void; leave: () => void; accent: string; setAccent: (c: string) => void; children: ReactNode;
}) {
  const id = idOf(place);
  const [menu, setMenu] = useState(false);
  const [small, setSmall] = useState(false);
  const [find, setFind] = useState("");
  const [popup, setPopup] = useState<"find" | "guide" | null>(null);
  const [theme, setTheme] = useState(false);
  const [shut, setShut] = useState<Record<string, boolean>>({});
  const bar = useRef<HTMLDivElement>(null);
  const at = (to: string) => { setPopup(null); setMenu(false); go(to); };

  useEffect(() => { setSmall(localStorage.getItem("inclo_panel_small") === "1"); }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPopup("find"); } };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  useEffect(() => { bar.current?.querySelector("[aria-current]")?.scrollIntoView({ block: "nearest", inline: "nearest" }); }, [id]);
  const shrink = (v: boolean) => { setSmall(v); localStorage.setItem("inclo_panel_small", v ? "1" : ""); };

  // The site editor takes the whole window and has its own bar.
  if (id === "editor") return <div className="pn pn-full" style={{ "--pa": accent } as React.CSSProperties}>{children}</div>;

  const q = low(find.trim());
  const fits = (x: string) => !q || low(entry(x).name).includes(q);
  const link = (x: string) => {
    const e = entry(x);
    return <button key={x} type="button" title={small ? e.name : undefined} aria-current={x === id ? "page" : undefined} onClick={() => at(x)}><Icon name={e.icon} /><span>{e.name}</span>{x === "applications" && fresh > 0 && <em>{fresh}</em>}</button>;
  };
  return (
    <div className={`pn${menu ? " menu-open" : ""}${small ? " small" : ""}`} style={{ "--pa": accent } as React.CSSProperties}>
      <aside id="pn-nav" className="pn-nav">
        <div className="pn-logo"><Brand /><button type="button" className="pn-fold" aria-label={small ? "Menyunu genişləndir" : "Menyunu yığ"} onClick={() => shrink(!small)}><Icon name={small ? "caret-right" : "caret-left"} /></button><button type="button" className="pn-shut" aria-label="Menyunu bağla" onClick={() => setMenu(false)}><Icon name="x" /></button></div>
        <label className="pn-search"><Icon name="magnifying-glass" /><input value={find} onChange={(e) => setFind(e.target.value)} placeholder="Menyuda axtar…" aria-label="Menyuda axtar" /></label>
        <nav aria-label="Panel">
          {GROUPS.map((g) => {
            const items = g.items.map((x) => {
              if (typeof x === "string") return fits(x) ? link(x) : null;
              const inside = x.items.filter((i) => fits(i) || low(x.name).includes(q));
              if (!inside.length) return null;
              const open = Boolean(q) || !(shut[x.name] ?? !x.items.includes(id));
              return (
                <div key={x.name} className="pn-folder">
                  <button type="button" title={small ? x.name : undefined} aria-expanded={open && !small} onClick={() => { if (small) shrink(false); setShut((now) => ({ ...now, [x.name]: small ? false : open })); }}><Icon name={x.icon} /><span>{x.name}</span><Icon name="caret-down" /></button>
                  {open && !small && <div>{inside.map(link)}</div>}
                </div>
              );
            }).filter(Boolean);
            return items.length ? <section key={g.name}><h2>{g.name}</h2>{items}</section> : null;
          })}
        </nav>
        <footer><a href="/" target="_blank" rel="noopener" title="Saytı aç"><Icon name="eye" /><span>Saytı aç</span></a><button type="button" title="Çıxış" onClick={leave}><Icon name="sign-out" /><span>Çıxış</span></button></footer>
      </aside>
      <div className="pn-body">
        <div ref={bar} className="pn-open" role="group" aria-label="Açıq bölmələr">
          {tabs.map((t) => { const e = entry(t); return <span key={t} aria-current={t === id ? "true" : undefined}><button type="button" onClick={() => { if (t !== id) at(t); }}><Icon name={e.icon} />{e.name}</button>{t !== "overview" && <button type="button" className="pn-close" aria-label={`${e.name}: bağla`} onClick={() => close(t)}><Icon name="x" /></button>}</span>; })}
        </div>
        <header className="pn-bar">
          <button type="button" className="pn-burger" aria-label="Menyu" aria-expanded={menu} aria-controls="pn-nav" onClick={() => setMenu(true)}><Icon name="list" /></button>
          <p className="pn-path"><span>{SITE}</span><i>/</i><span>{pathOf(id)}</span><i>/</i><b>{entry(id).name}</b></p>
          <button type="button" className="pn-act" onClick={() => setPopup("guide")}><Icon name="compass" /><span>Bələdçi</span></button>
          <div className="pn-theme"><button type="button" className="pn-act" aria-expanded={theme} onClick={() => setTheme(!theme)}><Icon name="palette" /><span>Tema</span><i style={{ background: accent }} /></button>
            {theme && <div role="group" aria-label="Panelin rəngi">{ACCENTS.map(([n, c]) => <button key={c} type="button" aria-pressed={c === accent} onClick={() => { setAccent(c); setTheme(false); }}><i style={{ background: c }} />{n}</button>)}</div>}</div>
          <button type="button" className="pn-act" onClick={() => at("backup")}><Icon name="database" /><span>Backup</span></button>
          <button type="button" className="pn-act pn-ask-find" aria-label="Axtarış" onClick={() => setPopup("find")}><Icon name="magnifying-glass" /><span>Axtarış (CMD+K)…</span></button>
        </header>
        <main key={place} className="pn-main"><div>{children}</div></main>
      </div>
      <button type="button" className="pn-veil" aria-label="Menyunu bağla" tabIndex={-1} onClick={() => setMenu(false)} />
      <Popup open={popup === "find"} onClose={() => setPopup(null)} label="Axtarış"><Palette onGo={at} /></Popup>
      <Popup open={popup === "guide"} onClose={() => setPopup(null)} label="Bələdçi">
        <div className="pn-guide"><h2>Bələdçi</h2>{GUIDE.map(([t, p, to]) => <button key={t} type="button" onClick={() => at(to)}><span><b>{t}</b><small>{p}</small></span><Icon name="arrow-right" /></button>)}<button type="button" className="btn btn-line" onClick={() => setPopup(null)}>Bağla</button></div>
      </Popup>
    </div>
  );
}

export const fromHash = () => { try { return decodeURIComponent(location.hash.slice(1)); } catch { return ""; } };
