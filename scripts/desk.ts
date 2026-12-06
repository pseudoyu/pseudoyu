/**
 * The README's top picture, a desk: who, one line on what I do these days, the Machine on the desk, and under the desk
 * the introduction as a file's rows. Same frame, type, grid and palette as the sheets under it (panels.ts), so they
 * read as one.
 *
 * The objects are pseudoyu.com's desk (branch feat/machine-redesign: MachineCrt.vue, the desk scene's lamp, mini and
 * printer) drawn flat, in that branch's colours (src/styles/poi.css: plastic, navy glass, cream phosphor). Each one
 * shows something real or nothing: the screen the past week's tokens (tokens.ci) and the last song liked (heyanpo), the
 * mini one light per day of that week with any, the printer the Daily's (@pseudoyulife) newest posts on its slip, the
 * lamp lit in the dark version. Nothing is a reading of this moment (see draw.ts).
 * The desk's floor plan and photo prints stay off: no house on GitHub.
 *
 * Motion is CSS inside the SVG, which GitHub's <img> runs (no script runs there): the cursor blinks, one band of light
 * rolls down the glass, the mini's lights breathe. All of it stops under prefers-reduced-motion.
 */
import { SEL, T, TOKENS, day, esc, fit, floored, frame, groove, well, width, wrap, type Size, type Song, type Theme, type WeekDay } from "./draw.ts";
import type { DailyEntry } from "./figures.ts";

// ---------------------------------------------------------------------------
// Palette: pseudoyu.com feat/machine-redesign, src/styles/poi.css
// ---------------------------------------------------------------------------

/**
 * The hardware's plastic (--plastic-a/b/c, --plastic-hi, --color-plastic-edge as the case's lo), edge-k round it, the
 * bezel's --color-primary-a to --color-title, the receipt's paper (--color-surface). The desk's wood is our own: the site
 * draws its desk in three.js.
 */
const OBJ = {
  light: {
    caseA: "#dfd8c6", caseB: "#cbc2ab", caseC: "#bdb49d", caseHi: "#f6f1e4", caseLo: "#8c8471", caseK: "#3b362d", plateA: "#3a3933", plateB: "#0e0e0d", plateEdge: "#000000",
    deskTop: "#d9d1bd", deskFront: "#a39b88", deskSeam: "#cbc2ab", deskK: "#3b362d", mini: "#f6f1e4", miniK: "#8c8471", ledOff: "#d7d0c1",
    paper: "#fcfbf7", paperInk: "#16161a", paperRule: "#a39b88", shade: "#dfd8c6", lampBase: "#16161a", ink: "#3a3834", key: "#16161a",
  },
  dark: {
    caseA: "#262625", caseB: "#171716", caseC: "#262625", caseHi: "#3c3c3a", caseLo: "#000000", caseK: "#6e6e6b", plateA: "#050505", plateB: "#050505", plateEdge: "#6e6e6b",
    deskTop: "#161513", deskFront: "#0d0c0b", deskSeam: "#1d1c19", deskK: "#3c3c3a", mini: "#262625", miniK: "#6e6e6b", ledOff: "#262625",
    paper: "#111110", paperInk: "#e2e2df", paperRule: "#6e6e6b", shade: "#262625", lampBase: "#050505", ink: "#c9c9c6", key: "#e2e2df",
  },
} as const;
/** The glass: --color-term and its text, dim and edge; the core and rim of MachineCrt.vue's radial gradient. */
const GLASS = { mid: "#0c1a3d", core: "#13265a", rim: "#060d22", edge: "#2a3f73", text: "#ece4cf", dim: "#8d93a8" };

