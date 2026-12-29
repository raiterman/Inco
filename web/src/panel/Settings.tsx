"use client";

import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { METHODS, PAGE_META, SERVICES } from "@/lib/content";
import { hasIban, isEmbedMap, mapUrl, pointMap } from "@/lib/contact";
import { Address } from "./Address";
import { SITE } from "./brand";
import { AMOUNTS } from "@/components/Donation";
import { Box, Field, Grow, Picture, Remove, SaveBar, Switch, Title, when } from "./fields";
import { api, useStore, type Content } from "./store";

type Part = "contact" | "bank" | "brand";
const CONTACT: [Part, string, string, string?, string?][] = [
  ["contact", "phone", "Telefon", "+994 50 123 45 67"], ["contact", "whatsapp", "WhatsApp nömrəsi", "+994 50 123 45 67"], ["contact", "email", "E-poçt", "info@…"],
  ["contact", "hours", "İş saatları", "B.e.–Şənbə, 09:00–18:00"],
];

const HEAD = { contact: ["Əlaqə və logo", "Boş qalan məlumat saytda görünmür."], donate: ["Bank rekvizitləri", "“Dəstək ol” səhifəsindəki ödəniş məlumatı."] };

export function Contact({ show }: { show: keyof typeof HEAD }) {
  const { go, content, save } = useStore();
  const [c, setC] = useState<Content>(content);
  const set = (part: Part, key: string, v: string) => setC({ ...c, [part]: { ...c[part], [key]: v } });
  const map = mapUrl(c.contact?.mapEmbedUrl ?? "");
  // A floor or an office may be added to the chosen address; another street means the pin is no longer right.
  const pinned = Boolean(c.contact?.point && (c.contact.address ?? "").includes((c.contact.place ?? "").split(",")[0]));
  const point = pinned ? pointMap(c.contact?.point) : undefined;
  const shown = map ? (isEmbedMap(map) ? map : undefined) : point;
  const contact = (part: Record<string, string>) => setC({ ...c, contact: { ...c.contact, ...part } });
  const bank = c.bank?.details?.trim();
  const tidy = (): Content => ({
    ...c,
    ...(c.contact && { contact: { ...c.contact, mapEmbedUrl: map, ...(!pinned && { point: "", place: "" }) } }),
  });
  return (
    <>
      <Title text={HEAD[show][1]}>{HEAD[show][0]}</Title>
      {show === "contact" && <>
      <Box title="Logo" text="Şəffaf fonlu PNG və ya WEBP daha yaxşı görünür. Logo yoxdursa, saytın öz logosu qalır."><Picture label="Logo" value={c.brand?.logo} empty="Saytın öz logosu görünür" onChange={(v) => set("brand", "logo", v)} /></Box>
      <Box title="Əlaqə"><div className="pn-two">{CONTACT.map(([p, k, label, ph, hint]) => <Field key={k} label={label} hint={hint} placeholder={ph} value={c[p]?.[k] ?? ""} onChange={(v) => set(p, k, v)} />)}</div></Box>
      <Box title="Ünvan və xəritə">
        <Address value={c.contact?.address ?? ""} onChange={(address) => contact({ address })} onPick={(address, at) => contact({ address, place: address, point: at, mapEmbedUrl: "" })} />
        <Switch label="Xəritəni saytda göstər" hint="“Əlaqə” və “Məkanımız” səhifələrində görünür." on={!c.contact?.mapOff} onChange={(on) => contact({ mapOff: on ? "" : "1" })} />
        {!c.contact?.mapOff && <>
          {shown ? <iframe className="pn-map" src={shown} title="Xəritənin görünüşü" loading="lazy" referrerPolicy="no-referrer-when-downgrade" /> : !map && <p className="pn-note">Xəritə üçün yuxarıda ünvanı siyahıdan seçin.</p>}
          {map && !isEmbedMap(map) && <p className="pn-warn"><Icon name="warning" />Bu link xəritəni göstərmir. “Linki kopyala” yox, “Xəritəni yerləşdir” bölməsindəki HTML-i kopyalayın.</p>}
          <details className="pn-more"><summary>Google xəritəsi istifadə et</summary><Field label="Google Maps kodu" placeholder="https://www.google.com/maps/embed?…" hint="Google Maps → Paylaş → Xəritəni yerləşdir → HTML-i kopyala. Kopyaladığınızı olduğu kimi bura qoyun. Boş saxlasanız, yuxarıda seçilən ünvan göstərilir." value={c.contact?.mapEmbedUrl ?? ""} onChange={(v) => contact({ mapEmbedUrl: mapUrl(v) })} /></details>
        </>}
      </Box>
      <Box title="Sosial şəbəkələr" text="Linkləri əlavə edin və harada görünəcəyini seçin: yuxarıda, aşağıda, “Əlaqə” səhifəsində."><button type="button" className="btn btn-line" onClick={() => go("socials")}>Sosial şəbəkələr<Icon name="arrow-right" /></button></Box>
      </>}
      {show === "donate" && <>
      <Box title="Bank rekvizitləri" text="İanə edən şəxs təsdiqdən sonra bunu görür. IBAN yazılmayıbsa, rekvizitlər göstərilmir.">
        <label className="pn-field"><b>Hər məlumat ayrı sətirdə</b><Grow min={5} value={c.bank?.details ?? ""} placeholder={"Alan: …\nBank: …\nIBAN: AZ…\nVÖEN: …"} onChange={(v) => set("bank", "details", v)} /></label>
        {bank && !hasIban(bank) && <p className="pn-warn"><Icon name="warning" />IBAN tapılmadı. IBAN yazılana qədər rekvizitlər saytda görünmür.</p>}
      </Box>
      <Box title="Hazır məbləğlər" text="Paketlərin özünü “İanə paketləri” bölməsində əlavə edin, silin və dəyişin."><button type="button" className="btn btn-line" onClick={() => go("packages")}>İanə paketləri<Icon name="arrow-right" /></button>
        <Field label="“İstənilən məbləğ” üçün hazır düymələr, AZN" hint="Vergüllə ayırın" placeholder={AMOUNTS.join(", ")} value={c.donate?.amounts ?? ""} onChange={(amounts) => setC({ ...c, donate: { amounts } })} />
      </Box>
      </>}
      <SaveBar dirty={c !== content} onCancel={() => setC(content)} onSave={() => save(tidy())} />
    </>
  );
}

