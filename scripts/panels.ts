/**
 * The three sheets under the desk, numbered as the page reads: 01 the year in code (GitHub's calendar), 02 AI coding
 * (tokens.ci), 03 open source and writing. Same frame, wells and type as the desk (draw.ts); each one pairs its
 * figures with one drawing, the year's two calendars and the tools' split, so the column doesn't read as one table.
 */
import { DV, SEL, SUB, T, cell, day, end, fit, floored, frame, stars, well, width, type Size, type Theme } from "./draw.ts";
import type { TokenFigures, YearFigures } from "./figures.ts";

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const fmt = (n: number) => n.toLocaleString("en-US");
const r2 = (n: number) => Math.round(n * 100) / 100;

/** Heat cells: a quiet well tone for none, then four steps of the owner's yellow on black, of the ink on paper. */
function css(theme: Theme) {
  const [none, ink, steps] = theme === "dark" ? ["#242422", SEL, [0.22, 0.45, 0.7, 1]] : ["#e2dac7", "#1d1b17", [0.22, 0.44, 0.68, 0.92]];
  return `.h0{fill:${none}}` + steps.map((o, i) => `.h${i + 1}{fill:${ink};fill-opacity:${o}}`).join("") + `.trk{fill:${none}}`;
}

/** A calendar, weeks as columns and Monday on top, one path per level (five elements, not one per day). */
function heat(x: number, y: number, levels: number[], start: string, pitch: number, size: number) {
  const offset = (new Date(`${start}T00:00:00Z`).getUTCDay() + 6) % 7;
  const paths = ["", "", "", "", ""];
  levels.forEach((level, i) => {
    const slot = i + offset;
    paths[level] += `M${r2(x + Math.floor(slot / 7) * pitch)} ${r2(y + (slot % 7) * pitch)}h${size}v${size}h-${size}z`;
  });
  return paths.map((d, level) => (d ? `<path class="h${level}" d="${d}"/>` : "")).join("");
}

/** The first letter of each month under its first week's column, for `days` days from `start`. */
function months(x: number, y: number, start: string, days: number, pitch: number) {
  const t0 = Date.parse(`${start}T00:00:00Z`);
  const offset = (new Date(t0).getUTCDay() + 6) % 7;
  const out: string[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(t0 + i * 86_400_000);
    if (d.getUTCDate() !== 1 && i !== 0) continue;
    const col = Math.floor((i + offset) / 7);
    if (i === 0 && d.getUTCDate() > 7) continue;
    out.push(T("l", r2(x + col * pitch), y, MONTHS[d.getUTCMonth()][0]));
  }
  return out.join("");
}

/** Five figure cells across `w`, or two to a row (the fifth full width) on a phone. */
function figures(cells: [string, string, string][], narrow: boolean) {
  if (narrow) return cells.map((c, i) => (i < 4 ? cell(i % 2 ? 204 : 16, i < 2 ? 40 : 120, 180, ...c) : cell(16, 200, 368, ...c))).join("");
  return cells.map((c, i) => cell(16 + Math.round(i * 164.5), 40, i === 4 ? 156 : 156, ...c)).join("");
}

/** Name, bar and share rows: the languages, or the tools. */
function shares(x: number, y: number, w: number, rows: { name: string; share: number }[], label: number) {
  const bar = { x: x + 12 + label, w: w - 24 - label - 44 };
  return rows.map((row, i) => {
    const base = y + i * 17;
    return T("s", x + 12, base, fit(row.name.toUpperCase(), label - 8, SUB.size, SUB.spacing))
      + `<rect class="trk" x="${bar.x}" y="${base - 7}" width="${bar.w}" height="6"/>`
      + `<rect class="h4" x="${bar.x}" y="${base - 7}" width="${r2(Math.max(1, bar.w * Math.min(1, row.share)))}" height="6"/>`
      + T("s", x + w - 12, base, `${row.share >= 0.1 ? Math.round(row.share * 100) : (row.share * 100).toFixed(1)}%`, end);
  }).join("");
}

// ---------------------------------------------------------------------------
// 01 · The year in code
// ---------------------------------------------------------------------------

export type YearCard = YearFigures & { mergedPrs: number; prRepos: number; ownStars: number; sourceRepos: number };

