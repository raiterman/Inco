import type { IconName } from "@/icons/names";
import { linkUrl } from "./contact";

/** Networks the panel offers: icon, name, the hosts its links use, and where a bare @name leads. */
export const SOCIALS: [icon: IconName, name: string, hosts: string[], base?: string][] = [
  ["instagram-logo", "Instagram", ["instagram.com"], "https://www.instagram.com/"],
  ["facebook-logo", "Facebook", ["facebook.com", "fb.com", "fb.me"], "https://www.facebook.com/"],
  ["whatsapp-logo", "WhatsApp", ["wa.me", "whatsapp.com"]],
  ["tiktok-logo", "TikTok", ["tiktok.com"], "https://www.tiktok.com/@"],
  ["youtube-logo", "YouTube", ["youtube.com", "youtu.be"], "https://www.youtube.com/@"],
  ["telegram-logo", "Telegram", ["t.me", "telegram.me"], "https://t.me/"],
  ["linkedin-logo", "LinkedIn", ["linkedin.com"]],
  ["x-logo", "X (Twitter)", ["x.com", "twitter.com"], "https://x.com/"],
  ["threads-logo", "Threads", ["threads.net", "threads.com"], "https://www.threads.com/@"],
  ["pinterest-logo", "Pinterest", ["pinterest.com", "pin.it"], "https://www.pinterest.com/"],
  ["snapchat-logo", "Snapchat", ["snapchat.com"], "https://www.snapchat.com/add/"],
  ["messenger-logo", "Messenger", ["m.me", "messenger.com"], "https://m.me/"],
  ["discord-logo", "Discord", ["discord.gg", "discord.com"]],
  ["spotify-logo", "Spotify", ["spotify.com"]],
  ["google-logo", "Google", ["google.com", "g.page", "goo.gl"]],
];
export const SOCIAL_ICONS: IconName[] = [...SOCIALS.map(([icon]) => icon), "globe-hemisphere-east", "link"];

/** The network a link belongs to. */
export function socialOf(url: string) {
  if (!URL.canParse(linkUrl(url))) return undefined;
  const host = new URL(linkUrl(url)).hostname;
  return SOCIALS.find(([, , hosts]) => hosts.some((h) => host === h || host.endsWith(`.${h}`)));
}

/** "@inclo" or "inclo" under Instagram becomes the whole link. */
export function socialUrl(text: string, icon: string) {
  const name = text.trim();
  const base = SOCIALS.find(([i]) => i === icon)?.[3];
  return base && /^@[\w.-]+$|^[\w-]+$/.test(name) ? base + name.replace(/^@/, "") : linkUrl(name);
}

/** A bare home page such as instagram.com is nobody's profile. */
export const isProfile = (url: string) => {
  if (!URL.canParse(url)) return false;
  const u = new URL(url);
  return u.protocol === "https:" && (u.pathname.length > 1 || u.search.length > 1);
};
