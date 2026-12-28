"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { Filters, Remove, Title, when } from "./fields";
import { waDigits } from "@/lib/contact";
import { api, useStore } from "./store";

type Form = { id: string; status: string; created_at: string; phone: string; message: string; lang: string } & Record<string, string | number>;
const STATUS = { applications: ["Yeni", "Əlaqə saxlanıldı", "Qəbul edildi", "Bağlandı"], donations: ["Yeni", "Ödənildi", "Hesabat göndərildi", "Ləğv edildi"] };

export function Inbox({ kind: tab, onCount }: { kind: keyof typeof STATUS; onCount: (n: number) => void }) {
  const { notify } = useStore();
  const [forms, setForms] = useState<Form[] | null>(null);
  const [find, setFind] = useState("");
  const [only, setOnly] = useState("");

  useEffect(() => {
    api<Record<string, Form[]>>(`inclo/${tab}`).then((r) => setForms(r[tab])).catch((e) => notify(e.message, true));
  }, [notify, tab]);
  const fresh = forms?.filter((f) => f.status === "Yeni").length ?? 0;
  useEffect(() => { if (forms && tab === "applications") onCount(fresh); }, [forms, fresh, tab, onCount]);

  const list = (forms ?? []).filter((f) => (!only || f.status === only) && (!find || Object.values(f).join(" ").toLocaleLowerCase("az").includes(find.toLocaleLowerCase("az"))));
  const act = async (f: Form, status?: string) => {
    try {
      await api(`inclo/${tab}/${f.id}`, status ? "PATCH" : "DELETE", status ? { status } : undefined);
      setForms(status ? forms!.map((x) => (x === f ? { ...f, status } : x)) : forms!.filter((x) => x !== f));
    } catch (e) { notify((e as Error).message, true); }
  };

  function download() {
    const cols = Object.keys(list[0]);
    const cell = (v: unknown) => `"${String(v ?? "").replace(/^[=+\-@\t\r]/, "'$&").replaceAll('"', '""')}"`;
    const url = URL.createObjectURL(new Blob([`\uFEFF${[cols, ...list.map((f) => cols.map((c) => f[c]))].map((r) => r.map(cell).join(";")).join("\r\n")}`], { type: "text/csv" }));
    Object.assign(document.createElement("a"), { href: url, download: `${tab === "applications" ? "muracietler" : "ianeler"}.csv` }).click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <Title text={forms ? `${fresh} yeni, cəmi ${forms.length}` : undefined} action={list.length > 0 && <button type="button" className="btn btn-line btn-sm" onClick={download}><Icon name="download-simple" />Excel üçün</button>}>{tab === "applications" ? "Müraciətlər" : "İanələr"}</Title>
      <section className="pn-index">
        <Filters items={[["", "Hamısı"], ...STATUS[tab].map((s) => [s, s] as const)]} value={only} onChange={setOnly} find={find} onFind={setFind} hint="Ad və ya telefon axtar" />
        {!forms ? <p className="pn-empty">Yüklənir…</p> : !list.length ? <p className="pn-empty">{forms.length ? "Heç nə tapılmadı." : tab === "applications" ? "Hələ müraciət yoxdur. Saytdakı form doldurulanda burada görünəcək." : "Hələ ianə yoxdur."}</p> : (
        <ul>
          {list.map((f) => (
            <li key={f.id} className={f.status === "Yeni" ? "pn-form new" : "pn-form"}>
              <div className="pn-form-top">
                <h2>{f.parent_name || f.name || "Adsız"}{tab === "donations" && <em>{f.amount} AZN</em>}</h2>
                <time dateTime={f.created_at}>{when(f.created_at)}</time>
              </div>
              <p className="pn-ways">{f.phone && <a href={`tel:${f.phone.replace(/[^+\d]/g, "")}`}><Icon name="phone" />{f.phone}</a>}{f.phone && <a href={`https://wa.me/${waDigits(f.phone)}`} target="_blank" rel="noopener"><Icon name="whatsapp-logo" />WhatsApp</a>}{f.email && <a href={`mailto:${f.email}`}><Icon name="envelope-simple" />{f.email}</a>}</p>
              <dl>
                {([["Uşağın yaşı", f.child_age], ["Maraq", f.interest], [tab === "donations" ? "Məlumat" : "Mesaj", f.message], ["Dil", f.lang?.toUpperCase()]] as [string, string][]).filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
              </dl>
              <div className="pn-form-end">
                <select aria-label="Vəziyyət" value={f.status} onChange={(e) => act(f, e.target.value)}>{[...new Set([...STATUS[tab], f.status])].map((s) => <option key={s}>{s}</option>)}</select>
                <Remove onYes={() => act(f)} />
              </div>
            </li>
          ))}
        </ul>)}
      </section>
    </>
  );
}
