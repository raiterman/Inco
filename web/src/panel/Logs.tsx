"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import type { IconName } from "@/icons/names";
import { Filters, Title } from "./fields";
import { place } from "./places";
import { api, useStore } from "./store";

const n = (v: number) => v.toLocaleString("tr-TR");
const at = (ts: string | number) => new Date(ts).toLocaleString("tr-TR", { timeZone: "Asia/Baku", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit" });
type Page<T> = { rows: T[]; total: number; keep: number };

/** Rows newest first, fetched a page at a time. A late answer to an older question is dropped. */
function useLog<T extends { id: number }, P extends Page<T>>(path: string, kind: string, find: string) {
  const { notify } = useStore();
  const [data, setData] = useState<P | null>(null);
  const asked = useRef(0);
  const load = useCallback((before = 0) => {
    const me = ++asked.current;
    api<P>(`${path}?${new URLSearchParams({ kind, q: find, ...(before && { before: String(before) }) })}`)
      .then((r) => { if (me === asked.current) setData((old) => (before && old ? { ...r, rows: [...old.rows, ...r.rows], total: old.total } : r)); })
      .catch((e) => { if (me === asked.current) notify(e.message, true); });
  }, [path, kind, find, notify]);
  useEffect(() => { const t = setTimeout(load, find ? 250 : 0); return () => clearTimeout(t); }, [load, find]);
  return { data, load };
}

const More = ({ data, load, unit }: { data: Page<{ id: number }>; load: (before?: number) => void; unit: string }) => (
  <footer><p role="status">{data.total ? `${n(data.rows.length)} / ${n(data.total)} ${unit}` : "Heç nə tapılmadı."}</p>{data.rows.length < data.total && <button type="button" className="btn btn-line btn-sm" onClick={() => load(data.rows.at(-1)!.id)}>Daha çox göstər</button>}</footer>
);
const Refresh = ({ load }: { load: () => void }) => <button type="button" className="btn btn-line btn-sm" onClick={() => load()}><Icon name="arrow-counter-clockwise" />Yenilə</button>;

type Visit = { id: number; ts: number; ip: string; country: string; path: string; ref: string; lang: string; device: string; browser: string; os: string; bot: number };

export function Visits() {
  const [kind, setKind] = useState("people");
  const [find, setFind] = useState("");
  const { data, load } = useLog<Visit, Page<Visit>>("panel/visits", kind, find);
  return (
    <>
      <Title text={`Saytda açılan hər səhifə. ${data ? `Qeydlər ${data.keep} gündən sonra özü silinir.` : ""}`} action={<Refresh load={load} />}>Ziyarət jurnalı</Title>
      <section className="pn-index">
        <Filters items={[["people", "Ziyarətçilər"], ["bots", "Botlar"], ["", "Hamısı"]]} value={kind} onChange={setKind} find={find} onFind={setFind} hint="IP, səhifə və ya ölkə kodu (AZ)" />
        {!data ? <p className="pn-empty">Yüklənir…</p> : <>
          {data.rows.length > 0 && <div className="pn-log-table"><table>
            <thead><tr><th>Vaxt</th><th>Səhifə</th><th>IP</th><th>Ölkə</th><th>Cihaz</th><th>Haradan</th></tr></thead>
            <tbody>{data.rows.map((v) => (
              <tr key={v.id}><td>{at(v.ts)}</td><td><b>{v.path === "/" ? "Ana səhifə" : v.path}</b></td><td><button type="button" className="pn-ip" title="Bu IP-nin bütün baxışları" onClick={() => setFind(v.ip)}>{v.ip}</button></td><td>{place(v.country)}</td><td>{[v.browser, v.os].filter(Boolean).join(", ") || "Naməlum"}</td><td>{v.ref || "Birbaşa"}</td></tr>
            ))}</tbody>
          </table></div>}
          <More data={data} load={load} unit="baxış" />
        </>}
      </section>
    </>
  );
}

type Event = { id: number; ts: string; ip: string; country: string; action: string; detail: string; who: string; level: "info" | "warn" | "bad" };
type Security = Page<Event> & { week: { logins: number; fails: number; attacks: number; changes: number } };
const ACTIONS: Record<string, [text: string, icon: IconName]> = {
  "login.ok": ["Panelə giriş", "user"], "login.fail": ["Uğursuz giriş cəhdi", "warning"], "login.locked": ["Çox cəhd: giriş 15 dəqiqə bağlandı", "lock-key"], logout: ["Paneldən çıxış", "sign-out"],
  "attack.probe": ["Şübhəli ünvan axtarışı", "warning"], "attack.sql": ["Zərərli sorğu bloklandı", "shield-check"], "form.limit": ["Forma çox tez-tez göndərildi", "warning"], "upload.rejected": ["Şübhəli fayl rədd edildi", "warning"],
  "panel.setup": ["İlk admin hesabı yaradıldı", "user"], "panel.reset": ["Bütün panel hesabları sıfırlandı", "warning"], "password.change": ["Şifrə dəyişdirildi", "lock-key"],
  "admin.create": ["Yeni admin əlavə edildi", "users-three"], "admin.password": ["Adminə yeni şifrə verildi", "lock-key"], "admin.delete": ["Admin silindi", "trash"], "smtp.update": ["E-poçt ayarları dəyişdi", "envelope-simple"],
  "cms.update": ["Sayt məzmunu dəyişdi", "pencil-simple"], "cms.restore": ["Köhnə versiya qaytarıldı", "clock-counter-clockwise"], "backup.download": ["Ehtiyat nüsxə endirildi", "download-simple"], "backup.restore": ["Ehtiyat nüsxə bərpa edildi", "database"], "backup.undo": ["Bərpa geri alındı", "database"],
  "upload.image": ["Şəkil yükləndi", "image"], "post.create": ["Yazı əlavə edildi", "article"], "post.update": ["Yazı dəyişdi", "article"], "post.delete": ["Yazı silindi", "trash"],
  "application.status": ["Müraciətin vəziyyəti dəyişdi", "tray"], "application.delete": ["Müraciət silindi", "trash"], "donation.status": ["İanənin vəziyyəti dəyişdi", "hand-heart"], "donation.delete": ["İanə silindi", "trash"],
};
const LEVEL = { info: "", warn: "Diqqət", bad: "Təhlükə" };
const PLAIN = new Set(["login.fail", "login.locked", "attack.probe", "attack.sql", "admin.create", "admin.password", "admin.delete", "post.create", "post.update"]);

export function SecurityLog() {
  const [kind, setKind] = useState("");
  const [find, setFind] = useState("");
  const { data, load } = useLog<Event, Security>("panel/security", kind, find);
  const w = data?.week;
  return (
    <>
      <Title text={`Panelə girişlər, şübhəli cəhdlər və kimin nəyi dəyişdiyi. ${data ? `Qeydlər ${data.keep} gün saxlanılır.` : ""}`} action={<Refresh load={load} />}>Təhlükəsizlik</Title>
      {w && <div className="pn-cards">{([["Giriş", w.logins, "login"], ["Uğursuz giriş", w.fails, "login"], ["Şübhəli cəhd", w.attacks, "danger"], ["Dəyişiklik", w.changes, "change"]] as const).map(([t, v, k]) => <button key={t} type="button" onClick={() => setKind(k)}><span>{t}</span><b>{n(v)}</b><small>son 7 gün</small></button>)}</div>}
      <section className="pn-index">
        <Filters items={[["", "Hamısı"], ["login", "Girişlər"], ["danger", "Şübhəli"], ["change", "Dəyişikliklər"]]} value={kind} onChange={setKind} find={find} onFind={setFind} hint="IP, admin və ya ölkə kodu (AZ)" />
        {!data ? <p className="pn-empty">Yüklənir…</p> : <>
          {data.rows.length > 0 && <div className="pn-log-table"><table>
            <thead><tr><th>Vaxt</th><th>Hadisə</th><th>Kim</th><th>IP</th><th>Ölkə</th></tr></thead>
            <tbody>{data.rows.map((e) => { const [text, icon] = ACTIONS[e.action] ?? [e.action, "info" as const]; return (
              <tr key={e.id}><td>{at(e.ts)}</td><td><span className={`pn-event lv-${e.level}`}><Icon name={icon} /><span><b>{text}</b>{LEVEL[e.level] && <em>{LEVEL[e.level]}</em>}{e.detail && PLAIN.has(e.action) && <small>{e.detail}</small>}</span></span></td><td>{e.who || "Qonaq"}</td><td><button type="button" className="pn-ip" title="Bu IP-nin bütün hadisələri" onClick={() => { setKind(""); setFind(e.ip); }}>{e.ip}</button></td><td>{place(e.country)}</td></tr>
            ); })}</tbody>
          </table></div>}
          <More data={data} load={load} unit="hadisə" />
        </>}
      </section>
    </>
  );
}
