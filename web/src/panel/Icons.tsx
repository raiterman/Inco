"use client";

import { useState } from "react";
import { ICON_SLOTS, iconOr, type IconSlot } from "@/lib/iconChoices";
import { IconPicker, SaveBar, Title } from "./fields";
import { useStore } from "./store";

export function Icons() {
  const { content, save } = useStore();
  const [icons, setIcons] = useState(content.icons);
  return (
    <>
      <Title text="Menyu, əlaqə və düymələrdəki ikonlar. Siyahıların ikonları həmin siyahının özündə dəyişir.">Saytın ikonları</Title>
      <div className="pn-box pn-two">{(Object.keys(ICON_SLOTS) as IconSlot[]).map((slot) => <IconPicker key={slot} label={ICON_SLOTS[slot][0]} value={iconOr(icons?.[slot], ICON_SLOTS[slot][1])} onChange={(v) => setIcons({ ...icons, [slot]: v })} />)}</div>
      <SaveBar dirty={icons !== content.icons} onCancel={() => setIcons(content.icons)} onSave={() => save({ ...content, icons })} />
    </>
  );
}
