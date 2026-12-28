"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useId, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useLang } from "@/i18n/LangProvider";
import { applicationFor, choicesOf, formFields, type Application, type FormField } from "@/lib/forms";
import { sendApplication } from "@/server/actions";
import { Section } from "./blocks";
import { Icon } from "./Icon";
import { SiteIcon } from "./SiteIcon";
import { Socials } from "./Socials";
import { useBlock, useSite } from "./SiteProvider";

export function ApplicationForm({ title, sub, interest = "", source }: { title: string; sub?: string; interest?: string; source: string }) {
  const { lang, tr } = useLang();
  const id = useId();
  const [result, setResult] = useState<"ok" | "failed" | null>(null);
  const rows = useBlock("formFields");
  const fields = useMemo(() => formFields(rows), [rows]);
  const empty = { parentName: "", phone: "", answers: Object.fromEntries(fields.map((f) => [f.id, f.id === "interest" && f.options.split("\n").includes(interest) ? interest : ""])), consent: false as unknown as true, source, lang, website: "" };
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<Application>({ resolver: zodResolver(applicationFor(fields)), defaultValues: empty });

  const submit = handleSubmit(async (values) => {
    const { ok } = await sendApplication({ ...values, lang }).catch(() => ({ ok: false }));
    setResult(ok ? "ok" : "failed");
    if (ok) reset(empty);
  }, () => setResult(null));

  const missing = errors.parentName || errors.phone;
  const message = missing ? "Adınızı və telefon nömrənizi yazın."
    : Object.values(errors.answers ?? {}).some((e) => e?.message === "required") ? "Vacib sahələri doldurun."
    : errors.answers ? "E-poçt ünvanınızı düzgün yazın."
    : errors.consent ? "Göndərmək üçün razılıq qutusunu işarələyin."
    : result === "ok" ? "Müraciətiniz qəbul olundu. Tezliklə sizinlə əlaqə saxlayacağıq."
    : result === "failed" ? "Müraciət göndərilmədi. Bir az sonra yenidən cəhd edin və ya zəng edin." : "";
  const state = message && (result === "ok" && !missing && !errors.answers && !errors.consent ? "ok" : "err");

  const field = (f: FormField) => {
    const own = { ...register(`answers.${f.id}`), "aria-invalid": Boolean(errors.answers?.[f.id]), "aria-required": f.required || undefined, "aria-describedby": `${id}-msg` };
    const name = `${tr(f.label)}${f.required ? " *" : ""}`;
    if (f.kind === "check") return <label key={f.id} className="tick wide"><input type="checkbox" value="1" {...own} /><span>{name}</span></label>;
    if (f.kind === "long") return <label key={f.id} className="wide">{name}<textarea {...own} rows={4} maxLength={2000} placeholder={f.hint && tr(f.hint)} /></label>;
    if (f.kind === "choice") return (
      <label key={f.id}>{name}
        <span className="select"><select {...own}><option value="">{tr("Seçin")}</option>{choicesOf(f.options, tr).map((c) => <option key={c.value} value={c.value}>{c.name}</option>)}</select><Icon name="caret-down" /></span>
      </label>
    );
    return <label key={f.id}>{name}<input {...own} type={f.kind === "email" || f.kind === "date" ? f.kind : "text"} inputMode={f.kind === "number" ? "numeric" : undefined} maxLength={f.id === "childAge" ? 20 : 300} placeholder={f.hint && tr(f.hint)} /></label>;
  };

  return (
    <form className="form" onSubmit={submit} noValidate>
      <h2>{tr(title)}</h2>
      {sub && <p className="sub">{tr(sub)}</p>}
      <div className="frow">
        <label>{tr("Adınız *")}<input {...register("parentName")} autoComplete="name" aria-required aria-invalid={!!errors.parentName} aria-describedby={`${id}-msg`} /></label>
        <label>{tr("Telefon *")}<input {...register("phone")} type="tel" placeholder="+994" autoComplete="tel" aria-required aria-invalid={!!errors.phone} aria-describedby={`${id}-msg`} /></label>
      </div>
      <div className="ffields" data-list="formFields">{fields.map((f) => field(f))}</div>
      <div className="trap" aria-hidden="true"><input {...register("website")} tabIndex={-1} autoComplete="off" /></div>
      <label className="tick"><input type="checkbox" {...register("consent")} aria-invalid={!!errors.consent} /><span>{tr("Məlumatlarımın müraciətə cavab üçün istifadəsinə razıyam.")}</span></label>
      <p id={`${id}-msg`} className={`form-msg ${state}`} role="status">{message && tr(message)}</p>
      <button className="btn btn-main" type="submit" disabled={isSubmitting}>{tr(isSubmitting ? "Göndərilir…" : "Göndər")}</button>
    </form>
  );
}

export function ContactInfo() {
  const { tr } = useLang();
  const { contact } = useSite().cms;
  return (
    <ul className="info" data-list="contact">
      {contact.tel && <li><SiteIcon slot="call" /><p><b>{tr("Telefon")}</b><a href={contact.tel}>{contact.phone}</a></p></li>}
      {contact.whatsapp && <li><SiteIcon slot="whatsapp" /><p><b>{tr("WhatsApp")}</b><a href={contact.whatsapp}>{tr("Yazın")}</a></p></li>}
      {contact.email && <li><SiteIcon slot="mail" /><p><b>{tr("E-poçt")}</b><a href={`mailto:${contact.email}`}>{contact.email}</a></p></li>}
      {contact.address && <li><SiteIcon slot="address" /><p><b>{tr("Ünvan")}</b>{tr(contact.address)}</p></li>}
      <li><SiteIcon slot="hours" /><p><b>{tr("İş saatları")}</b>{tr(contact.hours)}</p></li>
    </ul>
  );
}

export function ContactBlock({ interest, source, tone = "white" }: { interest?: string; source: string; tone?: "white" | "lilac" }) {
  return (
    <Section tone={tone}>
      <div className="contact">
        <ApplicationForm title="Uşağınız haqqında danışaq" sub="Formu doldurun, mütəxəssisimiz sizinlə əlaqə saxlasın." interest={interest} source={source} />
        <ContactInfo />
      </div>
    </Section>
  );
}

export function FindUs() {
  const { tr } = useLang();
  const { contact } = useSite().cms;
  if (!contact.map && !contact.address) return null;
  return (
    <Section>
      <div className="findus">
        {contact.map && <iframe src={contact.map} title={tr("Bizi tapın")} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />}
        <div>
          <p className="eyebrow">{tr("Bizi tapın")}</p>
          <h2>{tr("inclo School")}</h2>
          <ContactInfo />
          <Socials place="contact" className="info-social" />
          {contact.address && (
            <div className="actions">
              <a className="btn btn-line" target="_blank" rel="noopener noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(contact.point ?? contact.address)}`}><SiteIcon slot="address" />{tr("Yol tarifi")}</a>
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}
