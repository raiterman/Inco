import dns from 'node:dns/promises';
import nodemailer from 'nodemailer';

export interface Found { name: string; host: string; port: number }
const BIG: [RegExp, Found][] = [
  [/(^|\.)(google|googlemail)\.com$/, { name: 'Gmail', host: 'smtp.gmail.com', port: 587 }],
  [/(^|\.)outlook\.com$/, { name: 'Outlook', host: 'smtp.office365.com', port: 587 }],
  [/(^|\.)yandex\.(net|ru|com)$/, { name: 'Yandex', host: 'smtp.yandex.com', port: 465 }],
  [/(^|\.)mail\.ru$/, { name: 'Mail.ru', host: 'smtp.mail.ru', port: 465 }],
];
const PRIVATE = /^(0\.|10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|::1$|::$|f[cd]|fe80|::ffff:)/i;

async function answers(host: string, port: number): Promise<boolean> {
  const mail = nodemailer.createTransport({ host, port, secure: port === 465, requireTLS: port !== 465, connectionTimeout: 5000, greetingTimeout: 5000, socketTimeout: 6000 });
  try { return await mail.verify(); } catch { return false; } finally { mail.close(); }
}

/** Which server sends mail for an address, from the domain's public records. Never logs in. */
export async function findMail(email: string): Promise<Found | null> {
  const domain = /^[^\s@]+@([a-z0-9-]+(?:\.[a-z0-9-]+)+)$/i.exec(email.trim())?.[1].toLowerCase();
  if (!domain) return null;
  const mx = (await dns.resolveMx(domain).catch(() => [])).sort((a, b) => a.priority - b.priority).map((m) => m.exchange.toLowerCase().replace(/\.$/, ''));
  for (const [test, found] of BIG) if (mx.some((h) => test.test(h))) return found;
  const hosts = [...new Set([`mail.${domain}`, mx[0], `smtp.${domain}`])].filter(Boolean);
  const open = (await Promise.all(hosts.map(async (host) => {
    const at = await dns.lookup(host, { all: true }).catch(() => []);
    return at.length && !at.some((a) => PRIVATE.test(a.address)) ? host : '';
  }))).filter(Boolean);
  const tries = open.flatMap((host) => [465, 587].map((port) => ({ name: host, host, port })));
  const ok = await Promise.all(tries.map((t) => answers(t.host, t.port)));
  return tries.find((_, i) => ok[i]) ?? null;
}
