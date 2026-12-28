import Link from "next/link";
import type { ComponentProps } from "react";

/** A link typed in the panel: a page of the site or an outside address. */
export function SmartLink({ href, ...rest }: Omit<ComponentProps<"a">, "href"> & { href?: string }) {
  const to = (href ?? "").trim();
  if (/^(https?:|tel:|mailto:)/i.test(to)) return <a {...rest} href={to} {...(/^http/i.test(to) && { target: "_blank", rel: "noopener noreferrer" })} />;
  return <Link {...rest} href={/^\/(?!\/)/.test(to) ? to : "/"} />;
}
