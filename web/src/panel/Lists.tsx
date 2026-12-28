"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/Icon";
import { useSite } from "@/components/SiteProvider";
import { BLOCKS, isFirst, lookOf, rowsOf, type BlockRow } from "@/lib/blocks";
import { METHODS, SERVICES } from "@/lib/content";
import { sampleSlot } from "@/lib/gallery";
import { iconOr } from "@/lib/iconChoices";
import type { PhotoFiles } from "@/lib/slots";
import { AddPhotos, Field, IconPicker, mayLeave, Picture, Remove, SaveBar, Switch, Tabs, Title, Tri } from "./fields";
import { textOf, useStore, withText, type Content, type Lang3 } from "./store";

type Cell = string | { key: string; shown: Lang3; value: Lang3 };
type Item = { id: number; cells: Record<string, Cell> };
let nextId = 1;

const PHOTOS = ["rooms", "gallery"];
const ALL_TOPICS = [...SERVICES, ...METHODS];

function open(c: Content, id: string, files: PhotoFiles): Item[] {
  const rows = id === "gallery" && c.gallery ? (c.gallery as BlockRow[]) : rowsOf(c, id);
  return rows.map((row, i) => {
    const slot = PHOTOS.includes(id) && !row.image ? sampleSlot(String(row.title ?? row.caption ?? "")) : undefined;
    return item(c, id, { ...row, ...(slot && { image: files[slot] }) }, i);
  });
}
function item(c: Content, id: string, row: BlockRow, i = 0): Item {
  const cells = Object.fromEntries(Object.entries(BLOCKS[id].fields).map(([f, [, kind]]) => {
    const v = String(row[f] ?? "");
    if (kind === "id") return [f, v || `p${Date.now().toString(36)}`];
    if (kind === "look") return [f, String(lookOf(row[f], i))];
    if (kind !== "tri" && kind !== "long") return [f, v];
    const shown = v ? textOf(c, v) : { az: "", ru: "", en: "" };
    return [f, { key: v, shown, value: shown }];
  }));
  return { id: nextId++, cells };
}

function close(c: Content, id: string, items: Item[]): Content {
  let next = c;
  const rows = items.map(({ cells }) => Object.fromEntries(Object.entries(cells).map(([f, cell]) => {
    if (typeof cell === "string") return [f, cell.trim()];
    const az = cell.value.az.trim();
    const key = az === cell.shown.az ? cell.key : az;
    if (key && cell.value !== cell.shown) next = withText(next, key, { ...cell.value, az });
    return [f, key];
  }))).filter((r) => Object.entries(r).some(([f, v]) => v && !["icon", "look", "id"].includes(f)));
  return isFirst(id) ? { ...next, [id]: rows } : { ...next, blocks: { ...next.blocks, [id]: rows } };
}

