"use client";

import Link from "next/link";
import { useLang } from "@/i18n/LangProvider";
import { Brand } from "./Brand";
import { Cutout } from "./Cutout";
import { SiteIcon } from "./SiteIcon";
import { SmartLink } from "./SmartLink";
import { Socials } from "./Socials";
import { useBlock, useSite } from "./SiteProvider";

export function Footer() {
  const { tr } = useLang();
  const { cms } = useSite();
  const links = useBlock("footerLinks");
  const services = useBlock("footerServices");
  const methods = useBlock("footerMethods");
  const { contact, brand = {} } = cms;

  return (
    <>
      <section className="cta">
        <div className="wrap cta-row">
          <div>
            <h2>{tr(brand.ctaTitle || "Uşağınıza ən yaxşı başlanğıcı verin")}</h2>
            <p className="lead">{tr(brand.ctaSub || "Müraciət edin, sizə zəng edək.")}</p>
            <div className="actions">
              <Link className="btn btn-main" href="/elaqe">{tr("Müraciət et")}</Link>
              {contact.whatsapp && <a className="btn btn-line" href={contact.whatsapp}><SiteIcon slot="whatsapp" />{tr("WhatsApp")}</a>}
              {contact.tel && <a className="btn btn-line" href={contact.tel}><SiteIcon slot="call" />{tr("Zəng edin")}</a>}
            </div>
          </div>
          <div className="cta-art"><Cutout name="aysel" sizes="220px" /><Cutout name="kid4" sizes="150px" /><Cutout name="kamran" sizes="220px" /></div>
        </div>
      </section>

      <footer>
        <div className="wrap">
          <div className="fcols">
            <div>
              <Brand />
              <p>{tr(brand.footerAbout || "Hər uşaq öz sürəti ilə böyüyür. Biz yanındayıq.")}</p>
              <Socials place="footer" className="social" />
            </div>
            <div><h3>{tr("Səhifələr")}</h3><ul data-list="footerLinks">{links.map((l, i) => <li key={i}><SmartLink href={l.href}>{tr(l.label)}</SmartLink></li>)}</ul></div>
            <div>{services.length > 0 && <><h3>{tr("Xidmətlərimiz")}</h3><ul data-list="footerServices">{services.map((l, i) => <li key={i}><SmartLink href={l.href}>{tr(l.label)}</SmartLink></li>)}</ul></>}</div>
            <div>
              {methods.length > 0 && <><h3>{tr("Metodlarımız")}</h3><ul data-list="footerMethods">{methods.map((l, i) => <li key={i}><SmartLink href={l.href}>{tr(l.label)}</SmartLink></li>)}</ul></>}
              <h3>{tr("Əlaqə")}</h3>
              <ul data-list="contact">
                {contact.phone && <li><a href={contact.tel}>{contact.phone}</a></li>}
                {contact.email && <li><a href={`mailto:${contact.email}`}>{contact.email}</a></li>}
                {contact.address && <li>{tr(contact.address)}</li>}
                <li>{tr(contact.hours)}</li>
              </ul>
            </div>
          </div>
          <div className="fbottom">© {new Date().getFullYear()} <span>{tr("inclo School")}</span>. <span>{tr("Bütün hüquqlar qorunur.")}</span></div>
        </div>
      </footer>
      {(contact.whatsapp || contact.tel) && (
        <div className="fab" data-list="contact">
          {contact.tel && <a className="btn btn-main fab-call" href={contact.tel} aria-label={tr("Zəng edin")}><SiteIcon slot="call" /></a>}
          {contact.whatsapp && <a className="btn btn-wa" href={contact.whatsapp} aria-label={tr("WhatsApp ilə yazın")}><SiteIcon slot="whatsapp" /><span>{tr("WhatsApp")}</span></a>}
        </div>
      )}
    </>
  );
}