function css(theme: Theme) {
  const o = OBJ[theme];
  const t = TOKENS[theme];
  return `.cs{fill:url(#case);stroke:${o.caseK}}.chi{fill:none;stroke:${o.caseHi}}.clo{fill:none;stroke:${o.caseLo}}.chi2{fill:none;stroke:${o.caseHi};stroke-opacity:.45;stroke-width:2}.clo2{fill:none;stroke:${o.caseLo};stroke-opacity:.45;stroke-width:2}`
    + `.drop{fill:${o.caseK}}.scw{fill:url(#screw);stroke:${o.caseLo}}.grl{stroke:${o.caseLo};stroke-width:1}.grh{stroke:${o.caseHi};stroke-width:1}`
    + `.eye{fill:#05070c;stroke:${o.caseK}}.pl{fill:url(#plate)}.plt{fill:${GLASS.text};font-size:8px;font-weight:600;letter-spacing:.16em}.ple{fill:none;stroke:${o.plateEdge}}`
    + `.bz{fill:url(#plate)}.gl{fill:url(#glass)}.glk{fill:none;stroke:#050505;stroke-width:2}`
    + `.sl{fill:#000;opacity:.22}.roll{fill:url(#roll)}`
    + `.ph{fill:${GLASS.text};font-size:9px;letter-spacing:.02em}.ph .k{fill:${GLASS.dim}}.ph.dim{fill:${GLASS.dim}}.glow{filter:url(#glow)}`
    + `.pnl{fill:url(#panel)}.knb{fill:url(#knob);stroke:${o.caseK}}.ndl{stroke:${o.key};stroke-width:1.5;stroke-linecap:square}`
    + `.key{fill:url(#key);stroke:${o.caseK}}.kl{fill:${o.ink};font-size:5px;font-weight:600;letter-spacing:.1em}`
    + `.dt{fill:${o.deskTop}}.df{fill:${o.deskFront}}.dk{fill:none;stroke:${o.deskK}}.ds{fill:none;stroke:${o.deskSeam}}`
    + `.mn{fill:${o.mini};stroke:${o.miniK}}.lo-{fill:${o.ledOff}}.led{fill:${GLASS.text}}`
    + `.ppr{fill:${o.paper}}.pps{fill:none;stroke:${o.caseK}}.ppt{fill:none;stroke:${o.paperRule};stroke-opacity:.7}.ppd{fill:none;stroke:${o.paperRule};stroke-dasharray:2 2}`
    + `.sli{fill:${o.paperInk};font-size:8px;letter-spacing:.02em}.sli.h{font-weight:600;letter-spacing:.14em}.sli.m{fill:${t.muted};font-size:7px;letter-spacing:.06em}`
    + `.pn{fill:${o.ink};font-size:7px;font-weight:600;letter-spacing:.2em}.pn .w4{font-weight:400;letter-spacing:.08em}.pnt{fill:${t.muted};font-size:6px;font-weight:500;letter-spacing:.12em}`
    + `.pled{stroke:${o.caseK};fill:${o.ledOff}}.pled.on{fill:${o.key}}.slot{fill:${t.title}}`
    + `.shd{fill:${o.shade};stroke:${o.caseK}}.lb{fill:${o.lampBase}}.arm{stroke:${o.lampBase};stroke-width:3;fill:none;stroke-linecap:round}`
    + `.lit{fill:url(#cone)}.bulb{fill:#ffe3a8}`
    + `.cur{animation:blink 1.06s steps(1,end) infinite}@keyframes blink{50%{opacity:0}}`
    + `.roll{animation:roll 9s linear infinite}@keyframes roll{from{transform:translateY(-36px)}to{transform:translateY(140px)}}`
    + `.led{animation:breathe 4.8s ease-in-out infinite}@keyframes breathe{50%{opacity:.6}}`
    + `@media (prefers-reduced-motion:reduce){.cur,.roll,.led{animation:none}.roll{display:none}}`
    + `.id{fill:${t.text2};font-size:12px;letter-spacing:.01em}`
    + `.bar{fill:${GLASS.text}}.bar0{fill:${GLASS.dim};opacity:.5}.base{stroke:${GLASS.dim};stroke-opacity:.45}.phs{fill:${GLASS.dim};font-size:7px;letter-spacing:.08em}`
    + `.p{fill:${t.text2};font-size:${BODY.size}px;letter-spacing:.01em}.rule{stroke:${t.hair};stroke-opacity:.55}`;
}

