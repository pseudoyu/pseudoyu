/**
 * The parts every card is drawn with (desk.ts draws the two cards), and what NOW keeps from heyanpo. Pure, so
 * cards.test.ts runs it with `node --test`; read.ts fetches what the cards show.
 *
 * One frame for every card: a black title strip, wells with a 1px bevel, square corners, yellow only in the title
 * strip and on the cursor. Colours are the POI Machine tokens, baked in because an SVG shown as an image reads no
 * stylesheet: GitHub light shows the warm paper, GitHub dark the black. Type is IBM Plex (SIL OFL), cut down to ASCII
 * and embedded (assets.ts), since an image can't load a font; anything outside ASCII (a song or post title in Chinese)
 * falls back to the reader's system font. Widths are worked out at Plex Mono's 0.6em a glyph, 1em for wide glyphs,
 * and long text is cut to fit.
 *
 * What a card may say: counts and kinds, never what an agent works on; Tokyo and no closer.
 * A figure that could not be read is left out or marked missing, never filled in.
 */
import { MONO_400, MONO_500, MONO_600, SANS_600 } from "./assets.ts";

export type Theme = "dark" | "light";
export type Size = "wide" | "narrow";

export const TOKENS = {
  dark: {
    bg: "#0b0b0b", edgeK: "#6e6e6b", edgeHi: "#3c3c3a", edgeLo: "#000000", title: "#050505", titleDim: "#8b8b88", lost: "#e2e2df",
    surface: "#111110", wellEdge: "#3c3c3a", wellK: "none", text: "#e2e2df", text2: "#c9c9c6", muted: "#8b8b88", markKey: "none", titleLine: "#3c3c3a",
  },
  light: {
    bg: "#d4ccb8", edgeK: "#3b362d", edgeHi: "#f6f1e4", edgeLo: "#8c8471", title: "#0e0e0d", titleDim: "#b5b5b1", lost: "#e2e2df",
    surface: "#f7f3e8", wellEdge: "#8c8471", wellK: "#3b362d", text: "#1d1b17", text2: "#3f3a31", muted: "#5a5447", markKey: "#0e0e0d", titleLine: "none",
  },
} as const;
export const SEL = "#f2e02a";
const ON_SEL = "#0a0a0a";
export const MONO = `"Plex Mono", "IBM Plex Mono", ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace`;
export const SANS = `"Plex Sans", "IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", Arial, sans-serif`;

// Text styles: size in px and letter spacing in px, as the design sets them.
export const LBL = { size: 11, spacing: 0.88 };
export const SUB = { size: 11, spacing: 0.44 };
export const DV = { size: 13, spacing: 0.26 };
export const VAL = { size: 20, spacing: 0 };

const face = (family: string, weight: number, src: string) => `@font-face{font-family:"${family}";font-weight:${weight};src:url(${src}) format("woff2")}`;
const FONTS = face("Plex Mono", 400, MONO_400) + face("Plex Mono", 500, MONO_500) + face("Plex Mono", 600, MONO_600);

function style(theme: Theme, sans: boolean, css = "") {
  const t = TOKENS[theme];
  return `<style>${FONTS}${sans ? face("Plex Sans", 600, SANS_600) : ""}text{font-family:${MONO};font-variant-numeric:tabular-nums}`
    + `.f{fill:${t.bg};stroke:${t.edgeK}}.hi{fill:none;stroke:${t.edgeHi}}.lo{fill:none;stroke:${t.edgeLo}}`
    + `.ts{fill:${t.title}}.tl{fill:none;stroke:${t.titleLine}}.tt{fill:${SEL};font-size:11px;font-weight:500;letter-spacing:.08em}`
    + `.td{fill:${t.titleDim};font-size:11px;font-weight:500;letter-spacing:.06em}.td.lost{fill:${t.lost}}`
    + `.w{fill:${t.surface};stroke:${t.wellEdge}}.wk{fill:none;stroke:${t.wellK}}`
    + `.l{fill:${t.muted};font-size:${LBL.size}px;font-weight:500;letter-spacing:.08em}`
    + `.v{fill:${t.text};font-size:${VAL.size}px;font-weight:600}.v.dim,.dim{fill:${t.muted}}`
    + `.s{fill:${t.text2};font-size:${SUB.size}px;letter-spacing:.04em}`
    + `.d{fill:${t.text};font-size:${DV.size}px;font-weight:500;letter-spacing:.02em}`
    + `.ink{fill:${t.text}}.mut{fill:${t.muted}}`
    + `.ga{stroke:${t.edgeLo};fill:none}.gb{stroke:${t.edgeHi};fill:none}`
    + `.mkk{fill:none;stroke:${t.markKey};stroke-width:4;stroke-linecap:square}.mk{fill:none;stroke:${SEL};stroke-width:2;stroke-linecap:square}`
    + `.sel{fill:${SEL};stroke:${t.markKey === "none" ? "none" : t.markKey}}.on{fill:${ON_SEL};font-weight:700}`
    + `.scan{fill:#000;opacity:.16}`
    + `.h1{font-family:${SANS};fill:${t.text};font-size:26px;font-weight:600}.h1 .x{fill:${t.muted};font-weight:400}`
    + `.n .l{font-size:12px}.n .h1{font-size:20px}${css}</style>`;
}

