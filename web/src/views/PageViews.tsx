"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { Band } from "@/components/Band";
import { ApplicationForm, ContactBlock, ContactInfo, FindUs } from "@/components/ContactBlock";
import { Art, topicCutout } from "@/components/Cutout";
import { DonationOptions } from "@/components/Donation";
import { Benefits, COLORS, FaqSection, Head, Leaders, MethodCards, PageHead, PostCard, PromiseBlocks, Statements, Trio, postColor, postSlot, Section, ServiceGrid, Shared, Steps, Team } from "@/components/blocks";
import { Float } from "@/components/Float";
import { Icon } from "@/components/Icon";
import { Needs } from "@/components/Needs";
import { Page } from "@/components/Page";
import { SiteIcon } from "@/components/SiteIcon";
import { SmartLink } from "@/components/SmartLink";
import { ParentPhone } from "@/components/ParentPhone";
import { PhotoSlot } from "@/components/PhotoSlot";
import { useBlock, usePairs, useSite } from "@/components/SiteProvider";
import { useLang } from "@/i18n/LangProvider";
import type { FullPost, Post } from "@/lib/cms";
import { menuTree } from "@/lib/blocks";
import { iconOr } from "@/lib/iconChoices";
import { FAQS, METHODS, PARENT_TOPICS, POST_TYPES, ROLES, ROOMS, SERVICES, topic, type Pair, type Service } from "@/lib/content";
import { formatDate, localized } from "@/lib/format";
import { galleryShots, sampleSlot } from "@/lib/gallery";

const ABOUT = { href: "/haqqimizda", label: "Haqqımızda" };

function AboutNav({ current }: { current: string }) {
  const { tr } = useLang();
  const links = menuTree(useBlock("menu")).find((m) => m.subs.some((s) => s.href === current))?.subs;
  if (!links) return null;
  return (
    <div className="wrap">
      <nav className="subnav" data-list="menu" aria-label={tr("Haqqımızda")}>
        {links.map((a, i) => <SmartLink key={i} href={a.href} aria-current={a.href === current ? "page" : undefined}><Icon name={iconOr(a.icon, "star")} />{tr(a.label)}</SmartLink>)}
      </nav>
    </div>
  );
}

export function AboutView() {
  const { tr } = useLang();
  const letter = useBlock("letter");
  return (
    <Page>
      <PageHead current="Haqqımızda" eyebrow="Haqqımızda" title="Biz kimik?" lead="Inclo School — hər uşağın fərqliliyinin dəyər gördüyü, potensialının kəşf edildiyi və inkişafının dəstəkləndiyi bir məkandır." cutout="crowd" photo="hero-2" color="#7b2ff7" />
      <AboutNav current="/haqqimizda" />
      <Section tone="white">
        <div className="letter" data-list="letter">
          {letter.map((l, i) => (l.quote ? <blockquote key={i}>{tr(l.text)}</blockquote> : <p key={i}>{tr(l.text)}</p>))}
        </div>
      </Section>
      <Section><Head eyebrow="Bizim vədimiz" title="Premium qayğı, hər gün" /><PromiseBlocks /></Section>
      <Section tone="white"><div className="aside"><Head eyebrow="Niyə inclo" title="Bizə niyə güvənirlər" /><Statements list="trust" /></div></Section>
      <Section><Head eyebrow="Rəhbərlik" title="Peşəkar komanda" /><Leaders /></Section>
      <Section tone="white"><Head eyebrow="Komandamız" title="Uşağınızın dostları" /><Team roles={ROLES} max={24} /></Section>
    </Page>
  );
}

export function RoomsView() {
  const { tr } = useLang();
  const own = useSite().cms.rooms;
  const rooms = own?.length ? own : ROOMS.map(([title, description]) => ({ title, description, image: "" }));
  return (
    <Page>
      <PageHead crumbs={[ABOUT]} current="Məkanımız" eyebrow="Haqqımızda" title="Məkanımız" lead="Hər otaq uşağın rahatlığı və təhlükəsizliyi düşünülərək qurulub." cutout="room" photo="gallery-1" color="#ab47bc" />
      <AboutNav current="/mekan" />
      <Section tone="white">
        <div className="places" data-list="rooms">
          {rooms.map((r, i) => (
            <article key={i} style={{ "--tint": COLORS[i % COLORS.length] } as CSSProperties}>
              <PhotoSlot name={sampleSlot(r.title) ?? "gallery-1"} src={r.image} alt={tr(r.title)} tint={COLORS[i % COLORS.length]} sizes="(max-width: 900px) 90vw, 600px" depth={0.14} />
              <Float amount={26}><h2>{tr(r.title)}</h2><p className="lead">{tr(r.description)}</p></Float>
            </article>
          ))}
        </div>
      </Section>
      <FindUs />
      <ContactBlock source="mekan" />
    </Page>
  );
}