function defs(theme: Theme) {
  const o = OBJ[theme];
  const lin = (id: string, a: string, b: string, c?: string, angle = 'x1="0" y1="0" x2="0" y2="1"') => `<linearGradient id="${id}" ${angle}><stop offset="0" stop-color="${a}"/>${c ? `<stop offset=".7" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>` : `<stop offset="1" stop-color="${b}"/>`}</linearGradient>`;
  return `<defs>`
    // MachineCrt.vue's case: linear-gradient(170deg, a, b 70%, c)
    + lin("case", o.caseA, o.caseB, o.caseC, 'x1="0" y1="0" x2=".18" y2="1"')
    + lin("plate", o.plateA, o.plateB)
    + lin("panel", o.caseC, o.caseB)
    + lin("key", o.caseA, o.caseB)
    + `<radialGradient id="knob" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="${o.caseHi}"/><stop offset=".55" stop-color="${o.caseB}"/><stop offset="1" stop-color="${o.caseC}"/></radialGradient>`
    + `<radialGradient id="screw" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="${o.caseHi}"/><stop offset="1" stop-color="${o.caseC}"/></radialGradient>`
    + `<radialGradient id="glass" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="${GLASS.core}"/><stop offset=".55" stop-color="${GLASS.mid}"/><stop offset="1" stop-color="${GLASS.rim}"/></radialGradient>`
    + `<linearGradient id="roll" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ece4cf" stop-opacity="0"/><stop offset=".5" stop-color="#ece4cf" stop-opacity=".055"/><stop offset="1" stop-color="#ece4cf" stop-opacity="0"/></linearGradient>`
    + `<linearGradient id="cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd48a" stop-opacity=".28"/><stop offset="1" stop-color="#ffd48a" stop-opacity="0"/></linearGradient>`
    // the phosphor's glow (.in's text-shadow), kept faint so 9px stays sharp
    + `<filter id="glow" x="-5%" y="-20%" width="110%" height="140%"><feGaussianBlur stdDeviation="1.4" result="b"/><feComponentTransfer in="b" result="g"><feFuncA type="linear" slope=".55"/></feComponentTransfer><feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`
    + `<pattern id="lines" width="4" height="3" patternUnits="userSpaceOnUse"><rect y="2" width="4" height="1" class="sl"/></pattern>`
    + `</defs>`;
}

// ---------------------------------------------------------------------------
// The objects, each drawn at its own origin and placed with a transform
// ---------------------------------------------------------------------------

/**
 * The Machine, 250 by 200, as MachineCrt.vue builds it: the case's two-step bevel and 3px edge-k drop, four slotted
 * screws at odd angles, the model plate, the vent slots and the lens in its ring, the bezel round the glass (inset
 * 2px of the desk's black), and the recessed panel with its two knobs and the keys.
 */
function machine(lines: string) {
  const screw = (x: number, y: number, deg: number) => `<circle class="scw" cx="${x}" cy="${y}" r="3"/><path class="grl" d="M${x - 2} ${y}H${x + 2}" transform="rotate(${deg} ${x} ${y})"/>`;
  const slots = Array.from({ length: 12 }, (_, i) => `<path class="grl" d="M${128.5 + i * 6} 11V23"/><path class="grh" d="M${129.5 + i * 6} 11V23"/>`).join("");
  const knob = (x: number, deg: number) => `<circle class="knb" cx="${x}" cy="183" r="8"/><path class="ndl" d="M${x} 177.5V180.5" transform="rotate(${deg} ${x} 183)"/>`;
  const key = (x: number, w: number, label: string) => `<rect class="key" x="${x + 0.5}" y="177.5" width="${w - 1}" height="11"/><path class="chi" d="M${x + 1.5} 187.5V178.5H${x + w - 1.5}"/>`
    + `<text class="kl" x="${x + w / 2}" y="185" text-anchor="middle">${label}</text>`;
  return `<rect class="drop" x="3" y="3" width="250" height="200"/>`
    + `<rect class="cs" x=".5" y=".5" width="249" height="199"/>`
    + `<path class="chi" d="M1.5 198.5V1.5H248.5"/><path class="chi2" d="M3 197V3H247"/><path class="clo" d="M248.5 1.5V198.5H1.5"/><path class="clo2" d="M247 3V197H3"/>`
    + screw(8, 8, 30) + screw(242, 8, -50) + screw(8, 192, 80) + screw(242, 192, 10)
    + `<rect class="pl" x="16" y="10" width="96" height="14"/><path class="ple" d="M16.5 24V10.5H112"/><path class="grh" d="M16 24.5H112"/>`
    + `<text class="plt" x="21" y="20">MACHINE MONITOR</text>`
    + `<g opacity=".55">${slots}</g>`
    + `<circle cx="222" cy="17" r="9.5" fill="none" class="grl"/><circle cx="222" cy="17" r="7.5" fill="none" stroke="#000" stroke-opacity=".15" stroke-width="2"/>`
    + `<circle class="eye" cx="222" cy="17" r="6.5"/><circle cx="222" cy="17" r="2.6" fill="#2d4a9a"/><circle cx="221.2" cy="16.2" r=".9" fill="#9db8ff"/><ellipse cx="220" cy="14.6" rx="1.8" ry="1.2" fill="#fff" fill-opacity=".3"/>`
    + `<rect class="bz" x="10" y="30" width="230" height="136"/><path class="clo" d="M9.5 167V29.5H240.5V166.5H9.5"/><path class="ple" d="M10.5 166V30.5H240"/><path class="chi" d="M9 168.5H241"/>`
    + `<clipPath id="g"><rect x="17" y="37" width="216" height="122" rx="14" ry="16"/></clipPath>`
    + `<rect class="gl" x="17" y="37" width="216" height="122" rx="14" ry="16"/>`
    + `<g clip-path="url(#g)"><g class="glow">${lines}</g><rect x="17" y="37" width="216" height="122" fill="url(#lines)"/><rect class="roll" x="17" y="37" width="216" height="36"/></g>`
    + `<rect class="glk" x="18" y="38" width="214" height="120" rx="13" ry="15"/>`
    + `<rect class="pnl" x="16" y="173" width="218" height="20"/><path class="clo" d="M16 173.5H234"/><path class="chi" d="M16 172.5H234M233.5 174V193"/>`
    + knob(32, -40) + knob(54, 35)
    + `<g opacity=".55">${Array.from({ length: 6 }, (_, i) => `<path class="grl" d="M${82.5 + i * 5} 178V188"/><path class="grh" d="M${83.5 + i * 5} 178V188"/>`).join("")}</g>`
    + key(138, 18, "1") + key(155, 18, "2") + key(172, 18, "3") + key(198, 30, "PWR") + `<rect x="203" y="181" width="3" height="3" fill="${GLASS.text}"/>`;
}

