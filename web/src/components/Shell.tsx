"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { SkipLink } from "./SkipLink";
import { SmoothScroll } from "./SmoothScroll";
import { Visit } from "./Visit";

export function Shell({ children }: { children: ReactNode }) {
  if (usePathname().startsWith("/sys-admin")) return children;
  return <><Visit /><SkipLink /><SmoothScroll /><Header />{children}<Footer /></>;
}