const SEO: [string, string, string, string][] = [
  ["ana", "Ana səhifə", "inclo School — Autizm və uşaq inkişafı mərkəzi", "inclo School — autizm və uşaq inkişafı mərkəzi: fərdi terapiya, peşəkar komanda, hərtərəfli inkişaf proqramı."],
  ...Object.entries(PAGE_META).map(([k, m]) => [k, m.title, `${m.title} — ${SITE}`, m.description] as [string, string, string, string]),
  ...[...SERVICES, ...METHODS].map((s) => [s.id, s.title, `${s.metaTitle ?? s.title} — ${SITE}`, s.intro] as [string, string, string, string]),
];

export function Seo() {
  const { content, save } = useStore();
  const [seo, setSeo] = useState(content.seo);
  const [share, setShare] = useState(content.share);
  const [id, setId] = useState("ana");
  const [, , title, description] = SEO.find(([k]) => k === id)!;
  const own = seo?.[id] ?? {};
  const set = (k: "title" | "description", v: string) => setSeo({ ...seo, [id]: { ...own, [k]: v } });
  return (
    <>
      <Title text="Səhifənin Google-da və paylaşılan linkdə necə görünəcəyi. Boş saxlasanız, hazırkı mətn qalır.">Google və paylaşım</Title>
      <Box>
        <label className="pn-field"><b>Səhifə</b><select value={id} onChange={(e) => setId(e.target.value)}>{SEO.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
        <Field label="Başlıq" hint={`${(own.title || title).length} simvol, 60-a qədər yaxşıdır`} value={own.title ?? ""} placeholder={title} onChange={(v) => set("title", v)} />
        <label className="pn-field"><b>Təsvir</b><Grow min={3} value={own.description ?? ""} placeholder={description} onChange={(v) => set("description", v)} /><small>{(own.description || description).length} simvol, 160-a qədər yaxşıdır</small></label>
        <div className="pn-google"><small>{SITE}</small><b>{own.title || title}</b><p>{own.description || description}</p></div>
      </Box>
      <Box title="Paylaşım şəkli" text="Sayt WhatsApp, Facebook və ya Telegram-da paylaşılanda görünür. Ən yaxşı ölçü: 1200 × 630 px"><Picture label="Şəkil" value={share?.image} empty="Saytın öz şəkli görünür" onChange={(image) => setShare({ ...share, image })} /></Box>
      <Box title="Brauzer ikonu" text="Brauzer vərəqində saytın adının yanındakı kiçik ikon. Kvadrat PNG, ən azı 180 × 180 px"><Picture label="İkon" value={share?.icon} empty="İkon yoxdur" onChange={(icon) => setShare({ ...share, icon })} /></Box>
      <SaveBar dirty={seo !== content.seo || share !== content.share} onCancel={() => { setSeo(content.seo); setShare(content.share); }} onSave={() => save({ ...content, seo, share })} />
    </>
  );
}

type Smtp = { host: string; port: number; user: string; password?: string; from_name: string; from_email: string; notify_email: string; enabled: boolean; hasPassword: boolean; donorReply: boolean };
const SERVERS: [string, string, number][] = [["Gmail", "smtp.gmail.com", 587], ["Outlook", "smtp.office365.com", 587], ["Yandex", "smtp.yandex.com", 465], ["Mail.ru", "smtp.mail.ru", 465]];

const SMTP_HELP: [RegExp, string][] = [
  [/invalid login|\b53[45]\b|auth/i, "İstifadəçi adı və ya şifrə səhvdir. Gmail üçün adi şifrə yox, “App password” lazımdır."],
  [/ENOTFOUND|EAI_AGAIN|EDNS/i, "SMTP server tapılmadı. Ünvanı yoxlayın."],
  [/ECONNREFUSED|ETIMEDOUT|timeout|ESOCKET|EHOSTUNREACH/i, "Serverə qoşulmaq olmadı. Portu yoxlayın (587 və ya 465)."],
  [/certificate|SSL|TLS/i, "Təhlükəsiz qoşulma alınmadı. Port 587 və ya 465 olmalıdır."],
  [/recipient|mailbox|\b55\d\b/i, "Server bu ünvanı qəbul etmədi. Alan və göndərən ünvanları yoxlayın."],
];
const smtpHelp = (error: string) => SMTP_HELP.find(([r]) => r.test(error))?.[1] ?? error;

type Server = { name: string; host: string; port: number };
/** Looks up which server really sends mail for the address; people often pick Gmail or Outlook for a mailbox of their own domain. */
function ServerCheck({ email, host, onPick }: { email: string; host: string; onPick: (s: Server) => void }) {
  const [r, setR] = useState<{ email: string; found: Server | null } | null>(null);
  const [busy, setBusy] = useState(false);
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
  useEffect(() => {
    setR(null); setBusy(false);
    if (!valid) return;
    let off = false;
    const t = setTimeout(() => {
      setBusy(true);
      api<{ found: Server | null }>(`panel/smtp/find?${new URLSearchParams({ email: email.trim() })}`).then(({ found }) => { if (!off) setR({ email, found }); }).catch(() => {}).finally(() => { if (!off) setBusy(false); });
    }, 700);
    return () => { off = true; clearTimeout(t); };
  }, [email, valid]);
  const domain = email.trim().split("@")[1];
  const known = SERVERS.find(([, h]) => h === host)?.[0];
  if (busy) return <p className="pn-note" role="status">{domain} üçün poçt serveri axtarılır…</p>;
  if (!r) return null;
  if (!r.found) return known ? null : <p className="pn-note" role="status">{domain} üçün server özü tapılmadı. SMTP server və portu saytınızın hostinq şirkətindən soruşun.</p>;
  if (r.found.host === host.trim().toLowerCase()) return <p className="pn-note" role="status">Server düzgündür: {domain} poçtu {r.found.host} ilə işləyir.</p>;
  return (
    <div className="pn-warn" role="status"><Icon name="warning" /><div><p>{known ? `${domain} poçtu ${known} deyil.` : `${domain} üçün başqa server tapıldı.`} Düzgün server: <b>{r.found.host}</b>, port <b>{r.found.port}</b>.</p>
      <button type="button" className="btn btn-line btn-sm" onClick={() => onPick(r.found!)}>Bu serveri seç</button></div></div>
  );
}

export function Mail() {
  const { notify, go, content } = useStore();
  const [saved, setSaved] = useState<Smtp | null>(null);
  const [s, setS] = useState<Smtp | null>(null);
  const [log, setLog] = useState<{ id: number; ts: string; recipient: string; subject: string; error?: string }[]>([]);
  const [to, setTo] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => api<{ smtp: Smtp; log: typeof log }>("panel/smtp").then((r) => { setSaved(r.smtp); setS(r.smtp); setLog(r.log); setTo((t) => t || r.smtp.notify_email); }).catch((e) => notify(e.message, true)), [notify]);
  useEffect(() => { load(); }, [load]);
  if (!s) return <Title>E-poçt</Title>;
  const set = (part: Partial<Smtp>) => setS({ ...s, ...part });
  const preset = SERVERS.some(([, h]) => h === s.host);
  return (
    <>
      <Title text="Yeni müraciət və ianə gələndə sizə məktub göndərilsin.">E-poçt (SMTP)</Title>
      <Box title="1. Poçt xidmətini seçin">
        <p className="pn-note">Ünvanınız info@saytınız.az kimidirsə, “Başqa” seçin. Əmin deyilsinizsə, 2-ci addımda e-poçtu yazın, panel serveri özü tapacaq.</p>
        <div className="pn-tabs">{SERVERS.map(([n, host, port]) => <button key={n} type="button" aria-pressed={s.host === host} onClick={() => set({ host, port })}>{n}</button>)}<button type="button" aria-pressed={!preset} onClick={() => set({ host: "" })}>Başqa</button></div>
        {!preset && <div className="pn-two"><Field label="SMTP server" placeholder="mail.sayt.az" value={s.host} onChange={(host) => set({ host })} /><Field label="Port" type="number" hint="Adətən 587, bəzən 465" value={String(s.port)} onChange={(v) => set({ port: Number(v) })} /></div>}
      </Box>
      <Box title="2. Göndərən hesab" text={s.host === "smtp.gmail.com" ? "Gmail adi şifrəni qəbul etmir. Google hesabında 2 addımlı girişi açın və “App password” yaradın, onu bura yazın." : preset ? undefined : "Bura e-poçt qutusunun öz şifrəsini yazın: həmin ünvana daxil olanda istifadə etdiyiniz şifrə."}>
        <ServerCheck email={s.user} host={s.host} onPick={({ host, port }) => set({ host, port })} />
        <div className="pn-two">
          <Field label="İstifadəçi (e-poçt)" value={s.user} onChange={(user) => set({ user, from_email: !s.from_email || s.from_email === s.user ? user : s.from_email, notify_email: !s.notify_email || s.notify_email === s.user ? user : s.notify_email })} />
          <Field label="Şifrə" type="password" auto="new-password" placeholder={s.hasPassword ? "Saxlanılıb" : ""} hint={s.hasPassword ? "Dəyişmirsinizsə, boş saxlayın" : undefined} value={s.password ?? ""} onChange={(password) => set({ password })} />
          <Field label="Göndərənin adı" value={s.from_name} placeholder={SITE} onChange={(from_name) => set({ from_name })} />
          <Field label="Göndərən ünvan" value={s.from_email} onChange={(from_email) => set({ from_email })} />
        </div>
      </Box>
      <Box title="3. Məktublar kimə gəlsin">
        <Field label="Bildiriş ünvanı" hint="Bir neçə ünvanı vergüllə ayırın" value={s.notify_email} onChange={(notify_email) => set({ notify_email })} />
        <Switch label="Bildirişlər işləsin" on={s.enabled} onChange={(enabled) => set({ enabled })} />
        {s.host && (!s.enabled || !s.notify_email) && <p className="pn-warn"><Icon name="warning" />{s.enabled ? "Bildiriş ünvanı boşdur, yeni müraciətlər sizə göndərilməyəcək." : "Bildirişlər sönülüdür, yeni müraciətlər yalnız paneldə görünəcək."}</p>}
        <Switch label="İanə edənə kod və bank rekvizitləri göndərilsin" hint="IBAN “İanələr” → “Bank rekvizitləri” bölməsində yazılmış olmalıdır." on={s.donorReply} onChange={(donorReply) => set({ donorReply })} />
        {!hasIban(content.bank?.details ?? "") && <p className="pn-note">IBAN hələ yazılmayıb. <button type="button" className="pn-link" onClick={() => go("donate")}>Bank rekvizitlərini aç<Icon name="arrow-right" /></button></p>}
      </Box>
      <Box title="4. Yoxlayın" text={s !== saved ? "Əvvəlcə ayarları yadda saxlayın." : undefined}>
        <div className="pn-test"><Field label="Sınaq məktubu hara getsin" value={to} onChange={setTo} />
          <button type="button" className="btn btn-line" disabled={busy || s !== saved} onClick={async () => { setBusy(true); try { await api("panel/smtp/test", "POST", { to }); notify("Sınaq məktubu göndərildi"); } catch (e) { notify(`Göndərilmədi. ${smtpHelp((e as Error).message)}`, true); } setBusy(false); load(); }}>{busy ? "Göndərilir…" : "Sınaq göndər"}</button></div>
        {log.length > 0 && <ul className="pn-log">{log.map((l) => <li key={l.id} className={l.error ? "bad" : ""}><Icon name={l.error ? "x" : "check"} /><span><b>{l.subject}</b><small>{l.recipient}, {when(l.ts)}</small>{l.error && <small title={l.error}>{smtpHelp(l.error)}</small>}</span></li>)}</ul>}
      </Box>
      <SaveBar dirty={s !== saved} onCancel={() => setS(saved)} onSave={async () => { try { await api("panel/smtp", "PUT", s); notify("E-poçt ayarları saxlandı"); await load(); } catch (e) { notify((e as Error).message, true); } }} />
    </>
  );
}