export function GalleryView() {
  const { tr } = useLang();
  const items = galleryShots(useSite().cms.gallery);
  return (
    <Page>
      <PageHead crumbs={[ABOUT]} current="Qalereya" eyebrow="Haqqımızda" title="Qalereya" lead="Mərkəzin real fotoları burada yerləşdiriləcək." cutout="rainbow" photo="gallery-4" color="#f5a623" />
      <AboutNav current="/qalereya" />
      <Section tone="white">
        {!items.length && <p className="sub">{tr("Tezliklə burada fotolar olacaq.")}</p>}
        <div className="masonry" data-list="gallery">
          {items.map((g, i) => (
            <Float key={i} amount={[-14, 26, -14][i % 3]}>
              <figure className="room">
                <PhotoSlot name={g.slot} src={g.image} alt={tr(g.caption)} tint={COLORS[i % COLORS.length]} sizes="(max-width: 600px) 90vw, 400px" depth={0.12} />
                {g.caption && <figcaption>{tr(g.caption)}</figcaption>}
              </figure>
            </Float>
          ))}
        </div>
      </Section>
    </Page>
  );
}

export function ReviewsView() {
  const { tr } = useLang();
  const reviews = useSite().cms.reviews ?? [];
  return (
    <Page>
      <PageHead crumbs={[ABOUT]} current="Valideyn rəyləri" eyebrow="Haqqımızda" title="Valideyn rəyləri" lead="Rəyləri yalnız valideynlərin razılığı ilə, real ad və ya baş hərflərlə yerləşdiririk." cutout="family" photo="hero-4" color="#f06292" />
      <AboutNav current="/reyler" />
      {reviews.length > 0 && (
        <Section tone="white">
          <div className="reviews" data-list="reviews">{reviews.map((r, i) => <figure key={i} className="tile"><SiteIcon slot="quote" /><blockquote>{tr(r.text)}</blockquote><figcaption>{r.author}</figcaption></figure>)}</div>
        </Section>
      )}
      <Section>
        <div className="note-band">
          <div><h2>{tr("Rəyinizi bölüşün")}</h2><p className="sub">{tr("Bizimlə təcrübənizi yazın, razılığınızla saytda yerləşdirək.")}</p></div>
          <Link className="btn btn-main" href="/elaqe">{tr("Bizə yazın")}</Link>
        </div>
      </Section>
    </Page>
  );
}

export function ProgramView() {
  const { tr } = useLang();
  const day = useBlock("day");
  return (
    <Page>
      <PageHead current="Proqramlarımız" eyebrow="Proqramımız" title="Tam gün proqramı" lead="Uşağınız bütün günü mütəxəssislərin yanında, fərdi plan üzrə keçirir." cutout="climb" photo="hero-3" color="#43a047" />
      <Section tone="white">
        <Head eyebrow="Proqramın faydaları" title="Bir proqramda hər şey" />
        <Benefits />
        <p className="sub note">{tr("Qiymət və boş yerlər üçün bizə yazın.")}</p>
      </Section>
      <Section>
        <div className="day">
          <div className="day-head"><Head eyebrow="Tam gün belə keçir" title="Günümüz" sub="Nümunə rejimdir." /><p className="seen"><SiteIcon slot="seen" />{tr("Valideyn platformada görür")}</p></div>
          <ol className="line" data-list="day">
            {day.map(({ time, title, text, seen }, i) => (
              <li key={i}><time>{time}</time><h3>{tr(title)}</h3><p>{tr(text)}</p>{seen && <span className="seen"><SiteIcon slot="seen" />{tr(seen)}</span>}</li>
            ))}
          </ol>
        </div>
      </Section>
      <Band>
        <div>
          <h2><span className="over">{tr("Valideyn platforması")} </span>{tr("Siz işdə olanda da övladınızın yanındasınız")}</h2>
          <p className="lead">{tr("Gün ərzində qeydlər telefonunuza gəlir.")}</p>
          <Benefits list="dayNotes" />
        </div>
        <ParentPhone />
      </Band>
      <Section tone="white"><Head eyebrow="Proqram daxilində" title="Fərdi seanslar" /><ServiceGrid items={(["x-aba", "x-nitq", "x-erqo", "x-sensor"] as const).map((id) => topic(id) as Service)} /></Section>
      <Section tone="lilac"><Head eyebrow="Metodlarımız" title="İşlətdiyimiz metodlar" /><MethodCards /></Section>
      <ContactBlock interest="Tam gün proqramı" source="proqramlar" />
    </Page>
  );
}

