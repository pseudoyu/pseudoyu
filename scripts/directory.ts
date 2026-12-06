/**
 * 04 · Index: the newest posts, the newest Daily posts and where else to find me, drawn as the site's sunken lists
 * instead of loose Markdown (Yu, 2026-12-06: the lists and link rows go into the picture, at most one line of links
 * under it). An image is one link, so the README keeps a single line of real links under this card; the rows here
 * name the same places.
 */
import { DV, SEL, SUB, T, day, fit, frame, well, width, type Size, type Theme } from "./draw.ts";
import type { DailyEntry } from "./figures.ts";

export type IndexPost = { title: string; link: string; date: string };
export type IndexData = { asOf: string; posts: IndexPost[]; daily: DailyEntry[] };

/** pseudoyu.com's own entries (its home page's links), grouped as the README used to list them. */
export const DIRECTORY: [string, string[]][] = [
  ["READ", ["Blog", "Daily", "Podcasts", "Talks", "Projects", "Media", "Photos"]],
  ["RSS", ["/feed.xml", "/daily/feed.xml"]],
  ["FOLLOW", ["Telegram", "X", "Bluesky", "Mastodon", "Threads", "Instagram", "YouTube", "Bilibili"]],
  ["SUPPORT", ["GitHub Sponsors", "爱发电", "Email"]],
];

/** A post's kind from its address: the weekly and yearly reviews, else a post. */
export const postKind = (link: string) => (/weekly_review/.test(link) ? "WEEKLY" : /yearly_review/.test(link) ? "YEARLY" : "POST");

const ROW = 24;
const css = `.cur{animation:blink 1.06s steps(1,end) infinite}`
  + `@keyframes blink{50%{opacity:0}}@media (prefers-reduced-motion:reduce){.cur{animation:none}}`;

/** A sunken list: its label, then a row a line: date, kind, title. */
function list(x: number, y: number, w: number, label: string, rows: { date: string; kind: string; title: string }[], minH = 0) {
  const titleX = x + 120;
  const h = Math.max(minH, 34 + rows.length * ROW);
  return {
    h,
    svg: well(x, y, w, h) + T("l", x + 12, y + 21, label)
      + rows.map((r, i) => {
        const base = y + 46 + i * ROW;
        return (i ? `<path class="hr" d="M${x + 12} ${base - 16.5}H${x + w - 12}"/>` : "")
          + T("s dim", x + 12, base, r.date.slice(5)) + T("s dim", x + 56, base, r.kind)
          + T("d", titleX, base, fit(r.title, x + w - 12 - titleX, DV.size, DV.spacing));
      }).join(""),
  };
}

/** The directory: each group's label over its entries, wrapped to the well, and a prompt with the cursor at the foot. */
function directory(x: number, y: number, w: number, minH: number) {
  let at = y + 21;
  let svg = "";
  for (const [i, [label, items]] of DIRECTORY.entries()) {
    if (i) svg += `<path class="hr" d="M${x + 12} ${at - 14.5}H${x + w - 12}"/>`;
    svg += T("l", x + 12, at, label);
    const lines = items.reduce<string[]>((out, item) => {
      const last = out.at(-1);
      if (last !== undefined && width(`${last} · ${item}`, DV.size, DV.spacing) <= w - 24) out[out.length - 1] = `${last} · ${item}`;
      else out.push(item);
      return out;
    }, []);
    lines.forEach((line, j) => (svg += T("d", x + 12, at + 20 + j * 18, line)));
    at += 20 + (lines.length - 1) * 18 + 32;
  }
  const h = Math.max(minH, at - y + 4);
  const promptY = y + h - 14;
  const prompt = T("s dim", x + 12, promptY, "pseudoyu.com")
    + `<rect class="cur" x="${Math.round(x + 12 + width("pseudoyu.com", SUB.size, SUB.spacing) + 4)}" y="${promptY - 8}" width="5" height="9" fill="${SEL}"/>`;
  return { h, svg: well(x, y, w, h) + svg + prompt };
}

export function index(theme: Theme, size: Size, d: IndexData) {
  const n = size === "narrow";
  const posts = d.posts.map(p => ({ date: p.date, kind: postKind(p.link), title: p.title }));
  const daily = d.daily.map(e => ({ date: e.date, kind: e.kind, title: e.text }));
  const alt = `Index. Writing: ${d.posts.map(p => `${p.title} (${p.date})`).join("; ")}. Daily: ${d.daily.map(e => `${e.text} (${e.date})`).join("; ")}. `
    + `${DIRECTORY.map(([label, items]) => `${label[0]}${label.slice(1).toLowerCase()}: ${items.join(", ")}`).join(". ")}. The links are under this picture.`;
  const o = { theme, alt, meta: "04", css };
  const right = `UPDATED ${day(d.asOf)}`;
  if (n) {
    const w = list(16, 40, 368, "WRITING", posts);
    const dl = list(16, 40 + w.h + 8, 368, "DAILY · @PSEUDOYULIFE", daily);
    const top = 40 + w.h + 8 + dl.h + 8;
    const dir = directory(16, top, 368, 0);
    return frame(400, top + dir.h + 16, "Index", right, w.svg + dl.svg + dir.svg, o);
  }
  // Wide: the two lists on the left, the directory on the right, as card 03 splits; the lower list grows to meet it.
  const w = list(16, 40, 532, "WRITING", posts);
  const natural = list(16, 0, 532, "", daily).h;
  const dir = directory(556, 40, 274, w.h + 8 + natural);
  const dl = list(16, 40 + w.h + 8, 532, "DAILY · @PSEUDOYULIFE", daily, dir.h - w.h - 8);
  return frame(846, 40 + dir.h + 16, "Index", right, w.svg + dl.svg + dir.svg, o);
}
