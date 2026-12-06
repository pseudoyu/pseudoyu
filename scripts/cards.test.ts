// Run: node --test scripts/cards.test.ts
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { COPY, desk, rowLines, slipLines, type DeskData } from "./desk.ts";
import { esc, fit, floored, lastDays, likedSong, width } from "./draw.ts";
import { dailyEntry, feedItems, listed, quartiles, tokenFigures, yearFigures, type TokensProfile } from "./figures.ts";
import { DIRECTORY, index, postKind, type IndexData } from "./directory.ts";
import { ai, files, year, type FilesCard, type YearCard } from "./panels.ts";

/** The word this profile must never show, built so the repo never holds it (see `listed`). */
const WORD = ["port", "folio"].join("");
const records = { likes: { tracks: [{ title: "Show Me the Way to Somewhere", artist: "Malena Stark, Eli V" }] } };

const item = (title: string, n: number, at = "Fri, 05 Dec 2026 12:00:00 GMT") => `<item><title><![CDATA[${title}]]></title><link>https://www.pseudoyu.com/daily/${n}</link><pubDate>${at}</pubDate></item>`;
const dailyXml = `<rss><channel>${item("新时代许愿式编程 🙈 感觉不限制的话俩 Agent 能聊一晚上", 4691)}${item("🎵 You Belong To The City by Glenn Frey", 4689)}${item("📖 读过《落在我身上的雨》", 4685)}${item("▶️ Why I&#39;m moving to Linux (for real)", 4683)}</channel></rss>`;
const daily = feedItems(dailyXml, 5).map(dailyEntry);

