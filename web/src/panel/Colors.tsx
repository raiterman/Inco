"use client";

import { useState } from "react";
import { Icon } from "@/components/Icon";
import { COLORS, contrastWithWhite, isColor, type ColorKey } from "@/lib/colors";
import { SaveBar, Title } from "./fields";
import { useStore } from "./store";

export function Colors() {
  const { content, save } = useStore();
  const [colors, setColors] = useState(content.colors);
  return (
    <>
      <Title text="Seçdiyiniz rəng bütün səhifələrdə dəyişir. İllüstrasiyaların rəngi dəyişmir.">Saytın rəngləri</Title>
      <div className="pn-box pn-two">
        {(Object.keys(COLORS) as ColorKey[]).map((k) => {
          const now = isColor(colors?.[k]) ? colors[k] : COLORS[k][2];
          return (
            <div key={k} className="pn-field"><label><b>{COLORS[k][0]}</b><span className="pn-color"><input type="color" value={now} onChange={(e) => setColors({ ...colors, [k]: e.target.value })} /><code>{now}</code></span></label>
              {(k === "main" || k === "ink") && contrastWithWhite(now) < 4.5 && <p className="pn-warn"><Icon name="warning" />Bu rəng çox açıqdır, ağ fonda yazı çətin oxunacaq.</p>}
              {now !== COLORS[k][2] && <button type="button" className="pn-link" onClick={() => setColors({ ...colors, [k]: COLORS[k][2] })}>İlkin rəngə qaytar</button>}</div>
          );
        })}
      </div>
      <SaveBar dirty={colors !== content.colors} onCancel={() => setColors(content.colors)} onSave={() => save({ ...content, colors })} />
    </>
  );
}