export function PasswordForm({ onDone, first }: { onDone: () => void; first?: boolean }) {
  const [p, setP] = useState({ current: "", next: "", again: "" });
  const [error, setError] = useState("");
  return (
    <form className="pn-stack" onSubmit={async (e) => {
      e.preventDefault();
      if (p.next !== p.again) return setError("Yeni şifrələr eyni deyil.");
      try { await api("panel/password", "POST", p); setP({ current: "", next: "", again: "" }); setError(""); onDone(); } catch (x) { setError((x as Error).message); }
    }}>
      <Field label="Hazırkı şifrə" type="password" auto="current-password" value={p.current} onChange={(current) => setP({ ...p, current })} />
      <Field label="Yeni şifrə" type="password" auto="new-password" hint="Ən azı 8 simvol" value={p.next} onChange={(next) => setP({ ...p, next })} />
      <Field label="Yeni şifrə, bir daha" type="password" auto="new-password" value={p.again} onChange={(again) => setP({ ...p, again })} />
      <p className="form-msg err" role="alert">{error}</p>
      <button className="btn btn-main" type="submit">{first ? "Şifrəni təyin et və davam et" : "Şifrəni dəyiş"}</button>
    </form>
  );
}

type Restored = { content: Content; updatedAt: string; images: number };
function Backup({ onRestore }: { onRestore: (c: Content, at: string) => void }) {
  const { notify } = useStore();
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [before, setBefore] = useState<string | null>(null);
  const load = useCallback(() => api<{ savedAt: string | null }>("panel/backup/undo").then((r) => setBefore(r.savedAt)).catch(() => {}), []);
  useEffect(() => { load(); }, [load]);
  const run = async (path: string, body: FormData | undefined, done: string) => {
    setBusy(true);
    try {
      const r = await api<Restored>(path, "POST", body);
      onRestore(r.content, r.updatedAt);
      notify(done);
      setFile(null);
    } catch (e) { notify((e as Error).message, true); }
    setBusy(false);
    load();
  };
  const restore = () => { const body = new FormData(); body.append("file", file!); return run("panel/backup/restore", body, "Ehtiyat nüsxə bərpa olundu"); };
  return (
    <Box title="Ehtiyat nüsxə" text="Bir ZIP faylında: bütün məzmun və tərcümələr, yazılar, müraciətlər, ianələr, yüklənmiş şəkillər və e-poçt ayarları. Admin hesabları və SMTP şifrəsi daxil deyil. İçində şəxsi məlumat var, etibarlı yerdə saxlayın.">
      <div className="pn-backup">
        <a className="btn btn-main" href="/sys-admin/api/panel/backup"><Icon name="download-simple" />Nüsxəni endir</a>
        <label className="btn btn-line"><Icon name="upload-simple" />Nüsxədən bərpa et<input type="file" accept=".zip,.sqlite" disabled={busy} onChange={(e) => { setFile(e.target.files?.[0] ?? null); e.target.value = ""; }} /></label>
      </div>
      {file && (
        <div className="pn-confirm" role="alertdialog" aria-label="Bərpanı təsdiqləyin">
          <p><b>{file.name}</b> bərpa edilsin? Saytın indiki məzmunu, yazıları və müraciətləri fayldakılarla əvəz olunacaq. İndiki vəziyyət əvvəlcə serverdə saxlanılır, geri qaytara bilərsiniz.</p>
          <div className="pn-backup"><button type="button" className="btn btn-main btn-sm" disabled={busy} onClick={restore}>{busy ? "Bərpa olunur…" : "Bəli, bərpa et"}</button><button type="button" className="btn btn-line btn-sm" disabled={busy} onClick={() => setFile(null)}>Ləğv et</button></div>
        </div>
      )}
      {before && !file && <p className="pn-note">Son bərpadan əvvəlki vəziyyət saxlanılıb ({when(before)}). <button type="button" className="pn-link" disabled={busy} onClick={() => run("panel/backup/undo", undefined, "Əvvəlki vəziyyət qaytarıldı")}><Icon name="clock-counter-clockwise" />Ona qayıt</button></p>}
    </Box>
  );
}