export function year(theme: Theme, size: Size, d: YearCard) {
  const n = size === "narrow";
  const cells: [string, string, string][] = [
    ["CONTRIBUTIONS", fmt(d.contributions), "PRIVATE INCLUDED"],
    ["ACTIVE DAYS", `${d.activeDays}/${d.daysSoFar}`, `${d.year} SO FAR`],
    ["MERGED PRS", fmt(d.mergedPrs), `IN ${d.prRepos} PUBLIC REPOS`],
    ["OWN REPOS", fmt(d.ownStars), `STARS · ${d.sourceRepos} REPOS`],
    ["LONGEST STREAK", `${d.streak.days} DAYS`, d.streak.days ? `${day(d.streak.start)} TO ${day(d.streak.end)}` : "NONE YET"],
  ];
  const best = `BEST MONTH ${MONTHS[d.bestMonth.month]} · ${fmt(d.bestMonth.count)}`;
  const start = `${d.year}-01-01`;
  const alt = `${d.year} in code: ${fmt(d.contributions)} GitHub contributions, private ones included, on ${d.activeDays} of ${d.daysSoFar} days; longest streak ${d.streak.days} days; ${fmt(d.mergedPrs)} merged pull requests in ${d.prRepos} public repositories; ${fmt(d.ownStars)} stars on my own repositories. Languages: ${d.languages.map(l => `${l.name} ${Math.round(l.percent)}%`).join(", ")}.`;
  const o = { theme, alt, css: css(theme), narrow: n };
  const title = `01 · YEAR IN CODE · ${d.year}`;
  const right = `UPDATED ${day(d.asOf)}`;
  const langs = d.languages.map(l => ({ name: l.name, share: l.percent / 100 }));
  if (n) {
    return frame(400, 528, title, right, figures(cells, true)
      + well(16, 280, 368, 104) + T("l", 28, 300, "DAY BY DAY") + T("l", 372, 300, best, end)
      + heat(28, 312, d.levels, start, 6.4, 4.8) + months(28, 374, start, d.levels.length, 6.4)
      + well(16, 392, 368, 120) + T("l", 28, 412, "LANGUAGES · PUBLIC REPOS") + shares(16, 436, 368, langs, 104), o);
  }
  return frame(846, 260, title, right, figures(cells, false)
    + well(16, 120, 552, 124) + T("l", 28, 140, "DAY BY DAY") + T("l", 556, 140, best, end)
    + heat(30, 152, d.levels, start, 9.8, 7.8) + months(30, 236, start, d.levels.length, 9.8)
    + well(576, 120, 254, 124) + T("l", 588, 140, "LANGUAGES · PUBLIC REPOS") + shares(576, 162, 254, langs, 92), o);
}

// ---------------------------------------------------------------------------
// 02 · AI coding
// ---------------------------------------------------------------------------

export function ai(theme: Theme, size: Size, d: TokenFigures) {
  const n = size === "narrow";
  const cells: [string, string, string][] = [
    ["TOKENS", floored(d.tokens), `SINCE ${MONTHS[Number(d.since.slice(5, 7)) - 1]} ${d.since.slice(0, 4)}`],
    ["BUSIEST DAY", floored(d.busiest.tokens), `${day(d.busiest.date)} ${d.busiest.date.slice(0, 4)}`],
    ["ACTIVE DAYS", `${d.activeDays}/${d.rangeDays}`, "PAST YEAR"],
    ["SESSIONS", fmt(d.sessions), "ALL TIME"],
    ["CACHE READS", `${Math.round(d.cacheShare * 100)}%`, "OF EVERY TOKEN"],
  ];
  const alt = `AI coding, from tokens.ci: ${floored(d.tokens)} tokens since ${d.since}, ${floored(d.busiest.tokens)} on the busiest day, ${d.busiest.date}, on ${d.activeDays} of the past ${d.rangeDays} days, over ${fmt(d.sessions)} sessions. Tools: ${d.tools.map(t => `${t.name} ${Math.round(t.share * 100)}%`).join(", ")}.`;
  const o = { theme, alt, css: css(theme), narrow: n };
  const title = "02 · AI CODING · TOKENS.CI";
  const right = `UPDATED ${day(d.asOf)}`;
  /** The split as one bar of steps, most used first and darkest. */
  const split = (x: number, y: number, w: number) => {
    let at = x;
    return d.tools.map((t, i) => {
      const seg = `<rect class="h${4 - (i % 4)}" x="${r2(at)}" y="${y}" width="${r2(Math.max(1, w * t.share - 2))}" height="10"/>`;
      at += w * t.share;
      return seg;
    }).join("");
  };
  if (n) {
    return frame(400, 528, title, right, figures(cells, true)
      + well(16, 280, 368, 104) + T("l", 28, 300, "PAST YEAR") + T("l", 372, 300, "BY COST, BUSIEST DAY DARKEST", end)
      + heat(28, 312, d.levels, d.rangeStart, 6.2, 4.6) + months(28, 374, d.rangeStart, d.levels.length, 6.2)
      + well(16, 392, 368, 120) + T("l", 28, 412, "TOOLS · SHARE OF TOKENS") + split(28, 424, 344) + shares(16, 456, 368, d.tools, 128), o);
  }
  return frame(846, 260, title, right, figures(cells, false)
    + well(16, 120, 552, 124) + T("l", 28, 140, "PAST YEAR") + T("l", 556, 140, "BY COST, BUSIEST DAY DARKEST", end)
    + heat(30, 152, d.levels, d.rangeStart, 9.6, 7.6) + months(30, 236, d.rangeStart, d.levels.length, 9.6)
    + well(576, 120, 254, 124) + T("l", 588, 140, "TOOLS · SHARE OF TOKENS") + split(588, 152, 230) + shares(576, 184, 254, d.tools, 112), o);
}

