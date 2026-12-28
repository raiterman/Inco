"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/** Counts a page view for the panel's statistics. No cookie and nothing stored in the browser. */
export function Visit() {
  const path = usePathname();
  const last = useRef("");
  useEffect(() => {
    // The panel's editor shows the site inside a frame; that is not a visit.
    if (window.parent !== window || last.current === path) return;
    let ref = "";
    try { if (!last.current && document.referrer && new URL(document.referrer).host !== location.host) ref = new URL(document.referrer).hostname; } catch {}
    last.current = path;
    let lang = "az";
    try { lang = localStorage.getItem("inclo_lang") ?? "az"; } catch {}
    fetch("/api/view", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ path, ref, lang }) }).catch(() => {});
  }, [path]);
  return null;
}