export function Account() {
  const { notify } = useStore();
  return (
    <>
      <Title text="Bu, yalnız sizin hesabınızın şifrəsidir.">Şifrəm</Title>
      <Box title="Şifrəni dəyişin"><PasswordForm onDone={() => notify("Şifrə dəyişdi. Digər cihazlardakı girişlər bağlandı.")} /></Box>
    </>
  );
}

export function Backups({ onRestore }: { onRestore: (c: Content, at: string) => void }) {
  const { notify } = useStore();
  const [versions, setVersions] = useState<{ id: number; saved_at: string }[]>([]);
  const load = useCallback(() => api<{ versions: typeof versions }>("panel/history").then((r) => setVersions(r.versions)).catch((e) => notify(e.message, true)), [notify]);
  useEffect(() => { load(); }, [load]);
  return (
    <>
      <Title text="Nüsxə endirin, bərpa edin və ya əvvəlki versiyaya qayıdın.">Ehtiyat nüsxə</Title>
      <Backup onRestore={(c, at) => { onRestore(c, at); load(); }} />
      <Box title="Əvvəlki versiyalar" text="Səhv dəyişiklik etmisinizsə, məzmunu geri qaytarın. Yazılara və müraciətlərə toxunmur.">
        {versions.length ? <ul className="pn-rows">{versions.map((v) => <li key={v.id}><b>{when(v.saved_at)}</b><Remove icon="clock-counter-clockwise" label="Bu versiyaya qayıt" yes="Bəli, qayıt" no="Ləğv et" onYes={async () => { try { const r = await api<{ content: Content; updatedAt: string }>(`panel/history/${v.id}`, "POST"); onRestore(r.content, r.updatedAt); notify("Məzmun geri qaytarıldı"); load(); } catch (e) { notify((e as Error).message, true); } }} /></li>)}</ul> : <p className="pn-note">İkinci dəfə yadda saxlayandan sonra burada görünəcək.</p>}
      </Box>
    </>
  );
}

