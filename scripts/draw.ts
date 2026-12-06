/**
 * The parts every card is drawn with, and what the desk keeps from its sources. Pure, so
 * cards.test.ts runs it with `node --test`; read.ts fetches what the cards show.
 *
 * One frame for every card, pseudoyu.com's window: a black title strip, sunken wells, square corners, yellow only in the
 * title strip and on the cursor. Colours are the POI Machine tokens, baked in because an SVG shown as an image reads no
 * stylesheet: GitHub light shows the warm paper, GitHub dark the black. Type is IBM Plex (SIL OFL), cut down to ASCII
 * and embedded (assets.ts), since an image can't load a font; anything outside ASCII (a song or post title in Chinese)
 * falls back to the reader's system font. Widths are worked out at Plex Mono's 0.6em a glyph, 1em for wide glyphs,
 * and long text is cut to fit.
 *
 * What a card may say: counts, kinds and dates, never a time of day or what an agent works on; Tokyo and no closer.
 * A figure that could not be read is left out or marked missing, never filled in.
 */
import { MONO_400, MONO_500, MONO_600, SANS_600 } from "./assets.ts";

export type Theme = "dark" | "light";
export type Size = "wide" | "narrow";

/**
 * pseudoyu.com's src/styles/poi.css (branch feat/machine-redesign), light from :root and dark from html.dark. The
 * window is the clean sheet (--color-bg) with wells a shade lighter (--color-surface); the beige is the hardware's
 * (desk.ts). A well's edge is --well-edge (lo top and left, hi bottom and right) inside --well (edge-k, then the shade).
 */
export const TOKENS = {
  dark: {
    bg: "#0b0b0b", edgeK: "#6e6e6b", edgeHi: "#3c3c3a", edgeLo: "#000000", title: "#050505", titleDim: "#8b8b88", lost: "#e2e2df",
    surface: "#111110", wellShade: "rgba(0,0,0,.35)", faceA: "#262625", faceB: "#171716",
    text: "#e2e2df", text2: "#c9c9c6", muted: "#8b8b88", hair: "#555552",
  },
  light: {
    bg: "#f6f3ec", edgeK: "#3b362d", edgeHi: "#ffffff", edgeLo: "#a39b88", title: "#0e0e0d", titleDim: "#b5b5b1", lost: "#e2e2df",
    surface: "#fcfbf7", wellShade: "rgba(59,54,45,.08)", faceA: "#f3efe6", faceB: "#e2dccf",
    text: "#16161a", text2: "#3a3834", muted: "#5c5850", hair: "#a39b88",
  },
} as const;
export const SEL = "#f2e02a";
export const MONO = `"Plex Mono", "IBM Plex Mono", ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace`;
export const SANS = `"Plex Sans", "IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", Arial, sans-serif`;

/**
 * Text styles, size and letter spacing in px. As machine.css sets them: a label is Plex Sans 600 12px in capitals,
 * spaced .06em (--type-label, YearRecord's .k); a figure Plex Sans 600, set tight; data and readouts Plex Mono.
 */
export const LBL = { size: 12, spacing: 0.72 };
export const SUB = { size: 11, spacing: 0.44 };
export const DV = { size: 13, spacing: 0.26 };
export const VAL = { size: 22, spacing: -0.44 };

const face = (family: string, weight: number, src: string) => `@font-face{font-family:"${family}";font-weight:${weight};src:url(${src}) format("woff2")}`;
const FONTS = face("Plex Mono", 400, MONO_400) + face("Plex Mono", 500, MONO_500) + face("Plex Mono", 600, MONO_600) + face("Plex Sans", 600, SANS_600);

