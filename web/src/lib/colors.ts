/** The site's colours that can be changed in the panel: name, CSS variable, default. */
export const COLORS = {
  main: ["Əsas rəng (düymələr, linklər)", "--violet", "#7b2ff7"],
  ink: ["Yazı və alt hissənin rəngi", "--ink", "#1a2b3c"],
  sky: ["Göy bloklar", "--sky", "#8ecbf3"],
  sun: ["Sarı bloklar", "--sun", "#ffc94a"],
  leaf: ["Yaşıl bloklar", "--leaf", "#97d79b"],
  rose: ["Çəhrayı bloklar", "--rose", "#ff9fbd"],
} as const;
export type ColorKey = keyof typeof COLORS;
export const isColor = (v: unknown): v is string => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);

/** Only the colours that were changed; the darker and lighter shades follow the main one. */
export function colorCss(own: Partial<Record<string, string>> = {}): string {
  const set = (Object.keys(COLORS) as ColorKey[]).filter((k) => isColor(own[k]) && own[k]!.toLowerCase() !== COLORS[k][2]);
  if (!set.length) return "";
  const vars = set.map((k) => `${COLORS[k][1]}:${own[k]}`);
  const mix = (share: number, to = "white") => `color-mix(in srgb,${own.main} ${share}%,${to})`;
  if (!set.includes("main")) return `:root:root{${vars.join(";")}}`;
  return `:root:root{${vars.join(";")};--violet-ledge:${mix(72, "black")};--violet-soft:${mix(9)}}.hero:not([data-slide="1"],[data-slide="2"],[data-slide="3"]){--wall:${mix(22)};--floor:${mix(44)}}.over{color:var(--violet)}`;
}

/** How readable light text on this colour, or this text on white, is: 4.5 and more is fine. */
export function contrastWithWhite(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05);
}