const PERSON = { name: "", username: "", email: "" };
function PersonFields({ value, onChange }: { value: typeof PERSON; onChange: (v: typeof PERSON) => void }) {
  return (
    <>
      <Field label="Ad, soyad" value={value.name} onChange={(name) => onChange({ ...value, name })} />
      <Field label="İstifadəçi adı" hint="Latın hərfləri və rəqəm, boşluqsuz" value={value.username} onChange={(username) => onChange({ ...value, username })} />
      <Field label="E-poçt" type="email" value={value.email} onChange={(email) => onChange({ ...value, email })} />
    </>
  );
}

export function FirstAdmin({ onDone }: { onDone: () => void }) {
  const [p, setP] = useState(PERSON);
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <>
      <h1>Admin hesabı yaradın</h1>
      <p>Saytı bu hesabla idarə edəcəksiniz. Başqa adminləri sonra paneldən əlavə edə bilərsiniz.</p>
      <form className="pn-stack" onSubmit={async (e) => {
        e.preventDefault();
        if (password !== again) return setError("Şifrələr eyni deyil.");
        setBusy(true); setError("");
        try { await api("panel/setup", "POST", { ...p, password }); onDone(); } catch (x) { setError((x as Error).message); }
        setBusy(false);
      }}>
        <PersonFields value={p} onChange={setP} />
        <Field label="Şifrə" type="password" auto="new-password" hint="Ən azı 8 simvol" value={password} onChange={setPassword} />
        <Field label="Şifrə, bir daha" type="password" auto="new-password" value={again} onChange={setAgain} />
        <p className="form-msg err" role="alert">{error}</p>
        <button className="btn btn-main" type="submit" disabled={busy}>{busy ? "Yaradılır…" : "Hesabı yarat"}</button>
      </form>
    </>
  );
}

