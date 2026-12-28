"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, MenuItem, Sidebar as ProSidebar, SubMenu } from "react-pro-sidebar";
import { Icon } from "@/components/Icon";
import { Brand } from "./brand";
import { entry, MAIN, SETTINGS, spotOf, WEBSITE, type Row } from "./nav";

const button = <button type="button" />;
const noArrow = () => null;

/** The panel's menu on react-pro-sidebar: rows from nav.ts, a narrow mode, and a drawer on phones. */
export function Sidebar({ id: page, fresh, small, onSmall, open, onClose, go, leave }: {
  id: string; fresh: number; small: boolean; onSmall: (v: boolean) => void; open: boolean; onClose: () => void; go: (place: string) => void; leave: () => void;
}) {
  const id = spotOf(page);
  const [shut, setShut] = useState(false);
  const [phone, setPhone] = useState(false);
  const root = useRef<HTMLHtmlElement>(null);
  const narrow = small && !phone;
  // The library shuts a narrow-mode list when it first notices its own popup, which would eat the first click. One more render lets it notice early.
  const [, settle] = useState(0);
  useEffect(() => { settle((n) => n + 1); }, [narrow]);

  useEffect(() => { setShut(localStorage.getItem("inclo_panel_site") === "0"); }, []);
  const fold = () => { setShut(!shut); localStorage.setItem("inclo_panel_site", shut ? "" : "0"); };

  // A closed drawer must not take the keyboard; an open one takes it and gives it back.
  useEffect(() => {
    const box = root.current;
    if (!box) return;
    box.inert = phone && !open;
    if (!phone || !open) return;
    const from = document.activeElement as HTMLElement | null;
    box.querySelector<HTMLElement>(".pn-shut")?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("keydown", key); from?.focus(); };
    // onClose only closes the drawer, so a new copy of it changes nothing here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phone, open]);

  const row = ({ name, icon, items, home }: Row) => {
    const inside = items.includes(id);
    const rest = items.slice(1);
    const first = home ?? items[0];
    const own = entry(items[0]).name === name;
    const label = { icon: <Icon name={icon} className={inside ? "real" : ""} />, title: narrow ? name : undefined, component: button, suffix: first === "applications" && fresh > 0 ? <em aria-label={`${fresh} yeni`}>{fresh}</em> : undefined };
    const visit = (x: string) => { if (x !== page) go(x); };
    if (!rest.length) return <MenuItem key={name} {...label} active={inside} aria-current={inside ? "page" : undefined} aria-label={narrow ? name : undefined} onClick={() => { visit(first); onClose(); }}>{name}</MenuItem>;
    const here = inside && (narrow || (own && id === first));
    return (
      // The library opens the narrow mode's list on click and shuts it again on the same key press, so the key stops here.
      <SubMenu key={name} {...label} label={name} open={inside} active={here} aria-current={here ? "page" : undefined} aria-expanded={inside} aria-label={narrow ? name : undefined} onClick={() => visit(first)} onKeyUp={(e) => { if (e.key === "Enter") e.nativeEvent.stopImmediatePropagation(); e.stopPropagation(); }}>
        {(inside || narrow) && (own && !narrow ? rest : items).map((x) => <MenuItem key={x} component={button} active={x === id} aria-current={x === id ? "page" : undefined} onClick={() => { visit(x); onClose(); }}>{entry(x).name}</MenuItem>)}
      </SubMenu>
    );
  };

  return (
    <ProSidebar ref={root} id="pn-nav" className="pn-nav" width="240px" collapsedWidth="62px" collapsed={narrow} customBreakPoint="1000px" onBreakPoint={setPhone} toggled={open} onBackdropClick={onClose} backgroundColor="#ebebeb" transitionDuration={180}>
      <div className="pn-logo"><Brand />
        <button type="button" className="pn-fold" aria-label={small ? "Menyunu genişləndir" : "Menyunu yığ"} onClick={() => onSmall(!small)}><Icon name={small ? "caret-right" : "caret-left"} /></button>
        <button type="button" className="pn-shut" aria-label="Menyunu bağla" onClick={onClose}><Icon name="x" /></button>
      </div>
      <div className="pn-menus">
        <Menu aria-label="Əsas menyu" closeOnClick renderExpandIcon={noArrow}>{MAIN.map(row)}</Menu>
        <h2><button type="button" aria-expanded={!shut} onClick={fold}><span>Sayt</span><Icon name="caret-right" /></button><a href="/" target="_blank" rel="noopener" title="Saytı aç" aria-label="Saytı aç"><Icon name="eye" /></a></h2>
        <Menu aria-label="Sayt" closeOnClick renderExpandIcon={noArrow}>{WEBSITE.filter((r) => !shut || narrow || r.items.includes(id)).map(row)}</Menu>
      </div>
      <Menu className="pn-end" aria-label="Ayarlar" closeOnClick renderExpandIcon={noArrow}>
        {row(SETTINGS)}
        <MenuItem icon={<Icon name="sign-out" />} title={narrow ? "Çıxış" : undefined} aria-label={narrow ? "Çıxış" : undefined} component={button} onClick={leave}>Çıxış</MenuItem>
      </Menu>
    </ProSidebar>
  );
}