/** One line of phosphor on the glass: `k` is a dim label column, the rest the reading. */
const ph = (y: number, k: string, v: string, cls = "") => `<text class="ph${cls ? ` ${cls}` : ""}" x="28" y="${y}"><tspan class="k">${esc(k.padEnd(8, " ").replace(/ /g, " "))}</tspan>${esc(v)}</text>`;
/** The glass's text: 9px, so a song's title and its artist each fit a line whole (Yu, 2026-12-06); 194px from x 28. */
const PH = { size: 9, spacing: 0.18 };
const ROOM = 194;
const fitPh = (s: string, used = 0) => fit(s, ROOM - used, PH.size, PH.spacing);

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];
const weekday = (date: string) => WEEKDAYS[new Date(`${date}T00:00:00Z`).getUTCDay()];

/**
 * The screen: the past week's tokens, total and busiest day over seven bars, then the last song liked, its title and
 * artist each on a line of their own, the cursor after it. Without tokens.ci, NO SIGNAL where the week goes.
 */
function screen(week: WeekDay[] | null, liked: Song | null) {
  const cursor = (x: number, y: number) => `<rect class="cur" x="${x}" y="${y - 7}" width="5" height="8" fill="${SEL}"/>`;
  let song = T("ph", 28, 139, ">#") + cursor(Math.round(28 + width(">#", PH.size, PH.spacing) + 3), 139);
  if (liked) {
    const artist = fitPh(liked.artist.toUpperCase());
    song = T("phs", 28, 115, "LAST LIKED") + T("ph", 28, 127, fitPh(liked.title))
      + (artist ? T("ph dim", 28, 139, artist) : "") + cursor(Math.round(28 + width(artist || fitPh(liked.title), PH.size, PH.spacing) + 3), artist ? 139 : 127);
  }
  if (!week) return `<text class="ph" x="28" y="54">NO SIGNAL</text><text class="ph dim" x="28" y="67">Nothing from tokens.ci.</text>` + song;
  const total = week.reduce((s, d) => s + d.tokens, 0);
  const top = week.reduce((b, d) => (d.tokens > b.tokens ? d : b), week[0]);
  const max = Math.max(1, top.tokens);
  const bars = week.map((d, i) => {
    const x = 30 + i * 27;
    const h = d.tokens ? Math.max(2, Math.round((d.tokens / max) * 28)) : 1;
    return `<rect class="${d.tokens ? "bar" : "bar0"}" x="${x}" y="${89 - h}" width="19" height="${h}"/>` + T("phs", x + 9.5, 100, weekday(d.date), 'text-anchor="middle"');
  }).join("");
  return ph(54, "7 DAYS", `${floored(total)} TOKENS`) + T("phs", 222, 54, `BEST ${day(top.date)}`, 'text-anchor="end"') + bars
    + `<path class="base" d="M28 90.5H222"/>` + song;
}

