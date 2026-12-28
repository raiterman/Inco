"use client";

import { useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Cutout } from "@/components/Cutout";
import { Icon } from "@/components/Icon";
import type { IconName } from "@/icons/names";
import { ICON_NAMES } from "@/lib/iconChoices";
import { entry, rowOf, spotOf } from "./nav";
import { Here, upload, useStore, type Lang3 } from "./store";

const unsaved = new Set<object>();
/** Ask before throwing away edits that are not saved yet. */
export const mayLeave = () => !unsaved.size || window.confirm("Dəyişiklik yadda saxlanmayıb. Saxlamadan çıxsanız, itəcək.\n\nYenə də çıxılsın?");

const NAMES = { az: "Azərbaycanca", ru: "Rusca", en: "İngiliscə" } as const;

export function Tri({ label, value, onChange, long }: { label?: string; value: Lang3; onChange: (v: Lang3) => void; long?: boolean }) {
  return (
    <fieldset className="pn-tri">
      {label && <legend>{label}</legend>}
      {(["az", "ru", "en"] as const).map((l) => (
        <label key={l}>
          <Cutout name={`flag-${l}`} sizes="34px" />
          <Grow value={value[l]} onChange={(v) => onChange({ ...value, [l]: v })} label={`${label ?? "Mətn"}, ${NAMES[l]}`} min={long ? 3 : 1} placeholder={l === "az" ? "" : "Tərcümə yoxdur"} />
        </label>
      ))}
    </fieldset>
  );
}

export function Grow({ value, onChange, label, min = 1, placeholder }: { value: string; onChange: (v: string) => void; label?: string; min?: number; placeholder?: string }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { const e = ref.current!; e.style.height = "auto"; e.style.height = `${e.scrollHeight + 4}px`; }, [value]);
  return <textarea ref={ref} rows={min} value={value} aria-label={label} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />;
}

export function Field({ label, hint, value, onChange, type = "text", placeholder, auto }: { label: string; hint?: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string; auto?: string }) {
  const [seen, setSeen] = useState(false);
  if (type === "password") return (
    <div className="pn-field"><label><b>{label}</b><input type={seen ? "text" : "password"} value={value} placeholder={placeholder} autoComplete={auto ?? "off"} autoCapitalize="none" spellCheck={false} onChange={(e) => onChange(e.target.value)} /></label>
      <button type="button" className="pn-link pn-eye" aria-pressed={seen} onClick={() => setSeen(!seen)}><Icon name="eye" />{seen ? "Şifrəni gizlət" : "Şifrəni göstər"}</button>{hint && <small>{hint}</small>}</div>
  );
  return <label className="pn-field"><b>{label}</b><input type={type} value={value} placeholder={placeholder} autoComplete={auto ?? "off"} onChange={(e) => onChange(e.target.value)} />{hint && <small>{hint}</small>}</label>;
}

export function Switch({ label, hint, on, onChange }: { label: string; hint?: string; on: boolean; onChange: (v: boolean) => void }) {
  return <label className="pn-switch"><input type="checkbox" role="switch" checked={on} onChange={(e) => onChange(e.target.checked)} /><span><b>{label}</b>{hint && <small>{hint}</small>}</span></label>;
}

export function Picture({ value, onChange, label = "Şəkil", empty = "Hələ şəkil yoxdur", fixed }: { value?: string; onChange: (url: string) => void; label?: string; empty?: string; fixed?: boolean }) {
  const { notify } = useStore();
  const [busy, setBusy] = useState(false);
  return (
    <div className="pn-pic">
      {value ? <img src={value} alt="" /> : <span><Icon name="image" />{empty}</span>}
      <div>
        <label className="btn btn-line btn-sm"><Icon name="upload-simple" />{busy ? "Yüklənir…" : value ? "Dəyiş" : `${label} yüklə`}
          <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" disabled={busy} onChange={async (e) => {
            const file = e.target.files?.[0]; e.target.value = "";
            if (!file) return;
            setBusy(true);
            try { onChange(await upload(file)); } catch (x) { notify((x as Error).message, true); }
            setBusy(false);
          }} />
        </label>
        {value && !fixed && <button type="button" className="pn-link" onClick={() => onChange("")}>Sil</button>}
      </div>
    </div>
  );
}

/** Pick any number of photos at once; each one is handed over as soon as it is uploaded. */
export function AddPhotos({ label, onAdd }: { label: string; onAdd: (url: string) => void }) {
  const { notify } = useStore();
  const [left, setLeft] = useState(0);
  return (
    <label className="btn btn-main pn-add"><Icon name="plus" />{left ? `Yüklənir… (${left} qalıb)` : label}
      <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif,image/avif" disabled={left > 0} onChange={async (e) => {
        const files = [...(e.target.files ?? [])]; e.target.value = "";
        for (const [i, file] of files.entries()) {
          setLeft(files.length - i);
          try { onAdd(await upload(file)); } catch (x) { notify(`${file.name}: ${(x as Error).message}`, true); }
        }
        setLeft(0);
      }} />
    </label>
  );
}

