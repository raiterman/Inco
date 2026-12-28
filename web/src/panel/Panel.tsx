"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/Icon";
import { Editor } from "./Editor";
import { Field, mayLeave } from "./fields";
import { Brand } from "./brand";
import { Colors } from "./Colors";
import { Icons } from "./Icons";
import { Inbox } from "./Inbox";
import { Blocks, ListEditor, ServicePages } from "./Lists";
import { detailOf, idOf, known } from "./nav";
import { SecurityLog, Visits } from "./Logs";
import { Overview } from "./Overview";
import { Posts } from "./Posts";
import { Account, Admins, Backups, Contact, FirstAdmin, Mail, PasswordForm, Seo } from "./Settings";
import { ACCENTS, Frame, fromHash } from "./Shell";
import { BLOCKS } from "@/lib/blocks";
import { joinStrings } from "@/i18n/joined";
import { api, StoreCtx, type Content, type Store } from "./store";
import { Stats } from "./Stats";
import { Texts } from "./Texts";
import { Tour, tourStart } from "./Tour";

type State = "wait" | "setup" | "login" | "password" | "in";

export function Panel() {
  const [state, setState] = useState<State>("wait");
  const [data, setData] = useState<{ content: Content; base: string | null } | null>(null);
  const [place, setPlace] = useState("overview");
  const [recent, setRecent] = useState<string[]>([]);
  const [accent, setAccent] = useState<string>(ACCENTS[0][1]);
  const [fresh, setFresh] = useState(0);
  const [toast, setToast] = useState<{ text: string; bad?: boolean } | null>(null);

  /** The first visit is walked through every section; "again" when it was asked for. */
  const [tour, setTour] = useState<{ from: number; again: boolean } | null>(null);

  const notify = useCallback((text: string, bad?: boolean) => setToast({ text, bad }), []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), toast.bad ? 8000 : 3500); return () => clearTimeout(t); }, [toast]);

  const enter = useCallback(async () => {
    try {
      if ((await api<{ needed: boolean }>("panel/setup")).needed) return setState("setup");
      const me = await api<{ mustChange: boolean }>("panel/me");
      if (me.mustChange) return setState("password");
      const r = await api<{ content: Content; updatedAt: string | null }>("inclo/content");
      setData({ content: { ...r.content, strings: joinStrings(r.content.strings) }, base: r.updatedAt });
      setState("in");
    } catch { setState("login"); }
  }, []);
  useEffect(() => {
    enter();
    const out = () => setState("login");
    window.addEventListener("panel-login", out);
    return () => window.removeEventListener("panel-login", out);
  }, [enter]);

  const show = useCallback((to: string, quiet?: boolean) => {
    const id = idOf(to);
    setToast(null);
    setPlace(to);
    if (!quiet) setRecent((now) => [id, ...now.filter((x) => x !== id)].slice(0, 6));
    history.replaceState(null, "", `#${encodeURIComponent(to)}`);
  }, []);
  const go = useCallback((to: string) => { if (known(idOf(to)) && mayLeave()) show(to); }, [show]);
  useEffect(() => {
    try { setRecent((JSON.parse(localStorage.getItem("inclo_panel_recent") ?? "[]") as string[]).filter(known)); } catch {}
    const color = localStorage.getItem("inclo_panel_color");
    if (ACCENTS.some(([, c]) => c === color)) setAccent(color!);
    if (known(idOf(fromHash()))) show(fromHash());
  }, [show]);
  useEffect(() => { if (state === "in") localStorage.setItem("inclo_panel_recent", JSON.stringify(recent)); }, [recent, state]);
  useEffect(() => {
    if (state === "in") api<{ applications: { status: string }[] }>("inclo/applications").then((r) => setFresh(r.applications.filter((f) => f.status === "Yeni").length)).catch(() => {});
  }, [state]);
  useEffect(() => { if (state === "in") { const from = window.parent === window ? tourStart() : null; if (from !== null) setTour({ from, again: false }); } else setTour(null); }, [state]);
  const tourShow = useCallback((to: string) => show(to, true), [show]);
  const tourEnd = useCallback(() => { setTour(null); show("overview", true); }, [show]);
  const save = useCallback<Store["save"]>(async (content, note = "Yadda saxlandı, saytda görünür") => {
    try {
      const r = await api<{ content: Content; updatedAt: string }>("inclo/content", "PUT", { content, base: data!.base });
      setData({ content: r.content, base: r.updatedAt });
      notify(note);
      return true;
    } catch (e) { notify((e as Error).message, true); return false; }
  }, [data, notify]);
  const store = useMemo<Store | null>(() => data && { content: data.content, save, notify, go }, [data, save, notify, go]);

  const id = idOf(place);
  const detail = detailOf(place);
  if (state === "wait") return <main className="pn-gate" aria-busy="true" />;
  if (state !== "in" || !store) return (
    <main className="pn-gate" style={{ "--pa": accent } as React.CSSProperties}>
      <div className="pn-card">
        <p className="pn-logo"><Brand /></p>
        {state === "setup" ? <FirstAdmin onDone={enter} /> : state === "password" ? <><h1>Yeni şifrə təyin edin</h1><p>Hazırkı şifrə asan tapılır. Panel yeni şifrədən sonra açılacaq.</p><PasswordForm first onDone={enter} /></> : <Login onDone={enter} />}
      </div>
    </main>
  );
  return (
    <StoreCtx value={store}>
      <Frame place={place} recent={recent.filter((x) => x !== id)} fresh={fresh} go={go} onTour={() => { if (mayLeave()) setTour({ from: 0, again: true }); }} accent={accent} setAccent={(c) => { setAccent(c); localStorage.setItem("inclo_panel_color", c); }} leave={() => { if (!mayLeave()) return; api("panel/logout", "POST").catch(() => {}); setState("login"); }}>
        {id === "overview" && <Overview onCount={setFresh} />}
        {(id === "applications" || id === "donations") && <Inbox key={id} kind={id} onCount={setFresh} />}
        {id === "editor" && <Editor start={detail} />}
        {id === "posts" && <Posts />}
        {id === "texts" && <Texts start={detail} />}
        {id === "stats" && <Stats />}
        {id === "visits" && <Visits />}
        {id === "security" && <SecurityLog />}
        {id === "blocks" && <Blocks />}
        {id === "services" && <ServicePages detail={detail} />}
        {BLOCKS[id] && <ListEditor id={id} />}
        {(id === "contact" || id === "donate") && <Contact key={`${id}${data!.base}`} show={id} />}
        {id === "icons" && <Icons key={data!.base} />}
        {id === "colors" && <Colors key={data!.base} />}
        {id === "seo" && <Seo />}
        {id === "mail" && <Mail />}
        {id === "admins" && <Admins />}
        {id === "account" && <Account />}
        {id === "backup" && <Backups onRestore={(content, base) => setData({ content, base })} />}
      </Frame>
        {tour && <Tour from={tour.from} again={tour.again} accent={accent} show={tourShow} onEnd={tourEnd} />}
        {toast && <p className={toast.bad ? "pn-toast bad" : "pn-toast"} role={toast.bad ? "alert" : "status"} onClick={() => setToast(null)}><Icon name={toast.bad ? "warning" : "check"} />{toast.text}</p>}
    </StoreCtx>
  );
}

function Login({ onDone }: { onDone: () => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <>
      <h1>Panelə giriş</h1>
      <form className="pn-stack" onSubmit={async (e) => {
        e.preventDefault(); setBusy(true); setError("");
        try { await api("panel/login", "POST", { username, password }); onDone(); } catch (x) { setError((x as Error).message); }
        setBusy(false);
      }}>
        <Field label="İstifadəçi adı və ya e-poçt" auto="username" value={username} onChange={setUsername} />
        <Field label="Şifrə" type="password" auto="current-password" value={password} onChange={setPassword} />
        <p className="form-msg err" role="alert">{error}</p>
        <button className="btn btn-main" type="submit" disabled={busy}>{busy ? "Yoxlanır…" : "Daxil ol"}</button>
      </form>
    </>
  );
}
