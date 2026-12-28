"use client";

import Link from "next/link";
import { ViewTransition, type CSSProperties, type ReactNode } from "react";
import { useLang } from "@/i18n/LangProvider";
import type { Post } from "@/lib/cms";
import { LEADERS, METHODS, POST_TYPES, topic, type Pair, type Service } from "@/lib/content";
import { formatDate, localized } from "@/lib/format";
import { lookOf } from "@/lib/blocks";
import { iconOr } from "@/lib/iconChoices";
import type { SlotName } from "@/lib/slots";
import { Art, Cutout, topicCutout, type CutoutName } from "./Cutout";
import { Float } from "./Float";
import { Icon } from "./Icon";
import { PhotoSlot } from "./PhotoSlot";
import { useBlock, usePairs, useSite } from "./SiteProvider";

const tint = (color: string) => ({ "--tint": color }) as CSSProperties;
export const COLORS = ["#2f9be0", "#43a047", "#f5a623", "#f06292", "#ab47bc", "#26a69a"];

export function Shared({ name, children }: { name?: string; children: ReactNode }) {
  return name ? <ViewTransition name={name} share="morph" default="none">{children}</ViewTransition> : children;
}

export function Section({ tone = "", children }: { tone?: "" | "white" | "lilac"; children: ReactNode }) {
  return <section className={`sec ${tone}`}><div className="wrap">{children}</div></section>;
}

export function Head({ eyebrow, title, sub, more }: { eyebrow?: string; title: string; sub?: string; more?: { href: string; label: string } }) {
  const { tr } = useLang();
  return (
    <div className="head">
      <div>
        <h2>{eyebrow && <span className="over">{tr(eyebrow)} </span>}{tr(title)}</h2>
        {sub && <p className="lead">{tr(sub)}</p>}
      </div>
      {more && <Link className="more" href={more.href}>{tr(more.label)}<Icon name="arrow-right" /></Link>}
    </div>
  );
}

export interface Crumb { href: string; label: string }

export function PageHead({ crumbs = [], current, eyebrow, title, lead, photo, cutout, src, color, children }: {
  crumbs?: Crumb[]; current: string; eyebrow: string; title: string; lead: string; photo: SlotName; cutout: CutoutName; src?: string; color: string; children?: ReactNode;
}) {
  const { tr } = useLang();
  return (
    <section className="phead" style={tint(color)}>
      <div className="wrap phead-row">
        <div className="phead-text">
          <nav className="crumbs" aria-label={tr("Yol")}>
            <ol>
              <li><Link href="/">{tr("Ana səhifə")}</Link></li>
              {crumbs.map((c) => <li key={c.href}><Link href={c.href}>{tr(c.label)}</Link></li>)}
              <li aria-current="page">{tr(current)}</li>
            </ol>
          </nav>
          {eyebrow !== title && eyebrow !== current && <p className="phead-over">{tr(eyebrow)}</p>}
          <h1 className="display">{tr(title)}</h1>
          <p className="lead">{tr(lead)}</p>
          {children}
        </div>
        <div className="phead-art"><Art slot={photo} src={src} cutout={cutout} preload sizes="(max-width: 900px) 80vw, 560px" /></div>
      </div>
    </section>
  );
}

export function Steps({ list = "steps" }: { list?: string }) {
  const { tr } = useLang();
  const items = usePairs(list);
  return <ol className="stairs" data-list={list.includes(".") ? `services:${list}` : list} style={{ "--n": items.length } as CSSProperties}>{items.map(([t, p], i) => <li key={i} style={{ "--i": i } as CSSProperties}><div><h3>{tr(t)}</h3><p>{tr(p)}</p></div></li>)}</ol>;
}

export function Statements({ list }: { list: string }) {
  const { tr } = useLang();
  return <dl className="statements" data-list={list}>{usePairs(list).map(([t, p], i) => <div key={i}><dt>{tr(t)}</dt><dd>{tr(p)}</dd></div>)}</dl>;
}

export function Trio({ list }: { list: string }) {
  const { tr } = useLang();
  return <div className="trio" data-list={list}>{useBlock(list).map((r, i) => <article key={i}><Icon name={iconOr(r.icon, "star")} /><h3>{tr(r.title)}</h3><p>{tr(r.text)}</p></article>)}</div>;
}

const PROMISE_ART: CutoutName[] = ["plan", "crowd", "daily", "family"];

export function PromiseBlocks() {
  const { tr } = useLang();
  const rows = useBlock("promise");
  return (
    <div className={rows.length === 4 ? "mosaic" : "mosaic any"} data-list="promise" data-n={rows.length}>
      {rows.map((r, i) => (
        <article key={i}>
          <div><h3>{tr(r.title)}</h3><p>{tr(r.text)}</p></div>
          <Float amount={14} className="mosaic-art"><Cutout name={PROMISE_ART[lookOf(r.look, i)]} sizes="(max-width: 700px) 70vw, 480px" /></Float>
        </article>
      ))}
    </div>
  );
}

export function Benefits({ list = "benefits" }: { list?: string }) {
  const { tr } = useLang();
  return <dl className="benefits" data-list={list}>{usePairs(list).map(([t, p], i) => <div key={i}><dt>{tr(t)}</dt><dd>{tr(p)}</dd></div>)}</dl>;
}