function style(theme: Theme, css = "") {
  const t = TOKENS[theme];
  return `<style>${FONTS}text{font-family:${MONO};font-variant-numeric:tabular-nums}`
    + `.f{fill:${t.bg};stroke:${t.edgeK}}.hi{fill:none;stroke:${t.edgeHi}}.lo{fill:none;stroke:${t.edgeLo}}`
    + `.ts{fill:${t.title}}.tt{font-family:${SANS};fill:${SEL};font-size:12px;font-weight:600}`
    + `.tm{fill:${t.titleDim};font-family:${MONO};font-size:11px;font-weight:500;letter-spacing:.06em}.tm.lost{fill:${t.lost}}`
    + `.w{fill:${t.surface}}.wa{fill:none;stroke:${t.edgeLo}}.wb{fill:none;stroke:${t.edgeHi}}.wk{fill:none;stroke:${t.edgeK}}.wsh{fill:none;stroke:${t.wellShade}}`
    + `.fa{fill:url(#face)}`
    + `.l{font-family:${SANS};fill:${t.muted};font-size:${LBL.size}px;font-weight:600;letter-spacing:${LBL.spacing}px}`
    + `.th{font-family:${SANS};fill:${t.text};font-size:12px;font-weight:600}`
    + `.v{font-family:${SANS};fill:${t.text};font-size:${VAL.size}px;font-weight:600;letter-spacing:${VAL.spacing}px}.dim{fill:${t.muted}}`
    + `.s{fill:${t.text2};font-size:${SUB.size}px;letter-spacing:.04em}`
    + `.ax{fill:${t.muted};font-size:10px;font-weight:500;letter-spacing:.06em}`
    + `.d{fill:${t.text};font-size:${DV.size}px;font-weight:500;letter-spacing:.02em}`
    + `.ga{stroke:${t.edgeLo};fill:none}.gb{stroke:${t.edgeHi};fill:none}`
    + `.h1{font-family:${SANS};fill:${t.text};font-weight:600;letter-spacing:-.01em}.h1 .x{fill:${t.text2}}.st{fill:${t.text2}}.ul{fill:${t.edgeLo}}`
    + `.hr{fill:none;stroke:${t.hair}}`
    + `${css}</style>`;
}

export const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
export const T = (cls: string, x: number, y: number, s: string, extra = "") => `<text class="${cls}" x="${x}" y="${y}"${extra ? ` ${extra}` : ""}>${esc(s)}</text>`;
export const end = 'text-anchor="end"';

const WIDE = /[ᄀ-ᅟ⺀-〾ぁ-㏿㐀-䶿一-鿿ꀀ-꓏가-힣豈-﫿︰-﹏＀-｠￠-￦]|[\u{1f300}-\u{1faff}\u{20000}-\u{3fffd}]/u;

/**
 * Plex Sans 600's advances, in thousandths of an em, for ASCII 32 to 126: measured off the embedded subset (assets.ts)
 * in Chrome. Its figures are all 600, so they line up as the mono's do.
 */
const SANS_ADV = [
  236, 309, 471, 656, 600, 960, 713, 260, 337, 337, 556, 600, 299, 402, 299, 437, 600, 600, 600, 600, 600, 600, 600, 600,
  600, 600, 319, 319, 600, 600, 600, 493, 899, 672, 663, 642, 689, 600, 577, 712, 719, 423, 545, 678, 521, 817, 719, 712,
  641, 712, 664, 611, 580, 689, 638, 949, 655, 632, 599, 329, 437, 329, 600, 559, 600, 559, 600, 513, 600, 558, 350, 545,
  588, 275, 275, 562, 294, 888, 588, 563, 600, 600, 393, 499, 374, 588, 524, 819, 544, 524, 502, 363, 376, 363, 600,
];
export type Face = "mono" | "sans";

/**
 * Estimated width in px of `s`: Plex Mono at 0.6em a glyph, Plex Sans 600 at its own advances; 1em for CJK and other
 * wide glyphs, and 0.6em for anything else outside ASCII, which falls back to the reader's font.
 */
export function width(s: string, size: number, spacing = 0, face: Face = "mono") {
  let w = 0;
  for (const ch of s) {
    const c = ch.codePointAt(0)!;
    const em = WIDE.test(ch) ? 1 : face === "sans" && c >= 32 && c < 127 ? SANS_ADV[c - 32] / 1000 : 0.6;
    w += em * size + spacing;
  }
  return w;
}

/** `s` as is when it fits in `max` px, else cut with an ellipsis. */
export function fit(s: string, max: number, size: number, spacing = 0, face: Face = "mono") {
  if (width(s, size, spacing, face) <= max) return s;
  const chars = [...s];
  while (chars.length && width(`${chars.join("").trimEnd()}…`, size, spacing, face) > max) chars.pop();
  return `${chars.join("").trimEnd()}…`;
}

