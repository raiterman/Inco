import crypto from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import type { Request } from 'express';
import type BetterSqlite3 from 'better-sqlite3';
import { Reader, type CountryResponse } from 'maxmind';

/** Site visits and security events. Both hold IP addresses, so both are deleted after a while and stay out of backups. */
export const KEEP_VISITS_DAYS = 90;
export const KEEP_SECURITY_DAYS = 365;
const MAX_VISITS = 500_000;
const MAX_SECURITY = 50_000;
const DAY = 86_400_000;
const BAKU = 4 * 3_600_000; // UTC+4 all year
const PAGE = 50;

export type Level = 'info' | 'warn' | 'bad';
export const ipOf = (req: Request) => String(req.headers['x-forwarded-for'] ?? '').split(',')[0].trim() || req.socket.remoteAddress || '?';
const dayOf = (ts: number) => new Date(ts + BAKU).toISOString().slice(0, 10);

const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|whatsapp|curl|wget|python|axios|go-http|java\/|monitor|scan/i;
const pick = (ua: string, list: [RegExp, string][]) => list.find(([r]) => r.test(ua))?.[1] ?? '';
export function readAgent(ua: string) {
  const bot = !ua || BOT.test(ua);
  return {
    bot: bot ? 1 : 0,
    browser: bot ? (/([\w.-]*(?:bot|crawler|spider)[\w.-]*)/i.exec(ua)?.[1] ?? 'Bot').slice(0, 40)
      : pick(ua, [[/Edg/, 'Edge'], [/OPR|Opera/, 'Opera'], [/YaBrowser/, 'Yandex'], [/SamsungBrowser/, 'Samsung Internet'], [/Instagram/, 'Instagram'], [/FBAN|FBAV/, 'Facebook'], [/Firefox|FxiOS/, 'Firefox'], [/Chrome|CriOS/, 'Chrome'], [/Safari/, 'Safari']]),
    os: pick(ua, [[/iPhone|iPad|iPod/, 'iOS'], [/Android/, 'Android'], [/Windows/, 'Windows'], [/Mac OS X/, 'macOS'], [/CrOS/, 'ChromeOS'], [/Linux/, 'Linux']]),
    device: /iPad|Tablet/i.test(ua) || (/Android/.test(ua) && !/Mobile/.test(ua)) ? 'tablet' : /Mobi|iPhone|Android/i.test(ua) ? 'phone' : 'desktop',
  };
}