type Admin = typeof PERSON & { id: string; last_login: string | null; owner: boolean; me: boolean; waiting: boolean };
export function Admins() {
  const { notify } = useStore();
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [p, setP] = useState(PERSON);
  const [fresh, setFresh] = useState<{ username: string; password: string } | null>(null);
  const load = useCallback(() => api<{ admins: Admin[] }>("panel/admins").then((r) => setAdmins(r.admins)).catch((e) => notify(e.message, true)), [notify]);
  useEffect(() => { load(); }, [load]);
  const run = async (path: string, method: string, body?: object) => {
    try {
      const r = await api<{ username?: string; password?: string }>(path, method, body);
      setFresh(r.password ? { username: r.username!, password: r.password } : null);
      load();
      return true;
    } catch (e) { notify((e as Error).message, true); return false; }
  };
  const message = fresh && `${location.origin}/sys-admin\nİstifadəçi adı: ${fresh.username}\nŞifrə: ${fresh.password}`;
  return (
    <>
      <Title text="Hər admin saytın bütün bölmələrini idarə edə bilər.">Adminlər</Title>
      {message && (
        <div className="pn-box pn-fresh" role="status">
          <h2>Giriş məlumatını göndərin</h2>
          <p className="pn-note">Şifrə yalnız indi görünür. Admin ilk girişdə öz şifrəsini təyin edəcək.</p>
          <pre>{message}</pre>
          <button type="button" className="btn btn-main" onClick={() => navigator.clipboard.writeText(message).then(() => notify("Kopyalandı"), () => notify("Kopyalanmadı. Mətni seçib özünüz kopyalayın.", true))}>Kopyala</button>
        </div>
      )}
      <ul className="pn-rows">
        {admins.map((a) => (
          <li key={a.id}>
            <span><b>{a.name}</b>{(a.me || a.owner) && <em>{a.me ? "Siz" : "Əsas admin"}</em>}<small>{a.username}, {a.email}</small><small>{a.waiting ? "Hələ öz şifrəsini təyin etməyib" : a.last_login ? `Son giriş: ${when(a.last_login)}` : "Hələ daxil olmayıb"}</small></span>
            {!a.me && !a.owner && <div><Remove icon="gear" label="Yeni şifrə ver" yes="Bəli, köhnə şifrə ləğv olunsun" no="Ləğv et" onYes={() => run(`panel/admins/${a.id}/password`, "POST")} /><Remove onYes={() => run(`panel/admins/${a.id}`, "DELETE")} /></div>}
          </li>
        ))}
      </ul>
      <Box title="Yeni admin" text="Müvəqqəti şifrəni panel özü yaradır.">
        <form className="pn-stack" onSubmit={async (e) => { e.preventDefault(); if (await run("panel/admins", "POST", p)) { setP(PERSON); document.querySelector(".pn-main")?.scrollTo({ top: 0 }); } }}>
          <PersonFields value={p} onChange={setP} />
          <button type="submit" className="btn btn-main"><Icon name="plus" />Admin əlavə et</button>
        </form>
      </Box>
    </>
  );
}
