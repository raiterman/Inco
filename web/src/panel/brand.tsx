/** SysAdmin: the panel's own name and mark. SITE is the website it runs on. */
export const PANEL = "SysAdmin";
export const VERSION = "4.0.0 LTS";
export const SITE = "inclo School";

/** Two switches, one on and one off, which together read as an S. */
export function Mark() {
  return (
    <svg className="pn-mark" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="5" fill="var(--pa)" />
      <rect x="6" y="7" width="20" height="8" rx="4" fill="#fff" /><circle cx="10" cy="11" r="2.3" fill="var(--pa)" />
      <rect x="7" y="18" width="18" height="6" rx="3" fill="none" stroke="#fff" strokeWidth="2" /><circle cx="22" cy="21" r="2.3" fill="#fff" />
    </svg>
  );
}
export const Brand = () => <><Mark /><span className="pn-name"><b>{PANEL}</b><small>{VERSION}</small></span></>;
