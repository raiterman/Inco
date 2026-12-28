"use client";

import { iconOr } from "@/lib/iconChoices";
import type { SocialPlace } from "@/lib/cms";
import { Icon } from "./Icon";
import { useSite } from "./SiteProvider";

/** The networks chosen in the panel for this part of the site. */
export function Socials({ place, className }: { place: SocialPlace; className: string }) {
  const rows = useSite().cms.social.filter((s) => s.places.includes(place));
  if (!rows.length) return null;
  return (
    <ul className={className} data-list="socials">
      {rows.map((s, i) => <li key={i}><a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.name} title={s.name}><Icon name={iconOr(s.icon, "link")} /></a></li>)}
    </ul>
  );
}