export const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
export const T = (cls: string, x: number, y: number, s: string, extra = "") => `<text class="${cls}" x="${x}" y="${y}"${extra ? ` ${extra}` : ""}>${esc(s)}</text>`;
export const end = 'text-anchor="end"';

const WIDE = /[ᄀ-ᅟ⺀-〾ぁ-㏿㐀-䶿一-鿿ꀀ-꓏가-힣豈-﫿︰-﹏＀-｠￠-￦]|[\u{1f300}-\u{1faff}\u{20000}-\u{3fffd}]/u;

/** Estimated width in px of `s` in a monospace face: 0.6em a glyph, 1em for CJK and other wide glyphs. */
export function width(s: string, size: number, spacing = 0) {
  let w = 0;
  for (const ch of s) w += (WIDE.test(ch) ? 1 : 0.6) * size + spacing;
  return w;
}

/** `s` as is when it fits in `max` px, else cut with an ellipsis. */
export function fit(s: string, max: number, size: number, spacing = 0) {
  if (width(s, size, spacing) <= max) return s;
  const chars = [...s];
  while (chars.length && width(`${chars.join("").trimEnd()}…`, size, spacing) > max) chars.pop();
  return `${chars.join("").trimEnd()}…`;
}

/** Exact below 1,000, else rounded down to one decimal of K, M or B with a "+": 29,712,000,000 is "29.7B+". */
export function floored(n: number) {
  if (n < 1000) return Math.floor(n).toLocaleString("en-US");
  const [unit, size] = n >= 1e9 ? ["B", 1e9] : n >= 1e6 ? ["M", 1e6] : ["K", 1e3];
  return `${(Math.floor((n / size) * 10) / 10).toFixed(1).replace(/\.0$/, "")}${unit}+`;
}

/** Stars with one decimal of K: 47,558 is "47.6K". */
export const stars = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}K` : `${n}`);

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
/** YYYY-MM-DD as "DEC 6". */
export const day = (date: string) => `${MONTHS[Number(date.slice(5, 7)) - 1]} ${Number(date.slice(8, 10))}`;
/** Unix seconds as "19:25", Tokyo time. */
export const clock = (at: number) => new Date(at * 1000).toLocaleTimeString("en-GB", { timeZone: "Asia/Tokyo", hour: "2-digit", minute: "2-digit", hour12: false });

// ---------------------------------------------------------------------------
// Parts
// ---------------------------------------------------------------------------

export function well(x: number, y: number, w: number, h: number) {
  return `<rect class="w" x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}"/><path class="wk" d="M${x + 1.5} ${y + h - 1.5}V${y + 1.5}H${x + w - 1.5}"/>`;
}
export function groove(x1: number, x2: number, y: number) {
  return `<path class="ga" d="M${x1} ${y + 0.5}H${x2}"/><path class="gb" d="M${x1} ${y + 1.5}H${x2}"/>`;
}
export type FrameOptions = { theme: Theme; narrow?: boolean; alt: string; lost?: boolean; sans?: boolean; css?: string };
export function frame(W: number, H: number, title: string, right: string, body: string, o: FrameOptions) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.alt)}"${o.narrow ? ' class="n"' : ""}>`
    + `<title>${esc(o.alt)}</title>${style(o.theme, o.sans ?? false, o.css)}`
    + `<rect class="f" x=".5" y=".5" width="${W - 1}" height="${H - 1}"/>`
    + `<path class="hi" d="M1.5 ${H - 1.5}V1.5H${W - 1.5}"/><path class="lo" d="M${W - 1.5} 1.5V${H - 1.5}H1.5"/>`
    + `<rect class="ts" x="2" y="2" width="${W - 4}" height="24"/><path class="tl" d="M2 26.5H${W - 2}"/>`
    + T("tt", 14, 18, title) + T(`td${o.lost ? " lost" : ""}`, W - 14, 18, right, end)
    + `${body}</svg>`;
}
/** Label over value over sub, at 20 / 46 / 62 below the cell's top in every panel. */
export function cell(x: number, y: number, w: number, label: string, value: string, sub: string, o: { dim?: boolean; indent?: number; size?: number; extra?: string } = {}) {
  const room = w - 24;
  const valueSize = o.size ?? VAL.size;
  return well(x, y, w, 72) + T("l", x + 12, y + 20, fit(label, room, LBL.size, LBL.spacing))
    + `<text class="v${o.dim ? " dim" : ""}" x="${x + 12 + (o.indent ?? 0)}" y="${y + 46}"${o.size ? ` style="font-size:${o.size}px"` : ""}>${esc(fit(value, room - (o.indent ?? 0), valueSize))}</text>`
    + T("s", x + 12, y + 62, fit(sub, room, SUB.size, SUB.spacing)) + (o.extra ?? "");
}

