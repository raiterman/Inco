"use client";

import { useRef } from "react";
import { useLang } from "@/i18n/LangProvider";
import { iconOr } from "@/lib/iconChoices";
import { gsap, MOTION_OK, useGSAP } from "@/lib/motion";
import { Icon } from "./Icon";
import { useBlock } from "./SiteProvider";

export function ParentPhone() {
  const { tr } = useLang();
  const feed = useBlock("feed");
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.from("li", { y: 30, autoAlpha: 0, duration: 0.5, ease: "back.out(1.6)", stagger: 0.16, scrollTrigger: { trigger: root.current, start: "top 70%", once: true } });
    });
  }, { scope: root });
  return (
    <div ref={root} className="phone" data-list="feed">
      <div className="phone-top"><b>{tr("Bu gün")}</b><span>{tr("Nümunə")}</span></div>
      <ol>{feed.map(({ icon, time, text }, i) => <li key={i}><Icon name={iconOr(icon, "house")} /><div><time>{time}</time><p>{tr(text)}</p></div></li>)}</ol>
    </div>
  );
}
