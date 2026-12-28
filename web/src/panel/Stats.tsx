"use client";

import { useEffect, useState } from "react";
import { Box, Tabs, Title } from "./fields";
import { place } from "./places";
import { api, useStore } from "./store";

type Row = { name: string; visitors: number; views: number };
type Total = { visitors: number; views: number };
interface Data { days: number; first: string | null; total: Total; previous: Total | null; live: number; series: (Total & { at: string })[]; hours: number[]; often: Row[]; countries: Row[]; pages: Row[]; sources: Row[]; devices: Row[]; browsers: Row[]; bots: number }

const n = (v: number) => v.toLocaleString("tr-TR");
const DEVICE: Record<string, string> = { phone: "Telefon", desktop: "Kompüter", tablet: "Planşet" };
const OFTEN: Record<string, string> = { "1": "1 səhifə", "2-3": "2–3 səhifə", "4-9": "4–9 səhifə", "10+": "10 və daha çox" };
const PERIODS = [["1", "Bu gün"], ["7", "7 gün"], ["30", "30 gün"], ["90", "90 gün"]] as const;
const hour = (h: number | string) => `${String(h).padStart(2, "0")}:00`;
const date = (d: string) => `${d.slice(8)}.${d.slice(5, 7)}`;

/** The smallest round number the columns fit under. */
function ceiling(max: number) {
  if (max <= 4) return 4;
  const p = 10 ** Math.floor(Math.log10(max));
  return [1, 2, 4, 5, 10].map((k) => k * p).find((v) => v >= max && v % 2 === 0) ?? 10 * p;
}

function Columns({ points, unit, label }: { points: { name: string; value: number; axis: string }[]; unit: string; label: string }) {
  const [on, setOn] = useState<number | null>(null);
  const top = ceiling(Math.max(...points.map((p) => p.value)));
  const step = Math.ceil(points.length / 7);
  return (
    <figure className="pn-chart" aria-label={label}>
      <div className="pn-plot" onMouseLeave={() => setOn(null)}>
        {[top, top / 2, 0].map((v) => <span key={v} className="pn-line" style={{ bottom: `${(v / top) * 100}%` }}><i>{n(v)}</i></span>)}
        <div className={points.length > 40 ? "pn-cols many" : "pn-cols"}>{points.map((p, i) => <span key={p.name} className={on === i ? "on" : ""} onMouseEnter={() => setOn(i)} onClick={() => setOn(i)}><i style={{ height: `${(p.value / top) * 100}%`, minHeight: p.value ? 2 : 0 }} /></span>)}</div>
        {on !== null && points[on] && <p className="pn-tip" style={{ left: `clamp(56px, ${((on + 0.5) / points.length) * 100}%, calc(100% - 56px))` }}><b>{n(points[on].value)} {unit}</b>{points[on].name}</p>}
      </div>
      <div className="pn-axis" aria-hidden="true">{points.map((p, i) => <span key={p.name}>{i % step === 0 ? p.axis : ""}</span>)}</div>
      <details><summary>Cədvəl kimi göstər</summary><table><tbody>{points.map((p) => <tr key={p.name}><th scope="row">{p.name}</th><td>{n(p.value)} {unit}</td></tr>)}</tbody></table></details>
    </figure>
  );
}

function Bars({ title, rows, text, empty = "Hələ məlumat yoxdur." }: { title: string; rows: Row[]; text: (name: string) => string; empty?: string }) {
  const top = Math.max(1, ...rows.map((r) => r.visitors));
  return (
    <Box title={title}>
      {rows.length ? <ul className="pn-bars">{rows.map((r) => <li key={r.name} title={`${text(r.name)}: ${n(r.visitors)} ziyarətçi, ${n(r.views)} baxış`}><span>{text(r.name)}</span><b>{n(r.visitors)}</b><i><i style={{ width: `${(r.visitors / top) * 100}%` }} /></i></li>)}</ul> : <p className="pn-note">{empty}</p>}
    </Box>
  );
}

