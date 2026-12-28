"use client";

import { ICON_SLOTS, iconOr, type IconSlot } from "@/lib/iconChoices";
import { Icon } from "./Icon";
import { useSite } from "./SiteProvider";

/** An icon that can be changed in the panel. */
export function SiteIcon({ slot }: { slot: IconSlot }) {
  return <Icon name={iconOr(useSite().cms.icons?.[slot], ICON_SLOTS[slot][1])} slot={slot} />;
}
