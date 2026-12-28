import type { Metadata } from "next";
import { Inter } from "next/font/google";
import localFont from "next/font/local";
import { PANEL, VERSION } from "@/panel/brand";
import { Panel } from "@/panel/Panel";
import "@/panel/panel.css";

const inter = Inter({ subsets: ["latin", "latin-ext", "cyrillic"], variable: "--panel-font", display: "swap" });
const icons = localFont({ src: "../../icons/regular.woff2", variable: "--icon-thin", display: "block", adjustFontFallback: false });

export const metadata: Metadata = { title: `${PANEL} - ${VERSION}`, robots: { index: false, follow: false } };

export default function Page() {
  return <div className={`${inter.variable} ${icons.variable}`}><Panel /></div>;
}
