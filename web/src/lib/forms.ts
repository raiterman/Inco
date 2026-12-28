import { z } from "zod";

const phone = z.string().trim().max(40).refine((v) => v.replace(/\D/g, "").length >= 7);
const lang = z.enum(["az", "ru", "en"]);
const website = z.string().max(200).optional();

export const applicationSchema = z.object({
  parentName: z.string().trim().min(1).max(120),
  phone,
  answers: z.record(z.string().max(60), z.union([z.string().trim().max(2000), z.literal(false).transform(() => "")])),
  consent: z.literal(true),
  source: z.string().max(60),
  lang,
  website,
});
export type Application = z.input<typeof applicationSchema>;

export interface FormField { id: string; label: string; kind: string; options: string; hint: string; required: boolean }
/** The fields of the application form as listed in the panel; name and phone are always asked. */
export const formFields = (rows: Record<string, unknown>[]): FormField[] =>
  rows.filter((r) => r.label && r.id).map((r) => ({ id: String(r.id), label: String(r.label), kind: String(r.kind || "text"), options: String(r.options ?? ""), hint: String(r.hint ?? ""), required: Boolean(r.required) }));

export const applicationFor = (fields: FormField[]) => applicationSchema.superRefine((v, ctx) => {
  for (const f of fields) {
    const answer = v.answers[f.id] ?? "";
    if (f.required && !answer) ctx.addIssue({ code: "custom", path: ["answers", f.id], message: "required" });
    else if (f.kind === "email" && answer && !z.email().safeParse(answer).success) ctx.addIssue({ code: "custom", path: ["answers", f.id], message: "email" });
  }
});

/** What the admin reads: the three known fields in their own columns, the rest as "name: answer" lines. */
export function fileAnswers(fields: FormField[], answers: Record<string, string>) {
  const own = { childAge: "", interest: "", message: "" };
  const rest: string[] = [];
  for (const f of fields) {
    const answer = f.kind === "check" ? (answers[f.id] ? "Bəli" : "") : answers[f.id]?.trim() ?? "";
    if (!answer) continue;
    if (f.id === "message" || (f.id === "childAge" && answer.length <= 20) || (f.id === "interest" && answer.length <= 120)) own[f.id as keyof typeof own] = answer;
    else rest.push(`${f.label}: ${answer}`);
  }
  return { ...own, message: [...rest, own.message].filter(Boolean).join("\n") };
}

/** Choices of a list field. The answer is kept in Azerbaijani whatever language the visitor reads. */
export function choicesOf(options: string, tr: (s: string) => string): { value: string; name: string }[] {
  const whole = tr(options);
  const names = whole === options ? [] : whole.split("\n");
  return options.split("\n").map((v) => v.trim()).flatMap((value, i) => (value ? [{ value, name: names[i]?.trim() || tr(value) }] : []));
}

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