/** A dropdown of icons, each one drawn next to its name. */
export function IconPicker({ value, onChange, label, names }: { names?: IconName[]; value: IconName; onChange: (v: IconName) => void; label: string }) {
  const [open, setOpen] = useState(false);
  const [find, setFind] = useState("");
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => { if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", away);
    box.current?.querySelector("[aria-selected=true]")?.scrollIntoView({ block: "nearest" });
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", away); };
  }, [open]);
  const name = (n: string) => (ICON_NAMES as Record<string, string>)[n] ?? n;
  const q = find.trim().toLocaleLowerCase("az");
  const list = (names ?? (Object.keys(ICON_NAMES) as IconName[])).filter((n) => !q || name(n).toLocaleLowerCase("az").includes(q) || n.includes(q));
  return (
    <div ref={box} className="pn-field pn-icon"><b>{label}</b>
      <button type="button" className="pn-icon-now" aria-haspopup="listbox" aria-expanded={open} aria-label={`${label}: ${name(value)}`} onClick={() => { setFind(""); setOpen(!open); }}><Icon name={value} className="real" /><span>{name(value)}</span><Icon name="caret-down" /></button>
      {open && (
        <div className="pn-icon-list">
          <label className="pn-search"><Icon name="magnifying-glass" /><input autoFocus value={find} onChange={(e) => setFind(e.target.value)} placeholder="İkon axtar…" aria-label="İkon axtar" /></label>
          <ul role="listbox" aria-label={label}>{list.map((n) => <li key={n} role="option" aria-selected={n === value}><button type="button" title={name(n)} onClick={() => { onChange(n); setOpen(false); }}><Icon name={n} className="real" /><span>{name(n)}</span></button></li>)}</ul>
          {!list.length && <p className="pn-note">Heç nə tapılmadı.</p>}
        </div>
      )}
    </div>
  );
}

export function Remove({ onYes, label = "Sil", yes = "Bəli, sil", no = "Saxla", icon = "trash" }: { onYes: () => void; label?: string; yes?: string; no?: string; icon?: IconName }) {
  const [ask, setAsk] = useState(false);
  return ask
    ? <span className="pn-ask"><button type="button" className="pn-link bad" onClick={() => { setAsk(false); onYes(); }}>{yes}</button><button type="button" className="pn-link" onClick={() => setAsk(false)}>{no}</button></span>
    : <button type="button" className="pn-link" onClick={() => setAsk(true)}><Icon name={icon} />{label}</button>;
}

export function SaveBar({ dirty, onSave, onCancel }: { dirty: boolean; onSave: () => Promise<unknown>; onCancel: () => void }) {
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!dirty) return;
    const stay = (e: BeforeUnloadEvent) => e.preventDefault();
    const mark = {};
    unsaved.add(mark);
    window.addEventListener("beforeunload", stay);
    return () => { unsaved.delete(mark); window.removeEventListener("beforeunload", stay); };
  }, [dirty]);
  if (!dirty) return null;
  const bar = (
    <div className="pn-save" role="region" aria-label="Yadda saxlanmamış dəyişiklik">
      <p>Dəyişiklik hələ saytda deyil</p>
      <button type="button" className="btn btn-line btn-sm" onClick={onCancel}>Ləğv et</button>
      <button type="button" className="btn btn-main btn-sm" disabled={busy} onClick={async () => { setBusy(true); await onSave(); setBusy(false); }}>{busy ? "Saxlanır…" : "Yadda saxla"}</button>
    </div>
  );
  const top = document.getElementById("pn-save-slot") ?? document.getElementById("pn-save-top");
  return top ? createPortal(bar, top) : bar;
}

/** Where the page sits in the menu: the section's icon, then the list it belongs to. */
function Trail({ id }: { id: string }) {
  const { go } = useStore();
  const row = rowOf(id);
  if (!row) return null;
  const top = row.home ?? row.items[0];
  const list = spotOf(id) !== id ? spotOf(id) : null;
  return <>{top === id ? <Icon name={row.icon} /> : <button type="button" aria-label={row.name} title={row.name} onClick={() => go(top)}><Icon name={row.icon} /></button>}{top !== id && <Icon name="caret-right" />}{list && <><button type="button" onClick={() => go(list)}>{entry(list).name}</button><Icon name="caret-right" /></>}</>;
}
export function Title({ children, text, action }: { children: ReactNode; text?: string; action?: ReactNode }) {
  const id = useContext(Here);
  return <header className="pn-title"><div>{id && <Trail id={id} />}<h1>{children}</h1></div>{action && <div>{action}</div>}{text && <p>{text}</p>}</header>;
}
/** The top of a list card: filter pills, and a search that opens in their place. */
export function Filters<T extends string>({ items, value, onChange, find, onFind, hint }: { items: readonly (readonly [T, string])[]; value: T; onChange: (v: T) => void; find: string; onFind: (v: string) => void; hint: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="pn-filters">
      {open || find ? <>
        <label className="pn-search"><Icon name="magnifying-glass" /><input autoFocus value={find} onChange={(e) => { setOpen(true); onFind(e.target.value); }} onKeyDown={(e) => { if (e.key === "Escape") { onFind(""); setOpen(false); } }} placeholder={hint} aria-label={hint} /></label>
        <button type="button" className="btn btn-line btn-sm" onClick={() => { onFind(""); setOpen(false); }}>Ləğv et</button>
      </> : <>
        <Tabs items={items} value={value} onChange={onChange} />
        <button type="button" className="pn-ico" aria-label="Axtar" title="Axtar" onClick={() => setOpen(true)}><Icon name="magnifying-glass" /></button>
      </>}
    </div>
  );
}
export const Box = ({ title, text, children }: { title?: string; text?: string; children: ReactNode }) => <section className="pn-box">{title && <h2>{title}</h2>}{text && <p className="pn-note">{text}</p>}{children}</section>;
export const Tabs = <T extends string>({ items, value, onChange }: { items: readonly (readonly [T, string])[]; value: T; onChange: (v: T) => void }) =>
  <div className="pn-tabs">{items.map(([id, name]) => <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)}>{name}</button>)}</div>;
export const when = (iso: string) => new Date(iso).toLocaleString("tr-TR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
