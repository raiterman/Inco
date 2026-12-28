type Strings = Partial<Record<"az" | "ru" | "en", Record<string, string>>>;

/** Headings that used to be stored as two texts. Edits saved for a half are carried over to the whole sentence. */
const JOINED: Record<string, Record<"az" | "ru" | "en", [string, string]>> = {
  "Autizm və uşaq inkişafı mərkəzi": { az: ["Autizm və uşaq inkişafı", "mərkəzi"], ru: ["Центр аутизма", "и развития ребёнка"], en: ["Autism and child", "development centre"] },
  "Hər uşağa öz yolu ilə: fərdi terapiya planı": { az: ["Hər uşağa öz yolu ilə:", "fərdi terapiya planı"], ru: ["Каждому ребёнку — свой путь:", "индивидуальный план терапии"], en: ["Every child, their own way:", "a personalised therapy plan"] },
  "Bir uşaq ətrafında bir komanda": { az: ["Bir uşaq ətrafında", "bir komanda"], ru: ["Вокруг одного ребёнка —", "одна команда"], en: ["One child,", "one team"] },
  "Ünsiyyətdən müstəqilliyə qədər": { az: ["Ünsiyyətdən", "müstəqilliyə qədər"], ru: ["От общения", "к самостоятельности"], en: ["From communication", "to independence"] },
  "Valideyn hər addımda yanımızdadır": { az: ["Valideyn hər addımda", "yanımızdadır"], ru: ["Родитель на каждом шаге", "рядом с нами"], en: ["Parents are with us", "at every step"] },
};

export function joinStrings(strings?: Strings): Strings | undefined {
  if (!strings) return strings;
  const next = { ...strings };
  for (const l of ["az", "ru", "en"] as const) {
    const map = { ...next[l] };
    for (const [whole, halves] of Object.entries(JOINED)) {
      const own = halves.az.map((key) => map[key]);
      if (!own.some(Boolean)) continue;
      map[whole] ||= own.map((v, i) => v || halves[l][i]).join(" ");
      for (const key of halves.az) delete map[key];
    }
    next[l] = map;
  }
  return next;
}