function Topics({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const on = value.split(",").filter(Boolean);
  return (
    <fieldset className="pn-chips"><legend>{label}</legend>
      {ALL_TOPICS.map((t) => <label key={t.id}><input type="checkbox" checked={on.includes(t.id)} onChange={(e) => onChange((e.target.checked ? [...on, t.id] : on.filter((x) => x !== t.id)).join(","))} />{t.title}</label>)}
    </fieldset>
  );
}

function Looks({ label, looks, value, onChange }: { label: string; looks: [string, string][]; value: string; onChange: (v: string) => void }) {
  const { images } = useStore().content;
  return (
    <div className="pn-field"><b>{label}</b><div className="pn-looks" role="group" aria-label={label}>
      {looks.map(([name, figure], i) => <button key={name} type="button" aria-pressed={value === String(i)} onClick={() => onChange(String(i))}><img src={images?.[figure] || `/images/figures/${figure}.webp`} alt="" />{name}</button>)}
    </div></div>
  );
}

export function ListEditor({ id, bare }: { id: string; bare?: boolean }) {
  const { content, save } = useStore();
  const list = BLOCKS[id];
  const { files } = useSite();
  const photos = id === "gallery";
  const [items, setItems] = useState(() => open(content, id, files));
  const [dirty, setDirty] = useState(false);
  const change = (next: Item[]) => { setItems(next); setDirty(true); };
  const set = (n: number, f: string, v: Cell) => change(items.map((it, i) => (i === n ? { ...it, cells: { ...it.cells, [f]: v } } : it)));
  const move = (n: number, by: number) => { const next = [...items]; [next[n], next[n + by]] = [next[n + by], next[n]]; change(next); };
  const last = items.length === 1 && !list.empty;
  const full = Boolean(list.max && items.length >= list.max);
  return (
    <>
      {bare ? list.text && <p className="pn-note">{list.text}</p> : <Title text={list.text}>{list.name}</Title>}
      {photos && <AddPhotos label="Şəkil əlavə et" onAdd={(image) => { setItems((now) => [...now, item(content, id, { image })]); setDirty(true); }} />}
      {photos && <p className="pn-note" role="status">{items.length ? `${items.length} şəkil` : "Qalereya boşdur. Yadda saxlasanız, ana səhifədə də bu bölmə görünməyəcək."}</p>}
      <ol className={photos ? "pn-items pn-photos" : "pn-items"}>
        {items.map((it, n) => (
          <li key={it.id} className="pn-box">
            <div className="pn-item-top"><b>{n + 1}</b>
                <button type="button" className="pn-ico" aria-label="Yuxarı" disabled={!n} onClick={() => move(n, -1)}><Icon name="arrow-up" /></button>
                <button type="button" className="pn-ico" aria-label="Aşağı" disabled={n === items.length - 1} onClick={() => move(n, 1)}><Icon name="arrow-down" /></button>
                {!last && <Remove onYes={() => change(items.filter((x) => x !== it))} />}
            </div>
            {Object.entries(list.fields).map(([f, [label, kind]]) => {
              const cell = it.cells[f];
              if (typeof cell !== "string") return <Tri key={f} label={label} long={kind === "long"} value={cell.value} onChange={(value) => set(n, f, { ...cell, value })} />;
              if (kind === "image") return <Picture key={f} label={label} fixed={photos} empty={PHOTOS.includes(id) ? "Saytda nümunə foto görünür" : undefined} value={cell} onChange={(v) => set(n, f, v)} />;
              if (kind === "id") return null;
              if (kind === "look") return <Looks key={f} label={label} looks={list.looks!} value={cell} onChange={(v) => set(n, f, v)} />;
              if (kind === "icon") return <IconPicker key={f} label={label} value={iconOr(cell, "star")} onChange={(v) => set(n, f, v)} />;
              if (kind === "flag") return <Switch key={f} label={label} on={Boolean(cell)} onChange={(on) => set(n, f, on ? "1" : "")} />;
              if (kind === "topics") return <Topics key={f} label={label} value={cell} onChange={(v) => set(n, f, v)} />;
              return <Field key={f} label={label} value={cell} onChange={(v) => set(n, f, v)} />;
            })}
          </li>
        ))}
      </ol>
      {!photos && <button type="button" className="btn btn-line" disabled={full} onClick={() => change([...items, item(content, id, {}, items.length)])}><Icon name="plus" />{list.add}</button>}
      <SaveBar dirty={dirty} onCancel={() => { setItems(open(content, id, files)); setDirty(false); }} onSave={async () => { if (await save(close(content, id, items))) setDirty(false); }} />
    </>
  );
}

/** Everything that belongs to one service or method page. */
export function ServicePages({ detail }: { detail: string }) {
  const { go } = useStore();
  const [topic, part] = detail ? detail.split(".") : [SERVICES[0].id, ""];
  const parts = [["info", "Ətraflı məlumat"] as const, ...["builds", "who", "steps", "faq"].filter((p) => BLOCKS[`${topic}.${p}`]).map((p) => [p, BLOCKS[`${topic}.${p}`].name] as const)];
  const tab = part || "info";
  return (
    <>
      <Title text="Hər xidmət səhifəsinin öz siyahıları. Başlıq, qısa mətn və şəkilləri “Saytı redaktə et” bölməsində dəyişin.">Xidmət və metodlar</Title>
      <div className="pn-tools">
        <label className="pn-field"><b>Səhifə</b><select value={topic} onChange={(e) => go(`services:${e.target.value}.${BLOCKS[`${e.target.value}.${tab}`] ? tab : "info"}`)}>{ALL_TOPICS.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}</select></label>
      </div>
      <Tabs items={parts} value={tab} onChange={(p) => { if (p !== tab) go(`services:${topic}.${p}`); }} />
      {tab === "info" ? <MoreText key={topic} id={topic} /> : <ListEditor key={detail} id={`${topic}.${tab}`} bare />}
    </>
  );
}

function MoreText({ id }: { id: string }) {
  const { content, save } = useStore();
  const start = useMemo(() => content.svcInfo ?? {}, [content]);
  const [info, setInfo] = useState(start);
  const own = info[id] ?? {};
  return (
    <section className="pn-box">
      <p className="pn-note">Yazdığınız mətn həmin səhifədə “Ətraflı məlumat” bölməsi kimi çıxır. Boş qalsa, bölmə görünmür.</p>
      <Tri label="Ətraflı məlumat" long value={{ az: own.body ?? "", ru: own.body_ru ?? "", en: own.body_en ?? "" }} onChange={(v) => setInfo({ ...info, [id]: { ...own, body: v.az, body_ru: v.ru, body_en: v.en } })} />
      <SaveBar dirty={info !== start} onCancel={() => setInfo(start)} onSave={() => save({ ...content, svcInfo: info })} />
    </section>
  );
}