const calendar = Array.from({ length: 365 }, (_, i) => {
  const date = new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10);
  return { date, count: date > "2026-12-06" ? 0 : i % 9 === 0 ? 0 : (i % 7) * 10 };
});
const yearCard: YearCard = {
  ...yearFigures(2026, "2026-12-06", calendar, [{ commits: 70, language: "TypeScript" }, { commits: 30, language: "Go" }, { commits: 5, language: null }]),
  mergedPrs: 771, prRepos: 48, ownStars: 2002, sourceRepos: 44,
};
const profile: TokensProfile = {
  stats: { totalTokens: 29_712_000_000, cacheReadTokens: 27_000_000_000, sessionCount: 4321, activeDays: 301 },
  dateRange: { start: "2025-03-14" },
  chartRange: { start: "2025-12-06", end: "2026-12-06" },
  updatedAt: "2026-12-06T09:00:00Z",
  contributions: [
    { date: "2026-11-29", intensity: 4, totals: { tokens: 1000 }, clients: [{ client: "claude", models: { a: { tokens: 900 } } }, { client: "codex", models: { b: { tokens: 100 } } }] },
    { date: "2026-12-06", intensity: 2, totals: { tokens: 100 }, clients: [{ client: "gemini", models: { c: { tokens: 60 } } }, { client: "amp", models: { d: { tokens: 20 } } }, { client: "kimi", models: { e: { tokens: 20 } } }] },
  ],
};
const tokens = tokenFigures(profile);
const week = lastDays(profile);
const liked = likedSong(records);
const at = (d: Partial<DeskData> = {}): DeskData => ({ asOf: "2026-12-06", week, liked, daily: daily.slice(0, 3), ...d });
/** A card's words: the embedded fonts and the stylesheet left out. */
const words = (svg: string) => svg.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/data:[^")]+/g, "");
const filesCard: FilesCard = {
  asOf: "2026-12-06",
  projects: [
    { name: "RSSHub", role: "Core maintainer", stars: 47_558, mine: 538, unit: "commits" },
    { name: "Multica", role: "Telegram integration maintainer", stars: 59_312, mine: 93, unit: "PRs" },
    { name: "MyGo", role: "Contributor", stars: 7_611, mine: 156, unit: "PRs" },
    { name: "Pinky", role: "Contributor", stars: 3_104, mine: 57, unit: "PRs" },
    { name: "Bowel", role: "Maintainer", stars: 1_302, mine: 54, unit: "PRs" },
    { name: "Folo", role: "Contributor", stars: 39_390, mine: 7, unit: "PRs" },
  ],
  posts: 185,
  since: 2020,
  latest: { title: "29 岁的自白：不必「三十而立」", date: "2026-06-06" },
};

const indexData: IndexData = {
  asOf: "2026-12-06",
  posts: [
    { title: "29 岁的自白：不必「三十而立」", link: "https://www.pseudoyu.com/posts/yearly_review_29", date: "2026-06-06" },
    { title: "周报 #109 - Be a whole person", link: "https://www.pseudoyu.com/posts/weekly_review_109", date: "2026-05-18" },
    { title: "A post whose title runs on far longer than any well on this card could ever hold in one line", link: "https://www.pseudoyu.com/posts/x", date: "2026-05-04" },
  ],
  daily,
};

const every = () =>
  (["dark", "light"] as const).flatMap(theme =>
    (["wide", "narrow"] as const).flatMap(size => [
      desk(theme, size, at()),
      desk(theme, size, at({ week: null, liked: null, daily: [] })),
      year(theme, size, yearCard),
      ai(theme, size, tokens),
      files(theme, size, filesCard),
      index(theme, size, indexData),
    ]),
  );

test("floored never overstates a figure", () => {
  assert.equal(floored(29_712_000_000), "29.7B+");
  assert.equal(floored(999), "999");
  assert.equal(floored(1_000_000_000), "1B+");
});

test("the week is the seven days ending on the chart's last day: 11-30 to 12-06", () => {
  assert.deepEqual(week.map(d => d.date), ["2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06"]);
  assert.deepEqual(week.map(d => d.tokens), [0, 0, 0, 0, 0, 0, 100]);
});

test("the desk keeps the last liked song and nothing else heyanpo says", () => {
  assert.deepEqual(liked, { title: "Show Me the Way to Somewhere", artist: "Malena Stark, Eli V" });
  assert.equal(likedSong(null), null);
  assert.equal(likedSong({ likes: { tracks: [] } }), null);
});

test("the desk's screen shows the week and the last song liked, whole, or says no signal", () => {
  const on = desk("dark", "wide", at());
  assert.match(on, /100 TOKENS/);
  assert.match(on, /BEST DEC 6/);
  assert.match(on, />Show Me the Way to Somewhere</, "a title of this length fits its line uncut");
  assert.match(on, />MALENA STARK, ELI V</);
  assert.match(on, /UPDATED DEC 6/);
  const off = desk("dark", "wide", at({ week: null }));
  assert.match(off, /NO SIGNAL/);
  assert.doesNotMatch(off, /TOKENS<\/text>/);
});

test("no card says a time of day: it would be stale by the time GitHub shows it", () => {
  for (const svg of every()) assert.doesNotMatch(words(svg), /\b\d{1,2}:\d{2}\b|JST|\bNOW\b|HOURLY/);
});

test("the introduction's rows are all on the desk, each line inside its column", () => {
  for (const [max, size] of [[642, "wide"], [344, "narrow"]] as const) {
    const svg = desk("light", size, at());
    for (const [i, row] of rowLines(max).entries()) {
      assert.equal(row.lines.join(" "), COPY.rows[i][1]);
      for (const line of row.lines) {
        assert.ok(width(line, 13, 0.13) <= max, line);
        assert.ok(svg.includes(line.replace(/'/g, "&#39;")), line);
      }
    }
  }
});

test("the Daily's posts are sorted into kinds, and the printer prints the newest", () => {
  assert.deepEqual(daily.map(e => e.kind), ["NOTE", "SONG", "BOOK", "WATCHED"]);
  assert.equal(daily[1].text, "You Belong To The City by Glenn Frey");
  assert.equal(daily[3].text, "Why I'm moving to Linux (for real)");
  assert.equal(daily[0].date, "2026-12-05");
  const svg = desk("light", "wide", at());
  assert.match(svg, /@PSEUDOYULIFE/);
  assert.match(svg, /12-05 · SONG/);
  assert.doesNotMatch(svg, /moving to Linux/, "three posts on the slip");
  assert.doesNotMatch(desk("light", "wide", at({ daily: [] })), /@PSEUDOYULIFE/);
});

test("slip lines break between words and cut the last with an ellipsis", () => {
  const lines = slipLines("虽然在现今 Agent Coding 时代，做开源已经没有过去那么强烈的等待 PR 被合并的期待与成就感", 2);
  assert.equal(lines.length, 2);
  assert.ok(lines[1].endsWith("…"));
  for (const l of lines) assert.ok(width(l, 8, 0.16) <= 84);
  assert.deepEqual(slipLines("short", 2), ["short"]);
});

test("the year counts only days up to today, and shades by quartile", () => {
  assert.equal(yearCard.daysSoFar, 340);
  assert.equal(yearCard.levels.length, 340);
  assert.equal(yearCard.activeDays, calendar.filter(d => d.date <= "2026-12-06" && d.count > 0).length);
  assert.ok(yearCard.streak.days > 0);
  assert.equal(yearCard.languages[0].name, "TypeScript");
  assert.deepEqual(quartiles([0, 1, 2, 3, 4, 100]), [0, 1, 1, 2, 3, 4]);
  assert.deepEqual(quartiles([0, 0]), [0, 0]);
});

test("tools are named as tokens.ci names them, the rest grouped once there are more than four", () => {
  assert.deepEqual(tokens.tools.map(t => t.name), ["Claude Code", "Codex CLI", "Gemini CLI", "2 more"]);
  assert.equal(Math.round(tokens.tools.reduce((s, t) => s + t.share, 0) * 1000), 1000);
  assert.equal(tokens.levels.length, 366);
  assert.match(ai("dark", "wide", tokens), /29\.7B\+/);
  assert.match(ai("dark", "wide", tokens), /SINCE MAR 2025/);
  assert.deepEqual(tokens.busiest, { date: "2026-11-29", tokens: 1000 });
  assert.match(ai("dark", "wide", tokens), /BUSIEST DAY/);
});

test("the files card lists every project with what I did there", () => {
  const svg = files("dark", "wide", filesCard);
  for (const p of ["RSSHub", "Bowel", "Folo", "538 COMMITS", "47.6K", "185", "SINCE 2020"]) assert.ok(svg.includes(p), p);
});

test("every card is one sized SVG with escaped text and no holes", () => {
  for (const svg of every()) {
    assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="\d+" height="\d+" viewBox="0 0 \d+ \d+"/);
    assert.doesNotMatch(svg, /undefined|NaN|null|\[object|Infinity/);
    assert.equal(svg.match(/<svg/g)?.length, 1);
  }
  const tricky = desk("dark", "wide", at({ liked: { title: "<Rock & Roll>", artist: "\"AC/DC\"" } }));
  assert.match(tricky, /&lt;Rock &amp; Roll&gt;/);
});

test("the motion stops for readers who ask for less", () => {
  const svg = desk("dark", "wide", at());
  assert.match(svg, /@media \(prefers-reduced-motion:reduce\)\{\.cur,\.roll,\.led\{animation:none\}/);
});

test("nothing names a job, a place closer than Tokyo, a remote-only city or the resume site", () => {
  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  for (const text of [...every(), readme]) {
    const plain = words(text);
    assert.doesNotMatch(plain, /lyra|\bCTO\b|asakusa|\bSFO\b|\bSIN\b|San Francisco|Singapore/i);
    assert.equal(plain.toLowerCase().includes(WORD), false);
  }
  assert.match(desk("dark", "wide", at()), /Founder of Web3Insight/);
});

test("posts that name or link the resume site are left off the lists", () => {
  assert.equal(listed({ title: `New ${WORD} is live`, link: "https://www.pseudoyu.com/daily/1" }), false);
  assert.equal(listed({ title: "hi", link: `https://${WORD}.pseudoyu.com` }), false);
  assert.equal(listed({ title: "29 岁的自白", link: "https://www.pseudoyu.com/posts/yearly_review_29" }), true);
});

test("a post's kind comes from its address", () => {
  assert.deepEqual(indexData.posts.map(p => postKind(p.link)), ["YEARLY", "WEEKLY", "POST"]);
});

test("the index lists the posts, the Daily and every entry of the directory, each line inside its well", () => {
  for (const [size, dirRoom] of [["wide", 274 - 24], ["narrow", 368 - 24]] as const) {
    const svg = index("dark", size, indexData);
    assert.match(svg, /周报 #109 - Be a whole person</);
    assert.match(svg, /…<\/text>/, "the long title is cut");
    for (const e of daily) assert.ok(svg.includes(`>${e.date.slice(5)}<`) && svg.includes(esc(e.text.slice(0, 6))), e.text);
    const lines = [...svg.matchAll(/<text class="d" x="(\d+(?:\.\d+)?)"[^>]*>([^<]*)<\/text>/g)].map(m => m[2]);
    for (const [, items] of DIRECTORY) {
      for (const it of items) assert.ok(lines.some(l => l.split(" · ").includes(it)), it);
    }
    for (const l of lines.filter(l => DIRECTORY.some(([, items]) => l.split(" · ").every(x => items.includes(x))))) {
      assert.ok(width(l, 13, 0.26) <= dirRoom, l);
    }
  }
});

test("the README keeps one line of links under the cards and no lists", () => {
  const md = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  assert.doesNotMatch(md, /<!-- \w+:start -->|^#### /m);
  const links = md.split("\n").filter(l => /\]\(https?:|\]\(mailto:/.test(l) && !l.startsWith("<a "));
  assert.equal(links.length, 1);
  assert.match(md, /cards\/index-light\.svg/);
  const cards = md.split("\n").filter(l => l.includes("<picture>"));
  assert.equal(cards.length, 5);
  // GitHub hides a link whose href ends in #gh-light-mode-only or #gh-dark-mode-only, in its manual modes and in auto.
  // A colour query in a source would hand the picture to themed-picture, which in a manual mode drops the width from it.
  // The href is a fragment on this page, so a click opens nothing, not the raw image.
  const half = (theme: string) => `<a href="#gh-${theme}-mode-only"><picture><source media="\\(max-width: 600px\\)" srcset="[^"]+/cards/(\\w+)-${theme}-narrow\\.svg"><img alt="[^"]+" src="[^"]+/cards/\\1-${theme}\\.svg"></picture></a>`;
  for (const l of cards) {
    const m = l.match(new RegExp(`^${half("light")}${half("dark").replace("\\1", "\\2")}$`));
    assert.ok(m && m[1] === m[2], l.slice(0, 120));
  }
  assert.doesNotMatch(md, /prefers-color-scheme/);
});

test("fit cuts text to a width, counting CJK glyphs as wide", () => {
  const cut = fit("A very long song title that goes on", 120, 10);
  assert.ok(cut.endsWith("…") && width(cut, 10) <= 120);
  assert.ok(width("三十而立", 10) > width("abcd", 10));
});

test("the yellow is only in the title strip and on the cursor", () => {
  for (const svg of every()) {
    const rest = svg.replace(/\.tt\{[^}]*\}/, "").replace(/<rect class="cur"[^>]*\/>/g, "");
    assert.doesNotMatch(rest, /#f2e02a/i);
  }
});

test("labels are measured at Plex Sans's own advances, figures at its even 0.6em", () => {
  assert.equal(width("2026", 10, 0, "sans"), 24);
  assert.ok(width("iiii", 12, 0, "sans") < width("iiii", 12) && width("WWWW", 12, 0, "sans") > width("WWWW", 12));
  assert.equal(fit("LANGUAGES · PUBLIC REPOS", 230, 12, 0.72, "sans"), "LANGUAGES · PUBLIC REPOS");
});