/** The mini, 92 by 24: one light per day of the past week with any tokens. */
function mini(week: WeekDay[] | null) {
  return `<rect class="mn" x=".5" y=".5" width="91" height="23" rx="3"/><path class="ds" d="M4 5.5H88"/>`
    + Array.from({ length: 7 }, (_, i) => `<rect class="${week?.[i]?.tokens ? "led" : "lo-"}" x="${30 + i * 5}" y="16" width="3" height="2"/>`).join("");
}

/**
 * The printer, 112 by 58, as ReceiptPrinter.vue builds it (the case's plastic in a 2px bevel; PSEUDOYU DAILY and its
 * lamp, lit while the Daily reads; INTERCEPTS beside FEED and TEAR; the dark slot), and its slip coming up out of the
 * slot: the roll's paper between edge-k sides, @PSEUDOYULIFE over a dashed rule, then the Daily's newest posts, each a
 * date and kind over up to two lines of the post, torn off above. No slip when the Daily could not be read.
 */
function printer(entries: DailyEntry[]) {
  const lines = entries.flatMap(e => [{ cls: "sli m", text: `${e.date.slice(5)} · ${e.kind}` }, ...slipLines(e.text, 2).map(text => ({ cls: "sli", text })), { cls: "", text: "" }]).slice(0, -1);
  const top = 8 - (34 + lines.length * 10);
  const teeth = Array.from({ length: 16 }, (_, i) => `L${11 + i * 6} ${top}L${14 + i * 6} ${top + 3}`).join("");
  const button = (x: number, label: string) => `<rect class="key" x="${x + 0.5}" y="36.5" width="19" height="10"/><path class="chi" d="M${x + 1.5} 45.5V37.5H${x + 18.5}"/><text class="kl" x="${x + 10}" y="43.5" text-anchor="middle">${label}</text>`;
  const slip = entries.length
    ? `<path class="ppr" d="M8 8V${top + 3}L8 ${top + 3}${teeth}L104 ${top + 3}V8Z"/><path class="ppt" d="M8 ${top + 3}${teeth}L104 ${top + 3}"/>`
      + `<path class="pps" d="M8.5 8V${top + 3}M103.5 8V${top + 3}"/>`
      + T("sli h", 56, top + 17, "@PSEUDOYULIFE", 'text-anchor="middle"') + `<path class="ppd" d="M14 ${top + 22.5}H98"/>`
      + lines.map((l, i) => (l.text ? T(l.cls, 14, top + 33 + i * 10, l.text) : "")).join("")
    : "";
  return slip
    + `<rect class="cs" x=".5" y=".5" width="111" height="57"/><path class="chi" d="M2 56V2H110" stroke-width="2"/><path class="clo" d="M110 2V56H2" stroke-width="2"/>`
    + `<rect class="slot" x="6" y="6" width="100" height="6"/><path class="clo" d="M6.5 12V6.5H106"/><path class="chi" d="M6 12.5H106.5V6"/>`
    + `<text class="pn" x="10" y="27">PSEUDOYU <tspan class="w4">DAILY</tspan></text><rect class="pled${entries.length ? " on" : ""}" x="96.5" y="21.5" width="6" height="6"/>`
    + `<text class="pnt" x="10" y="44">INTERCEPTS</text>` + button(62, "FEED") + button(83, "TEAR");
}
const SLIP = 84;
/** Up to `lines` lines of a post at the slip's 8px, broken between words (any wide glyph is a word), the last cut with an ellipsis. */
export function slipLines(text: string, lines = 2) {
  const words = text.replace(/\s+/g, " ").trim().match(/[ᄀ-ᅟ⺀-〾ぁ-㏿㐀-䶿一-鿿ꀀ-꓏가-힣豈-﫿︰-﹏＀-｠]|[^\sᄀ-ᅟ⺀-〾ぁ-㏿㐀-䶿一-鿿ꀀ-꓏가-힣豈-﫿︰-﹏＀-｠]+\s?|\s/gu) ?? [];
  const out: string[] = [];
  let line = "";
  let i = 0;
  for (; i < words.length; i++) {
    const next = line + words[i];
    if (width(next.trimEnd(), 8, 0.16) <= SLIP) { line = next; continue; }
    if (line.trim()) out.push(line.trimEnd());
    line = words[i].trimStart();
    if (out.length === lines) break;
  }
  if (out.length < lines && line.trim()) { out.push(line.trimEnd()); i = words.length; }
  if (i < words.length) out[lines - 1] = fit(`${out[lines - 1]}…`, SLIP, 8, 0.16);
  return out.slice(0, lines);
}