export function ServicesView() {
  return (
    <Page>
      <PageHead current="Xidmətlərimiz" eyebrow="Xidmətlərimiz" title="Terapiya istiqamətləri" lead="Hər xidmətin öz səhifəsi var: nəyi inkişaf etdirir, kimlər üçündür, necə keçir." cutout="t-nitq" photo="hero-1" color="#2f9be0" />
      <Section><ServiceGrid items={SERVICES} /></Section>
      <Section tone="white"><Head eyebrow="Ehtiyaca görə" title="Uşağınızın ehtiyacı nədir?" sub="Narahatlığınızı seçin, uyğun xidmətləri göstərək." /><Needs /></Section>
      <Section tone="lilac"><Head eyebrow="Metodlarımız" title="Sübuta əsaslanan yanaşmalar" more={{ href: "/metodlar", label: "Metodlarımız" }} /><MethodCards /></Section>
      <Section tone="white"><Head eyebrow="inclo-da necə keçir" title="Hər xidmət eyni ardıcıllıqla" /><Steps /></Section>
      <ContactBlock source="xidmetler" tone="lilac" />
    </Page>
  );
}

export function MethodsView() {
  const { tr } = useLang();
  const aba = topic("x-aba");
  const cards = [...METHODS.map((m) => ({ ...m, eyebrow: m.text, body: m.intro })),
    { ...aba, eyebrow: aba.title, title: "ABA", body: "Tətbiqi davranış analizi: bacarıqları kiçik addımlarla öyrətmək və ölçmək." }];
  return (
    <Page>
      <PageHead current="Metodlarımız" eyebrow="Metodlarımız" title="Sübuta əsaslanan yanaşmalar" lead="Hər uşağın planı qiymətləndirmə alətləri və sübuta əsaslanan metodlar üzərində qurulur." cutout="plan" photo="hero-2" color="#f5a623" />
      <Section tone="white">
        <div className="service-grid of3">
          {cards.map((m) => (
            <Link key={m.id} href={`/${m.slug}`} className="toy" style={{ "--tint": m.color } as CSSProperties}>
              <span className="toy-text"><span className="toy-tag">{tr(m.eyebrow)}</span><b>{tr(m.title)}</b><span>{tr(m.body)}</span></span>
              <span className="toy-art"><Art slot={m.id} cutout={topicCutout(m.id)} sizes="(max-width: 600px) 80vw, 360px" /></span>
              <span className="toy-go"><span>{tr("Ətraflı")}</span><Icon name="arrow-right" /></span>
            </Link>
          ))}
        </div>
      </Section>
      <Section><Head eyebrow="inclo-da necə keçir" title="Metod plana necə daxil olur" /><Steps /></Section>
      <ContactBlock source="metodlar" />
    </Page>
  );
}

function Filters({ label, options, value, onChange }: { label: string; options: [value: string, label: string][]; value: string; onChange: (v: string) => void }) {
  const { tr } = useLang();
  return (
    <div className="filters" role="group" aria-label={tr(label)}>
      {options.map(([v, l]) => <button key={v} type="button" className="choice" aria-pressed={v === value} onClick={() => onChange(v)}>{tr(l)}</button>)}
    </div>
  );
}

function PostList({ posts, empty }: { posts: Post[]; empty: string }) {
  const { tr } = useLang();
  return posts.length ? <div className="news">{posts.map((p) => <PostCard key={p.slug} post={p} />)}</div> : <p className="sub">{tr(empty)}</p>;
}

export function ParentsView({ posts }: { posts: Post[] }) {
  const { tr } = useLang();
  const { cms } = useSite();
  const extra = usePairs("extraFaq");
  const [subject, setSubject] = useState("all");
  const faqs: Pair[] = cms.faqs?.length ? cms.faqs.map((f) => [f.q, f.a]) : [...FAQS, ...[extra[0], extra[2]].filter(Boolean)];
  return (
    <Page>
      <PageHead current="Valideynlər üçün" eyebrow="Valideynlər üçün" title="Övladınız etibarlı əllərdədir" lead="Gün ərzində nə baş verdiyini bilirsiniz, hər sualınıza cavab alırsınız." cutout="parent" photo="hero-4" color="#f06292" />
      <Section tone="white">
        <div className="platform">
          <ParentPhone />
          <div>
            <h2><span className="over">{tr("Valideyn platforması")} </span>{tr("Övladınızın günü ovcunuzun içində")}</h2>
            <p className="lead">{tr("Platformaya telefonunuzdan daxil olursunuz və uşağınızın gününü addım-addım görürsünüz.")}</p>
            <Benefits list="platform" />
          </div>
        </div>
      </Section>
      <Section tone="lilac"><div className="aside"><Head eyebrow="Təhlükəsizlik" title="Sizə söz veririk" /><Statements list="safety" /></div></Section>
      <Section tone="white"><Head eyebrow="Valideyn üçün məsləhətlər" title="Evdə də davam edir" /><Trio list="tips" /></Section>
      <Section>
        <Head eyebrow="Oxuyun" title="Materiallar" sub="Sizin üçün faydalı məsləhətlər və cavablar." />
        {posts.some((p) => p.topic) && <Filters label="Mövzu" value={subject} onChange={setSubject} options={[["all", "Bütün mövzular"], ...PARENT_TOPICS.map((t): [string, string] => [t, t])]} />}
        <PostList posts={posts.filter((p) => subject === "all" || p.topic === subject)} empty="Bu mövzuda hələ material yoxdur." />
      </Section>
      <FaqSection eyebrow="Soruşursunuz" title="Tez-tez verilən suallar" list="faqs" items={faqs} tone="white" />
    </Page>
  );
}