export function Faq({ items, list }: { items: Pair[]; list: string }) {
  const { tr } = useLang();
  return (
    <div className="faq" data-list={list}>
      {items.map(([q, a], i) => (
        <details key={i} open={i === 0}><summary>{tr(q)}<Icon name="caret-down" /></summary><p>{tr(a)}</p></details>
      ))}
    </div>
  );
}

export function FaqSection({ title, eyebrow, items, list, tone }: { title: string; eyebrow: string; items: Pair[]; list: string; tone?: "white" | "lilac" }) {
  return <Section tone={tone}><div className="faq-row"><Head eyebrow={eyebrow} title={title} /><Faq items={items} list={list} /></div></Section>;
}

export function ServiceCard({ service: s }: { service: Service }) {
  const { tr } = useLang();
  const own = useSite().cms.svcMeta?.[s.id];
  return (
    <Link href={`/${s.slug}`} className="toy" style={tint(s.color)}>
      <span className="toy-text">
        <span className="toy-tag">{tr(s.tag)}</span>
        <b>{tr(own?.title || s.title)}</b>
        <span className="toy-focus">{tr(s.focus)}</span>
        <span>{tr(s.text)}</span>
      </span>
      <span className="toy-art"><Art slot={s.id} src={own?.image} cutout={topicCutout(s.id)} sizes="(max-width: 600px) 80vw, 360px" /></span>
      <span className="toy-go"><span>{tr("Ətraflı")}</span><Icon name="arrow-right" /></span>
    </Link>
  );
}

export function ServiceGrid({ items }: { items: Service[] }) {
  return <div className={`service-grid ${items.length % 4 ? "of3" : ""}`}>{items.map((s) => <ServiceCard key={s.id} service={s} />)}</div>;
}

export function MethodCards({ ids = METHODS.map((m) => m.id) }: { ids?: SlotName[] }) {
  const { tr } = useLang();
  const meta = useSite().cms.svcMeta;
  return (
    <div className={`methods${ids.length === 1 ? " one" : ""}`}>
      {ids.map(topic).map((m) => (
        <Link key={m.id} href={`/${m.slug}`} className="toy method" style={tint(m.color)}>
          <span className="toy-text"><b>{tr(meta?.[m.id]?.title || m.title)}</b><span className="toy-focus">{tr(m.text)}</span></span>
          <span className="toy-art"><Art slot={m.id} src={meta?.[m.id]?.image} cutout={topicCutout(m.id)} sizes="(max-width: 600px) 80vw, 460px" /></span>
        </Link>
      ))}
    </div>
  );
}

export const postSlot = (type: string) => `news-${type in POST_TYPES ? type : "blog"}` as SlotName;
export const postColor = (type: string) => ({ event: "#f5a623", notice: "#2f9be0", parent: "#43a047" })[type] ?? "#7b2ff7";

export function PostCard({ post: p, wide }: { post: Post; wide?: boolean }) {
  const { lang, tr } = useLang();
  return (
    <Link href={`/elanlar/${p.slug}`} data-list="posts" className={wide ? "post wide" : "post"} style={tint(postColor(p.type))}>
      <Shared name={`photo-${p.slug}`}><PhotoSlot name={postSlot(p.type)} src={p.image} alt="" tint={postColor(p.type)} depth={0} sizes={wide ? "(max-width: 900px) 90vw, 700px" : "(max-width: 600px) 90vw, 380px"} /></Shared>
      <span>
        <span className="post-meta">{tr(POST_TYPES[p.type] ?? "Bloq")}, <time dateTime={p.date}>{formatDate(p.date, lang)}</time></span>
        <b>{localized(p, "title", lang)}</b>
        <span>{localized(p, "summary", lang)}</span>
      </span>
    </Link>
  );
}

export function Leaders() {
  const { tr } = useLang();
  const { cms } = useSite();
  const list = cms.leadership?.length ? cms.leadership : LEADERS.map((role) => ({ name: "", role, quote: undefined, image: "" }));
  return (
    <div className="leaders" data-list="leadership">
      {list.map((l, i) => (
        <article key={i}>
          <div className="leader-art"><Art slot={i % 2 ? "leader-2" : "leader-1"} src={l.image} alt={l.name || tr(l.role)} cutout={i % 2 ? "lale" : "aysel"} sizes="(max-width: 700px) 60vw, 300px" /></div>
          <div className="leader-text"><h3>{l.name || tr(l.role)}</h3>{l.name && <p>{tr(l.role)}</p>}{l.quote && <blockquote>{tr(l.quote)}</blockquote>}</div>
        </article>
      ))}
    </div>
  );
}

const CAST: CutoutName[] = ["rauf", "murad", "leyla", "kamran", "sevda", "tural"];

export function Team({ roles, max }: { roles: string[]; max: number }) {
  const { tr } = useLang();
  const { cms } = useSite();
  const list = (cms.team?.length ? cms.team : roles.map((role) => ({ name: "", role, image: "" }))).slice(0, max);
  return (
    <ul className="lineup" data-list="team" style={{ "--n": Math.min(list.length, 6) } as CSSProperties}>
      {list.map((m, i) => (
        <li key={i}>
          <Art slot={`team-${(i % 8) + 1}` as SlotName} src={m.image} alt={m.name || tr(m.role)} cutout={CAST[i % CAST.length]} sizes="(max-width: 700px) 40vw, 260px" />
          <p><b>{m.name || tr(m.role)}</b>{m.name && <span>{tr(m.role)}</span>}</p>
        </li>
      ))}
    </ul>
  );
}