/** The lamp, 48 by 104, base at the bottom; in the dark version it is on and lights the desk below it. */
function lamp(on: boolean) {
  return (on ? `<path class="lit" d="M38 44L60 38L96 112L8 112Z"/><ellipse cx="52" cy="112" rx="46" ry="7" fill="#ffd48a" opacity=".12"/>` : "")
    + `<ellipse class="lb" cx="18" cy="110" rx="16" ry="3.5"/><path class="arm" d="M18 108L12 62L40 30"/>`
    + `<path class="shd" d="M32 30L46 22L62 40L38 46Z"/>` + (on ? `<ellipse class="bulb" cx="50" cy="42" rx="5" ry="2"/>` : "");
}

/** The desk: a top face and a front edge across `x0`..`x1`, the top at `y`. */
function slab(x0: number, x1: number, y: number, depth = 28, front = 20) {
  return `<rect class="dt" x="${x0}" y="${y}" width="${x1 - x0}" height="${depth}"/>`
    + `<path class="ds" d="M${x0} ${y + 9.5}H${x1}M${x0} ${y + 19.5}H${x1}"/>`
    + `<rect class="df" x="${x0}" y="${y + depth}" width="${x1 - x0}" height="${front}"/><path class="dk" d="M${x0} ${y + depth + 0.5}H${x1}M${x0} ${y + 0.5}H${x1}"/>`;
}

// ---------------------------------------------------------------------------
// 1 · The desk
// ---------------------------------------------------------------------------

export type DeskData = { asOf: string; week: WeekDay[] | null; liked: Song | null; daily: DailyEntry[] };

/** The copy beside the desk, and the introduction's rows under it. The links sit under the pictures in Markdown. */
export const COPY = {
  label: "ADMIN · PSEUDOYU",
  who: ["Indie developer. Founder of Web3Insight.", "Core maintainer of RSSHub."],
  now: ["These days I run coding agents more", "than I type. The machine watches them."],
  rows: [
    ["BUILD", "Products end to end, from the interface down to the server."],
    ["WRITE", "Blog posts about life, love, my cat, open source and coding, and a Daily of smaller things: notes, and what I read, watch and listen to."],
    ["OFF KEYBOARD", "My camera, films, series and anime."],
    ["AIM", "To keep learning and become a better person."],
    ["SAY HI", "If you're around Tokyo, let's get a coffee."],
  ] as [string, string][],
};

/** The rows' text: 13px Plex Mono, one step above the desk's notes, since this is the part to read. */
export const BODY = { size: 13, spacing: 0.13 };
/** Each row's lines in a column `max` px wide. */
export const rowLines = (max: number) => COPY.rows.map(([label, text]) => ({ label, lines: wrap(text, max, BODY.size, BODY.spacing) }));

/** The introduction's rows in a well at `top`: label beside its text when wide, over it when narrow. Returns the SVG and the well's bottom. */
function notes(narrow: boolean, top: number) {
  const box = narrow ? { x: 16, w: 368 } : { x: 16, w: 814 };
  const textX = narrow ? box.x + 12 : box.x + 160;
  let y = top + 26;
  let svg = "";
  rowLines(box.x + box.w - 12 - textX).forEach((row, i) => {
    if (i) svg += `<path class="rule" d="M${box.x + 12} ${y - 15.5}H${box.x + box.w - 12}"/>`;
    svg += T("l", box.x + 12, y, row.label);
    if (narrow) y += 18;
    row.lines.forEach((line, j) => (svg += T("p", textX, y + j * 20, line)));
    y += (row.lines.length - 1) * 20 + 32;
  });
  const bottom = y - 14;
  return { svg: well(box.x, top, box.w, bottom - top) + svg, bottom };
}