export function createLogs(db: BetterSqlite3.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS inclo_visits (id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER NOT NULL, day TEXT NOT NULL, hour INTEGER NOT NULL, visitor TEXT NOT NULL, ip TEXT NOT NULL, country TEXT NOT NULL, path TEXT NOT NULL, ref TEXT NOT NULL, lang TEXT NOT NULL, device TEXT NOT NULL, browser TEXT NOT NULL, os TEXT NOT NULL, bot INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS inclo_visits_day ON inclo_visits(day, bot);
    CREATE INDEX IF NOT EXISTS inclo_visits_ts ON inclo_visits(ts);
    CREATE TABLE IF NOT EXISTS inclo_audit_log (id INTEGER PRIMARY KEY AUTOINCREMENT, ts TEXT NOT NULL, ip TEXT NOT NULL, action TEXT NOT NULL, detail TEXT DEFAULT '');
  `);
  const has = new Set((db.prepare('PRAGMA table_info(inclo_audit_log)').all() as { name: string }[]).map((c) => c.name));
  for (const [name, type] of [['who', "TEXT NOT NULL DEFAULT ''"], ['level', "TEXT NOT NULL DEFAULT 'info'"], ['country', "TEXT NOT NULL DEFAULT ''"]]) if (!has.has(name)) db.exec(`ALTER TABLE inclo_audit_log ADD COLUMN ${name} ${type}`);

  let table: Reader<CountryResponse> | null = null;
  try {
    table = new Reader<CountryResponse>(fs.readFileSync(createRequire(import.meta.url).resolve('@ip-location-db/geo-whois-asn-country-mmdb/geo-whois-asn-country.mmdb')));
  } catch (e) { console.error('[logs] country table is missing', e); }
  const countryOf = (ip: string, given?: unknown) => {
    if (/^[A-Z]{2}$/.test(String(given ?? '')) && given !== 'XX') return String(given);
    if (/^(::1$|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|f[cd][0-9a-f]{2}:)/i.test(ip.replace(/^::ffff:/, ''))) return 'LAN';
    try { const found = table?.get(ip.replace(/^::ffff:/, '')) as { country_code?: string; country?: { iso_code?: string } } | null; return found?.country_code ?? found?.country?.iso_code ?? ''; } catch { return ''; }
  };

  const recent = new Map<string, { n: number; until: number }>();
  const tooMany = (key: string, max: number, ms: number) => {
    const now = Date.now();
    if (recent.size > 20_000) for (const [k, v] of recent) if (v.until < now) recent.delete(k);
    const r = recent.get(key);
    if (!r || r.until < now) { recent.set(key, { n: 1, until: now + ms }); return false; }
    return ++r.n > max;
  };

  const clean = () => {
    db.prepare('DELETE FROM inclo_visits WHERE ts < ? OR id <= (SELECT MAX(id) FROM inclo_visits) - ?').run(Date.now() - KEEP_VISITS_DAYS * DAY, MAX_VISITS);
    db.prepare('DELETE FROM inclo_audit_log WHERE ts < ? OR id <= (SELECT MAX(id) FROM inclo_audit_log) - ?').run(new Date(Date.now() - KEEP_SECURITY_DAYS * DAY).toISOString(), MAX_SECURITY);
  };
  clean();
  setInterval(() => { try { clean(); } catch (e) { console.error('[logs]', e); } }, 3_600_000).unref();

  function visit(req: Request) {
    const ip = ipOf(req).slice(0, 60);
    const b = req.body ?? {};
    const path = String(b.path ?? '').split(/[?#]/)[0].slice(0, 200);
    if (!path.startsWith('/') || path.startsWith('/sys-admin') || tooMany(`v:${ip}`, 120, 60_000)) return;
    const ua = String(req.headers['user-agent'] ?? '').slice(0, 400);
    const a = readAgent(ua);
    const ts = Date.now();
    const ref = String(b.ref ?? '').toLowerCase().replace(/^www\./, '');
    db.prepare('INSERT INTO inclo_visits (ts, day, hour, visitor, ip, country, path, ref, lang, device, browser, os, bot) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(
      ts, dayOf(ts), new Date(ts + BAKU).getUTCHours(), crypto.createHash('sha256').update(`${ip}|${ua}`).digest('hex').slice(0, 16), ip, countryOf(ip, req.headers['x-country']),
      path, /^[a-z0-9.-]{3,100}$/.test(ref) ? ref : '', ['ru', 'en'].includes(b.lang) ? b.lang : 'az', a.device, a.browser, a.os, a.bot);
  }

  function audit(req: Request, action: string, detail = '', level: Level = 'info', who = '') {
    try {
      const ip = (String(req.headers['x-visitor'] ?? '') || ipOf(req)).slice(0, 60);
      // A guest repeating the same thing must not be able to push older events out.
      if (!who && tooMany(`a:${ip}:${action}`, 20, 600_000)) return;
      db.prepare('INSERT INTO inclo_audit_log (ts, ip, action, detail, who, level, country) VALUES (?, ?, ?, ?, ?, ?, ?)').run(new Date().toISOString(), ip, action, detail.slice(0, 300), who, level, countryOf(ip, req.headers['x-country']));
    } catch (e) { console.error('[audit]', e); }
  }

  const like = (q: unknown) => `%${String(q ?? '').trim().slice(0, 100).replace(/[\\%_]/g, '\\$&')}%`;
  const before = (v: unknown) => Number(v) > 0 ? Number(v) : Number.MAX_SAFE_INTEGER;

  function stats(daysAsked: unknown) {
    const days = [1, 7, 30, 90].includes(Number(daysAsked)) ? Number(daysAsked) : 7;
    const now = Date.now();
    const from = dayOf(now - (days - 1) * DAY);
    const total = (a: string, b: string) => db.prepare('SELECT COUNT(*) AS views, COUNT(DISTINCT visitor) AS visitors FROM inclo_visits WHERE bot = 0 AND day BETWEEN ? AND ?').get(a, b) as { views: number; visitors: number };
    const group = (col: string, limit: number, extra = '') => db.prepare(`SELECT ${col} AS name, COUNT(DISTINCT visitor) AS visitors, COUNT(*) AS views FROM inclo_visits WHERE bot = 0 AND day >= ? ${extra} GROUP BY ${col} ORDER BY visitors DESC, views DESC LIMIT ${limit}`).all(from);
    const rows = new Map((db.prepare(`SELECT ${days === 1 ? 'hour' : 'day'} AS at, COUNT(*) AS views, COUNT(DISTINCT visitor) AS visitors FROM inclo_visits WHERE bot = 0 AND day >= ? GROUP BY at`).all(from) as { at: string | number; views: number; visitors: number }[]).map((r) => [String(r.at), r]));
    const slots = days === 1 ? Array.from({ length: 24 }, (_, h) => String(h)) : Array.from({ length: days }, (_, i) => dayOf(now - (days - 1 - i) * DAY));
    const hours = new Map((db.prepare('SELECT hour, COUNT(*) AS views FROM inclo_visits WHERE bot = 0 AND day >= ? GROUP BY hour').all(from) as { hour: number; views: number }[]).map((r) => [r.hour, r.views]));
    const first = (db.prepare('SELECT MIN(day) AS d FROM inclo_visits').get() as { d: string | null }).d;
    const prevFrom = dayOf(now - (2 * days - 1) * DAY);
    return {
      days, from, first, total: total(from, dayOf(now)),
      // Comparing with days before counting began would show growth that never happened.
      previous: first && first <= prevFrom ? total(prevFrom, dayOf(now - days * DAY)) : null,
      live: (db.prepare('SELECT COUNT(DISTINCT visitor) AS n FROM inclo_visits WHERE bot = 0 AND ts > ?').get(now - 5 * 60_000) as { n: number }).n,
      series: slots.map((at) => ({ at, views: rows.get(at)?.views ?? 0, visitors: rows.get(at)?.visitors ?? 0 })),
      hours: Array.from({ length: 24 }, (_, h) => hours.get(h) ?? 0),
      often: db.prepare(`SELECT CASE WHEN n = 1 THEN '1' WHEN n <= 3 THEN '2-3' WHEN n <= 9 THEN '4-9' ELSE '10+' END AS name, COUNT(*) AS visitors, SUM(n) AS views FROM (SELECT COUNT(*) AS n FROM inclo_visits WHERE bot = 0 AND day >= ? GROUP BY visitor) GROUP BY name ORDER BY MIN(n)`).all(from),
      countries: group('country', 10), pages: group('path', 10), sources: group('ref', 8, "AND ref <> ''"), devices: group('device', 3), browsers: group('browser', 6),
      bots: (db.prepare('SELECT COUNT(*) AS n FROM inclo_visits WHERE bot = 1 AND day >= ?').get(from) as { n: number }).n,
    };
  }

  function visits(query: Record<string, unknown>) {
    const where = `(? = '' OR bot = ?) AND (ip LIKE ? ESCAPE '\\' OR path LIKE ? ESCAPE '\\' OR country LIKE ? ESCAPE '\\' OR ref LIKE ? ESCAPE '\\')`;
    const kind = query.kind === 'people' ? 0 : query.kind === 'bots' ? 1 : '';
    const q = like(query.q); const args = [kind === '' ? '' : 'x', kind === '' ? 0 : kind, q, q, q, q];
    return {
      rows: db.prepare(`SELECT id, ts, ip, country, path, ref, lang, device, browser, os, bot FROM inclo_visits WHERE ${where} AND id < ? ORDER BY id DESC LIMIT ${PAGE}`).all(...args, before(query.before)),
      total: (db.prepare(`SELECT COUNT(*) AS n FROM inclo_visits WHERE ${where}`).get(...args) as { n: number }).n, keep: KEEP_VISITS_DAYS,
    };
  }

  const KINDS: Record<string, string> = { login: "action IN ('login.ok', 'login.fail', 'login.locked', 'logout')", danger: "level <> 'info'", change: "level = 'info' AND action NOT IN ('login.ok', 'logout')" };
  function security(query: Record<string, unknown>) {
    const where = `${KINDS[String(query.kind)] ?? '1'} AND (ip LIKE ? ESCAPE '\\' OR who LIKE ? ESCAPE '\\' OR detail LIKE ? ESCAPE '\\' OR country LIKE ? ESCAPE '\\')`;
    const q = like(query.q);
    const week = new Date(Date.now() - 7 * DAY).toISOString();
    const count = (sql: string) => (db.prepare(`SELECT COUNT(*) AS n FROM inclo_audit_log WHERE ts > ? AND ${sql}`).get(week) as { n: number }).n;
    return {
      rows: db.prepare(`SELECT id, ts, ip, country, action, detail, who, level FROM inclo_audit_log WHERE ${where} AND id < ? ORDER BY id DESC LIMIT ${PAGE}`).all(q, q, q, q, before(query.before)),
      total: (db.prepare(`SELECT COUNT(*) AS n FROM inclo_audit_log WHERE ${where}`).get(q, q, q, q) as { n: number }).n, keep: KEEP_SECURITY_DAYS,
      week: { logins: count("action = 'login.ok'"), fails: count("action IN ('login.fail', 'login.locked')"), attacks: count("action LIKE 'attack.%'"), changes: count(KINDS.change) },
    };
  }

  return { visit, audit, stats, visits, security, tooMany };
}
export type Logs = ReturnType<typeof createLogs>;