/** `s` broken between words into lines no wider than `max` px. */
export function wrap(s: string, max: number, size: number, spacing = 0) {
  const lines: string[] = [];
  let line = "";
  for (const word of s.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (line && width(next, size, spacing) > max) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  return line ? [...lines, line] : lines;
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

// ---------------------------------------------------------------------------
// Parts
// ---------------------------------------------------------------------------

/**
 * A sunken well, poi.css .sunken: --well-edge round it (edge-lo top and left, edge-hi bottom and right), then --well
 * inside (a line of edge-k, then the well's shade, top and left).
 */
export function well(x: number, y: number, w: number, h: number) {
  const [r, b] = [x + w, y + h];
  return `<rect class="w" x="${x}" y="${y}" width="${w}" height="${h}"/>`
    + `<path class="wa" d="M${x + 0.5} ${b}V${y + 0.5}H${r}"/><path class="wb" d="M${x + 1} ${b - 0.5}H${r - 0.5}V${y + 1}"/>`
    + `<path class="wk" d="M${x + 1.5} ${b - 1}V${y + 1.5}H${r - 1}"/><path class="wsh" d="M${x + 2.5} ${b - 1}V${y + 2.5}H${r - 1}"/>`;
}
/** poi.css's groove: a line of edge-lo over a line of edge-hi. */
export function groove(x1: number, x2: number, y: number) {
  return `<path class="ga" d="M${x1} ${y + 0.5}H${x2}"/><path class="gb" d="M${x1} ${y + 1.5}H${x2}"/>`;
}
/** A raised face, poi.css .raised with the button's gradient: --face-a to --face-b, edge-k round it, --raise inside. */
export function raised(x: number, y: number, w: number, h: number) {
  return `<rect class="fa" x="${x}" y="${y}" width="${w}" height="${h}"/>`
    + `<path class="hi" d="M${x + 0.5} ${y + h - 1}V${y + 0.5}H${x + w - 1}"/><path class="lo" d="M${x + w - 0.5} ${y}V${y + h - 0.5}H${x}"/>`;
}
export type FrameOptions = { theme: Theme; narrow?: boolean; alt: string; meta?: string; lost?: boolean; css?: string };
/**
 * The window, poi.css .win: the sheet in an edge-k line with --raise inside it, and its 24px title strip (.wbar) over
 * the top: the name in Plex Sans 600 12px in the accent, a mono meta after it in the strip's dim ink, the date at the
 * right.
 */
export function frame(W: number, H: number, title: string, right: string, body: string, o: FrameOptions) {
  const t = TOKENS[o.theme];
  const meta = o.meta ? T("tm", Math.round(14 + width(title, 12, 0, "sans") + 10), 17, o.meta) : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.alt)}">`
    + `<title>${esc(o.alt)}</title>${style(o.theme, o.css)}`
    + `<defs><linearGradient id="face" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.faceA}"/><stop offset="1" stop-color="${t.faceB}"/></linearGradient></defs>`
    + `<rect class="f" x=".5" y=".5" width="${W - 1}" height="${H - 1}"/>`
    + `<path class="hi" d="M1.5 ${H - 1.5}V1.5H${W - 1.5}"/><path class="lo" d="M${W - 1.5} 1.5V${H - 1.5}H1.5"/>`
    + `<rect class="ts" x="1" y="1" width="${W - 2}" height="24"/>`
    + T("tt", 14, 17, title) + meta + T(`tm${o.lost ? " lost" : ""}`, W - 14, 17, right, end)
    + `${body}</svg>`;
}
/** A figure's well: label, value and sub, at 21 / 48 / 63 below its top in every sheet. */
export function cell(x: number, y: number, w: number, label: string, value: string, sub: string) {
  const room = w - 24;
  return well(x, y, w, 76) + T("l", x + 12, y + 21, fit(label, room, LBL.size, LBL.spacing, "sans"))
    + T("v", x + 12, y + 48, fit(value, room, VAL.size, VAL.spacing, "sans"))
    + T("s", x + 12, y + 64, fit(sub, room, SUB.size, SUB.spacing));
}

// ---------------------------------------------------------------------------
// What the desk shows
// ---------------------------------------------------------------------------

/**
 * Nothing on a card is a reading of this moment (Yu, 2026-12-06): a card is redrawn hourly and GitHub keeps its copy
 * for a while longer, so a clock, a song playing or agents running would be out of date by the time anyone reads it.
 * The desk shows the past week and the last song liked instead, and every card says only the date it was drawn.
 */
export type Song = { title: string; artist: string };
export type WeekDay = { date: string; tokens: number };

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj | null => (typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Obj) : null);
const str = (v: unknown, max = 120) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null);

/** The newest liked track in heyanpo's /api/records, title and artist only. */
export function likedSong(records: unknown): Song | null {
  const tracks = obj(obj(records)?.likes)?.tracks;
  const first = Array.isArray(tracks) ? obj(tracks[0]) : null;
  const title = str(first?.title);
  return title ? { title, artist: str(first?.artist) ?? "" } : null;
}

/** Tokens on each of the seven days ending on the chart's last day (tokens.ci's own dates); a day it doesn't list had none. */
export function lastDays(profile: { chartRange: { end: string }; contributions: { date: string; totals: { tokens: number } }[] }, days = 7): WeekDay[] {
  const last = Date.parse(`${profile.chartRange.end}T00:00:00Z`);
  const byDate = new Map(profile.contributions.map(d => [d.date, d.totals.tokens]));
  return Array.from({ length: days }, (_, i) => {
    const date = new Date(last - (days - 1 - i) * 86_400_000).toISOString().slice(0, 10);
    return { date, tokens: byDate.get(date) ?? 0 };
  });
}
