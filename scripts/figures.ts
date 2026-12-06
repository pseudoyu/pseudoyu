/**
 * The maths and parsing behind the cards and the README's lists, kept apart from fetching so cards.test.ts can run
 * it with `node --test`. read.ts feeds it; nothing here touches the network.
 */

export type Day = { date: string; count: number };

/** Tokyo's date (YYYY-MM-DD) for a moment, now by default. */
export const tokyoDate = (at = Date.now()) => new Date(at).toLocaleDateString("sv-SE", { timeZone: "Asia/Tokyo" });

/**
 * Heat levels 0 to 4 for a run of daily counts: 0 for none, then the quartiles of the days that had any, as GitHub
 * shades its own calendar. Relative to this run only, so the busiest days are 4 in a quiet year too.
 */
export function quartiles(counts: number[]) {
  const nonzero = counts.filter(n => n > 0).sort((a, b) => a - b);
  if (!nonzero.length) return counts.map(() => 0);
  const q = (p: number) => nonzero[Math.floor((nonzero.length - 1) * p)];
  const [a, b, c] = [q(0.25), q(0.5), q(0.75)];
  return counts.map(n => (n <= 0 ? 0 : n <= a ? 1 : n <= b ? 2 : n <= c ? 3 : 4));
}

/** The year card's figures from the contribution calendar (every day of the year) up to `asOf`. */
export function yearFigures(year: number, asOf: string, calendar: Day[], repos: { commits: number; language: string | null }[]) {
  const days = calendar.filter(d => d.date.startsWith(`${year}-`) && d.date <= asOf);
  const monthly = Array<number>(12).fill(0);
  const streak = { days: 0, start: "", end: "" };
  let run = 0;
  for (const [i, d] of days.entries()) {
    monthly[Number(d.date.slice(5, 7)) - 1] += d.count;
    run = d.count > 0 ? run + 1 : 0;
    if (run > streak.days) Object.assign(streak, { days: run, start: days[i - run + 1].date, end: d.date });
  }
  const best = monthly.reduce((b, v, i) => (v > monthly[b] ? i : b), 0);
  const byLanguage = new Map<string, number>();
  for (const r of repos) if (r.language) byLanguage.set(r.language, (byLanguage.get(r.language) ?? 0) + r.commits);
  const total = [...byLanguage.values()].reduce((s, n) => s + n, 0);
  return {
    year,
    asOf,
    contributions: days.reduce((s, d) => s + d.count, 0),
    activeDays: days.filter(d => d.count > 0).length,
    daysSoFar: Math.round((Date.parse(asOf) - Date.parse(`${year}-01-01`)) / 86_400_000) + 1,
    streak,
    bestMonth: { month: best, count: monthly[best] },
    levels: quartiles(days.map(d => d.count)),
    languages: [...byLanguage].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, n]) => ({ name, percent: total ? (n / total) * 100 : 0 })),
  };
}
export type YearFigures = ReturnType<typeof yearFigures>;

export type TokensProfile = {
  stats: { totalTokens: number; cacheReadTokens: number; sessionCount: number; activeDays: number };
  dateRange: { start: string };
  chartRange: { start: string; end: string };
  updatedAt: string;
  contributions: { date: string; intensity: number; totals: { tokens: number }; clients: { client: string; models: Record<string, { tokens: number }> }[] }[];
};

/** tokens.ci's own names for its clients (SOURCE_DISPLAY_NAMES in its web/src/lib/constants.ts). */
const TOOL_NAMES: Record<string, string> = {
  claude: "Claude Code", codex: "Codex CLI", "antigravity-cli": "Antigravity CLI", antigravity: "Antigravity", gemini: "Gemini CLI",
  kimi: "Kimi", grok: "Grok Build", amp: "Amp", droid: "Droid", opencode: "OpenCode", cursor: "Cursor", copilot: "Copilot",
};

const utc = (date: string) => Date.parse(`${date}T00:00:00Z`);

/**
 * The AI coding card from tokens.ci's public profile: all-time tokens, cache reads and sessions (stats.*), the busiest
 * day in the chart, active days in the chart's year, each tool's share of every token, and
 * tokens.ci's own intensity (a day's cost against the busiest day, in quarters) for each day of the chart.
 */
