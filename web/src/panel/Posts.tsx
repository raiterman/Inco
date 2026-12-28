"use client";

import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { POST_TYPES } from "@/lib/content";
import { Box, Filters, mayLeave, Picture, Remove, SaveBar, Switch, Title, Tri } from "./fields";
import { api, useStore, type Lang3 } from "./store";

type Post = Record<"id" | "type" | "status" | "date" | "title" | "title_ru" | "title_en" | "summary" | "summary_ru" | "summary_en" | "body" | "body_ru" | "body_en" | "image", string>;
const EMPTY: Post = { id: "", type: "notice", status: "published", date: "", title: "", title_ru: "", title_en: "", summary: "", summary_ru: "", summary_en: "", body: "", body_ru: "", body_en: "", image: "" };

export function Posts() {
  const { notify } = useStore();
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [draft, setDraft] = useState<Post | null>(null);
  const [saved, setSaved] = useState<Post | null>(null);
  const [find, setFind] = useState("");
  const [only, setOnly] = useState<"" | "published" | "draft">("");
  const load = useCallback(() => api<{ posts: Post[] }>("inclo/admin/posts").then((r) => setPosts(r.posts)).catch((e) => notify(e.message, true)), [notify]);
  useEffect(() => { load(); }, [load]);
  const edit = (p: Post | null) => { setDraft(p); setSaved(p); };

  if (draft) {
    const tri = (f: "title" | "summary" | "body"): Lang3 => ({ az: draft[f] ?? "", ru: draft[`${f}_ru`] ?? "", en: draft[`${f}_en`] ?? "" });
    const set = (f: "title" | "summary" | "body") => (v: Lang3) => setDraft({ ...draft, [f]: v.az, [`${f}_ru`]: v.ru, [`${f}_en`]: v.en });
    const store = async () => {
      if (!draft.title.trim()) return notify("Azərbaycanca başlıq yazın.", true);
      const { id, ...body } = draft;
      try { await api(`inclo/admin/posts${id ? `/${id}` : ""}`, id ? "PATCH" : "POST", body); notify("Yazı saxlandı"); edit(null); load(); } catch (e) { notify((e as Error).message, true); }
    };
    return (
      <>
        <button type="button" className="pn-link" onClick={() => { if (mayLeave()) edit(null); }}><Icon name="arrow-left" />Bütün yazılar</button>
        <Title>{draft.id ? "Yazını redaktə et" : "Yeni yazı"}</Title>
        <Box>
          <div className="pn-two">
            <label className="pn-field"><b>Növü</b><select value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value })}>{Object.entries(POST_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
            <label className="pn-field"><b>Tarix</b><input type="date" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} /></label>
          </div>
          <Switch label="Saytda görünsün" hint="Söndürsəniz, yazı qaralama kimi qalır." on={draft.status === "published"} onChange={(on) => setDraft({ ...draft, status: on ? "published" : "draft" })} />
          <Picture value={draft.image} empty="Şəkil yoxdursa, növünə uyğun illüstrasiya görünür" onChange={(image) => setDraft({ ...draft, image })} />
          <Tri label="Başlıq" value={tri("title")} onChange={set("title")} />
          <Tri label="Qısa mətn" long value={tri("summary")} onChange={set("summary")} />
          <Tri label="Yazının mətni" long value={tri("body")} onChange={set("body")} />
        </Box>
        <SaveBar dirty={draft !== saved} onCancel={() => edit(null)} onSave={store} />
      </>
    );
  }
  const list = (posts ?? []).filter((p) => (!only || (p.status === "draft") === (only === "draft")) && `${p.title} ${p.title_ru} ${p.title_en}`.toLocaleLowerCase("az").includes(find.trim().toLocaleLowerCase("az")));
  return (
    <>
      <Title text="Tədbirlər, elanlar, bloq və valideynlər üçün materiallar." action={<button type="button" className="btn btn-main btn-sm" onClick={() => edit({ ...EMPTY, date: new Date().toLocaleDateString("sv") })}>Yeni yazı</button>}>Yazılar</Title>
      <section className="pn-index">
        <Filters items={[["", "Hamısı"], ["published", "Saytda"], ["draft", "Qaralama"]]} value={only} onChange={setOnly} find={find} onFind={setFind} hint="Başlıqda axtar" />
        {posts && !list.length && <p className="pn-empty">{posts.length ? "Heç nə tapılmadı." : "Hələ yazı yoxdur. “Yeni yazı” düyməsini basın."}</p>}
        <ul className="pn-rows">
        {list.map((p) => (
          <li key={p.id}><button type="button" onClick={() => edit(p)}><b>{p.title}</b><small>{POST_TYPES[p.type]}, {p.date}{p.status === "draft" && ", qaralama"}</small></button>
            {p.status === "published" && <a className="pn-link" href={`/yazi?id=${p.id}`} target="_blank" rel="noopener"><Icon name="eye" />Bax</a>}
            <Remove onYes={async () => { try { await api(`inclo/admin/posts/${p.id}`, "DELETE"); load(); } catch (e) { notify((e as Error).message, true); } }} /></li>
        ))}
        </ul>
      </section>
    </>
  );
}
