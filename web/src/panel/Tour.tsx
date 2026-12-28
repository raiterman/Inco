"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { STEPS } from "./tourSteps";

const KEY = "inclo_panel_tour";
const PARTS = [...new Set(STEPS.map((s) => s.part))];
/** Where the tour was left: a step number, or null when it has been finished in this browser. */
export function tourStart(): number | null {
  const v = localStorage.getItem(KEY);
  if (v === "done") return null;
  const n = Number(v);
  return Number.isInteger(n) && n > 0 && n < STEPS.length ? n : 0;
}

type Rect = { top: number; left: number; width: number; height: number };
const seen = (selectors: string[] = []) => {
  for (const s of selectors) for (const el of document.querySelectorAll<HTMLElement>(s)) {
    const r = el.getBoundingClientRect();
    // A closed drawer has a size but lies outside the window.
    if (r.width > 1 && r.height > 1 && r.right > 4 && r.left < innerWidth - 4 && getComputedStyle(el).visibility !== "hidden") return el;
  }
  return null;
};

/** Walks through the whole panel. The first time it can only be finished; when it is replayed it can be closed. */
export function Tour({ from, again, accent, show, onEnd }: { from: number; again: boolean; accent: string; show: (place: string) => void; onEnd: () => void }) {
  const [n, setN] = useState(from);
  const [rect, setRect] = useState<Rect | null>(null);
  const [spot, setSpot] = useState<React.CSSProperties>({});
  const box = useRef<HTMLDialogElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const step = STEPS[n];

  useEffect(() => { const d = box.current!; d.showModal(); return () => d.close(); }, []);
  // Capture on the window, so neither Escape nor the panel's own ⌘K gets past the tour.
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) { e.preventDefault(); e.stopImmediatePropagation(); }
      if (e.key === "Escape" && again) onEnd();
      if (e.repeat) return;
      if (e.key === "ArrowRight") card.current?.querySelector<HTMLElement>("[data-next]")?.click();
      if (e.key === "ArrowLeft") card.current?.querySelector<HTMLElement>("[data-back]")?.click();
    };
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  }, [again, onEnd]);

  const shown = useRef("");
  useEffect(() => {
    if (!again) localStorage.setItem(KEY, String(n));
    // Steps without a place belong to the page of the step before them.
    const place = step.place ?? STEPS.slice(0, n).findLast((s) => s.place)?.place ?? "overview";
    if (shown.current !== place) { shown.current = place; show(place); }
    card.current?.scrollTo(0, 0);
    next.current?.focus({ preventScroll: true });

    let pressed = false;
    let scrolled = 0;
    let last = "";
    const began = Date.now();
    const look = () => {
      const [best] = step.at ?? [];
      let el = seen(best ? [best] : []);
      if (!el && step.press && !pressed) {
        const button = document.querySelector<HTMLElement>(step.press);
        if (button) { pressed = true; button.click(); }
      }
      // The page may still be loading, so the second choice waits a little.
      if (!el && Date.now() - began > (step.press ? 4000 : 700)) el = seen(step.at?.slice(1));
      if (el && scrolled < 3) { scrolled++; el.scrollIntoView({ block: innerWidth <= 640 || el.offsetHeight > innerHeight * 0.55 ? "start" : "center", behavior: "instant" }); }
      const r = el?.getBoundingClientRect();
      const top = r && Math.max(6, r.top - 6); const left = r && Math.max(6, r.left - 6);
      const now = r ? { top: top!, left: left!, width: Math.min(innerWidth - 6, r.right + 6) - left!, height: Math.min(innerHeight - 6, r.bottom + 6) - top! } : null;
      const key = JSON.stringify([now, innerWidth, innerHeight, card.current?.offsetHeight]);
      if (key === last) return;
      last = key;
      setRect(now);
      setSpot(beside(now, card.current!));
    };
    setRect(null);
    look();
    const t = setInterval(look, 150);
    return () => clearInterval(t);
  }, [n, step, again, show]);

  const end = () => { localStorage.setItem(KEY, "done"); onEnd(); };
  const last = n === STEPS.length - 1;
  return (
    <dialog ref={box} className="pn-tour" style={{ "--pa": accent } as React.CSSProperties} aria-labelledby="tour-title" aria-describedby="tour-text" onCancel={(e) => e.preventDefault()} onClose={() => { if (box.current?.isConnected && !box.current.open) box.current.showModal(); }}>
      <div className={rect ? "pn-light" : "pn-light none"} style={rect ?? undefined} aria-hidden="true" />
      <div ref={card} className="pn-step" style={spot}>
        <header><span>{step.part}</span><small>Bölmə {PARTS.indexOf(step.part) + 1} / {PARTS.length}</small>{again && <button type="button" aria-label="Turu bağla" title="Turu bağla" onClick={onEnd}><Icon name="x" /></button>}</header>
        <div className="pn-step-bar" role="progressbar" aria-label="Turun gedişi" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={n + 1}><i style={{ width: `${((n + 1) / STEPS.length) * 100}%` }} /></div>
        <div aria-live="polite">
          <h2 id="tour-title">{step.title}</h2>
          <p id="tour-text">{step.text}</p>
          {step.points && <ul>{step.points.map((p) => <li key={p}>{p}</li>)}</ul>}
        </div>
        <footer><small>{n + 1} / {STEPS.length}</small>
          {n > 0 && <button type="button" data-back className="btn btn-line" onClick={() => setN(n - 1)}>Geri</button>}
          <button ref={next} type="button" data-next className="btn btn-main" onClick={() => (last ? end() : setN(n + 1))}>{last ? "Turu bitir" : n ? "Növbəti" : "Başlayaq"}</button>
        </footer>
      </div>
    </dialog>
  );
}

/** Puts the card where it covers the lit part least: under, over, right, left, or in its lower corner. */
function beside(r: Rect | null, card: HTMLElement): React.CSSProperties {
  const w = card.offsetWidth; const h = card.offsetHeight; const gap = 14;
  // On phones the stylesheet keeps the card at the bottom; it moves up when that hides less.
  if (innerWidth <= 640) {
    if (!r) return {};
    const hiddenAbove = Math.max(0, 10 + h - r.top);
    const hiddenBelow = Math.max(0, r.top + r.height - (innerHeight - 10 - h));
    return hiddenAbove < hiddenBelow ? { top: 10, bottom: "auto" } : {};
  }
  if (!r) return { left: (innerWidth - w) / 2, top: Math.max(10, (innerHeight - h) / 2) };
  const x = Math.min(Math.max(12, r.left + r.width / 2 - w / 2), innerWidth - w - 12);
  const y = Math.min(Math.max(12, r.top + r.height / 2 - h / 2), innerHeight - h - 12);
  if (r.top + r.height + gap + h < innerHeight - 8) return { left: x, top: r.top + r.height + gap };
  if (r.top - gap - h > 8) return { left: x, top: r.top - gap - h };
  if (r.left + r.width + gap + w < innerWidth - 8) return { left: r.left + r.width + gap, top: y };
  if (r.left - gap - w > 8) return { left: r.left - gap - w, top: y };
  return { left: innerWidth - w - 24, top: innerHeight - h - 24 };
}
