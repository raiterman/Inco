"use client";

import { createContext, useContext, type ReactNode } from "react";
import { rowsOf } from "@/lib/blocks";
import type { Pair } from "@/lib/content";
import type { Cms } from "@/lib/cms";
import type { PhotoFiles } from "@/lib/slots";

interface Site { cms: Cms; files: PhotoFiles; real: PhotoFiles }
const Ctx = createContext<Site | null>(null);

export function SiteProvider({ value, children }: { value: Site; children: ReactNode }) {
  return <Ctx value={value}>{children}</Ctx>;
}

export function useSite(): Site {
  const site = useContext(Ctx);
  if (!site) throw new Error("useSite needs SiteProvider");
  return site;
}

type Rows = Record<string, string>[];
/** A list as saved in the panel, or the one the site ships with. */
export function useBlock(id: string): Rows {
  return rowsOf(useSite().cms as unknown as Parameters<typeof rowsOf>[0], id) as Rows;
}
export function usePairs(id: string): Pair[] {
  return useBlock(id).map((r) => [r.title ?? r.q ?? "", r.text ?? r.a ?? ""]);
}