function deskAlt(d: DeskData) {
  const total = d.week?.reduce((s, w) => s + w.tokens, 0);
  const reading = d.week ? `On the machine's screen, ${floored(total ?? 0)} tokens in the past seven days, day by day` : "The machine's screen says no signal";
  return `pseudoyu, in Tokyo. ${COPY.who.join(" ")} ${COPY.now.join(" ")} ${reading}${d.liked ? `, and the last song liked, ${d.liked.title}${d.liked.artist ? ` by ${d.liked.artist}` : ""}` : ""}.`
    + `${d.daily.length ? ` On the printer, the Daily's newest: ${d.daily.map(e => e.text.slice(0, 60)).join(" / ")}.` : ""}`
    + ` ${COPY.rows.map(([label, text]) => `${label[0]}${label.slice(1).toLowerCase()}: ${text}`).join(" ")}`;
}

/**
 * The sentence, as the site's hero sets it (MachineHome.vue): Plex Sans 600 set .01em tight, the place under a 2px
 * edge-lo line .14em below the baseline, and the word it takes back in the secondary ink with a line through it at
 * 54% of its box, .08em thick.
 */
function sentence(x: number, y: number, size: number, lead: number) {
  const ls = -size * 0.01;
  const at = (s: string) => Math.round((x + width(s, size, ls, "sans")) * 10) / 10;
  const span = (before: string, word: string) => [at(before), Math.round(width(word, size, ls, "sans") * 10) / 10];
  const [tx, tw] = span("pseudoyu, in ", "Tokyo");
  const [bx, bw] = span("shipping ", "boring");
  const y2 = y + lead;
  const strike = Math.round((y2 - size * 0.323 - size * 0.04) * 10) / 10;
  return `<text class="h1" x="${x}" y="${y}" style="font-size:${size}px">pseudoyu, in Tokyo, is</text>`
    + `<rect class="ul" x="${tx}" y="${Math.round(y + size * 0.14)}" width="${tw}" height="2"/>`
    + `<text class="h1" x="${x}" y="${y2}" style="font-size:${size}px">shipping <tspan class="x">boring</tspan> projects.</text>`
    + `<rect class="st" x="${Math.round((bx - size * 0.04) * 10) / 10}" y="${strike}" width="${Math.round((bw + size * 0.08) * 10) / 10}" height="${Math.round(size * 0.08 * 10) / 10}"/>`;
}

export function desk(theme: Theme, size: Size, d: DeskData) {
  const dark = theme === "dark";
  const right = `UPDATED ${day(d.asOf)}`;
  const o = { theme, alt: deskAlt(d), meta: "PSEUDOYU", css: css(theme), lost: !d.week };
  if (size === "narrow") {
    const rows = notes(true, 512);
    return frame(400, rows.bottom + 16, "Admin file", right, defs(theme)
      + T("l", 16, 58, COPY.label)
      + sentence(16, 92, 26, 30)
      + T("id", 16, 156, COPY.who[0]) + T("id", 16, 174, COPY.who[1])
      + groove(16, 384, 190)
      + T("id", 16, 214, COPY.now[0]) + T("id", 16, 232, COPY.now[1])
      + slab(2, 398, 450, 26, 22)
      + `<g transform="translate(2 356) scale(.8)">${lamp(dark)}</g>`
      + `<g transform="translate(48 254) scale(.96)">${machine(screen(d.week, d.liked))}</g>`
      + `<g transform="translate(292 408) scale(.9)">${printer(d.daily)}</g>`
      + `<g transform="translate(138 450) scale(.9)">${mini(d.week)}</g>`
      + rows.svg,
      o);
  }
  const rows = notes(false, 332);
  return frame(846, rows.bottom + 16, "Admin file", right, defs(theme)
    + slab(2, 844, 266, 28, 22)
    + T("l", 28, 60, COPY.label)
    + sentence(28, 96, 28, 32)
    + T("id", 28, 164, COPY.who[0]) + T("id", 28, 182, COPY.who[1])
    + groove(28, 340, 198)
    + T("id", 28, 222, COPY.now[0]) + T("id", 28, 240, COPY.now[1])
    + `<g transform="translate(372 160)">${lamp(dark)}</g>`
    + `<g transform="translate(450 72)">${machine(screen(d.week, d.liked))}</g>`
    + `<g transform="translate(716 214)">${printer(d.daily)}</g>`
    + `<g transform="translate(536 268)">${mini(d.week)}</g>`
    + rows.svg,
    o);
}