export function tokenFigures(p: TokensProfile) {
  if (!(p.stats.totalTokens > 0) || !p.contributions.length) throw new Error("tokens.ci: no tokens");
  const last = utc(p.chartRange.end);
  const busiest = p.contributions.reduce((b, d) => (d.totals.tokens > b.tokens ? { date: d.date, tokens: d.totals.tokens } : b), { date: p.chartRange.end, tokens: 0 });
  const byTool = new Map<string, number>();
  for (const d of p.contributions)
    for (const c of d.clients) byTool.set(c.client, (byTool.get(c.client) ?? 0) + Object.values(c.models).reduce((s, m) => s + m.tokens, 0));
  const total = [...byTool.values()].reduce((s, n) => s + n, 0);
  const sorted = [...byTool].filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
  const named = sorted.length <= 4 ? sorted : sorted.slice(0, 3);
  const rest = sorted.slice(named.length);
  const level = new Map(p.contributions.map(d => [d.date, d.intensity]));
  const days = Math.round((last - utc(p.chartRange.start)) / 86_400_000) + 1;
  return {
    asOf: tokyoDate(Date.parse(p.updatedAt)),
    since: p.dateRange.start,
    tokens: p.stats.totalTokens,
    busiest,
    cacheShare: p.stats.cacheReadTokens / p.stats.totalTokens,
    sessions: p.stats.sessionCount,
    activeDays: p.stats.activeDays,
    rangeStart: p.chartRange.start,
    rangeDays: days,
    tools: [
      ...named.map(([k, n]) => ({ name: TOOL_NAMES[k] ?? k, share: n / total })),
      ...(rest.length ? [{ name: `${rest.length} more`, share: rest.reduce((s, [, n]) => s + n, 0) / total }] : []),
    ],
    levels: Array.from({ length: days }, (_, i) => Math.max(0, Math.min(4, level.get(new Date(utc(p.chartRange.start) + i * 86_400_000).toISOString().slice(0, 10)) ?? 0))),
  };
}
export type TokenFigures = ReturnType<typeof tokenFigures>;

export type FeedItem = { title: string; link: string; at: number };

const unescape = (s: string) =>
  s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;|&#39;/g, "'").replace(/&amp;/g, "&");

/** The first `n` items of an RSS feed, newest first as the feed lists them. */
export function feedItems(xml: string, n: number): FeedItem[] {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, n).flatMap(([, item]) => {
    const field = (tag: string) => item.match(new RegExp(`<${tag}>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${tag}>`))?.[1]?.trim();
    const title = unescape(field("title") ?? "").replace(/\s+/g, " ").trim();
    const link = unescape(field("link") ?? "");
    const at = Date.parse(field("pubDate") ?? "");
    return title && /^https:\/\//.test(link) && Number.isFinite(at) ? [{ title, link, at }] : [];
  });
}

/** What kind of Daily post an item is: the channel's synced posts start with an emoji; a post I wrote is a NOTE. */
const KINDS: [RegExp, string][] = [
  [/^🎵\s*/u, "SONG"], [/^(?:▶️|▶)\s*/u, "WATCHED"], [/^(?:📺|🎬)\s*/u, "WATCHED"], [/^🔖\s*/u, "SAVED"],
  [/^📖\s*/u, "BOOK"], [/^(?:🌟|⭐️?)\s*/u, "STARRED"], [/^🐦\s*/u, "POSTED"], [/^🎮\s*/u, "GAME"],
];

export type DailyEntry = { kind: string; text: string; title: string; link: string; date: string };

export function dailyEntry(item: FeedItem): DailyEntry {
  const hit = KINDS.find(([re]) => re.test(item.title));
  return {
    kind: hit ? hit[1] : "NOTE",
    text: hit ? item.title.replace(hit[0], "").trim() : item.title,
    title: item.title,
    link: item.link,
    date: tokyoDate(item.at),
  };
}

/** Markdown link text: square brackets escaped, cut to `max` characters. */
export function linkText(s: string, max = 64) {
  const chars = [...s];
  const cut = chars.length > max ? `${chars.slice(0, max - 1).join("").trimEnd()}…` : s;
  return cut.replace(/([[\]\\])/g, "\\$1");
}

/**
 * Whether a post may be shown: nothing on this profile names or links Yu's resume site (Yu, 2026-12-06). The pattern
 * is spelled with a character class so this repo's own history never holds the word (`git log -S` on it stays empty).
 */
export const listed = (item: { title: string; link: string }) => !/p[o]rtfolio/i.test(`${item.title} ${item.link}`);

/** A Markdown list of posts: linked title, then the date. */
export const renderList = (items: { title: string; link: string; date: string }[]) =>
  items.map(i => `- [${linkText(i.title)}](${i.link}) · ${i.date}`).join("\n");

/** `md` with the lines between `<!-- name:start -->` and `<!-- name:end -->` replaced by `body`. */
export function replaceBlock(md: string, name: string, body: string) {
  const re = new RegExp(`(<!-- ${name}:start -->\\n)[\\s\\S]*?(\\n?<!-- ${name}:end -->)`);
  if (!re.test(md)) throw new Error(`README has no ${name} block`);
  return md.replace(re, (_, a: string, b: string) => `${a}${body}\n${b.replace(/^\n/, "")}`);
}
