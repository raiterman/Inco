/** Digits for wa.me links; local Azerbaijani numbers (050…) get the country code. */
export const waDigits = (phone: string) => phone.replace(/\D/g, "").replace(/^00/, "").replace(/^0(?=\d{9}$)/, "994");

/** An IBAN counts with or without the word "IBAN" in front of it. */
export const hasIban = (text: string) => /IBAN|\bAZ\d{2}[\s\dA-Z]{10,}/i.test(text);

/** Accepts the whole embed code from Google Maps and keeps only its address. */
export const mapUrl = (text: string) => (/<iframe[^>]*\ssrc=["']([^"']+)["']/i.exec(text)?.[1] ?? text).replaceAll("&amp;", "&").trim();
export const isEmbedMap = (url: string) => /^https:\/\/([\w-]+\.)*(google\.[a-z.]+\/maps\/embed|openstreetmap\.org\/export\/embed)/.test(url);

/** "40.377,49.854" from the address search, or nothing. */
export function pointOf(text: string | undefined): [lat: number, lon: number] | undefined {
  const m = /^(-?\d{1,2}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)$/.exec(text ?? "");
  return m && Math.abs(+m[1]) <= 85 && Math.abs(+m[2]) <= 180 ? [+m[1], +m[2]] : undefined;
}
/** OpenStreetMap's own embedded map with a pin; free and without a key. */
export function pointMap(text: string | undefined): string | undefined {
  const p = pointOf(text);
  if (!p) return undefined;
  const [lat, lon] = p;
  const box = [lon - 0.005, lat - 0.0025, lon + 0.005, lat + 0.0025].map((n) => n.toFixed(5)).join(",");
  return `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(box)}&layer=mapnik&marker=${encodeURIComponent(`${lat},${lon}`)}`;
}

export function linkUrl(text: string) {
  const link = text.trim().replace(/^http:/i, "https:");
  return !link || /^https:/i.test(link) ? link : `https://${link.replace(/^\/+/, "")}`;
}
