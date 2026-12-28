import { BlockList, isIP } from "node:net";

// https://www.cloudflare.com/ips/
const PROXIES = new BlockList();
for (const net of ["173.245.48.0/20", "103.21.244.0/22", "103.22.200.0/22", "103.31.4.0/22", "141.101.64.0/18", "108.162.192.0/18", "190.93.240.0/20", "188.114.96.0/20", "197.234.240.0/22", "198.41.128.0/17", "162.158.0.0/15", "104.16.0.0/13", "104.24.0.0/14", "172.64.0.0/13", "131.0.72.0/22",
  "10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16", "127.0.0.0/8"]) PROXIES.addSubnet(net.split("/")[0], Number(net.split("/")[1]), "ipv4");
for (const net of ["2400:cb00::/32", "2606:4700::/32", "2803:f800::/32", "2405:b500::/32", "2405:8100::/32", "2a06:98c0::/29", "2c0f:f248::/32", "fc00::/7", "::1/128"]) PROXIES.addSubnet(net.split("/")[0], Number(net.split("/")[1]), "ipv6");

/** Who is asking. Cloudflare's own headers count only when the request really came through Cloudflare or a local tunnel; anyone else could write them. */
export function visitorOf(headers: Headers): { ip: string; country: string } {
  const last = headers.get("x-forwarded-for")?.split(",").at(-1)?.trim().replace(/^::ffff:/, "") ?? "";
  const real = headers.get("cf-connecting-ip")?.trim() ?? "";
  const kind = isIP(last);
  if (kind && isIP(real) && PROXIES.check(last, kind === 4 ? "ipv4" : "ipv6")) return { ip: real, country: headers.get("cf-ipcountry") ?? "" };
  return { ip: last, country: "" };
}
/** The same, as headers for the admin server. */
export function visitorHeaders(headers: Headers): Record<string, string> {
  const { ip, country } = visitorOf(headers);
  return { "X-Forwarded-For": ip || "unknown", ...(country && { "X-Country": country }) };
}
