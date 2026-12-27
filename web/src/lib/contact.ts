/** Digits for wa.me links; local Azerbaijani numbers (050…) get the country code. */
export const waDigits = (phone: string) => phone.replace(/\D/g, "").replace(/^00/, "").replace(/^0(?=\d{9}$)/, "994");

/** An IBAN counts with or without the word "IBAN" in front of it. */
export const hasIban = (text: string) => /IBAN|\bAZ\d{2}[\s\dA-Z]{10,}/i.test(text);

/** Accepts the whole embed code from Google Maps and keeps only its address. */
export const mapUrl = (text: string) => (/<iframe[^>]*\ssrc=["']([^"']+)["']/i.exec(text)?.[1] ?? text).replaceAll("&amp;", "&").trim();
export const isEmbedMap = (url: string) => /^https:\/\/([\w-]+\.)*(google\.[a-z.]+\/maps\/embed|openstreetmap\.org\/export\/embed)/.test(url);

export function linkUrl(text: string) {
  const link = text.trim().replace(/^http:/i, "https:");
  return !link || /^https:/i.test(link) ? link : `https://${link.replace(/^\/+/, "")}`;
}