// ---------------------------------------------------------------------------
// 03 · Open source and writing
// ---------------------------------------------------------------------------

export type FilesCard = {
  asOf: string;
  projects: { name: string; role: string; stars: number; mine: number; unit: "commits" | "PRs" }[];
  posts: number;
  since: number;
  latest: { title: string; date: string };
};

export function files(theme: Theme, size: Size, d: FilesCard) {
  const n = size === "narrow";
  const mine = (p: FilesCard["projects"][number]) => `${fmt(p.mine)} ${p.unit.toUpperCase()}`;
  const alt = `Open source: ${d.projects.map(p => `${p.name}, ${p.role.toLowerCase()}, ${stars(p.stars)} stars, ${mine(p).toLowerCase()} by me`).join("; ")}. Writing: ${d.posts} posts on pseudoyu.com since ${d.since}, the latest "${d.latest.title}".`;
  const listH = 44 + d.projects.length * 22 - 8;
  const rows = (x: number, y: number, w: number, roles: boolean) => {
    const c = { role: x + 110, stars: x + w - 128, mine: x + w - 12 };
    return well(x, y, w, listH) + T("l", x + 12, y + 20, "PROJECT") + (roles ? T("l", c.role, y + 20, "ROLE") : "")
      + T("l", c.stars, y + 20, "STARS", end) + T("l", c.mine, y + 20, "BY ME", end)
      + d.projects.map((p, i) => {
        const base = y + 44 + i * 22;
        return T("d", x + 12, base, fit(p.name, roles ? 90 : 120, DV.size, DV.spacing))
          + (roles ? T("s", c.role, base, fit(p.role.toUpperCase(), c.stars - 64 - c.role, SUB.size, SUB.spacing)) : "")
          + T("d", c.stars, base, stars(p.stars), end) + T("s", c.mine, base, mine(p), end);
      }).join("");
  };
  const writing = (x: number, y: number, w: number, h: number) => well(x, y, w, h)
    + T("l", x + 12, y + 20, "WRITING")
    + `<text class="v" x="${x + 12}" y="${y + 46}">${d.posts}</text>` + T("s", x + 12 + width(String(d.posts), 20) + 8, y + 46, "POSTS ON PSEUDOYU.COM")
    + T("s", x + 12, y + 62, `SINCE ${d.since}`)
    + T("l", x + 12, y + 92, "LATEST") + T("d", x + 12, y + 112, fit(d.latest.title, w - 24, DV.size, DV.spacing))
    + T("s", x + 12, y + 128, `${day(d.latest.date)} ${d.latest.date.slice(0, 4)}`);
  const title = "03 · OPEN SOURCE AND WRITING";
  const right = `UPDATED ${day(d.asOf)}`;
  if (n) return frame(400, 40 + listH + 8 + 144 + 16, title, right, rows(16, 40, 368, false) + writing(16, 40 + listH + 8, 368, 144), { theme, alt, narrow: true });
  return frame(846, 40 + listH + 16, title, right, rows(16, 40, 532, true) + writing(556, 40, 274, listH), { theme, alt });
}
