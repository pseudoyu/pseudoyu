/**
 * The three sheets under the desk, numbered as the page reads: 01 the year in code (GitHub's calendar), 02 AI coding
 * (tokens.ci), 03 open source and writing. Same frame, wells and type as the desk (draw.ts); each one pairs its
 * figures with one drawing, the year's two calendars and the tools' split, so the column doesn't read as one table.
 */
import { DV, LBL, SUB, T, TOKENS, cell, day, end, fit, floored, frame, raised, stars, well, width, VAL, type Size, type Theme } from "./draw.ts";
import type { TokenFigures, YearFigures } from "./figures.ts";

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const fmt = (n: number) => n.toLocaleString("en-US");
const r2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Ink tones on the sheet, as YearRecord.vue draws its calendar (--t1 to --t4: the ink at 20, 40, 64 and 90%; a day with
 * none an outline at 14%), the same in both looks: the yellow stays in the title strip. `.rd` is its readout (.read):
 * mono 11px, the name muted and the reading in the ink.
 */
function css(theme: Theme) {
  const ink = TOKENS[theme].text;
  return `.h0{fill:none;stroke:${ink};stroke-opacity:.14}` + [0.2, 0.4, 0.64, 0.9].map((o, i) => `.h${i + 1}{fill:${ink};fill-opacity:${o}}`).join("")
    + `.trk{fill:${ink};fill-opacity:.1}`
    + `.rd{fill:${TOKENS[theme].muted};font-size:11px;font-weight:500;letter-spacing:.06em}.rd .b{fill:${ink}}`;
}

