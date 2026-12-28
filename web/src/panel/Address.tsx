"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { api } from "./store";

type Found = { title: string; address: string; point: string };

/** An address field that offers real places from OpenStreetMap while typing. Free text is still fine. */
export function Address({ value, onChange, onPick }: { value: string; onChange: (v: string) => void; onPick: (address: string, point: string) => void }) {
  const id = useId();
  const [ask, setAsk] = useState("");
  const [found, setFound] = useState<Found[]>([]);
  const [state, setState] = useState<"" | "wait" | "none" | "down">("");
  const [on, setOn] = useState(-1);
  const box = useRef<HTMLDivElement>(null);
  const close = () => { setAsk(""); setFound([]); setState(""); setOn(-1); };

  useEffect(() => {
    if (ask.trim().length < 3) { setFound([]); setState(""); return; }
    let off = false;
    const t = setTimeout(() => {
      setState("wait");
      api<{ places: Found[] }>(`panel/places?q=${encodeURIComponent(ask.trim())}`)
        .then((r) => { if (!off) { setFound(r.places); setOn(-1); setState(r.places.length ? "" : "none"); } })
        .catch(() => { if (!off) { setFound([]); setState("down"); } });
    }, 350);
    return () => { off = true; clearTimeout(t); };
  }, [ask]);
  useEffect(() => {
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) close(); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, []);

  const pick = (f: Found) => { onPick(f.address, f.point); close(); };
  return (
    <div ref={box} className="pn-field pn-address">
      <label><b>Ünvan</b>
        <input value={value} placeholder="Küçə və ya yer adı yazın: Nizami küçəsi 203" autoComplete="off" role="combobox" aria-expanded={found.length > 0} aria-controls={id} aria-autocomplete="list" aria-activedescendant={on >= 0 ? `${id}-${on}` : undefined}
          onChange={(e) => { onChange(e.target.value); setAsk(e.target.value); }}
          onKeyDown={(e) => {
            if (e.key === "Escape") return close();
            if (!found.length) return;
            if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setOn((on + (e.key === "ArrowDown" ? 1 : found.length + (on < 0 ? 0 : -1))) % found.length); }
            if (e.key === "Enter" && on >= 0) { e.preventDefault(); pick(found[on]); }
          }} />
      </label>
      {found.length > 0 && (
        <div className="pn-places">
          <ul id={id} role="listbox" aria-label="Tapılan ünvanlar">{found.map((f, i) => <li key={i} id={`${id}-${i}`} role="option" aria-selected={i === on}><button type="button" tabIndex={-1} onClick={() => pick(f)}><Icon name="map-pin" /><span><b>{f.title}</b><small>{f.address}</small></span></button></li>)}</ul>
          <p>© OpenStreetMap</p>
        </div>
      )}
      <small role="status">{state === "wait" ? "Axtarılır…" : state === "none" ? "Bu ünvan xəritədə tapılmadı. Yazdığınız mətn olduğu kimi saxlanacaq." : state === "down" ? "Ünvan axtarışı hazırda işləmir. Ünvanı əl ilə yaza bilərsiniz." : "Yazmağa başlayın və siyahıdan seçin. Seçilən yer xəritədə də işarələnir."}</small>
    </div>
  );
}
