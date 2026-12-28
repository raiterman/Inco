import { z } from "zod";

const phone = z.string().trim().max(40).refine((v) => v.replace(/\D/g, "").length >= 7);
const lang = z.enum(["az", "ru", "en"]);
const website = z.string().max(200).optional();

export const applicationSchema = z.object({
  parentName: z.string().trim().min(1).max(120),
  phone,
  childAge: z.string().trim().max(20),
  interest: z.string().max(120),
  message: z.string().trim().max(2000),
  consent: z.literal(true),
  source: z.string().max(60),
  lang,
  website,
});
export type Application = z.input<typeof applicationSchema>;

export interface DonationOption { id: string; kind: string; amount: number; title: string; desc: string; featured?: boolean; qtys?: number[] }

export const donationSchema = z.object({
  optionId: z.string().min(1).max(60),
  qty: z.number().int().min(1).max(100),
  amount: z.number().min(1).max(100_000),
  name: z.string().trim().max(120),
  email: z.email().max(120),
  phone: z.union([z.literal(""), phone]),
  note: z.string().trim().max(700),
  anonymous: z.boolean(),
  report: z.boolean(),
  lang,
  website,
});
export type Donation = z.input<typeof donationSchema>;

/** "1, 4, 8" as typed in the panel. */
export const numbers = (text: string | undefined, max: number): number[] | undefined => {
  const list = [...new Set((text ?? "").split(/[^\d]+/).map(Number).filter((n) => n >= 1 && n <= max))].slice(0, 8);
  return list.length ? list : undefined;
};

/** The packages as listed in the panel. */
export const donationOptions = (rows: Record<string, unknown>[]): DonationOption[] =>
  rows.map((r, i) => {
    const price = Number(String(r.price ?? "").replace(",", ".").replace(/[^\d.]/g, ""));
    const qtys = numbers(String(r.qtys ?? ""), 100);
    const amount = price >= 1 && price <= 100_000 ? price : 0;
    return { id: String(r.id || `p${i + 1}`), title: String(r.title ?? ""), desc: String(r.desc ?? ""), featured: Boolean(r.featured), kind: r.free || !amount ? "free" : qtys ? "qty" : "fixed", amount: amount || 50, qtys };
  });

export function donationTotal({ optionId, qty, amount }: Pick<Donation, "optionId" | "qty" | "amount">, options: DonationOption[]): number {
  const o = options.find((x) => x.id === optionId)!;
  return o.kind === "qty" ? o.amount * qty : o.kind === "fixed" ? o.amount : amount;
}