/** A calendar, weeks as columns and Monday on top, one path per level (five elements, not one per day). */
function heat(x: number, y: number, levels: number[], start: string, pitch: number, size: number) {
  const offset = (new Date(`${start}T00:00:00Z`).getUTCDay() + 6) % 7;
  const paths = ["", "", "", "", ""];
  levels.forEach((level, i) => {
    const slot = i + offset;
    const [cx, cy] = [r2(x + Math.floor(slot / 7) * pitch), r2(y + (slot % 7) * pitch)];
    // a day with none is an outline drawn inside its square
    paths[level] += level ? `M${cx} ${cy}h${size}v${size}h-${size}z` : `M${r2(cx + 0.5)} ${r2(cy + 0.5)}h${r2(size - 1)}v${r2(size - 1)}h-${r2(size - 1)}z`;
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
    out.push(T("ax", r2(x + col * pitch), y, MONTHS[d.getUTCMonth()][0]));
  }
  return out.join("");
}

/** A readout at the right of a well's head: its name muted, the reading in the ink. */
const readout = (x: number, y: number, name: string, value: string) => `<text class="rd" x="${x}" y="${y}" ${end}>${name} <tspan class="b">${value}</tspan></text>`;

/** Five figure wells across the sheet, 8px apart, or two to a row (the fifth full width) on a phone. */
const WIDE_CELLS = [[16, 156], [180, 157], [345, 156], [509, 157], [674, 156]];
function figures(cells: [string, string, string][], narrow: boolean) {
  if (narrow) return cells.map((c, i) => (i < 4 ? cell(i % 2 ? 204 : 16, 40 + Math.floor(i / 2) * 84, 180, ...c) : cell(16, 208, 368, ...c))).join("");
  return cells.map((c, i) => cell(WIDE_CELLS[i][0], 40, WIDE_CELLS[i][1], ...c)).join("");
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

/** A well's name, at the top left, 21px down. */
const head = (x: number, y: number, s: string, room: number) => T("l", x + 12, y + 21, fit(s, room, LBL.size, LBL.spacing, "sans"));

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
  const best = `${MONTHS[d.bestMonth.month]} · ${fmt(d.bestMonth.count)}`;
  const start = `${d.year}-01-01`;
  const alt = `${d.year} in code: ${fmt(d.contributions)} GitHub contributions, private ones included, on ${d.activeDays} of ${d.daysSoFar} days; longest streak ${d.streak.days} days; ${fmt(d.mergedPrs)} merged pull requests in ${d.prRepos} public repositories; ${fmt(d.ownStars)} stars on my own repositories. Languages: ${d.languages.map(l => `${l.name} ${Math.round(l.percent)}%`).join(", ")}.`;
  const o = { theme, alt, css: css(theme), meta: `01 · ${d.year}` };
  const title = "Year in code";
  const right = `UPDATED ${day(d.asOf)}`;
  const langs = d.languages.map(l => ({ name: l.name, share: l.percent / 100 }));
  if (n) {
    return frame(400, 540, title, right, figures(cells, true)
      + calendar(16, 292, 368, "DAY BY DAY", readout(372, 313, "BEST MONTH", best), d.levels, start, 6.4)
      + well(16, 400, 368, 124) + head(16, 400, "LANGUAGES · PUBLIC REPOS", 344) + shares(16, 444, 368, langs, 104), o);
  }
  return frame(846, 264, title, right, figures(cells, false)
    + calendar(16, 124, 552, "DAY BY DAY", readout(556, 145, "BEST MONTH", best), d.levels, start, 9.8)
    + well(576, 124, 254, 124) + head(576, 124, "LANGUAGES · PUBLIC REPOS", 230) + shares(576, 168, 254, langs, 92), o);
}

/** A calendar's well: its name and readout over the days, months under them, 12px clear of the well's foot. */
function calendar(x: number, y: number, w: number, name: string, read: string, levels: number[], start: string, pitch: number) {
  const top = y + 32;
  const axis = Math.round(top + 7 * pitch + 11);
  return well(x, y, w, axis + 12 - y) + head(x, y, name, w / 2) + read
    + heat(x + 12, top, levels, start, pitch, r2(pitch - 2)) + months(x + 12, axis, start, levels.length, pitch);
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
  const o = { theme, alt, css: css(theme), meta: "02 · TOKENS.CI" };
  const title = "AI coding";
  const right = `UPDATED ${day(d.asOf)}`;
  /** The split as one bar of steps, most used first and strongest. */
  const split = (x: number, y: number, w: number) => {
    let at = x;
    return d.tools.map((t, i) => {
      const seg = `<rect class="h${4 - (i % 4)}" x="${r2(at)}" y="${y}" width="${r2(Math.max(1, w * t.share - 2))}" height="8"/>`;
      at += w * t.share;
      return seg;
    }).join("");
  };
  if (n) {
    return frame(400, 540, title, right, figures(cells, true)
      + calendar(16, 292, 368, "PAST YEAR", readout(372, 313, "SHADED BY", "COST"), d.levels, d.rangeStart, 6.2)
      + well(16, 400, 368, 124) + head(16, 400, "TOOLS · SHARE OF TOKENS", 344) + split(28, 432, 344) + shares(16, 461, 368, d.tools, 128), o);
  }
  return frame(846, 264, title, right, figures(cells, false)
    + calendar(16, 124, 552, "PAST YEAR", readout(556, 145, "SHADED BY", "COST"), d.levels, d.rangeStart, 9.6)
    + well(576, 124, 254, 124) + head(576, 124, "TOOLS · SHARE OF TOKENS", 230) + split(588, 156, 230) + shares(576, 185, 254, d.tools, 116), o);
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
  /** poi.css .tbl: a sunken list, its head a raised strip (.tr.head, Plex Sans 600 12px over an edge-k line), 28px rows. */
  const listH = 30 + d.projects.length * 28;
  const rows = (x: number, y: number, w: number, roles: boolean) => {
    const c = { role: x + 116, stars: x + w - 128, mine: x + w - 12 };
    return well(x, y, w, listH) + raised(x + 2, y + 2, w - 4, 24) + `<path class="wk" d="M${x + 2} ${y + 26.5}H${x + w - 2}"/>`
      + T("th", x + 12, y + 18, "Project") + (roles ? T("th", c.role, y + 18, "Role") : "")
      + T("th", c.stars, y + 18, "Stars", end) + T("th", c.mine, y + 18, "By me", end)
      + d.projects.map((p, i) => {
        const base = y + 46 + i * 28;
        return T("d", x + 12, base, fit(p.name, roles ? 96 : 120, DV.size, DV.spacing))
          + (roles ? T("s", c.role, base, fit(p.role.toUpperCase(), c.stars - 64 - c.role, SUB.size, SUB.spacing)) : "")
          + T("d", c.stars, base, stars(p.stars), end) + T("s", c.mine, base, mine(p), end);
      }).join("");
  };
  /** The count over its line, then a groove, then the newest post at the well's foot. */
  const writing = (x: number, y: number, w: number, h: number) => well(x, y, w, h)
    + head(x, y, "WRITING", w - 24)
    + T("v", x + 12, y + 48, String(d.posts)) + T("s", Math.round(x + 12 + width(String(d.posts), VAL.size, VAL.spacing, "sans") + 8), y + 48, "POSTS ON PSEUDOYU.COM")
    + T("s", x + 12, y + 64, `SINCE ${d.since}`)
    + `<path class="hr" d="M${x + 12} ${y + h - 72.5}H${x + w - 12}"/>`
    + T("l", x + 12, y + h - 50, "LATEST") + T("d", x + 12, y + h - 30, fit(d.latest.title, w - 24, DV.size, DV.spacing))
    + T("s", x + 12, y + h - 14, `${day(d.latest.date)} ${d.latest.date.slice(0, 4)}`);
  const title = "Open source and writing";
  const right = `UPDATED ${day(d.asOf)}`;
  const o = { theme, alt, meta: "03" };
  if (n) return frame(400, 40 + listH + 8 + 160 + 16, title, right, rows(16, 40, 368, false) + writing(16, 40 + listH + 8, 368, 160), o);
  return frame(846, 40 + listH + 16, title, right, rows(16, 40, 532, true) + writing(556, 40, 274, listH), o);
}
