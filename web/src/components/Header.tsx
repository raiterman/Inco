"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/i18n/LangProvider";
import { iconOr } from "@/lib/iconChoices";
import { menuTree } from "@/lib/blocks";
import { METHODS, SERVICES } from "@/lib/content";
import { Brand } from "./Brand";
import { Icon } from "./Icon";
import { LanguagePicker } from "./LanguagePicker";
import { SiteIcon } from "./SiteIcon";
import { SmartLink } from "./SmartLink";
import { Socials } from "./Socials";
import { useBlock, useSite } from "./SiteProvider";

const SERVICE_PATHS = ["/xidmetler", "/metodlar", ...[...SERVICES, ...METHODS].map((s) => `/${s.slug}`)];

export function Header() {
  const { tr } = useLang();
  const hours = tr(useSite().cms.contact.hours);
  const path = usePathname();
  const menu = menuTree(useBlock("menu"));
  const top = useBlock("menuTop");
  const [open, setOpen] = useState(false);
  const [closed, setClosed] = useState(false);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    setOpen(false);
    setClosed(true);
    (document.activeElement as HTMLElement | null)?.closest(".mega")?.querySelector<HTMLElement>(":focus")?.blur();
    const t = setTimeout(() => setClosed(false), 500);
    return () => clearTimeout(t);
  }, [path]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      header.current?.querySelector<HTMLElement>(".burger")?.focus();
    };
    const onDown = (e: PointerEvent) => { if (!header.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const here = (paths: string[]) => (paths.includes(path) ? "here" : undefined);
  const link = (href: string, label: string, className = "") => (
    <SmartLink key={`${href}${label}`} href={href} className={className} aria-current={path === href ? "page" : undefined}>{tr(label)}</SmartLink>
  );

  return (
    <header ref={header} className="hdr">
      <div className="topline">
        <div className="wrap hdr-wrap">
          <p data-list="contact"><SiteIcon slot="hours" />{hours}</p>
          <Socials place="header" className="topline-social" />
          <div className="topline-links" data-list="menuTop">{top.map((t, i) => <SmartLink key={i} href={t.href} aria-current={path === t.href ? "page" : undefined}>{t.accent && <SiteIcon slot="support" />}{tr(t.label)}</SmartLink>)}</div>
        </div>
      </div>
      <div className="wrap hdr-wrap hdr-row">
        <Brand />
        <nav id="nav" data-list="menu" className={`nav${open ? " open" : ""}${closed ? " closed" : ""}`} aria-label={tr("Əsas menyu")}>
          {link("/", "Ana səhifə", "in-menu")}
          {menu.map((m, i) => {
            const paths = [...(m.services ? SERVICE_PATHS : []), ...m.subs.map((x) => x.href)];
            if (!m.services && !m.subs.length) return link(m.href, m.label);
            return (
              <div key={i} className={`dd ${here(paths) ?? ""}`}>
                <SmartLink href={m.href} aria-current={path === m.href ? "page" : undefined}>{tr(m.label)}<Icon name="caret-down" /></SmartLink>
                <div className={m.services ? "mega mega-wide" : "mega"}>
                  {m.services && <>
                    <div>
                      <p>{tr("Xidmətlərimiz")}</p>
                      {SERVICES.map((s) => <Link key={s.id} href={`/${s.slug}`}>{tr(s.title)}</Link>)}
                    </div>
                    <div>
                      <p>{tr("Metodlarımız")}</p>
                      {METHODS.map((x) => <Link key={x.id} href={`/${x.slug}`}>{tr(x.title)}</Link>)}
                      <Link className="all" href="/metodlar">{tr("Metodlarımız")}<Icon name="arrow-right" /></Link>
                      <Link className="all" href="/xidmetler">{tr("Bütün xidmətlər")}<Icon name="arrow-right" /></Link>
                      {m.subs.map((x, j) => <SmartLink key={j} className="all" href={x.href}>{tr(x.label)}<Icon name="arrow-right" /></SmartLink>)}
                    </div>
                  </>}
                  {!m.services && m.subs.map((x, j) => <SmartLink key={j} href={x.href}><Icon name={iconOr(x.icon, "star")} />{tr(x.label)}</SmartLink>)}
                </div>
              </div>
            );
          })}
          {top.map((t) => link(t.href, t.label, t.accent ? "in-menu nav-donate" : "in-menu"))}
          <div className="in-menu nav-foot"><Link className="btn btn-main" href="/elaqe">{tr("Müraciət et")}</Link><p><SiteIcon slot="hours" />{hours}</p><Socials place="header" className="nav-social" /></div>
        </nav>
        <LanguagePicker />
        <Link className="btn btn-main btn-sm hdr-cta" href="/elaqe">{tr("Müraciət et")}</Link>
        <button type="button" className="burger" aria-label={tr(open ? "Menyunu bağla" : "Menyunu aç")} aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>
          <Icon name={open ? "x" : "list"} />
        </button>
      </div>
    </header>
  );
}