export function NewsView({ posts }: { posts: Post[] }) {
  const [type, setType] = useState("all");
  return (
    <Page>
      <PageHead current="Elanlar və bloq" eyebrow="Elanlar və bloq" title="Bizdə nə var, nə yox" lead="Tədbirlər, elanlar və komandamızın yazıları." cutout="news" photo="news-event" color="#f5a623" />
      <Section>
        <Filters label="Növ" value={type} onChange={setType} options={[["all", "Hamısı"], ["event", "Tədbirlər"], ["notice", "Elanlar"], ["blog", "Bloq"]]} />
        <PostList posts={posts.filter((p) => type === "all" || p.type === type)} empty="Bu bölmədə hələ yazı yoxdur." />
      </Section>
    </Page>
  );
}

export function PostView({ post }: { post: FullPost }) {
  const { lang, tr } = useLang();
  const color = postColor(post.type);
  return (
    <Page>
      <article className="reader" data-list="posts">
        <Link className="btn btn-line btn-sm" href="/elanlar"><Icon name="arrow-left" />{tr("Elanlar və bloq")}</Link>
        <p className="post-meta">{tr(POST_TYPES[post.type] ?? "Bloq")}, <time dateTime={post.date}>{formatDate(post.date, lang)}</time></p>
        <h1 className="display">{localized(post, "title", lang)}</h1>
        <p className="lead">{localized(post, "summary", lang)}</p>
        <Shared name={`photo-${post.slug}`}><PhotoSlot name={postSlot(post.type)} src={post.image} alt="" tint={color} preload sizes="(max-width: 900px) 95vw, 860px" depth={0.1} /></Shared>
        <div className="prose">{localized(post, "body", lang).split(/\n\n+/).filter(Boolean).map((p, i) => <p key={i}>{p}</p>)}</div>
      </article>
    </Page>
  );
}

export function ContactView() {
  return (
    <Page>
      <PageHead current="Əlaqə" eyebrow="Əlaqə" title="Gəlin tanış olaq!" lead="Formu doldurun, sizə zəng edək." cutout="hello" photo="cta" color="#2f9be0" />
      <Section tone="white"><div className="contact"><ApplicationForm title="Müraciət" source="elaqe" /><ContactInfo /></div></Section>
      <FindUs />
    </Page>
  );
}

export function DonateView() {
  return (
    <Page>
      <PageHead current="Dəstək ol" eyebrow="Dəstək olun" title="Bir uşağın gələcəyinə töhfə verin" lead="İanənizin nəyə gedəcəyini özünüz seçirsiniz, nəticəsi barədə isə e-poçtla hesabat alırsınız." cutout="gift" photo="hero-1" color="#f06292" />
      <Section tone="white"><Head eyebrow="Nəyə dəstək olmaq istəyirsiniz" title="İanənin təyinatını seçin" sub="Hər variantın nəyə xərclənəcəyi əvvəlcədən bəllidir." /><DonationOptions /></Section>
      <Section><Head eyebrow="Şəffaflıq" title="Hər manatın hesabı var" sub="İanə edərkən e-poçtunuzu yazırsınız. Bütün qəbz və hesabatlar ora göndərilir." /><Steps list="donateSteps" /></Section>
      <Section tone="lilac"><Head eyebrow="Pulsuz da kömək edə bilərsiniz" title="Başqa yollar" /><Trio list="donateOther" /></Section>
      <FaqSection eyebrow="Suallar" title="İanə haqqında" list="donateFaq" items={usePairs("donateFaq")} tone="white" />
    </Page>
  );
}
