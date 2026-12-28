"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { hasIban } from "@/lib/contact";
import { Box, Title, when } from "./fields";
import { api, useStore, type Content } from "./store";

type Form = { id: string; status: string; created_at: string; parent_name?: string; name?: string; phone?: string; amount?: number };
interface Data { applications: Form[]; donations: Form[]; posts: { status: string }[]; mail: boolean }

function missing(c: Content, mail: boolean): [string, string][] {
  const has = (v?: string) => Boolean(v) && !/X{2,}|yazılacaq|AZ00/i.test(v!);
  return ([
    [has(c.contact?.phone), "Telefon nömrəsi", "contact"], [has(c.contact?.whatsapp), "WhatsApp", "contact"], [has(c.contact?.address), "Ünvan", "contact"],
    [has(c.contact?.email), "E-poçt ünvanı", "contact"], [hasIban(c.bank?.details ?? "") && has(c.bank?.details), "İanə üçün bank rekvizitləri (IBAN)", "donate"],
    [((c.team as { name?: string }[]) ?? []).some((m) => m.name), "Komandanın adları", "team"], [Boolean((c.reviews as unknown[])?.length), "Valideyn rəyləri", "reviews"],
    [mail, "Müraciətlər e-poçtunuza gəlsin", "mail"],
  ] as [boolean, string, string][]).filter(([ok]) => !ok).map(([, t, to]) => [t, to]);
}

export function Overview({ onCount }: { onCount: (n: number) => void }) {
  const { content, notify, go } = useStore();
  const [d, setD] = useState<Data | null>(null);
  useEffect(() => {
    Promise.all([api<{ applications: Form[] }>("inclo/applications"), api<{ donations: Form[] }>("inclo/donations"), api<{ posts: Data["posts"] }>("inclo/admin/posts"), api<{ smtp: { enabled: boolean } }>("panel/smtp")])
      .then(([a, i, p, m]) => { setD({ applications: a.applications, donations: i.donations, posts: p.posts, mail: m.smtp.enabled }); onCount(a.applications.filter((f) => f.status === "Yeni").length); })
      .catch((e) => notify(e.message, true));
  }, [notify, onCount]);
  if (!d) return <Title text="Yüklənir…">Canlı icmal</Title>;
  const fresh = (f: Form[]) => f.filter((x) => x.status === "Yeni").length;
  const todo = missing(content, d.mail);
  const cards: [string, number, string, string][] = [
    ["Yeni müraciət", fresh(d.applications), `cəmi ${d.applications.length}`, "applications"], ["Yeni ianə", fresh(d.donations), `cəmi ${d.donations.length}`, "donations"],
    ["Saytdakı yazılar", d.posts.filter((p) => p.status === "published").length, `cəmi ${d.posts.length}`, "posts"], ["Çatışmayan məlumat", todo.length, todo.length ? "aşağıda tamamlayın" : "hər şey yerindədir", todo[0]?.[1] ?? "contact"],
  ];
  return (
    <>
      <Title text="Saytın bugünkü vəziyyəti.">Canlı icmal</Title>
      <div className="pn-cards">{cards.map(([name, n, note, to]) => <button key={name} type="button" onClick={() => go(to)}><span>{name}</span><b>{n}</b><small>{note}</small></button>)}</div>
      {todo.length > 0 && <Box title="Saytda çatışan məlumat"><ul className="pn-todo">{todo.map(([t, to]) => <li key={t}><button type="button" onClick={() => go(to)}><Icon name="warning" />{t}<Icon name="arrow-right" /></button></li>)}</ul></Box>}
      <Box title="Son müraciətlər">
        {d.applications.length ? <ul className="pn-rows">{d.applications.slice(0, 5).map((f) => <li key={f.id}><button type="button" onClick={() => go("applications")}><b>{f.parent_name || "Adsız"}</b><small>{f.phone}, {when(f.created_at)}</small></button><em>{f.status}</em></li>)}</ul> : <p className="pn-note">Hələ müraciət yoxdur. Saytdakı form doldurulanda burada görünəcək.</p>}
      </Box>
    </>
  );
}