// ---------------------------------------------------------------------------
// What the cards show
// ---------------------------------------------------------------------------

type Song = { title: string; artist: string };
export type NowData =
  | { state: "live"; at: number; song: Song | null; liked: Song | null; agents: number; kinds: [string, number][]; hosts: { name: string; up: boolean }[]; tokens: number | null }
  | { state: "down"; at: number };

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj | null => (typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Obj) : null);
const str = (v: unknown, max = 120) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null);
const count = (v: unknown) => (typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 999 ? v : 0);
/** heyanpo shows a reading once it has waited this long (worker/status.ts DELAY). */
const HEYANPO_DELAY = 300;
const KINDS = ["claude", "codex", "gemini", "alma"] as const;

/** heyanpo sends the song as "title · artist". */
function song(v: unknown): Song | null {
  const line = str(v);
  if (!line) return null;
  const cut = line.lastIndexOf(" · ");
  return cut > 0 ? { title: line.slice(0, cut), artist: line.slice(cut + 3) } : { title: line, artist: "" };
}

/**
 * What NOW shows, from heyanpo's /api/home and /api/records and the past week's tokens. Only counts, kinds, the song
 * and which of the three machines are on are kept; everything else heyanpo says stays out. heyanpo leaves a machine
 * it has not heard from in 15 minutes out of its answer, so a mini that is not live means no reading to show.
 */
export function nowFromSources(home: unknown, records: unknown, tokens: number | null, checkedAt = Date.now() / 1000): NowData {
  const h = obj(home);
  const mini = obj(h?.mini);
  const at = typeof h?.at === "number" && Number.isFinite(h.at) ? h.at : null;
  if (!h || !mini || mini.live !== true || at === null) return { state: "down", at: Math.floor(at ?? checkedAt) };
  const kinds = obj(mini.kinds);
  const peers = obj(h.peers);
  const first = obj(obj(obj(records)?.likes)?.tracks && Array.isArray(obj(obj(records)?.likes)?.tracks) ? (obj(obj(records)?.likes)!.tracks as unknown[])[0] : null);
  const likedTitle = str(first?.title);
  return {
    state: "live",
    at: at - HEYANPO_DELAY,
    song: song(mini.song),
    liked: likedTitle ? { title: likedTitle, artist: str(first?.artist) ?? "" } : null,
    agents: count(mini.agents),
    kinds: KINDS.map(k => [k, count(kinds?.[k])] as [string, number]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]),
    hosts: [
      { name: "mini", up: true },
      { name: "arch", up: peers?.arch === "on" },
      { name: "mbp", up: peers?.mbp === "on" },
    ],
    tokens: tokens !== null && Number.isFinite(tokens) && tokens > 0 ? tokens : null,
  };
}

/** Tokens over the seven days ending on the chart's last day (tokens.ci's own dates); a day it doesn't list had none. */
export function tokensLastDays(profile: { chartRange: { end: string }; contributions: { date: string; totals: { tokens: number } }[] }, days = 7) {
  const last = Date.parse(`${profile.chartRange.end}T00:00:00Z`);
  const first = last - (days - 1) * 86_400_000;
  return profile.contributions.reduce((sum, d) => {
    const t = Date.parse(`${d.date}T00:00:00Z`);
    return t >= first && t <= last ? sum + d.totals.tokens : sum;
  }, 0);
}

export type NumbersData = {
  /** False when any figure is from the committed snapshot; `asOf` is then the oldest snapshot's date. */
  live: boolean;
  asOf: string;
  year: number;
  /** The contribution calendar's total, private contributions included (not a commit count). */
  contributions: number;
  activeDays: number;
  daysSoFar: number;
  mergedPrs: number;
  prRepos: number;
  ownStars: number;
  sourceRepos: number;
};

export type ProjectsData = {
  live: boolean;
  asOf: string;
  projects: { name: string; role: string; stars: number; mine: number; unit: "commits" | "PRs" }[];
  /** Posts in pseudoyu.com's source (pages/zh/YYYY/…); null when it could not be read. */
  posts: number | null;
  /** The newest post in pseudoyu.com's feed; null when it could not be read. */
  latest: { title: string; date: string } | null;
};