export function Stats() {
  const { notify } = useStore();
  const [days, setDays] = useState<(typeof PERIODS)[number][0]>("7");
  const [metric, setMetric] = useState<"visitors" | "views">("visitors");
  const [d, setD] = useState<Data | null>(null);
  useEffect(() => {
    let off = false;
    const load = () => api<Data>(`panel/stats?days=${days}`).then((r) => { if (!off) setD(r); }).catch((e) => { if (!off) notify(e.message, true); });
    load();
    const t = setInterval(() => { if (!document.hidden) load(); }, 60_000);
    return () => { off = true; clearInterval(t); };
  }, [days, notify]);

  const head = <Title text="Saytı kim, nə vaxt və haradan açır. Botlar sayılmır." action={d ? <span className="pn-live"><i />{d.live ? `İndi saytda ${n(d.live)} nəfər` : "İndi saytda heç kim yoxdur"}</span> : undefined}>Statistika</Title>;
  const tabs = <Tabs items={PERIODS} value={days} onChange={setDays} />;
  if (!d) return <>{head}{tabs}<p className="pn-note">Yüklənir…</p></>;
  const change = (now: number, was?: number) => {
    if (!was) return <small>{d.days === 1 ? "bu gün" : `son ${d.days} gün`}</small>;
    const p = Math.round((now / was - 1) * 100);
    return <small>{p === 0 ? "əvvəlki dövrlə eyni" : <><strong className={p > 0 ? "up" : "down"}>{p > 0 ? "↑" : "↓"} {Math.abs(p)}%</strong> əvvəlki dövrə görə</>}</small>;
  };
  const per = (t: Total) => (t.visitors ? t.views / t.visitors : 0);
  const unit = metric === "visitors" ? "ziyarətçi" : "baxış";
  return (
    <>
      {head}{tabs}
      <section className="pn-box pn-main-chart">
        <div className="pn-tiles">
          <button type="button" aria-pressed={metric === "visitors"} onClick={() => setMetric("visitors")}><span>Ziyarətçi</span><b>{n(d.total.visitors)}</b>{change(d.total.visitors, d.previous?.visitors)}</button>
          <button type="button" aria-pressed={metric === "views"} onClick={() => setMetric("views")}><span>Səhifə baxışı</span><b>{n(d.total.views)}</b>{change(d.total.views, d.previous?.views)}</button>
          <div><span>Bir ziyarətçiyə baxış</span><b>{per(d.total).toLocaleString("tr-TR", { maximumFractionDigits: 1 })}</b>{change(per(d.total), d.previous ? per(d.previous) : 0)}</div>
        </div>
        <Columns label={`${d.days === 1 ? "Saatlar" : "Günlər"} üzrə ${unit}`} unit={unit} points={d.series.map((s) => ({ name: d.days === 1 ? hour(s.at) : `${date(s.at)}.${s.at.slice(0, 4)}`, axis: d.days === 1 ? hour(s.at) : date(s.at), value: s[metric] }))} />
        {!d.first && <p className="pn-note">Sayğac yeni quraşdırılıb. Sayt açıldıqca rəqəmlər burada görünəcək.</p>}
      </section>
      <div className="pn-two">
        <Bars title="Ölkələr" rows={d.countries} text={place} />
        <Bars title="Ən çox baxılan səhifələr" rows={d.pages} text={(p) => (p === "/" ? "Ana səhifə" : p)} />
        <Bars title="Haradan gəlirlər" rows={d.sources} text={(s) => s} empty="Başqa saytdan keçid olmayıb. Ünvanı birbaşa yazanlar burada görünmür." />
        <Bars title="Cihazlar" rows={d.devices} text={(s) => DEVICE[s] ?? s} />
        <Bars title="Bir nəfər neçə səhifə açır" rows={d.often} text={(s) => OFTEN[s] ?? s} />
        <Bars title="Brauzerlər" rows={d.browsers} text={(s) => s || "Digər"} />
      </div>
      {d.days > 1 && <Box title="Günün hansı saatlarında açılır" text="Seçilən dövrdəki bütün günlərin cəmi, Bakı vaxtı ilə."><Columns label="Saatlar üzrə səhifə baxışı" unit="baxış" points={d.hours.map((v, h) => ({ name: hour(h), axis: hour(h), value: v }))} /></Box>}
      <p className="pn-note">Ziyarətçi IP ünvanı və brauzerə görə ayırd edilir, ona görə rəqəm təxminidir. {d.bots > 0 && `Bu dövrdə ${n(d.bots)} bot baxışı ayrıca saxlanılıb.`}</p>
    </>
  );
}
