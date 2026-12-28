import names from "./countries.json";

const flag = (code: string) => String.fromCodePoint(...[...code].map((c) => 0x1f1a5 + c.charCodeAt(0)));

/** "AZ" to a flag and the country's name. Browsers do not know the names in Azerbaijani, so they are kept here. */
export function place(code: string): string {
  if (!/^[A-Z]{2}$/.test(code)) return code === "LAN" ? "Yerli şəbəkə" : code === "T1" ? "Tor şəbəkəsi" : "Naməlum ölkə";
  return `${flag(code)} ${(names as Record<string, string>)[code] ?? code}`;
}
